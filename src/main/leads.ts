import { isUntracked, STATUSES } from '@shared/statuses'
import type { Business, LeadRecord, Result, SavedLeads, Tracking } from '@types'
import { anyAudit } from './audit'
import { leadStore } from './storage'

const failed = (error: string) => ({ ok: false, error }) as const

const fields = (value: unknown): Record<string, unknown> =>
  typeof value === 'object' && value !== null ? (value as Record<string, unknown>) : {}

/** Undefined when the value is not a string that fits */
const text = (value: unknown, max: number) =>
  typeof value === 'string' && value.length <= max ? value : undefined

const webAddress = (value: unknown) => {
  const address = text(value, 2000)
  return address && /^https?:\/\//i.test(address) && URL.canParse(address) ? address : undefined
}

/** Rebuilt field by field: it is stored for good and its addresses become links */
const toBusiness = (value: unknown): Business | undefined => {
  const input = fields(value)
  const id = text(input.id, 200)
  const name = text(input.name, 500)
  const category = text(input.category, 200)
  if (!id || !name || category === undefined || (input.source !== 'osm' && input.source !== 'google')) {
    return undefined
  }

  return {
    id,
    source: input.source,
    name,
    category,
    website: webAddress(input.website),
    social: webAddress(input.social),
    mapUrl: webAddress(input.mapUrl),
    phone: text(input.phone, 500),
    email: text(input.email, 500),
    address: text(input.address, 1000)
  }
}

const DATE = /^(\d{4}-\d{2}-\d{2})?$/

const toTracking = (value: unknown): Tracking | undefined => {
  const input = fields(value)
  const status = STATUSES.find(({ id }) => id === input.status)?.id
  const notes = text(input.notes, 5000)
  const price = input.price
  const contactedOn = text(input.contactedOn, 10)
  const followUpOn = text(input.followUpOn, 10)

  const validPrice = price === null || (typeof price === 'number' && price >= 0 && price <= 1e12)
  if (!status || notes === undefined || !validPrice) return undefined
  if (contactedOn === undefined || followUpOn === undefined) return undefined
  if (!DATE.test(contactedOn) || !DATE.test(followUpOn)) return undefined

  return { status, notes, price: price as number | null, contactedOn, followUpOn }
}

export const listLeads = async (): Promise<Result<SavedLeads>> => {
  try {
    const records = leadStore.list()
    const websites = records.flatMap(({ business }) => business.website ?? [])
    const audits = await Promise.all(websites.map(anyAudit))
    return {
      ok: true,
      data: {
        records,
        audits: Object.fromEntries(audits.flatMap(audit => (audit ? [[audit.url, audit]] : [])))
      }
    }
  } catch (error) {
    console.error('Reading leads failed:', error)
    return failed('Your saved leads could not be read.')
  }
}

/** Returns the saved record, or null when nothing is left to keep */
export const saveLead = (request: unknown): Result<LeadRecord | null> => {
  const input = fields(request)
  const business = toBusiness(input.business)
  const tracking = toTracking(input.tracking)
  if (!business || !tracking) return failed('Check the price and dates, then save again.')

  try {
    if (isUntracked(tracking)) {
      leadStore.remove(business.id)
      return { ok: true, data: null }
    }
    const record = { business, ...tracking, updatedAt: new Date().toISOString() }
    leadStore.save(record)
    return { ok: true, data: record }
  } catch (error) {
    console.error('Saving a lead failed:', error)
    return failed('The lead could not be saved.')
  }
}
