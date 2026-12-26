/** OSM may list several numbers separated by ";" */
export const phoneNumbers = (phone: string) =>
  phone
    .split(/[;,/]/)
    .map(number => number.trim())
    .filter(Boolean)

export const telLink = (number: string) => `tel:${number.replace(/[^+\d]/g, '')}`

/** Colombian mobiles are 10 digits starting with 3; only those get a WhatsApp link */
export const whatsappLink = (number: string) => {
  const digits = number.replace(/\D/g, '').replace(/^(00)?57(?=3\d{9}$)/, '')
  return /^3\d{9}$/.test(digits) ? `https://wa.me/57${digits}` : undefined
}

export const siteLabel = (url: string) => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')
