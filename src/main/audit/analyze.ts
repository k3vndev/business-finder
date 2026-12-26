/** Reads facts from the HTML of a home page. Missing things are clues, not proof. */

const BOOKING =
  /\b(reserva(r|s|ciones)?|resérva(lo|nos)|agenda(r|miento)?\s+(tu|una|su|cita)|agendar|pide\s+(tu\s+)?cita|solicita(r)?\s+(tu\s+)?cita|ordena(r)?\s+(ahora|en\s+línea|online)|pedidos?\s+(en\s+línea|online)|domicilios?|book\s+(now|online)|order\s+(now|online))\b|calendly\.com|opentable\./i

const copyrightYear = (text: string, currentYear: number) => {
  const years: number[] = []
  const pattern =
    /(?:©|&copy;|&#169;|copyright)[^<]{0,40}?((?:19|20)\d\d)(?:\s*(?:-|–|—|&ndash;)\s*(20\d\d))?/gi
  for (const match of text.matchAll(pattern)) {
    years.push(...[match[1], match[2]].filter(Boolean).map(Number))
  }
  const valid = years.filter(year => year <= currentYear)
  return valid.length > 0 ? Math.max(...valid) : undefined
}

export const analyzeHtml = (html: string, currentYear = new Date().getFullYear()) => {
  const markup = html.replace(/<!--[\s\S]*?-->|<(script|style)\b[\s\S]*?<\/\1\s*>/gi, ' ')
  const forms = markup.match(/<form\b[\s\S]*?<\/form\s*>/gi) ?? []

  return {
    mobileViewport: /<meta\b[^>]*\bname\s*=\s*["']?viewport\b/i.test(markup),
    copyrightYear: copyrightYear(markup, currentYear),
    // A search box is a form too: a contact form asks for a message or an email
    contactForm: forms.some(form => /<textarea\b|type\s*=\s*["']?(email|tel)\b/i.test(form)),
    booking: BOOKING.test(markup)
  }
}
