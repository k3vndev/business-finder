export interface DatabaseStatus {
  ok: boolean
  /** Folder that holds the app's data */
  folder: string
  /** How many times the app has been opened, proof that writes persist */
  launches: number
  error?: string
}

/** Everything the screen can ask the main process for */
export interface DesktopApi {
  databaseStatus(): Promise<DatabaseStatus>
}
