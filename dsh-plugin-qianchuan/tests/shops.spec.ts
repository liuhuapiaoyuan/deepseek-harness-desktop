import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { ShopStore } from '../src/commerce/shops.js'
import { emptyShopSettings, type QianchuanShopSettings } from '../src/commerce/shop-settings.js'

async function store(apiKey: string): Promise<{ shops: ShopStore, dir: string }> {
  const dir = await mkdtemp(join(tmpdir(), 'qianchuan-shops-'))
  return { dir, shops: new ShopStore(dir, apiKey) }
}

describe('qianchuan shop store', () => {
  const dirs: string[] = []

  afterEach(async () => {
    await Promise.all(dirs.splice(0).map(dir => rm(dir, { recursive: true, force: true })))
  })

  it('seeds demo shops when apiKey is test and the file is missing', async () => {
    const { dir, shops } = await store('test')
    dirs.push(dir)
    const state = await shops.list()
    expect(state.shops).toHaveLength(3)
    expect(state.bindings).toHaveLength(1)
    expect(state.currentShopId).toBe('shop-demo-1')
    expect(await shops.resolveAdvertiserId(undefined)).toBe('1700000001')
    expect(await shops.resolveApiKey('1700000001')).toBe('test')
  })

  it('does not seed demo shops for a live key', async () => {
    const { dir, shops } = await store('live-key')
    dirs.push(dir)
    const state = await shops.list()
    expect(state.shops).toEqual([])
    expect(state.currentShopId).toBeNull()
  })

  it('upserts, selects, and removes shops', async () => {
    const { dir, shops } = await store('live-key')
    dirs.push(dir)
    await shops.upsert({ id: 'a', name: 'A', advertiserId: '1' })
    await shops.upsert({ id: 'b', name: 'B', advertiserId: '2' })
    expect((await shops.select('b')).currentShopId).toBe('b')
    expect(await shops.resolveAdvertiserId(undefined)).toBe('2')
    const after = await shops.remove('b')
    expect(after.currentShopId).toBe('a')
    expect(after.shops.map(shop => shop.id)).toEqual(['a'])
  })

  it('does not overwrite a corrupt shops.json', async () => {
    const { dir, shops } = await store('test')
    dirs.push(dir)
    await writeFile(join(dir, 'shops.json'), '{', 'utf8')
    await expect(shops.list()).rejects.toThrow('Could not read shops.json.')
  })

  it('serializes concurrent upserts', async () => {
    const { dir, shops } = await store('live-key')
    dirs.push(dir)
    await Promise.all([
      shops.upsert({ id: 'a', name: 'A', advertiserId: '1' }),
      shops.upsert({ id: 'b', name: 'B', advertiserId: '2' }),
    ])
    expect((await shops.list()).shops.map(shop => shop.id).sort()).toEqual(['a', 'b'])
  })

  it('mirrors bound shops through a Harness settings handle', async () => {
    const { dir, shops } = await store('live-key')
    dirs.push(dir)
    let value = emptyShopSettings()
    const handle = {
      get: () => value,
      watch: () => () => {},
      replace: async (section: typeof value) => {
        value = { ...section, shops: [...section.shops] }
      },
    }
    await shops.attachSettings(handle)
    await shops.upsert({ id: 'a', name: 'A', advertiserId: '1' })
    expect(value.currentShopId).toBe('a')
    expect(value.shops).toEqual([{
      id: 'a',
      name: 'A',
      advertiserId: '1',
      bindingId: '',
      awemeId: '',
    }])
    expect((await shops.list()).shops).toEqual(value.shops)
  })

  it('does not seed demo shops into an empty settings document', async () => {
    const { dir, shops } = await store('test')
    dirs.push(dir)
    let value = emptyShopSettings()
    const handle = {
      get: () => value,
      watch: () => () => {},
      replace: async (section: typeof value) => {
        value = { ...section, shops: [...section.shops] }
      },
    }
    await shops.attachSettings(handle)
    expect((await shops.list()).shops).toEqual([])
    expect(value.shops).toEqual([])
  })

  it('resolves each shop through the API key of its own binding', async () => {
    const { dir, shops } = await store('fallback-key')
    dirs.push(dir)
    let value: QianchuanShopSettings = {
      ...emptyShopSettings(),
      currentShopId: 'shop-a',
      shops: [
        { id: 'shop-a', name: 'A', advertiserId: '1', bindingId: 'b1', awemeId: '' },
        { id: 'shop-b', name: 'B', advertiserId: '2', bindingId: 'b2', awemeId: '' },
      ],
      bindings: [
        {
          id: 'b1',
          label: 'MCP 1',
          apiKey: 'key-one',
          apiKeyMasked: 'key-…-one',
          status: 'ok' as const,
          lastValidatedAt: '',
          error: '',
        },
        {
          id: 'b2',
          label: 'MCP 2',
          apiKey: 'key-two',
          apiKeyMasked: 'key-…-two',
          status: 'ok' as const,
          lastValidatedAt: '',
          error: '',
        },
      ],
    }
    await shops.attachSettings({
      get: () => value,
      watch: () => () => {},
      replace: async section => {
        value = { ...section, shops: [...section.shops], bindings: [...section.bindings] }
      },
    })
    expect(await shops.resolveApiKey('1')).toBe('key-one')
    expect(await shops.resolveApiKey('2')).toBe('key-two')
  })
})
