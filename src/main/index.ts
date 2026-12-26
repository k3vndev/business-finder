import path from 'node:path'
import { app, BrowserWindow, ipcMain } from 'electron'
import { openDatabase } from './storage/database'
import { createWindow } from './window'

// A fixed folder name, the same in development and installed
if (!app.commandLine.hasSwitch('user-data-dir')) {
  app.setPath('userData', path.join(app.getPath('appData'), 'business-finder'))
}

const start = async () => {
  await app.whenReady()

  const status = openDatabase()
  ipcMain.handle('database-status', () => status)
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
}

// Only one instance, so two never write the same files
if (app.requestSingleInstanceLock()) {
  app.on('second-instance', () => {
    const [window] = BrowserWindow.getAllWindows()
    if (window?.isMinimized()) window.restore()
    window?.focus()
  })
  app.on('window-all-closed', () => app.quit())
  start()
} else {
  app.quit()
}
