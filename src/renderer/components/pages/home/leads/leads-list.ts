import { scoreLead } from '@shared/scoring'
import type { Audit, Business, Priority, Score } from '@types'

export interface Lead {
  business: Business
  audit?: Audit
  /** Missing until the website has been checked */
  score?: Score
}

export type Tab = 'redesign' | 'new'
export type PriorityFilter = Priority | 'all'

export const toLeads = (businesses: Business[], audits: Record<string, Audit>): Lead[] =>
  businesses
    .map(business => {
      const audit = business.website ? audits[business.website] : undefined
      return { business, audit, score: scoreLead(business, audit) }
    })
    // Best leads first, unchecked ones last
    .sort((a, b) => (b.score?.total ?? -1) - (a.score?.total ?? -1))

/** A business whose only "website" is a platform page needs a new one, not a redesign */
export const tabOf = ({ business, audit }: Lead): Tab =>
  business.website && audit?.status !== 'not-own' ? 'redesign' : 'new'
