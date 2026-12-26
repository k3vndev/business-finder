import path from 'node:path'
import { app } from 'electron'
import { openSqlite } from './sqlite'
import type { LeadStore, Storage } from './types'

export type { LeadStore, Storage }

export const dataFolder = () => path.join(app.getPath('userData'), 'data')

// Opened on first use, once the app has set where its data lives
let opened: ReturnType<typeof openSqlite> | undefined
const database = () => {
  opened ??= openSqlite(dataFolder())
  return opened
}

export const storage: Storage = {
  get: key => database().cache.get(key),
  set: (key, value) => database().cache.set(key, value)
}

export const leadStore: LeadStore = {
  list: () => database().leads.list(),
  save: record => database().leads.save(record),
  remove: id => database().leads.remove(id)
}
