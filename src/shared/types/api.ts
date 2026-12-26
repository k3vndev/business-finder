import type { Audit } from './audit'
import type { Business, SearchResponse } from './business'
import type { LeadRecord, SavedLeads, Tracking } from './lead'

/** Errors lose their class between processes, so they travel as a message safe to show */
export type Result<T> = { ok: true; data: T } | { ok: false; error: string }

export interface SearchRequest {
  keyword: string
  city?: string
  /** Ask the map again even if there is a recent saved answer */
  fresh?: boolean
}

export interface AuditRequest {
  url: string
  /** Check again even if there is a recent saved result */
  force?: boolean
}

/** unreadable: saved on another system, so it has to be typed again */
export type KeyStatus = 'none' | 'saved' | 'unreadable'

/** What Settings shows. Saved keys themselves never reach the screen. */
export interface AppInfo {
  /** Folder that holds the app's data */
  dataFolder: string
  version: string
  pageSpeedKey: KeyStatus
  /** The system cannot protect saved keys properly */
  weakEncryption: boolean
}

export interface SaveLeadRequest {
  business: Business
  tracking: Tracking
}

/** Everything the screen can ask the main process for */
export interface DesktopApi {
  appInfo(): Promise<AppInfo>
  openDataFolder(): Promise<Result<null>>
  savePageSpeedKey(key: string): Promise<Result<AppInfo>>
  removePageSpeedKey(): Promise<Result<AppInfo>>
  search(request: SearchRequest): Promise<Result<SearchResponse>>
  audit(request: AuditRequest): Promise<Result<Audit>>
  listLeads(): Promise<Result<SavedLeads>>
  /** Resolves to null when nothing is left to keep */
  saveLead(request: SaveLeadRequest): Promise<Result<LeadRecord | null>>
}
