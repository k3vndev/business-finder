import type { Audit } from './audit'

export interface Business {
  /** "osm:node/123" */
  id: string
  source: 'osm' | 'google'
  name: string
  category: string
  website?: string
  social?: string
  phone?: string
  email?: string
  address?: string
  mapUrl?: string
  /** Google only */
  rating?: number
  /** Google only */
  reviewCount?: number
}

export interface BusinessSource {
  search(city: string, query: string): Promise<Business[]>
}

export interface SearchResponse {
  businesses: Business[]
  /** Full place name the city text resolved to */
  place: string
  /** ISO date of when the data was fetched from the source */
  fetchedAt: string
  /** The source did not answer, so these are older saved results */
  stale?: boolean
  /** Saved website checks for these businesses, keyed by website */
  audits?: Record<string, Audit>
}
