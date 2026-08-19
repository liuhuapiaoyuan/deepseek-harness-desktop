import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createQianchuanClient } from '../src/commerce/client.js'
import { OFFICIAL_TOOLS } from '../src/commerce/catalog.js'
import { ShopStore } from '../src/commerce/shops.js'

const reportAd = OFFICIAL_TOOLS.find(tool => tool.name === 'qianchuan_report_ad_get_v1')
if (reportAd === undefined) throw new Error('catalog missing qianchuan_report_ad_get_v1')

async function tempStore(apiKey: string): Promise<{ shops: ShopStore, dir: string }> {
  const dir = await mkdtemp(join(tmpdir(), 'qianchuan-client-'))
  return { dir, shops: new ShopStore(dir, apiKey) }
}

describe('qianchuan client', () => {
  const dirs: string[] = []

  afterEach(async () => {
    vi.unstubAllGlobals()
    await Promise.all(dirs.splice(0).map(dir => rm(dir, { recursive: true, force: true })))
  })

  it('returns mock report data when apiKey is test without fetching', async () => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    const { dir, shops } = await tempStore('test')
    dirs.push(dir)
    const client = createQianchuanClient({
      apiKey: 'test',
      baseUrl: 'https://api.oceanengine.com',
      dataDir: dir,
    }, shops)
    const result = await client.invoke(reportAd, {}, undefined) as { mock?: unknown, data?: { list?: unknown[] } }
    expect(fetchMock).not.toHaveBeenCalled()
    expect(result.mock).toBe(true)
    expect(result.data?.list?.length).toBeGreaterThan(0)
  })

  it('sends Access-Token on live reads and omits the token from HTTP errors', async () => {
    const fetchMock = vi.fn(async (input: URL, init?: RequestInit) => {
      expect(input.pathname).toBe(reportAd.path)
      expect(init?.headers).toEqual(expect.objectContaining({ 'Access-Token': 'live-token-value' }))
      return new Response('nope', { status: 502, statusText: 'Bad Gateway' })
    })
    vi.stubGlobal('fetch', fetchMock)
    const { dir, shops } = await tempStore('live-token-value')
    dirs.push(dir)
    await shops.upsert({ id: 's1', name: 'Live', advertiserId: '1700999' })
    await shops.select('s1')
    const client = createQianchuanClient({
      apiKey: 'live-token-value',
      baseUrl: 'https://api.oceanengine.com',
      dataDir: dir,
    }, shops)
    await expect(client.invoke(reportAd, {}, undefined)).rejects.toSatisfy((error: unknown) => {
      const message = error instanceof Error ? error.message : ''
      return /HTTP 502/.test(message) && !message.includes('live-token-value')
    })
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('sends the Access-Token from the shop binding, not the constructor fallback', async () => {
    const fetchMock = vi.fn(async (_input: URL, init?: RequestInit) => {
      expect(init?.headers).toEqual(expect.objectContaining({ 'Access-Token': 'key-two' }))
      return new Response(JSON.stringify({ mock: false, data: { list: [] } }), { status: 200 })
    })
    vi.stubGlobal('fetch', fetchMock)
    const { dir, shops } = await tempStore('fallback-key')
    dirs.push(dir)
    let value = {
      currentShopId: 'shop-b',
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
      apiKey: '',
      draftApiKey: '',
      draftLabel: '',
      previewNonce: 0,
      previewShops: [],
      previewStatus: 'idle' as const,
      previewError: '',
      bindNonce: 0,
      bindAdvertiserIds: [],
      bindOverwrite: false,
      bindStatus: 'idle' as const,
      bindError: '',
      removeBindingNonce: 0,
      removeBindingId: '',
    }
    await shops.attachSettings({
      get: () => value,
      watch: () => () => {},
      replace: async section => {
        value = { ...section, shops: [...section.shops], bindings: [...section.bindings] }
      },
    })
    const client = createQianchuanClient({
      apiKey: 'fallback-key',
      baseUrl: 'https://api.oceanengine.com',
      dataDir: dir,
    }, shops)
    await client.invoke(reportAd, { advertiser_id: '2' }, undefined)
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })
})
