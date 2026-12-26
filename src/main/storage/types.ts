import type { LeadRecord } from '@types'

/** The app talks to these interfaces, never to a database */
export interface Storage {
  get<T>(key: string): Promise<T | null>
  set<T>(key: string, value: T): Promise<void>
}

/** Tracked leads are permanent, unlike the cache */
export interface LeadStore {
  list(): LeadRecord[]
  save(record: LeadRecord): void
  remove(id: string): void
}
