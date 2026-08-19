import { describe, expect, it, vi } from 'vitest'
import { extractApiKey } from '../src/commerce/extract-key.js'
import { previewShopsFromKey, shopsFromUnknown } from '../src/commerce/preview.js'
import { DEMO_SHOPS } from '../src/commerce/types.js'

describe('qianchuan bind preview', () => {
  it('extracts API_KEY from an official MCP URL', () => {
    expect(extractApiKey('  tok-live  ')).toBe('tok-live')
    expect(extractApiKey('https://open.oceanengine.com/qianchuan/mcp?API_KEY=tok-from-url')).toBe('tok-from-url')
    expect(extractApiKey('')).toBe('')
  })

  it('returns demo shops for the test key without fetching', async () => {
    const fetchMock = vi.fn()
    const shops = await previewShopsFromKey({
      apiKey: 'test',
      baseUrl: 'https://api.oceanengine.com',
    }, fetchMock as unknown as typeof fetch)
    expect(fetchMock).not.toHaveBeenCalled()
    expect(shops.map(shop => shop.advertiserId)).toEqual(DEMO_SHOPS.map(shop => shop.advertiserId))
  })

  it('lists advertisers from oauth2_advertiser_get and omits the token from HTTP errors', async () => {
    const fetchMock = vi.fn(async (_input: URL, init?: RequestInit) => {
      expect(init?.headers).toEqual(expect.objectContaining({ 'Access-Token': 'live-token-value' }))
      return new Response(JSON.stringify({
        code: 0,
        data: {
          list: [
            { advertiser_id: 1700999, advertiser_name: '服饰旗舰店', aweme_id: 'aweme-1' },
          ],
        },
      }), { status: 200 })
    })
    const shops = await previewShopsFromKey({
      apiKey: 'https://open.oceanengine.com/qianchuan/mcp?API_KEY=live-token-value',
      baseUrl: 'https://api.oceanengine.com',
    }, fetchMock as unknown as typeof fetch)
    expect(shops).toEqual([
      { advertiserId: '1700999', name: '服饰旗舰店', awemeId: 'aweme-1' },
    ])

    const failing = vi.fn(async () => new Response('nope', { status: 502 }))
    await expect(previewShopsFromKey({
      apiKey: 'live-token-value',
      baseUrl: 'https://api.oceanengine.com',
    }, failing as unknown as typeof fetch)).rejects.toSatisfy((error: unknown) => {
      const message = error instanceof Error ? error.message : ''
      return /HTTP 502/.test(message) && !message.includes('live-token-value')
    })
  })

  it('walks nested advertiser payloads', () => {
    expect(shopsFromUnknown({
      data: { list: [{ advertiser_id: '1', name: 'A' }] },
    })).toEqual([{ advertiserId: '1', name: 'A', awemeId: '' }])
  })
})
