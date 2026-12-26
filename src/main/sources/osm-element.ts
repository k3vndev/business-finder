import type { Business } from '@types'

export interface OsmElement {
  type: 'node' | 'way' | 'relation'
  id: number
  tags?: Record<string, string>
}

const SOCIAL_HOSTS = /(^|\.)(facebook\.com|fb\.com|instagram\.com)$/i
const PUBLIC_SCHOOL =
  /\b(distrital|departamental|i\.?\s?e\.?\s?d\.?|sena)(\s|$)|instituci[oó]n educativa (distrital|departamental|municipal)/i

const firstTag = (tags: Record<string, string>, ...keys: string[]) =>
  keys.map(key => tags[key]?.trim()).find(Boolean)

/** Tag values are written by anyone: only http(s) addresses may become links */
const toUrl = (value: string | undefined) => {
  if (!value) return undefined
  const first = value.split(';')[0].trim()
  try {
    const url = new URL(/^[a-z][a-z0-9+.-]*:/i.test(first) ? first : `https://${first}`)
    return /^https?:$/.test(url.protocol) && url.hostname.includes('.') ? url : undefined
  } catch {
    return undefined
  }
}

const toSocialUrl = (tags: Record<string, string>) => {
  const facebook = firstTag(tags, 'contact:facebook', 'facebook')
  const instagram = firstTag(tags, 'contact:instagram', 'instagram')
  const value = facebook ?? instagram
  if (!value) return undefined
  // Some entries hold only the account name
  const isHandle = !value.includes('/') && !/\.com/i.test(value)
  const host = facebook ? 'facebook.com' : 'instagram.com'
  return toUrl(isHandle ? `https://${host}/${value.replace(/^@/, '')}` : value)?.href
}

const isPublicSchool = (tags: Record<string, string>) =>
  /^(school|college)$/.test(tags.amenity ?? '') &&
  (/^(public|government)$/.test(tags['operator:type'] ?? '') || PUBLIC_SCHOOL.test(tags.name ?? ''))

const categoryOf = (tags: Record<string, string>) => {
  const value = firstTag(tags, 'amenity', 'shop', 'tourism', 'healthcare', 'office', 'leisure', 'craft')
  return value && value !== 'yes' ? value.replace(/_/g, ' ') : 'business'
}

/** Returns null for entries that are not usable leads: unnamed ones and public schools */
export const toBusiness = (element: OsmElement): Business | null => {
  const tags = element.tags ?? {}
  if (!tags.name || isPublicSchool(tags)) return null

  let website = toUrl(firstTag(tags, 'website', 'contact:website', 'url'))
  let social = toSocialUrl(tags)
  // A social page in the website field is not a website
  if (website && SOCIAL_HOSTS.test(website.hostname)) {
    social ??= website.href
    website = undefined
  }

  const street = [tags['addr:street'], tags['addr:housenumber']].filter(Boolean).join(' ')

  return {
    id: `osm:${element.type}/${element.id}`,
    source: 'osm',
    name: tags.name,
    category: categoryOf(tags),
    website: website?.href,
    social,
    phone: firstTag(tags, 'phone', 'contact:phone', 'contact:mobile', 'mobile', 'contact:whatsapp'),
    email: firstTag(tags, 'email', 'contact:email'),
    address: [street, tags['addr:suburb']].filter(Boolean).join(', ') || undefined,
    mapUrl: `https://www.openstreetmap.org/${element.type}/${element.id}`
  }
}
