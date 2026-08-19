/** Local multi-shop persistence for Qianchuan advertiser accounts. */

import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import {
  fromShopState,
  toShopState,
  type ShopSettingsHandle,
} from './shop-settings.js'
import {
  DEMO_BINDING,
  DEMO_SHOPS,
  isMockApiKey,
  normalizeShop,
  type ShopInput,
  type ShopState,
} from './types.js'

const SHOPS_FILE = 'shops.json'
const EMPTY_STATE: ShopState = { currentShopId: null, shops: [], bindings: [] }

export class ShopStore {
  readonly #path: string
  readonly #fallbackApiKey: string
  readonly #seedDemo: boolean
  #state: ShopState | undefined
  #queue: Promise<void> = Promise.resolve()
  #settings: ShopSettingsHandle | undefined

  constructor(dataDir: string, apiKey: string) {
    this.#path = join(dataDir, SHOPS_FILE)
    this.#fallbackApiKey = apiKey
    this.#seedDemo = isMockApiKey(apiKey)
  }

  async list(): Promise<ShopState> {
    return this.#run(() => this.#load())
  }

  async upsert(input: ShopInput): Promise<ShopState> {
    return this.#run(async () => {
      const state = await this.#load()
      const shop = normalizeShop({
        ...input,
        bindingId: input.bindingId
          || state.shops.find(item => item.id === input.id)?.bindingId
          || state.bindings[0]?.id
          || '',
      })
      const shops = state.shops.filter(item => item.id !== shop.id)
      shops.push(shop)
      return this.#save({
        currentShopId: state.currentShopId ?? shop.id,
        shops,
        bindings: state.bindings,
      })
    })
  }

  async remove(id: string): Promise<ShopState> {
    return this.#run(async () => {
      const state = await this.#load()
      const shops = state.shops.filter(item => item.id !== id)
      const currentShopId = state.currentShopId === id
        ? shops[0]?.id ?? null
        : state.currentShopId
      return this.#save({ currentShopId, shops, bindings: state.bindings })
    })
  }

  async select(id: string): Promise<ShopState> {
    return this.#run(async () => {
      const state = await this.#load()
      if (!state.shops.some(shop => shop.id === id)) {
        throw new Error('Unknown shop id.')
      }
      return this.#save({ currentShopId: id, shops: state.shops, bindings: state.bindings })
    })
  }

  /**
   * Use the Harness user-settings document as the shop source of truth.
   * File persistence remains the fallback for stdio and as a local cache.
   */
  async attachSettings(handle: ShopSettingsHandle): Promise<void> {
    this.#settings = handle
    await this.#run(async () => {
      const fromSettings = toShopState(handle.get())
      if (
        fromSettings.shops.length > 0
        || fromSettings.bindings.length > 0
        || fromSettings.currentShopId !== null
      ) {
        this.#state = fromSettings
        await this.#writeFile(fromSettings)
        return fromSettings
      }
      this.#state = EMPTY_STATE
      return this.#state
    })
    handle.watch(next => {
      this.#state = toShopState(next)
    })
  }

  async resolveAdvertiserId(advertiserId: string | undefined): Promise<string> {
    if (advertiserId !== undefined && advertiserId.length > 0) return advertiserId
    const state = await this.list()
    const current = state.shops.find(shop => shop.id === state.currentShopId)
    if (current === undefined) {
      throw new Error('No shop selected. Add a shop or pass advertiser_id.')
    }
    return current.advertiserId
  }

  async resolveApiKey(advertiserId: string): Promise<string> {
    const state = await this.list()
    const shop = state.shops.find(item => item.advertiserId === advertiserId)
      ?? state.shops.find(item => item.id === state.currentShopId)
    const binding = (shop === undefined
      ? undefined
      : state.bindings.find(item => item.id === shop.bindingId))
      ?? state.bindings[0]
    if (binding !== undefined && binding.apiKey.length > 0) return binding.apiKey
    return this.#fallbackApiKey
  }

  #run<T>(operation: () => Promise<T>): Promise<T> {
    const next = this.#queue.then(operation, operation)
    this.#queue = next.then(() => undefined, () => undefined)
    return next
  }

  async #load(): Promise<ShopState> {
    if (this.#state !== undefined) return this.#state
    try {
      this.#state = parseState(JSON.parse(await readFile(this.#path, 'utf8')))
      return this.#state
    } catch (error) {
      if (!isEnoent(error)) throw new Error('Could not read shops.json.')
      return this.#save(this.#seedDemo
        ? { currentShopId: DEMO_SHOPS[0]!.id, shops: [...DEMO_SHOPS], bindings: [DEMO_BINDING] }
        : EMPTY_STATE)
    }
  }

  async #save(state: ShopState): Promise<ShopState> {
    if (this.#settings !== undefined) {
      const current = this.#settings.get()
      await this.#settings.replace({ ...current, ...fromShopState(state) })
    }
    await this.#writeFile(state)
    this.#state = state
    return state
  }

  async #writeFile(state: ShopState): Promise<void> {
    await mkdir(dirname(this.#path), { recursive: true })
    await writeFile(this.#path, `${JSON.stringify(state, null, 2)}\n`, 'utf8')
  }
}

function parseState(raw: unknown): ShopState {
  if (typeof raw !== 'object' || raw === null || !('shops' in raw) || !Array.isArray(raw.shops)) {
    throw new Error('invalid shops.json')
  }
  const shops = raw.shops.flatMap(item => {
    const shop = parseShop(item)
    return shop === undefined ? [] : [shop]
  })
  const bindings = 'bindings' in raw && Array.isArray(raw.bindings)
    ? raw.bindings.flatMap(item => {
      const binding = parseBinding(item)
      return binding === undefined ? [] : [binding]
    })
    : []
  const currentShopId = 'currentShopId' in raw && typeof raw.currentShopId === 'string'
    && shops.some(shop => shop.id === raw.currentShopId)
    ? raw.currentShopId
    : shops[0]?.id ?? null
  return { currentShopId, shops, bindings }
}

function parseShop(raw: unknown): ShopState['shops'][number] | undefined {
  if (typeof raw !== 'object' || raw === null) return undefined
  if (!('id' in raw) || !('name' in raw) || !('advertiserId' in raw)) return undefined
  if (typeof raw.id !== 'string' || raw.id.length === 0) return undefined
  if (typeof raw.name !== 'string' || typeof raw.advertiserId !== 'string') return undefined
  return normalizeShop({
    id: raw.id,
    name: raw.name,
    advertiserId: raw.advertiserId,
    bindingId: 'bindingId' in raw && typeof raw.bindingId === 'string' ? raw.bindingId : '',
    awemeId: 'awemeId' in raw && typeof raw.awemeId === 'string' ? raw.awemeId : '',
  })
}

function parseBinding(raw: unknown): ShopState['bindings'][number] | undefined {
  if (typeof raw !== 'object' || raw === null) return undefined
  if (!('id' in raw) || !('apiKey' in raw)) return undefined
  if (typeof raw.id !== 'string' || raw.id.length === 0) return undefined
  if (typeof raw.apiKey !== 'string' || raw.apiKey.length === 0) return undefined
  return {
    id: raw.id,
    label: 'label' in raw && typeof raw.label === 'string' && raw.label.trim() ? raw.label.trim() : raw.id,
    apiKey: raw.apiKey,
    apiKeyMasked: 'apiKeyMasked' in raw && typeof raw.apiKeyMasked === 'string' ? raw.apiKeyMasked : '',
    status: 'status' in raw && raw.status === 'error' ? 'error' : 'ok',
    lastValidatedAt: 'lastValidatedAt' in raw && typeof raw.lastValidatedAt === 'string' ? raw.lastValidatedAt : '',
    error: 'error' in raw && typeof raw.error === 'string' ? raw.error : '',
  }
}

function isEnoent(error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'code' in error && error.code === 'ENOENT'
}
