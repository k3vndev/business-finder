import type { Audit, Business, SearchResponse } from '@types'
import { useEffect, useState } from 'react'

const PARALLEL = 2

/** Checks, a couple at a time, every website that has no saved result */
export const useAudits = (data: Pick<SearchResponse, 'businesses' | 'audits'> | undefined) => {
  const [audits, setAudits] = useState<Record<string, Audit>>({})
  const [pending, setPending] = useState<string[]>([])
  const [failed, setFailed] = useState(0)

  const check = async (url: string, force: boolean, signal?: AbortSignal) => {
    try {
      const result = await window.api.audit({ url, force })
      // The check still finishes and is saved, but it no longer belongs on screen
      if (signal?.aborted) return
      if (!result.ok) throw new Error(result.error)
      setAudits(current => ({ ...current, [url]: result.data }))
    } catch {
      if (signal?.aborted) return
      setFailed(count => count + 1)
    }
    setPending(current => current.filter(other => other !== url))
  }

  useEffect(() => {
    const controller = new AbortController()
    const saved = data?.audits ?? {}
    const queue = [...new Set(data?.businesses.flatMap(business => business.website ?? []))].filter(
      url => !saved[url]
    )
    setAudits(current => ({ ...current, ...saved }))
    setPending([...queue])
    setFailed(0)

    const worker = async () => {
      for (let url = queue.shift(); url && !controller.signal.aborted; url = queue.shift()) {
        await check(url, false, controller.signal)
      }
    }
    for (let i = 0; i < PARALLEL; i++) worker()

    // A new search stops the checks of the old one
    return () => controller.abort()
  }, [data])

  const recheck = ({ website }: Business) => {
    if (!website || pending.includes(website)) return
    setPending(current => [...current, website])
    check(website, true)
  }

  return { audits, pending, failed, recheck }
}
