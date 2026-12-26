import type { DesktopApi } from '@types'
import { contextBridge, ipcRenderer } from 'electron'

const api: DesktopApi = {
  databaseStatus: () => ipcRenderer.invoke('database-status')
}

contextBridge.exposeInMainWorld('api', api)
