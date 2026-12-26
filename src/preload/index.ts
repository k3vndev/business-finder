import type { DesktopApi } from '@types'
import { contextBridge, ipcRenderer } from 'electron'

const api: DesktopApi = {
  appInfo: () => ipcRenderer.invoke('app-info'),
  search: request => ipcRenderer.invoke('search', request),
  audit: request => ipcRenderer.invoke('audit', request)
}

contextBridge.exposeInMainWorld('api', api)
