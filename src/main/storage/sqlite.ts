import { mkdirSync } from 'node:fs'
import path from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import type { LeadRecord } from '@types'
import type { LeadStore, Storage } from './types'

/** Each entry upgrades the schema by one version */
const MIGRATIONS = [
  'CREATE TABLE cache (key TEXT PRIMARY KEY, value TEXT NOT NULL, saved_at TEXT NOT NULL)',
  `CREATE TABLE leads (
    id TEXT PRIMARY KEY,
    business TEXT NOT NULL,
    status TEXT NOT NULL,
    notes TEXT NOT NULL,
    price REAL,
    contacted_on TEXT NOT NULL,
    follow_up_on TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`
]

const migrate = (database: DatabaseSync) => {
  const { user_version: version } = database.prepare('PRAGMA user_version').get() as { user_version: number }

  for (let next = version; next < MIGRATIONS.length; next++) {
    database.exec('BEGIN')
    database.exec(MIGRATIONS[next])
    database.exec(`PRAGMA user_version = ${next + 1}`)
    database.exec('COMMIT')
  }
}

export const openSqlite = (folder: string): { cache: Storage; leads: LeadStore } => {
  mkdirSync(folder, { recursive: true })
  const database = new DatabaseSync(path.join(folder, 'business-finder.db'))
  migrate(database)

  const select = database.prepare('SELECT value FROM cache WHERE key = ?')
  const upsert = database.prepare('INSERT OR REPLACE INTO cache (key, value, saved_at) VALUES (?, ?, ?)')

  const allLeads = database.prepare('SELECT * FROM leads ORDER BY updated_at DESC')
  const saveLead = database.prepare(
    `INSERT OR REPLACE INTO leads (id, business, status, notes, price, contacted_on, follow_up_on, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  )
  const deleteLead = database.prepare('DELETE FROM leads WHERE id = ?')

  return {
    cache: {
      get: async <T>(key: string) => {
        const row = select.get(key)
        return row ? (JSON.parse(String(row.value)) as T) : null
      },
      set: async (key, value) => {
        upsert.run(key, JSON.stringify(value), new Date().toISOString())
      }
    },
    leads: {
      list: () =>
        allLeads.all().map(
          row =>
            ({
              business: JSON.parse(String(row.business)),
              status: row.status,
              notes: row.notes,
              price: row.price,
              contactedOn: row.contacted_on,
              followUpOn: row.follow_up_on,
              updatedAt: row.updated_at
            }) as LeadRecord
        ),
      save: ({ business, status, notes, price, contactedOn, followUpOn, updatedAt }) => {
        saveLead.run(
          business.id,
          JSON.stringify(business),
          status,
          notes,
          price,
          contactedOn,
          followUpOn,
          updatedAt
        )
      },
      remove: id => {
        deleteLead.run(id)
      }
    }
  }
}
