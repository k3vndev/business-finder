/** Hosts where a business has a page, not a website of its own */
const PLATFORMS: [name: string, host: RegExp][] = [
  ['Facebook', /(^|\.)(facebook\.com|fb\.com|fb\.me)$/],
  ['Instagram', /(^|\.)instagram\.com$/],
  ['WhatsApp', /(^|\.)(wa\.me|whatsapp\.com|wa\.link)$/],
  ['TikTok', /(^|\.)tiktok\.com$/],
  ['YouTube', /(^|\.)(youtube\.com|youtu\.be)$/],
  ['X', /(^|\.)(twitter\.com|x\.com)$/],
  ['a link page', /(^|\.)(linktr\.ee|beacons\.ai|bio\.link)$/],
  ['Tripadvisor', /(^|\.)tripadvisor\.[a-z.]+$/],
  ['Booking.com', /(^|\.)booking\.com$/],
  [
    'a travel site',
    /(^|\.)(expedia\.[a-z.]+|hoteles\.com|hotels\.com|despegar\.com(\.co)?|agoda\.com|airbnb\.[a-z.]+)$/
  ],
  [
    'a directory',
    /(^|\.)(directorio[a-z-]*\.[a-z.]+|paginasamarillas\.[a-z.]+|cylex\.[a-z.]+|foursquare\.com|yelp\.com|doctoralia\.[a-z.]+)$/
  ],
  [
    'an ordering platform',
    /(^|\.)(rappi\.com(\.co)?|didi-food\.com|ubereats\.com|ifood\.com\.co|domicilios\.com)$/
  ],
  ['Google', /(^|\.)(business\.site|goo\.gl|g\.page|google\.com(\.co)?)$/]
]

export const platformOf = (url: URL) =>
  // sites.google.com pages are built by the business itself
  url.hostname === 'sites.google.com'
    ? undefined
    : PLATFORMS.find(([, host]) => host.test(url.hostname.toLowerCase()))?.[0]
