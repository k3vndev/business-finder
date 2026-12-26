import { mkdirSync } from 'node:fs'
import { DEFAULT_CITY } from '@shared/categories'
import type { AppInfo, Audit, Result, SearchResponse } from '@types'
import { app, ipcMain, shell } from 'electron'
import { auditWebsite, savedAudit } from './audit'
import { listLeads, saveLead } from './leads'
import { hasWeakEncryption, pageSpeedKeyStatus, removePageSpeedKey, savePageSpeedKey } from './settings'
import { SourceError, searchOsm } from './sources/osm'
import { dataFolder } from './storage'

const failed = (error: string) => ({ ok: false, error }) as const

/** Arguments come from the screen, so nothing about their shape is taken for granted */
const fields = (value: unknown): Record<string, unknown> =>
  typeof value === 'object' && value !== null ? (value as Record<string, unknown>) : {}

const text = (value: unknown) => (typeof value === 'string' ? value.trim() : '')

const search = async (request: unknown): Promise<Result<SearchResponse>> => {
  const input = fields(request)
  const city = text(input.city) || DEFAULT_CITY
  const keyword = text(input.keyword)
  if (keyword.length < 2 || keyword.length > 60 || city.length > 100) {
    return failed('Type a keyword of 2 to 60 characters.')
  }

  try {
    const result = await searchOsm(city, keyword, input.fresh === true)
    const websites = result.businesses.flatMap(business => business.website ?? [])
    const audits = await Promise.all(websites.map(savedAudit))
    return {
      ok: true,
      data: {
        ...result,
        audits: Object.fromEntries(audits.flatMap(audit => (audit ? [[audit.url, audit]] : [])))
      }
    }
  } catch (error) {
    if (error instanceof SourceError) return failed(error.message)
    console.error('Search failed:', error)
    return failed('The search failed. Try again.')
  }
}

const audit = async (request: unknown): Promise<Result<Audit>> => {
  const input = fields(request)
  const url = text(input.url)
  if (url.length > 2000 || !/^https?:\/\//i.test(url) || !URL.canParse(url)) {
    return failed('Send a website address.')
  }

  try {
    return { ok: true, data: await auditWebsite(url, input.force === true) }
  } catch (error) {
    console.error('Website check failed:', error)
    return failed('The check failed.')
  }
}

const appInfo = (): AppInfo => ({
  dataFolder: dataFolder(),
  version: app.getVersion(),
  pageSpeedKey: pageSpeedKeyStatus(),
  weakEncryption: hasWeakEncryption()
})

const openDataFolder = async (): Promise<Result<null>> => {
  mkdirSync(dataFolder(), { recursive: true })
  // Resolves to a message when the system could not open it
  const problem = await shell.openPath(dataFolder())
  return problem ? failed('Could not open the folder. Its path is shown above.') : { ok: true, data: null }
}

const changeKey = (change: () => boolean): Result<AppInfo> => {
  try {
    if (!change()) return failed('This system cannot encrypt the key, so it was not saved.')
    return { ok: true, data: appInfo() }
  } catch (error) {
    console.error('Saving settings failed:', error)
    return failed('The setting could not be saved.')
  }
}

const saveKey = (value: unknown) => {
  const key = text(value)
  if (!/^[\w-]{10,200}$/.test(key)) return failed('That does not look like an API key.')
  return changeKey(() => savePageSpeedKey(key))
}

export const registerIpc = () => {
  ipcMain.handle('app-info', appInfo)
  ipcMain.handle('open-data-folder', openDataFolder)
  ipcMain.handle('save-pagespeed-key', (_event, key) => saveKey(key))
  ipcMain.handle('remove-pagespeed-key', () =>
    changeKey(() => {
      removePageSpeedKey()
      return true
    })
  )
  ipcMain.handle('search', (_event, request) => search(request))
  ipcMain.handle('audit', (_event, request) => audit(request))
  ipcMain.handle('list-leads', listLeads)
  ipcMain.handle('save-lead', (_event, request) => saveLead(request))
}
