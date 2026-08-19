import { describe, expect, it } from 'vitest'
import {
  decodeQianchuanShopSettings,
  extractApiKey,
  planBindWrites,
  planPreviewWrites,
  planRemoveBindingWrites,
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

const shopA = { id: 'shop-1', name: 'A', advertiserId: '1', bindingId: 'b1', awemeId: '' }
const shopB = { id: 'shop-2', name: 'B', advertiserId: '2', bindingId: 'b1', awemeId: '' }
const binding = {
  id: 'b1',
  label: 'MCP 1',
  apiKeyMasked: 'acce…-one',
  status: 'ok' as const,
  lastValidatedAt: '',
  error: '',
}

describe('qianchuan shop settings helpers', () => {
  it('extracts API_KEY from an official MCP URL', () => {
    expect(extractApiKey('  tok-live  ')).toBe('tok-live')
    expect(extractApiKey('https://open.oceanengine.com/qianchuan/mcp?API_KEY=tok-from-url')).toBe('tok-from-url')
  })

  it('decodes public bindings without keeping apiKey on the Client snapshot', () => {
    const decoded = decodeQianchuanShopSettings({
      currentShopId: '',
      shops: [],
      bindings: [{ id: 'b1', label: 'MCP 1', apiKey: 'secret-token', apiKeyMasked: 'secr…oken' }],
    })
    expect(decoded?.bindings).toEqual([{
      id: 'b1',
      label: 'MCP 1',
      apiKeyMasked: 'secr…oken',
      status: 'ok',
      lastValidatedAt: '',
      error: '',
    }])
    expect(JSON.stringify(decoded)).not.toContain('secret-token')
  })

  it('selects and unbinds shops without dropping the remaining current shop', () => {
    const bound = {
      ...EMPTY_QIANCHUAN_SHOP_SETTINGS,
      currentShopId: 'shop-1',
      shops: [shopA, shopB],
      bindings: [binding],
    }
    expect(selectShopSettings(bound, 'shop-2')?.currentShopId).toBe('shop-2')
    expect(unbindShopSettings(bound, 'shop-1')).toEqual({
      ...bound,
      currentShopId: 'shop-2',
      shops: [shopB],
    })
  })

  it('writes currentShopId before shops when unbinding the selected shop', () => {
    const prev = {
      ...EMPTY_QIANCHUAN_SHOP_SETTINGS,
      currentShopId: 'shop-1',
      shops: [shopA],
      bindings: [binding],
    }
    const next = unbindShopSettings(prev, 'shop-1')
    expect(planShopWrites(prev, next).map(write => write.field)).toEqual(['currentShopId', 'shops'])
  })

  it('writes the extracted draft key before bumping the preview nonce', () => {
    expect(planPreviewWrites(
      EMPTY_QIANCHUAN_SHOP_SETTINGS,
      'https://open.oceanengine.com/qianchuan/mcp?API_KEY=tok',
      '投放账号 A',
    )).toEqual([
      { field: 'draftApiKey', value: 'tok' },
      { field: 'draftLabel', value: '投放账号 A' },
      { field: 'previewStatus', value: 'loading' },
      { field: 'previewError', value: '' },
      { field: 'previewShops', value: [] },
      { field: 'previewNonce', value: 1 },
    ])
    expect(planPreviewWrites(EMPTY_QIANCHUAN_SHOP_SETTINGS, '  ')).toBeUndefined()
  })

  it('asks the Host to bind picked shops without writing bindings from the Client', () => {
    const current = {
      ...EMPTY_QIANCHUAN_SHOP_SETTINGS,
      previewShops: preview,
    }
    expect(planBindWrites(current, ['1700999'], false)).toEqual([
      { field: 'bindAdvertiserIds', value: ['1700999'] },
      { field: 'bindOverwrite', value: false },
      { field: 'bindStatus', value: 'loading' },
      { field: 'bindError', value: '' },
      { field: 'bindNonce', value: 1 },
    ])
    expect(planBindWrites(current, [], false)).toBeUndefined()
  })

  it('asks the Host to remove a whole MCP grant', () => {
    const current = {
      ...EMPTY_QIANCHUAN_SHOP_SETTINGS,
      bindings: [binding],
    }
    expect(planRemoveBindingWrites(current, 'b1')).toEqual([
      { field: 'removeBindingId', value: 'b1' },
      { field: 'removeBindingNonce', value: 1 },
    ])
    expect(planRemoveBindingWrites(current, 'missing')).toBeUndefined()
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
      bindings: [],
      previewNonce: 0,
      previewShops: [],
      previewStatus: 'idle',
      previewError: '',
      bindNonce: 0,
      bindStatus: 'idle',
      bindError: '',
      removeBindingNonce: 0,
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
        shops: [shopA],
        bindings: [binding],
      },
    }
    const ready = scope.getSnapshot()
    expect(ready).not.toBe(loading)
    expect(ready.currentShopId).toBe('shop-1')
    expect(ready.shops).toEqual([shopA])
    expect(ready.bindings).toEqual([binding])
  })
})
