import path from 'node:path'
import { app } from 'electron'
import { openSqlite } from './sqlite'
import type { Storage } from './types'

export type { Storage }

export const dataFolder = () => path.join(app.getPath('userData'), 'data')

// Opened on first use, once the app has set where its data lives
let opened: Storage | undefined
const database = () => {
  opened ??= openSqlite(dataFolder())
  return opened
}

export const storage: Storage = {
  get: key => database().get(key),
  set: (key, value) => database().set(key, value)
}
