/** Client contract for the Qianchuan shops settings namespace. */

export const QIANCHUAN_SETTINGS_NAMESPACE = 'qianchuan'

export interface BoundQianchuanShop {
  readonly id: string
  readonly name: string
  readonly advertiserId: string
  readonly bindingId: string
  readonly awemeId: string
}

export interface PublicQianchuanBinding {
  readonly id: string
  readonly label: string
  readonly apiKeyMasked: string
  readonly status: 'ok' | 'error'
  readonly lastValidatedAt: string
  readonly error: string
}

export interface QianchuanPreviewShop {
  readonly advertiserId: string
  readonly name: string
  readonly awemeId: string
}

export type QianchuanPreviewStatus = 'idle' | 'loading' | 'ready' | 'error'

export interface QianchuanShopSettings {
  readonly currentShopId: string
  readonly shops: readonly BoundQianchuanShop[]
  readonly bindings: readonly PublicQianchuanBinding[]
  readonly previewNonce: number
  readonly previewShops: readonly QianchuanPreviewShop[]
  readonly previewStatus: QianchuanPreviewStatus
  readonly previewError: string
  readonly bindNonce: number
  readonly bindStatus: QianchuanPreviewStatus
  readonly bindError: string
  readonly removeBindingNonce: number
}

export type QianchuanShopsStatus = 'loading' | 'ready' | 'unavailable'

export interface QianchuanShopsView {
  readonly status: QianchuanShopsStatus
  readonly writable: boolean
  readonly currentShopId: string
  readonly shops: readonly BoundQianchuanShop[]
  readonly bindings: readonly PublicQianchuanBinding[]
  readonly previewNonce: number
  readonly previewShops: readonly QianchuanPreviewShop[]
  readonly previewStatus: QianchuanPreviewStatus
  readonly previewError: string
  readonly bindNonce: number
  readonly bindStatus: QianchuanPreviewStatus
  readonly bindError: string
  readonly removeBindingNonce: number
}

export interface QianchuanShopScope {
  getSnapshot(): QianchuanShopsView
  subscribe(listener: () => void): () => void
}

/** Host settings-scope fields the shops page needs; keeps Client free of Host types. */
export interface ShopSettingsHost {
  getSnapshot(): {
    readonly status: QianchuanShopsStatus
    readonly writable: boolean
    readonly value: QianchuanShopSettings | undefined
  }
  subscribe(listener: () => void): () => void
}

export const EMPTY_QIANCHUAN_SHOP_SETTINGS: QianchuanShopSettings = {
  currentShopId: '',
  shops: [],
  bindings: [],
  previewNonce: 0,
  previewShops: [],
  previewStatus: 'idle',
  previewError: '',
  bindNonce: 0,
  bindStatus: 'idle',
  bindError: '',
  removeBindingNonce: 0,
}

export function emptyQianchuanShopsView(status: QianchuanShopsStatus = 'unavailable'): QianchuanShopsView {
  return {
    status,
    writable: false,
    currentShopId: '',
    shops: [],
    bindings: [],
    previewNonce: 0,
    previewShops: [],
    previewStatus: 'idle',
    previewError: '',
    bindNonce: 0,
    bindStatus: 'idle',
    bindError: '',
    removeBindingNonce: 0,
  }
}

export function isQianchuanCatalogEmpty(view: Pick<QianchuanShopsView, 'shops' | 'bindings'>): boolean {
  return view.shops.length === 0 && view.bindings.length === 0
}

/** Accept a bare Access-Token or an official MCP URL that embeds API_KEY. */
export function extractApiKey(raw: string): string {
  const trimmed = raw.trim()
  if (!trimmed) return ''
  try {
    if (/^https?:\/\//i.test(trimmed)) {
      const url = new URL(trimmed)
      const fromQuery = url.searchParams.get('API_KEY') ?? url.searchParams.get('api_key')
      if (fromQuery?.trim()) return fromQuery.trim()
    }
  } catch {
    // Fall through to the raw token.
  }
  return trimmed
}

export function decodeQianchuanShopSettings(section: unknown): QianchuanShopSettings | undefined {
  if (typeof section !== 'object' || section === null || !('shops' in section) || !Array.isArray(section.shops)) {
    return undefined
  }
  const shops = section.shops.flatMap(item => {
    const shop = decodeShop(item)
    return shop === undefined ? [] : [shop]
  })
  const currentShopId = 'currentShopId' in section && typeof section.currentShopId === 'string'
    ? section.currentShopId
    : ''
  return {
    currentShopId,
    shops,
    bindings: bindingsField(section),
    previewNonce: numberField(section, 'previewNonce'),
    previewShops: previewShopsField(section),
    previewStatus: previewStatusField(section, 'previewStatus'),
    previewError: stringField(section, 'previewError'),
    bindNonce: numberField(section, 'bindNonce'),
    bindStatus: previewStatusField(section, 'bindStatus'),
    bindError: stringField(section, 'bindError'),
    removeBindingNonce: numberField(section, 'removeBindingNonce'),
  }
}

export function viewFromShopSettings(
  status: QianchuanShopsStatus,
  writable: boolean,
  value: QianchuanShopSettings | undefined,
): QianchuanShopsView {
  return {
    status,
    writable,
    currentShopId: value?.currentShopId ?? '',
    shops: value?.shops ?? [],
    bindings: value?.bindings ?? [],
    previewNonce: value?.previewNonce ?? 0,
    previewShops: value?.previewShops ?? [],
    previewStatus: value?.previewStatus ?? 'idle',
    previewError: value?.previewError ?? '',
    bindNonce: value?.bindNonce ?? 0,
    bindStatus: value?.bindStatus ?? 'idle',
    bindError: value?.bindError ?? '',
    removeBindingNonce: value?.removeBindingNonce ?? 0,
  }
}

/**
 * Mirror a Host settings scope as a shops view. React 18's
 * `useSyncExternalStore` requires `getSnapshot` to return the same object
 * while the Host snapshot identity is unchanged; allocating a view every
 * call infinite-loops and the settings shell swallows that as a blank pane.
 */
export function shopScopeFromHost(host: ShopSettingsHost): QianchuanShopScope {
  let cachedHost = host.getSnapshot()
  let cachedView = viewFromShopSettings(cachedHost.status, cachedHost.writable, cachedHost.value)
  return {
    getSnapshot() {
      const snapshot = host.getSnapshot()
      if (snapshot === cachedHost) return cachedView
      cachedHost = snapshot
      cachedView = viewFromShopSettings(snapshot.status, snapshot.writable, snapshot.value)
      return cachedView
    },
    subscribe: listener => host.subscribe(listener),
  }
}

export function selectShopSettings(
  current: QianchuanShopSettings,
  id: string,
): QianchuanShopSettings | undefined {
  if (!current.shops.some(shop => shop.id === id)) return undefined
  return { ...current, currentShopId: id }
}

export function unbindShopSettings(
  current: QianchuanShopSettings,
  id: string,
): QianchuanShopSettings {
  const shops = current.shops.filter(shop => shop.id !== id)
  const currentShopId = current.currentShopId === id
    ? shops[0]?.id ?? ''
    : current.currentShopId
  return { ...current, currentShopId, shops }
}

export type ShopWriteField =
  | 'currentShopId'
  | 'shops'
  | 'draftApiKey'
  | 'draftLabel'
  | 'previewNonce'
  | 'previewShops'
  | 'previewStatus'
  | 'previewError'
  | 'bindNonce'
  | 'bindAdvertiserIds'
  | 'bindOverwrite'
  | 'bindStatus'
  | 'bindError'
  | 'removeBindingNonce'
  | 'removeBindingId'

export function planPreviewWrites(
  current: QianchuanShopSettings,
  rawKey: string,
  label = '',
): Array<{ field: ShopWriteField, value: unknown }> | undefined {
  const apiKey = extractApiKey(rawKey)
  if (!apiKey) return undefined
  return [
    { field: 'draftApiKey', value: apiKey },
    { field: 'draftLabel', value: label.trim() },
    { field: 'previewStatus', value: 'loading' },
    { field: 'previewError', value: '' },
    { field: 'previewShops', value: [] },
    { field: 'previewNonce', value: current.previewNonce + 1 },
  ]
}

export function planBindWrites(
  current: QianchuanShopSettings,
  advertiserIds: readonly string[],
  overwrite: boolean,
): Array<{ field: ShopWriteField, value: unknown }> | undefined {
  if (current.previewShops.length > 0 && advertiserIds.length === 0) return undefined
  return [
    { field: 'bindAdvertiserIds', value: [...advertiserIds] },
    { field: 'bindOverwrite', value: overwrite },
    { field: 'bindStatus', value: 'loading' },
    { field: 'bindError', value: '' },
    { field: 'bindNonce', value: current.bindNonce + 1 },
  ]
}

export function planRemoveBindingWrites(
  current: QianchuanShopSettings,
  bindingId: string,
): Array<{ field: ShopWriteField, value: unknown }> | undefined {
  if (!current.bindings.some(binding => binding.id === bindingId)) return undefined
  return [
    { field: 'removeBindingId', value: bindingId },
    { field: 'removeBindingNonce', value: current.removeBindingNonce + 1 },
  ]
}

export function planShopWrites(
  prev: QianchuanShopSettings,
  next: QianchuanShopSettings,
): Array<{ field: ShopWriteField, value: unknown }> {
  const currentChanged = prev.currentShopId !== next.currentShopId
  const shopsChanged = JSON.stringify(prev.shops) !== JSON.stringify(next.shops)
  const removingCurrent = shopsChanged
    && prev.currentShopId.length > 0
    && !next.shops.some(shop => shop.id === prev.currentShopId)
  const writes: Array<{ field: ShopWriteField, value: unknown }> = []
  if (removingCurrent && currentChanged) {
    writes.push({ field: 'currentShopId', value: next.currentShopId })
    writes.push({ field: 'shops', value: next.shops })
  } else {
    if (shopsChanged) writes.push({ field: 'shops', value: next.shops })
    if (currentChanged) writes.push({ field: 'currentShopId', value: next.currentShopId })
  }
  return writes
}

function decodeShop(raw: unknown): BoundQianchuanShop | undefined {
  if (typeof raw !== 'object' || raw === null) return undefined
  if (!('id' in raw) || !('name' in raw) || !('advertiserId' in raw)) return undefined
  if (typeof raw.id !== 'string' || raw.id.length === 0) return undefined
  if (typeof raw.name !== 'string' || typeof raw.advertiserId !== 'string') return undefined
  return {
    id: raw.id,
    name: raw.name,
    advertiserId: raw.advertiserId,
    bindingId: 'bindingId' in raw && typeof raw.bindingId === 'string' ? raw.bindingId : '',
    awemeId: 'awemeId' in raw && typeof raw.awemeId === 'string' ? raw.awemeId : '',
  }
}

function bindingsField(section: object): PublicQianchuanBinding[] {
  if (!('bindings' in section) || !Array.isArray(section.bindings)) return []
  return section.bindings.flatMap(item => {
    if (typeof item !== 'object' || item === null) return []
    if (!('id' in item) || typeof item.id !== 'string' || item.id.length === 0) return []
    return [{
      id: item.id,
      label: stringField(item, 'label') || item.id,
      apiKeyMasked: stringField(item, 'apiKeyMasked'),
      status: 'status' in item && item.status === 'error' ? 'error' : 'ok',
      lastValidatedAt: stringField(item, 'lastValidatedAt'),
      error: stringField(item, 'error'),
    }]
  })
}

function previewShopsField(section: object): QianchuanPreviewShop[] {
  if (!('previewShops' in section) || !Array.isArray(section.previewShops)) return []
  return section.previewShops.flatMap(item => {
    if (typeof item !== 'object' || item === null) return []
    if (!('advertiserId' in item) || !('name' in item)) return []
    if (typeof item.advertiserId !== 'string' || typeof item.name !== 'string') return []
    const awemeId = 'awemeId' in item && typeof item.awemeId === 'string' ? item.awemeId : ''
    return [{ advertiserId: item.advertiserId, name: item.name, awemeId }]
  })
}

function previewStatusField(section: object, key: 'previewStatus' | 'bindStatus'): QianchuanPreviewStatus {
  if (!(key in section)) return 'idle'
  const value = (section as Record<string, unknown>)[key]
  if (value === 'loading' || value === 'ready' || value === 'error') return value
  return 'idle'
}

function numberField(section: object, key: string): number {
  if (!(key in section)) return 0
  const value = (section as Record<string, unknown>)[key]
  return typeof value === 'number' && Number.isFinite(value) ? value : 0
}

function stringField(section: object, key: string): string {
  if (!(key in section)) return ''
  const value = (section as Record<string, unknown>)[key]
  return typeof value === 'string' ? value : ''
}
