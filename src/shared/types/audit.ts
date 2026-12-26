export interface Audit {
  /** The website as listed by the source */
  url: string
  checkedAt: string
  /**
   * ok: the page loaded. broken: it did not. not-own: a directory, social or ordering page.
   * unknown: the site refused the checker, so nothing can be said.
   */
  status: 'ok' | 'broken' | 'not-own' | 'unknown'
  /** Why it is broken or unknown, or which platform a not-own page is on */
  detail?: string
  https?: boolean
  mobileViewport?: boolean
  copyrightYear?: number
  contactForm?: boolean
  booking?: boolean
  /** PageSpeed mobile performance, 0 to 100. Missing when it could not be measured. */
  performance?: number
}

export type Priority = 'high' | 'medium' | 'low'

export interface Score {
  total: number
  priority: Priority
  reasons: string[]
  /** Short names of what is wrong with the website, to count across leads */
  problems: string[]
}
