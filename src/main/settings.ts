import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import type { KeyStatus } from '@types'
import { safeStorage } from 'electron'
import { dataFolder } from './storage'

interface Settings {
  /** Encrypted with the operating system, as base64 */
  pageSpeedKey?: string
}

const file = () => path.join(dataFolder(), 'settings.json')

const read = (): Settings => {
  try {
    return JSON.parse(readFileSync(file(), 'utf8')) as Settings
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') console.warn('Settings unreadable:', error)
    return {}
  }
}

const write = (settings: Settings) => {
  mkdirSync(dataFolder(), { recursive: true })
  const temporary = `${file()}.tmp`
  writeFileSync(temporary, JSON.stringify(settings, null, 2), 'utf8')
  renameSync(temporary, file())
}

/** Undefined when there is no key, or it was saved on another system */
export const pageSpeedKey = () => {
  const { pageSpeedKey: saved } = read()
  if (!saved) return undefined
  try {
    return safeStorage.decryptString(Buffer.from(saved, 'base64'))
  } catch {
    return undefined
  }
}

export const pageSpeedKeyStatus = (): KeyStatus => {
  if (!read().pageSpeedKey) return 'none'
  return pageSpeedKey() ? 'saved' : 'unreadable'
}

/** False when the system offers no way to encrypt */
export const savePageSpeedKey = (key: string) => {
  if (!safeStorage.isEncryptionAvailable()) return false
  write({ ...read(), pageSpeedKey: safeStorage.encryptString(key).toString('base64') })
  return true
}

export const removePageSpeedKey = () => {
  const { pageSpeedKey: _removed, ...rest } = read()
  write(rest)
}

/** Linux without GNOME Keyring or KWallet barely protects saved keys */
export const hasWeakEncryption = () =>
  process.platform === 'linux' && safeStorage.getSelectedStorageBackend() === 'basic_text'
