import type { Audit, Business, Priority, Score } from '@types'

/** Pure ranking rules from the plan: need (60), reachability (25), ability to pay (15). No network. */

const MAX_NEED = 60

const need = (business: Business, audit: Audit | undefined, currentYear: number) => {
  if (!business.website) return { points: MAX_NEED, reasons: ['No website listed'], problems: [] }
  // A website that has not been checked cannot be ranked yet
  if (!audit) return undefined
  if (audit.status === 'not-own') {
    return { points: 55, reasons: [`No site of its own, only ${audit.detail}`], problems: [] }
  }
  if (audit.status === 'broken') {
    return { points: MAX_NEED, reasons: [`Site does not load: ${audit.detail}`], problems: ['Does not load'] }
  }
  if (audit.status === 'unknown') {
    return { points: 0, reasons: [`Check by hand: ${audit.detail}`], problems: ['Check by hand'] }
  }

  const problems: [boolean, number, string, string][] = [
    [!audit.mobileViewport, 35, 'Not built for phones', 'Not built for phones'],
    [
      (audit.performance ?? 100) < 50,
      20,
      `Very slow on phones (speed ${audit.performance}/100)`,
      'Slow on phones'
    ],
    [
      (audit.performance ?? 100) >= 50 && (audit.performance ?? 100) < 70,
      8,
      `Slow on phones (speed ${audit.performance}/100)`,
      'Slow on phones'
    ],
    [!audit.https, 20, 'No secure connection (HTTPS)', 'No HTTPS'],
    [
      audit.copyrightYear !== undefined && audit.copyrightYear <= currentYear - 3,
      15,
      `Looks outdated (© ${audit.copyrightYear})`,
      'Looks outdated'
    ],
    [
      !audit.contactForm && !audit.booking,
      5,
      'No contact form or booking on the home page',
      'No form or booking'
    ]
  ]
  const found = problems.filter(([applies]) => applies)
  return {
    points: Math.min(
      MAX_NEED,
      found.reduce((sum, [, points]) => sum + points, 0)
    ),
    reasons: found.length > 0 ? found.map(([, , reason]) => reason) : ['No clear problems found'],
    problems: found.map(([, , , name]) => name)
  }
}

/** Colombian mobiles are 10 digits starting with 3 */
const hasMobile = (phone: string) =>
  phone.split(/[;,/]/).some(number => /^(?:(?:00)?57)?3\d{9}$/.test(number.replace(/\D/g, '')))

const reachability = ({ phone, email, social }: Business) => {
  if (!phone && !email)
    return { points: social ? 8 : 0, reason: social ? 'Social page only' : 'No contact listed' }
  const fromPhone = phone ? (hasMobile(phone) ? 20 : 14) : 0
  return { points: Math.min(25, fromPhone + (email ? 5 : 0)), reason: undefined }
}

const PAY: Record<string, number> = {
  hotel: 15,
  clinic: 15,
  dentist: 15,
  laboratory: 15,
  school: 15,
  college: 15,
  car: 15,
  restaurant: 10
}

export const scoreLead = (
  business: Business,
  audit?: Audit,
  currentYear = new Date().getFullYear()
): Score | undefined => {
  const needed = need(business, audit, currentYear)
  if (!needed) return undefined

  const reach = reachability(business)
  const speedNote =
    business.website && audit?.status === 'ok' && audit.performance === undefined
      ? 'Speed not measured'
      : undefined
  const total = needed.points + reach.points + (PAY[business.category] ?? 8)
  // A site with no problem found, or not checked, is not a lead to chase however easy to reach
  const priority: Priority = needed.points === 0 || total < 40 ? 'low' : total >= 70 ? 'high' : 'medium'
  return {
    total,
    priority,
    problems: needed.problems,
    reasons: [...needed.reasons, ...[reach.reason, speedNote].filter(note => note !== undefined)]
  }
}
