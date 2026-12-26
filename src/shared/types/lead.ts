import type { Audit } from './audit'
import type { Business } from './business'

export type LeadStatus = 'new' | 'verified' | 'contacted' | 'replied' | 'won' | 'lost' | 'rejected'

/** What you know about a lead that no search can tell you */
export interface Tracking {
  status: LeadStatus
  notes: string
  /** Quoted price, or null when none was given */
  price: number | null
  /** YYYY-MM-DD, or empty */
  contactedOn: string
  followUpOn: string
}

export interface LeadRecord extends Tracking {
  /** The business as it was last saved, so the lead outlives the search cache */
  business: Business
  updatedAt: string
}

export interface SavedLeads {
  records: LeadRecord[]
  /** Website checks for those businesses, however old, keyed by website */
  audits: Record<string, Audit>
}
