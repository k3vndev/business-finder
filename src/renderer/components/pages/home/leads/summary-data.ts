import type { Priority } from '@types'
import type { Lead } from './leads-list'
import { phoneNumbers, whatsappLink } from './links'

export interface Count {
  label: string
  value: number
}

export const countPriorities = (leads: Lead[]) => {
  const counts: Record<Priority, number> = { high: 0, medium: 0, low: 0 }
  for (const { score } of leads) if (score) counts[score.priority]++
  return counts
}

/** How many websites have each problem, most common first. One site may have several. */
export const countProblems = (leads: Lead[]): Count[] => {
  const counts = new Map<string, number>()
  for (const { score } of leads) {
    for (const problem of new Set(score?.problems)) counts.set(problem, (counts.get(problem) ?? 0) + 1)
  }
  return [...counts].map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value)
}

/** The best way to reach each lead, so every lead is counted exactly once */
export const countContacts = (leads: Lead[]): Count[] => {
  const counts = { 'WhatsApp mobile': 0, 'Other phone': 0, 'Email only': 0, 'No phone or email': 0 }
  for (const { business } of leads) {
    const { phone, email } = business
    if (phone && phoneNumbers(phone).some(whatsappLink)) counts['WhatsApp mobile']++
    else if (phone) counts['Other phone']++
    else if (email) counts['Email only']++
    else counts['No phone or email']++
  }
  return Object.entries(counts).map(([label, value]) => ({ label, value }))
}
