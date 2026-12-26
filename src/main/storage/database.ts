import { mkdirSync } from 'node:fs'
import path from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import type { DatabaseStatus } from '@types'
import { app } from 'electron'

/** Each entry upgrades the schema by one version */
const MIGRATIONS = ['CREATE TABLE cache (key TEXT PRIMARY KEY, value TEXT NOT NULL, saved_at TEXT NOT NULL)']

const migrate = (database: DatabaseSync) => {
  const { user_version: version } = database.prepare('PRAGMA user_version').get() as { user_version: number }

  for (let next = version; next < MIGRATIONS.length; next++) {
    database.exec('BEGIN')
    database.exec(MIGRATIONS[next])
    database.exec(`PRAGMA user_version = ${next + 1}`)
    database.exec('COMMIT')
  }
}

const countLaunch = (database: DatabaseSync) => {
  const row = database.prepare('SELECT value FROM cache WHERE key = ?').get('launches')
  const launches = Number(row?.value ?? 0) + 1
  database
    .prepare('INSERT OR REPLACE INTO cache (key, value, saved_at) VALUES (?, ?, ?)')
    .run('launches', String(launches), new Date().toISOString())
  return launches
}

/** Opens the database, upgrades it and checks that it can be written to */
export const openDatabase = (): DatabaseStatus => {
  const folder = path.join(app.getPath('userData'), 'data')

  try {
    mkdirSync(folder, { recursive: true })
    const database = new DatabaseSync(path.join(folder, 'business-finder.db'))
    migrate(database)
    const launches = countLaunch(database)
    database.close()
    return { ok: true, folder, launches }
  } catch (error) {
    console.error('Database failed:', error)
    return { ok: false, folder, launches: 0, error: error instanceof Error ? error.message : String(error) }
  }
}
