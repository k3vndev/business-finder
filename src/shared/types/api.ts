import type { Audit } from './audit'
import type { SearchResponse } from './business'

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

export interface AppInfo {
  /** Folder that holds the app's data */
  dataFolder: string
}

/** Everything the screen can ask the main process for */
export interface DesktopApi {
  appInfo(): Promise<AppInfo>
  search(request: SearchRequest): Promise<Result<SearchResponse>>
  audit(request: AuditRequest): Promise<Result<Audit>>
}
