import { describe, expect, it } from 'vitest'
import {
  addBindingFromPreview,
  maskApiKey,
  migrateLegacyCatalog,
  removeBinding,
  removeShop,
} from '../src/commerce/catalog-state.js'

const preview = [
  { advertiserId: '1700999', name: '服饰旗舰店', awemeId: '' },
  { advertiserId: '2', name: '美妆店', awemeId: 'aweme-2' },
]

const empty = { currentShopId: '', shops: [], bindings: [] }
const KEY_ONE = 'access-key-one'
const KEY_TWO = 'access-key-two'

describe('qianchuan catalog state', () => {
  it('masks Access-Tokens without echoing the full key', () => {
    expect(maskApiKey('short')).toBe('••••')
    expect(maskApiKey('live-token-value')).toBe('live…alue')
    expect(maskApiKey('live-token-value')).not.toContain('live-token-value')
  })

  it('adds a binding and the shops pulled from that MCP', () => {
    const added = addBindingFromPreview(empty, {
      apiKey: KEY_ONE,
      label: '投放账号 A',
      preview,
      advertiserIds: ['1700999', '2'],
      overwrite: false,
      now: '2026-08-19T00:00:00.000Z',
    })
    expect(added).toBeDefined()
    expect(added?.catalog.bindings).toHaveLength(1)
    expect(added?.catalog.bindings[0]).toMatchObject({
      label: '投放账号 A',
      apiKey: KEY_ONE,
      apiKeyMasked: maskApiKey(KEY_ONE),
      status: 'ok',
    })
    expect(added?.catalog.shops.map(shop => shop.advertiserId)).toEqual(['1700999', '2'])
    expect(new Set(added?.catalog.shops.map(shop => shop.bindingId))).toEqual(
      new Set([added?.catalog.bindings[0]?.id]),
    )
    expect(added?.catalog.currentShopId).toBe('shop-1700999')
  })

  it('merges a second bind of the same API key into one binding', () => {
    const first = addBindingFromPreview(empty, {
      apiKey: KEY_ONE,
      label: 'A',
      preview,
      advertiserIds: ['1700999'],
      overwrite: false,
      now: 't1',
    })
    const second = addBindingFromPreview(first!.catalog, {
      apiKey: KEY_ONE,
      label: 'A2',
      preview,
      advertiserIds: ['2'],
      overwrite: false,
      now: 't2',
    })
    expect(second?.catalog.bindings).toHaveLength(1)
    expect(second?.catalog.bindings[0]?.id).toBe(first?.catalog.bindings[0]?.id)
    expect(second?.catalog.shops).toHaveLength(2)
  })

  it('keeps a second MCP as its own binding with its own shops', () => {
    const first = addBindingFromPreview(empty, {
      apiKey: KEY_ONE,
      label: 'MCP 1',
      preview,
      advertiserIds: ['1700999'],
      overwrite: false,
      now: 't1',
    })
    const second = addBindingFromPreview(first!.catalog, {
      apiKey: KEY_TWO,
      label: 'MCP 2',
      preview,
      advertiserIds: ['2'],
      overwrite: false,
      now: 't2',
    })
    expect(second?.catalog.bindings.map(binding => binding.label)).toEqual(['MCP 1', 'MCP 2'])
    expect(second?.catalog.shops.find(shop => shop.advertiserId === '1700999')?.bindingId)
      .toBe(first?.catalog.bindings[0]?.id)
    expect(second?.catalog.shops.find(shop => shop.advertiserId === '2')?.bindingId)
      .toBe(second?.catalog.bindings[1]?.id)
  })

  it('skips an advertiser already owned by another MCP unless overwrite is set', () => {
    const first = addBindingFromPreview(empty, {
      apiKey: KEY_ONE,
      label: 'MCP 1',
      preview,
      advertiserIds: ['1700999'],
      overwrite: false,
      now: 't1',
    })
    const skipped = addBindingFromPreview(first!.catalog, {
      apiKey: KEY_TWO,
      label: 'MCP 2',
      preview,
      advertiserIds: ['1700999'],
      overwrite: false,
      now: 't2',
    })
    expect(skipped?.skipped).toBe(1)
    expect(skipped?.catalog.shops).toHaveLength(1)
    expect(skipped?.catalog.shops[0]?.bindingId).toBe(first?.catalog.bindings[0]?.id)

    const overwritten = addBindingFromPreview(first!.catalog, {
      apiKey: KEY_TWO,
      label: 'MCP 2',
      preview,
      advertiserIds: ['1700999'],
      overwrite: true,
      now: 't3',
    })
    expect(overwritten?.catalog.shops[0]?.bindingId).toBe(overwritten?.catalog.bindings[1]?.id)
  })

  it('refuses a pick when preview shops exist but none are selected', () => {
    expect(addBindingFromPreview(empty, {
      apiKey: KEY_ONE,
      label: '',
      preview,
      advertiserIds: [],
      overwrite: false,
      now: 't',
    })).toBeUndefined()
  })

  it('removes a binding and only the shops that belonged to it', () => {
    const first = addBindingFromPreview(empty, {
      apiKey: KEY_ONE,
      label: 'MCP 1',
      preview,
      advertiserIds: ['1700999'],
      overwrite: false,
      now: 't1',
    })
    const both = addBindingFromPreview(first!.catalog, {
      apiKey: KEY_TWO,
      label: 'MCP 2',
      preview,
      advertiserIds: ['2'],
      overwrite: false,
      now: 't2',
    })
    const removed = removeBinding(both!.catalog, first!.catalog.bindings[0]!.id)
    expect(removed.bindings).toHaveLength(1)
    expect(removed.bindings[0]?.id).toBe(both?.catalog.bindings[1]?.id)
    expect(removed.shops.map(shop => shop.advertiserId)).toEqual(['2'])
    expect(removeShop(removed, removed.shops[0]!.id).shops).toEqual([])
  })

  it('wraps a legacy single apiKey document as one binding', () => {
    const migrated = migrateLegacyCatalog({
      apiKey: 'legacy-key-value',
      currentShopId: 'shop-1',
      shops: [{ id: 'shop-1', name: 'A', advertiserId: '1' }],
    })
    expect(migrated.apiKey).toBe('')
    expect(migrated.bindings).toEqual([{
      id: 'b-legacy',
      label: 'A',
      apiKey: 'legacy-key-value',
      apiKeyMasked: 'lega…alue',
      status: 'ok',
      lastValidatedAt: '',
      error: '',
    }])
    expect(migrated.shops[0]?.bindingId).toBe('b-legacy')
  })
})
