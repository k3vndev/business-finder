import { pageSpeedKey } from '../settings'

const ENDPOINT = 'https://www.googleapis.com/pagespeedonline/v5/runPagespeed'

interface Report {
  lighthouseResult?: { categories?: { performance?: { score?: unknown } } }
}

/** Mobile performance from 0 to 100, or undefined when Google could not measure it */
export const pageSpeed = async (url: string) => {
  const params = new URLSearchParams({ url, strategy: 'mobile', category: 'performance' })
  const key = pageSpeedKey()
  if (key) params.set('key', key)

  try {
    const response = await fetch(`${ENDPOINT}?${params}`, {
      signal: AbortSignal.timeout(35_000)
    })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    const report = (await response.json()) as Report
    const score = report.lighthouseResult?.categories?.performance?.score
    return typeof score === 'number' ? Math.round(score * 100) : undefined
  } catch (error) {
    console.warn('PageSpeed failed:', error instanceof Error ? error.message : error)
    return undefined
  }
}
