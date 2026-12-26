/** The app talks to this interface, never to a database */
export interface Storage {
  get<T>(key: string): Promise<T | null>
  set<T>(key: string, value: T): Promise<void>
}
