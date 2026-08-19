import { describe, expect, it } from 'vitest'
import {
  bindShopsFromPreview,
  extractApiKey,
  planPreviewWrites,
  planShopWrites,
  selectShopSettings,
  shopScopeFromHost,
  unbindShopSettings,
  EMPTY_QIANCHUAN_SHOP_SETTINGS,
} from '../src/client/qianchuan-shops.js'

const preview = [
  { advertiserId: '1700999', name: '服饰旗舰店', awemeId: '' },
  { advertiserId: '2', name: 'B', awemeId: 'aweme-2' },
]

describe('qianchuan shop settings helpers', () => {
  it('extracts API_KEY from an official MCP URL', () => {
    expect(extractApiKey('  tok-live  ')).toBe('tok-live')
    expect(extractApiKey('https://open.oceanengine.com/qianchuan/mcp?API_KEY=tok-from-url')).toBe('tok-from-url')
  })

  it('binds picked preview shops and selects the first when none is current', () => {
    const next = bindShopsFromPreview(EMPTY_QIANCHUAN_SHOP_SETTINGS, preview, ['1700999'])
    expect(next).toEqual({
      ...EMPTY_QIANCHUAN_SHOP_SETTINGS,
      currentShopId: 'shop-1700999',
      shops: [{ id: 'shop-1700999', name: '服饰旗舰店', advertiserId: '1700999' }],
    })
  })

  it('refuses a pick when preview shops exist but none are selected', () => {
    expect(bindShopsFromPreview(EMPTY_QIANCHUAN_SHOP_SETTINGS, preview, [])).toBeUndefined()
  })

  it('selects and unbinds shops without dropping the remaining current shop', () => {
    const bound = {
      ...EMPTY_QIANCHUAN_SHOP_SETTINGS,
      currentShopId: 'shop-1',
      shops: [
        { id: 'shop-1', name: 'A', advertiserId: '1' },
        { id: 'shop-2', name: 'B', advertiserId: '2' },
      ],
    }
    expect(selectShopSettings(bound, 'shop-2')?.currentShopId).toBe('shop-2')
    expect(unbindShopSettings(bound, 'shop-1')).toEqual({
      ...bound,
      currentShopId: 'shop-2',
      shops: [{ id: 'shop-2', name: 'B', advertiserId: '2' }],
    })
  })

  it('writes currentShopId before shops when unbinding the selected shop', () => {
    const prev = {
      ...EMPTY_QIANCHUAN_SHOP_SETTINGS,
      currentShopId: 'shop-1',
      shops: [{ id: 'shop-1', name: 'A', advertiserId: '1' }],
    }
    const next = unbindShopSettings(prev, 'shop-1')
    expect(planShopWrites(prev, next).map(write => write.field)).toEqual(['currentShopId', 'shops'])
  })

  it('writes the extracted key before bumping the preview nonce', () => {
    expect(planPreviewWrites(EMPTY_QIANCHUAN_SHOP_SETTINGS, 'https://open.oceanengine.com/qianchuan/mcp?API_KEY=tok'))
      .toEqual([
        { field: 'apiKey', value: 'tok' },
        { field: 'previewStatus', value: 'loading' },
        { field: 'previewError', value: '' },
        { field: 'previewShops', value: [] },
        { field: 'previewNonce', value: 1 },
      ])
    expect(planPreviewWrites(EMPTY_QIANCHUAN_SHOP_SETTINGS, '  ')).toBeUndefined()
  })

  it('caches the shop view while the host snapshot identity is unchanged', () => {
    const snapshot = {
      status: 'ready' as const,
      writable: true,
      value: EMPTY_QIANCHUAN_SHOP_SETTINGS,
    }
    const host = {
      getSnapshot: () => snapshot,
      subscribe: () => () => {},
    }
    const scope = shopScopeFromHost(host)
    expect(scope.getSnapshot()).toBe(scope.getSnapshot())
    expect(scope.getSnapshot()).toEqual({
      status: 'ready',
      writable: true,
      currentShopId: '',
      shops: [],
      previewNonce: 0,
      previewShops: [],
      previewStatus: 'idle',
      previewError: '',
    })
  })

  it('rebuilds the shop view when the host snapshot identity changes', () => {
    let snapshot: {
      status: 'loading' | 'ready'
      writable: boolean
      value: typeof EMPTY_QIANCHUAN_SHOP_SETTINGS | undefined
    } = { status: 'loading', writable: false, value: undefined }
    const host = {
      getSnapshot: () => snapshot,
      subscribe: () => () => {},
    }
    const scope = shopScopeFromHost(host)
    const loading = scope.getSnapshot()
    snapshot = {
      status: 'ready',
      writable: true,
      value: {
        ...EMPTY_QIANCHUAN_SHOP_SETTINGS,
        currentShopId: 'shop-1',
        shops: [{ id: 'shop-1', name: 'A', advertiserId: '1' }],
      },
    }
    const ready = scope.getSnapshot()
    expect(ready).not.toBe(loading)
    expect(ready.currentShopId).toBe('shop-1')
    expect(ready.shops).toEqual([{ id: 'shop-1', name: 'A', advertiserId: '1' }])
  })
})
