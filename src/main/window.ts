import path from 'node:path'
import { BrowserWindow, shell } from 'electron'

const EXTERNAL_PROTOCOLS = ['https:', 'http:', 'tel:', 'mailto:']

/** Links come from a public map, so only these kinds are handed to the system */
const openExternal = (address: string) => {
  if (URL.canParse(address) && EXTERNAL_PROTOCOLS.includes(new URL(address).protocol)) {
    shell.openExternal(address)
  }
}

export const createWindow = () => {
  const window = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    show: false,
    backgroundColor: '#010101',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false
    }
  })

  window.once('ready-to-show', () => window.show())

  // The window never leaves the app: links open in the system's browser
  window.webContents.setWindowOpenHandler(({ url }) => {
    openExternal(url)
    return { action: 'deny' }
  })
  window.webContents.on('will-navigate', event => {
    // The dev server reloads the page itself
    if (event.url === window.webContents.getURL()) return
    event.preventDefault()
    openExternal(event.url)
  })

  const devServer = process.env.ELECTRON_RENDERER_URL
  if (devServer) window.loadURL(devServer)
  else window.loadFile(path.join(__dirname, '../renderer/index.html'))

  return window
}
