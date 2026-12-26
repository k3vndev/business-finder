import type { DesktopApi } from '@types'
import { contextBridge, ipcRenderer } from 'electron'

const api: DesktopApi = {
  appInfo: () => ipcRenderer.invoke('app-info'),
  openDataFolder: () => ipcRenderer.invoke('open-data-folder'),
  savePageSpeedKey: key => ipcRenderer.invoke('save-pagespeed-key', key),
  removePageSpeedKey: () => ipcRenderer.invoke('remove-pagespeed-key'),
  search: request => ipcRenderer.invoke('search', request),
  audit: request => ipcRenderer.invoke('audit', request),
  listLeads: () => ipcRenderer.invoke('list-leads'),
  saveLead: request => ipcRenderer.invoke('save-lead', request)
}

contextBridge.exposeInMainWorld('api', api)
