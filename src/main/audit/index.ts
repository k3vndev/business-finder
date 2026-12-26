import { createHash } from 'node:crypto'
import type { Audit } from '@types'
import { storage } from '../storage'
import { analyzeHtml } from './analyze'
import { pageSpeed } from './pagespeed'
import { platformOf } from './platforms'
import { assertAllowedUrl, BlockedAddressError, safeFetch } from './safe-fetch'

const DAY = 24 * 60 * 60 * 1000
const PAGE_TIMEOUT = 10_000

const keyFor = (url: string) => `audit:${createHash('sha256').update(url).digest('hex')}`

/** Results that may change soon are kept for a day, the rest for a month */
const isFresh = (audit: Audit) => {
  const unsure =
    audit.status === 'broken' ||
    audit.status === 'unknown' ||
    (audit.status === 'ok' && audit.performance === undefined)
  return Date.now() - Date.parse(audit.checkedAt) < (unsure ? DAY : 30 * DAY)
}

export const savedAudit = async (url: string) => {
  const audit = await storage.get<Audit>(keyFor(url))
  return audit && isFresh(audit) ? audit : undefined
}

/** The last check of a website, even an old one */
export const anyAudit = async (url: string) => (await storage.get<Audit>(keyFor(url))) ?? undefined

/** HTTPS first, whatever the listing says, then plain HTTP */
const loadPage = async (listed: URL) => {
  const secure = new URL(listed)
  secure.protocol = 'https:'
  try {
    return await safeFetch(secure, PAGE_TIMEOUT)
  } catch (error) {
    if (error instanceof BlockedAddressError) throw error
    const plain = new URL(listed)
    plain.protocol = 'http:'
    return safeFetch(plain, PAGE_TIMEOUT)
  }
}

const failure = (error: unknown) => {
  const code = (error as NodeJS.ErrnoException).code
  if (code === 'ENOTFOUND') return 'the domain does not exist'
  if ((error as Error).name === 'TimeoutError' || (error as Error).name === 'AbortError') {
    return 'it did not answer in time'
  }
  return 'the connection failed'
}

const check = async (url: string): Promise<Omit<Audit, 'url' | 'checkedAt'>> => {
  const listed = new URL(url)
  const platform = platformOf(listed)
  if (platform) return { status: 'not-own', detail: platform }

  let page: Awaited<ReturnType<typeof loadPage>>
  try {
    assertAllowedUrl(listed)
    page = await loadPage(listed)
  } catch (error) {
    if (error instanceof BlockedAddressError) {
      return { status: 'unknown', detail: 'the address is not a public website' }
    }
    return { status: 'broken', detail: failure(error) }
  }

  const redirectedTo = platformOf(page.url)
  if (redirectedTo) return { status: 'not-own', detail: redirectedTo }
  // These usually mean the site turns away automated visitors
  if ([401, 403, 406, 429, 444, 503].includes(page.status)) {
    return { status: 'unknown', detail: `it refused the check (error ${page.status})` }
  }
  if (page.status >= 400) return { status: 'broken', detail: `error ${page.status}` }

  return {
    status: 'ok',
    https: page.url.protocol === 'https:',
    ...analyzeHtml(page.html),
    performance: await pageSpeed(page.url.href)
  }
}

export const auditWebsite = async (url: string, force = false) => {
  if (!force) {
    const saved = await savedAudit(url)
    if (saved) return saved
  }
  const audit: Audit = { url, checkedAt: new Date().toISOString(), ...(await check(url)) }
  await storage.set(keyFor(url), audit)
  return audit
}
