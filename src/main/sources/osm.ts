import { setTimeout as sleep } from 'node:timers/promises'
import { CATEGORIES } from '@shared/categories'
import type { Business, BusinessSource, SearchResponse } from '@types'
import { storage } from '../storage'
import { type OsmElement, toBusiness } from './osm-element'

const USER_AGENT = 'business-finder/0.1'
const NOMINATIM_URL = 'https://nominatim.openstreetmap.org/search'
// Public Overpass servers, tried in order (the main one is often overloaded)
const OVERPASS_URLS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.private.coffee/api/interpreter',
  // Run by VK, a Russian company. It only receives the search query.
  'https://maps.mail.ru/osm/tools/overpass/api/interpreter'
]

const CITY_TIMEOUT = 12_000
/** A busy but working server can take well over 10 seconds */
const SERVER_TIMEOUT = 30_000
/** Head start each server gets before the next one is also asked */
const NEXT_SERVER_DELAY = 3000
/** The longest a search may wait for the map servers */
const SEARCH_BUDGET = 40_000
/** Waits before each new round through the servers */
const ROUNDS = [0, 3000, 6000]
const CACHE_TIME = 24 * 60 * 60 * 1000
/** Tags that mark an element as a business when searching by name, so streets and parks are left out */
const BUSINESS_KEYS = ['amenity', 'shop', 'office', 'tourism', 'leisure', 'healthcare', 'craft']

/** An error whose message is safe and useful to show on screen */
export class SourceError extends Error {}

export const normalize = (text: string) =>
  text.trim().replace(/\s+/g, ' ').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

const fetchJson = async <T>(url: string, init?: RequestInit) => {
  const response = await fetch(url, {
    ...init,
    headers: { 'User-Agent': USER_AGENT, 'Accept-Language': 'es' },
    signal: init?.signal ?? AbortSignal.timeout(CITY_TIMEOUT)
  })
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  return (await response.json()) as T
}

const findCity = async (city: string) => {
  const key = `city:${normalize(city)}`
  const saved = await storage.get<{ areaId: number; place: string }>(key)
  if (saved) return saved

  const params = new URLSearchParams({ q: city, format: 'jsonv2', limit: '10' })
  const places = await fetchJson<{ osm_type: string; osm_id: number; display_name: string }[]>(
    `${NOMINATIM_URL}?${params}`
  ).catch(() => {
    throw new SourceError('The city lookup service did not answer. Wait a minute and try again.')
  })
  // Only boundaries (relations) can be searched inside
  const found = places.find(place => place.osm_type === 'relation')
  if (!found) throw new SourceError(`No city boundary found for "${city}". Try "City, Country".`)

  const result = { areaId: 3_600_000_000 + Number(found.osm_id), place: String(found.display_name) }
  await storage.set(key, result)
  return result
}

const ACCENTS: Record<string, string> = {
  a: '(a|á|Á)',
  e: '(e|é|É)',
  i: '(i|í|Í)',
  o: '(o|ó|Ó)',
  u: '(u|ú|ü|Ú)',
  n: '(n|ñ|Ñ)'
}

/** Accent-insensitive regex for the keyword, escaped for use inside an Overpass string */
const namePattern = (keyword: string) =>
  [...normalize(keyword)]
    .map(char => ACCENTS[char] ?? char.replace(/[.*+?^${}()|[\]\\]/, '\\$&'))
    .join('')
    .replace(/\\/g, '\\\\')
    .replace(/"/g, '\\"')

export const buildQuery = (areaId: number, keyword: string) => {
  const word = normalize(keyword)
  const category = CATEGORIES.find(c => c.id === word || c.aliases.includes(word))
  const filters = (category?.tags ?? []).map(([key, value]) => `["${key}"="${value}"]`)

  // Elements whose name matches, found once and then narrowed to business tags
  let named = ''

  // A category shortcut is exactly its tags; anything typed also matches names
  if (category?.id !== word) {
    named = `nwr["name"~"${namePattern(word)}",i](area.city)->.named;`
    // Business types named like the keyword, e.g. "bakery" or "car repair"
    const type = word.replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '')
    if (type) filters.push(...BUSINESS_KEYS.map(key => `["${key}"="${type}"]`))
  }

  const parts = [
    ...filters.map(filter => `nwr${filter}(area.city);`),
    ...(named ? BUSINESS_KEYS.map(key => `nwr.named["${key}"];`) : [])
  ].join('')
  return `[out:json][timeout:25];area(${areaId})->.city;${named}(${parts});out center tags;`
}

/** Asks the servers one after another without waiting for slow ones: the first good answer wins */
const askServers = async (query: string, deadline: AbortSignal): Promise<OsmElement[]> => {
  const answered = new AbortController()
  const signal = AbortSignal.any([answered.signal, deadline])

  const attempts = OVERPASS_URLS.map(async (url, index) => {
    await sleep(index * NEXT_SERVER_DELAY, undefined, { signal })
    try {
      const result = await fetchJson<{ elements: OsmElement[]; remark?: string }>(url, {
        method: 'POST',
        body: new URLSearchParams({ data: query }),
        signal: AbortSignal.any([signal, AbortSignal.timeout(SERVER_TIMEOUT)])
      })
      // A "remark" means the server gave up partway: the list would be incomplete
      if (result.remark) throw new Error(result.remark)
      return result.elements
    } catch (error) {
      // Cancelled because another server answered first: not a failure
      if (!answered.signal.aborted) {
        console.warn(`${new URL(url).host} failed:`, error instanceof Error ? error.message : error)
      }
      throw error
    }
  })

  try {
    return await Promise.any(attempts)
  } finally {
    answered.abort()
  }
}

const queryOverpass = async (query: string): Promise<OsmElement[]> => {
  const deadline = AbortSignal.timeout(SEARCH_BUDGET)

  // Busy servers often answer a few seconds later, so go through the list more than once
  for (const wait of ROUNDS) {
    try {
      await sleep(wait, undefined, { signal: deadline })
      return await askServers(query, deadline)
    } catch {
      if (deadline.aborted) break
    }
  }
  throw new SourceError('All map servers are busy. Wait a few minutes and try again.')
}

export const searchOsm = async (city: string, query: string, fresh = false): Promise<SearchResponse> => {
  const key = `search:${normalize(city)}:${normalize(query)}`
  const saved = await storage.get<SearchResponse>(key)
  if (!fresh && saved && Date.now() - Date.parse(saved.fetchedAt) < CACHE_TIME) return saved

  const { areaId, place } = await findCity(city)
  let elements: OsmElement[]
  try {
    elements = await queryOverpass(buildQuery(areaId, query))
  } catch (error) {
    // Older results are more useful than none
    if (saved && error instanceof SourceError) return { ...saved, stale: true }
    throw error
  }
  const businesses = elements
    .map(toBusiness)
    .filter((business): business is Business => business !== null)
    .sort((a, b) => a.name.localeCompare(b.name, 'es'))

  const result = { businesses, place, fetchedAt: new Date().toISOString() }
  await storage.set(key, result)
  return result
}

export const osmSource: BusinessSource = {
  search: async (city, query) => (await searchOsm(city, query)).businesses
}
