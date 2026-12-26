import { lookup } from 'node:dns'
import http from 'node:http'
import https from 'node:https'
import { BlockList, isIP, type LookupFunction } from 'node:net'
import { brotliDecompressSync, gunzipSync, inflateSync } from 'node:zlib'

/**
 * Fetches pages from addresses anyone may have written into the map, so it must never reach
 * this machine or a private network.
 */

const MAX_BYTES = 1_500_000
const MAX_REDIRECTS = 5

const blocked = new BlockList()
for (const [address, prefix] of [
  ['0.0.0.0', 8],
  ['10.0.0.0', 8],
  ['100.64.0.0', 10],
  ['127.0.0.0', 8],
  ['169.254.0.0', 16],
  ['172.16.0.0', 12],
  ['192.0.0.0', 24],
  ['192.0.2.0', 24],
  ['192.88.99.0', 24],
  ['192.168.0.0', 16],
  ['198.18.0.0', 15],
  ['198.51.100.0', 24],
  ['203.0.113.0', 24],
  ['224.0.0.0', 3]
] as const) {
  blocked.addSubnet(address, prefix, 'ipv4')
}

// For IPv6 only public unicast addresses are allowed, minus the ranges that wrap IPv4 or are reserved
const publicV6 = new BlockList()
publicV6.addSubnet('2000::', 3, 'ipv6')
const reservedV6 = new BlockList()
reservedV6.addSubnet('2001::', 23, 'ipv6')
reservedV6.addSubnet('2001:db8::', 32, 'ipv6')
reservedV6.addSubnet('2002::', 16, 'ipv6')

export const isPublicAddress = (address: string) => {
  const version = isIP(address)
  if (version === 4) return !blocked.check(address, 'ipv4')
  if (version === 6) return publicV6.check(address, 'ipv6') && !reservedV6.check(address, 'ipv6')
  return false
}

export class BlockedAddressError extends Error {}

/** Checks the very address the socket connects to, so DNS cannot change between check and use */
const publicLookup: LookupFunction = (hostname, options, callback) => {
  lookup(hostname, { ...options, all: true }, (error, addresses) => {
    if (error) return callback(error, '')
    if (addresses.length === 0 || !addresses.every(({ address }) => isPublicAddress(address))) {
      return callback(new BlockedAddressError('Not a public address'), '')
    }
    if (options.all) return callback(null, addresses)
    callback(null, addresses[0].address, addresses[0].family)
  })
}

export const assertAllowedUrl = (url: URL) => {
  const host = url.hostname.replace(/^\[|\]$/g, '')
  const allowed =
    /^https?:$/.test(url.protocol) &&
    url.port === '' &&
    !url.username &&
    !url.password &&
    // IP literals skip DNS lookup, so they are checked here
    (isIP(host) ? isPublicAddress(host) : host.includes('.'))
  if (!allowed) throw new BlockedAddressError('Not a public web address')
}

const decode = (body: Buffer, encoding: string | undefined) => {
  const options = { maxOutputLength: MAX_BYTES * 4 }
  if (encoding === 'gzip') return gunzipSync(body, options)
  if (encoding === 'br') return brotliDecompressSync(body, options)
  if (encoding === 'deflate') return inflateSync(body, options)
  return body
}

interface RawResponse {
  status: number
  location?: string
  html: string
}

const request = (url: URL, signal: AbortSignal) =>
  new Promise<RawResponse>((resolve, reject) => {
    const client = url.protocol === 'https:' ? https : http
    const req = client.get(
      url,
      {
        lookup: publicLookup,
        signal,
        agent: false,
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; business-finder/0.1)',
          Accept: 'text/html,application/xhtml+xml',
          'Accept-Encoding': 'identity',
          'Accept-Language': 'es'
        }
      },
      response => {
        const chunks: Buffer[] = []
        let size = 0
        const finish = () => {
          try {
            const encoding = response.headers['content-encoding']
            const body = Buffer.concat(chunks)
            resolve({
              status: response.statusCode ?? 0,
              location: response.headers.location,
              html: decode(body, encoding).toString('utf8')
            })
          } catch (error) {
            reject(error)
          }
        }
        response.on('data', (chunk: Buffer) => {
          chunks.push(chunk)
          size += chunk.length
          if (size < MAX_BYTES) return
          // Enough to judge the page
          finish()
          req.destroy()
        })
        response.on('end', finish)
        response.on('error', reject)
      }
    )
    req.on('error', reject)
  })

/** Follows redirects itself, so every hop is checked */
export const safeFetch = async (start: URL, timeout: number) => {
  const signal = AbortSignal.timeout(timeout)
  let url = start

  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    assertAllowedUrl(url)
    const response = await request(url, signal)
    if (response.status < 300 || response.status >= 400 || !response.location) return { ...response, url }
    url = new URL(response.location, url)
  }
  throw new Error('Too many redirects')
}
