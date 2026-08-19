/** Discover advertiser shops for a pasted Qianchuan grant. Never logs the key. */

import { OFFICIAL_TOOLS } from './catalog.js'
import { extractApiKey } from './extract-key.js'
import { DEMO_SHOPS, isMockApiKey, type Shop } from './types.js'

export interface PreviewShop {
  readonly advertiserId: string
  readonly name: string
  readonly awemeId: string
}

const ADVERTISER_GET = OFFICIAL_TOOLS.find(tool => tool.name === 'oauth2_advertiser_get')

const ID_KEYS = ['advertiser_id', 'advertiserId', 'account_id', 'accountId']
const NAME_KEYS = ['advertiser_name', 'advertiserName', 'account_name', 'accountName', 'name']
const AWEME_KEYS = ['aweme_id', 'awemeId', 'aweme_show_id', 'douyin_id']

export function demoPreviewShops(): PreviewShop[] {
  return DEMO_SHOPS.map(shop => previewFromBound(shop))
}

export function previewFromBound(shop: Shop): PreviewShop {
  return {
    advertiserId: shop.advertiserId,
    name: shop.name,
    awemeId: shop.awemeId,
  }
}

export function shopsFromUnknown(value: unknown): PreviewShop[] {
  const found = new Map<string, PreviewShop>()
  walk(value, found, 0)
  return [...found.values()]
}

/**
 * List advertisers authorized to one Access-Token.
 * `test` returns the local demo roster without touching the network.
 */
export async function previewShopsFromKey(
  input: { apiKey: string, baseUrl: string },
  fetchImpl: typeof fetch = fetch,
): Promise<PreviewShop[]> {
  const apiKey = extractApiKey(input.apiKey)
  if (!apiKey) throw new Error('apiKey is required.')
  if (isMockApiKey(apiKey)) return demoPreviewShops()
  if (ADVERTISER_GET === undefined) throw new Error('Could not reach Qianchuan.')
  const url = new URL(ADVERTISER_GET.path, input.baseUrl)
  const response = await fetchImpl(url, {
    method: ADVERTISER_GET.method,
    headers: { 'Access-Token': apiKey },
  })
  if (!response.ok) throw new Error(`Qianchuan API HTTP ${response.status}`)
  return shopsFromUnknown(await response.json())
}

function pickString(record: Record<string, unknown>, keys: readonly string[]): string {
  for (const key of keys) {
    const value = record[key]
    if (typeof value === 'number' && Number.isFinite(value)) return String(Math.trunc(value))
    if (typeof value === 'string' && value.trim()) return value.trim()
  }
  return ''
}

function walk(value: unknown, out: Map<string, PreviewShop>, depth: number): void {
  if (depth > 8 || value == null) return
  if (Array.isArray(value)) {
    for (const item of value) walk(item, out, depth + 1)
    return
  }
  if (typeof value !== 'object') return
  const record = value as Record<string, unknown>
  const advertiserId = pickString(record, ID_KEYS)
  if (advertiserId) {
    const prev = out.get(advertiserId)
    out.set(advertiserId, {
      advertiserId,
      name: pickString(record, NAME_KEYS) || prev?.name || advertiserId,
      awemeId: pickString(record, AWEME_KEYS) || prev?.awemeId || '',
    })
  }
  for (const nested of Object.values(record)) walk(nested, out, depth + 1)
}
