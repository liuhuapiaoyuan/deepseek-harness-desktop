/** Catalog mutations for multiple Qianchuan MCP bindings. Never logs apiKey. */

import { randomBytes } from 'node:crypto'
import type { PreviewShop } from './preview.js'
import type { Binding, Shop } from './types.js'

export interface CatalogSlice {
  currentShopId: string
  shops: Shop[]
  bindings: Binding[]
}

export function maskApiKey(apiKey: string): string {
  const key = apiKey.trim()
  if (key.length <= 8) return '••••'
  return `${key.slice(0, 4)}…${key.slice(-4)}`
}

export function newBindingId(): string {
  return `b${randomBytes(8).toString('hex')}`
}

export function addBindingFromPreview(
  catalog: CatalogSlice,
  input: {
    apiKey: string
    label: string
    preview: readonly PreviewShop[]
    advertiserIds: readonly string[]
    overwrite: boolean
    now: string
  },
): { catalog: CatalogSlice, skipped: number } | undefined {
  const apiKey = input.apiKey.trim()
  if (!apiKey) return undefined
  const allow = new Set(input.advertiserIds)
  const selected = input.preview.filter(shop => allow.has(shop.advertiserId))
  if (input.preview.length > 0 && selected.length === 0) return undefined
  const existing = catalog.bindings.find(binding => binding.apiKey === apiKey)
  const bindingId = existing?.id ?? newBindingId()
  const label = input.label.trim()
    || selected[0]?.name
    || existing?.label
    || `MCP ${catalog.bindings.length + 1}`
  const binding: Binding = {
    id: bindingId,
    label,
    apiKey,
    apiKeyMasked: maskApiKey(apiKey),
    status: 'ok',
    lastValidatedAt: input.now,
    error: '',
  }
  const bindings = existing === undefined
    ? [...catalog.bindings, binding]
    : catalog.bindings.map(item => item.id === bindingId ? { ...binding, label: label || item.label } : item)
  let skipped = 0
  const shops = [...catalog.shops]
  for (const item of selected) {
    const id = `shop-${item.advertiserId}`
    const next: Shop = {
      id,
      name: item.name || item.advertiserId,
      advertiserId: item.advertiserId,
      bindingId,
      awemeId: item.awemeId,
    }
    const index = shops.findIndex(shop => shop.advertiserId === item.advertiserId)
    if (index >= 0) {
      if (!input.overwrite && shops[index]!.bindingId !== bindingId) {
        skipped += 1
        continue
      }
      shops[index] = { ...shops[index]!, ...next, id: shops[index]!.id }
      continue
    }
    shops.push(next)
  }
  const currentShopId = catalog.currentShopId.length > 0 && shops.some(shop => shop.id === catalog.currentShopId)
    ? catalog.currentShopId
    : shops[0]?.id ?? ''
  return { skipped, catalog: { currentShopId, shops, bindings } }
}

export function removeBinding(catalog: CatalogSlice, bindingId: string): CatalogSlice {
  const shops = catalog.shops.filter(shop => shop.bindingId !== bindingId)
  const currentShopId = shops.some(shop => shop.id === catalog.currentShopId)
    ? catalog.currentShopId
    : shops[0]?.id ?? ''
  return {
    currentShopId,
    shops,
    bindings: catalog.bindings.filter(binding => binding.id !== bindingId),
  }
}

export function removeShop(catalog: CatalogSlice, shopId: string): CatalogSlice {
  const shops = catalog.shops.filter(shop => shop.id !== shopId)
  const currentShopId = catalog.currentShopId === shopId
    ? shops[0]?.id ?? ''
    : catalog.currentShopId
  return { ...catalog, currentShopId, shops }
}

export function migrateLegacyCatalog(section: {
  apiKey?: string
  currentShopId?: string
  shops?: Array<Partial<Shop> & Pick<Shop, 'id' | 'name' | 'advertiserId'>>
  bindings?: Binding[]
}): Pick<CatalogSlice, 'currentShopId' | 'shops' | 'bindings'> & { apiKey: string } {
  const apiKey = typeof section.apiKey === 'string' ? section.apiKey : ''
  const currentShopId = typeof section.currentShopId === 'string' ? section.currentShopId : ''
  const shops = section.shops ?? []
  const bindings = section.bindings ?? []
  if (bindings.length > 0) {
    const fallbackId = bindings[0]!.id
    return {
      apiKey: '',
      currentShopId,
      bindings,
      shops: shops.map(shop => withBinding(shop, fallbackId)),
    }
  }
  if (apiKey.length === 0 && shops.length === 0) {
    return { apiKey: '', currentShopId, shops: [], bindings: [] }
  }
  const id = 'b-legacy'
  return {
    apiKey: '',
    currentShopId,
    bindings: [{
      id,
      label: shops[0]?.name || 'MCP 1',
      apiKey,
      apiKeyMasked: apiKey.length > 0 ? maskApiKey(apiKey) : '',
      status: 'ok',
      lastValidatedAt: '',
      error: '',
    }],
    shops: shops.map(shop => withBinding(shop, id)),
  }
}

function withBinding(
  shop: Partial<Shop> & Pick<Shop, 'id' | 'name' | 'advertiserId'>,
  fallbackId: string,
): Shop {
  return {
    id: shop.id,
    name: shop.name,
    advertiserId: shop.advertiserId,
    bindingId: typeof shop.bindingId === 'string' && shop.bindingId.length > 0 ? shop.bindingId : fallbackId,
    awemeId: typeof shop.awemeId === 'string' ? shop.awemeId : '',
  }
}
