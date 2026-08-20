import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import {
  QIANCHUAN_EXPERTS,
  QIANCHUAN_EXPERT_DIVISION,
  QIANCHUAN_PARENT_ROUTE_PROMPT,
  QIANCHUAN_PARENT_WRITE_DENIED,
  expertGateMessage,
  expertMayCallTool,
  expertReadiness,
  extractProductRecords,
  extractSelectedProductId,
  isQianchuanCreateTool,
  isQianchuanProductListTool,
  isQianchuanWriteTool,
  parentSessionWriteGuard,
  qianchuanExpertBySlug,
  qianchuanMcpTool,
  renderExpertMarkdown,
} from '../src/experts/index.js'

describe('qianchuan experts', () => {
  it('ships five default-on specialists with MCP tool names', () => {
    expect(QIANCHUAN_EXPERTS.map(expert => expert.slug)).toEqual([
      'qianchuan-product-operator',
      'qianchuan-delivery-diagnoser',
      'qianchuan-campaign-builder',
      'qianchuan-bid-budget',
      'qianchuan-live-operator',
    ])
    expect(new Set(QIANCHUAN_EXPERTS.map(expert => expert.slug)).size).toBe(5)
    for (const expert of QIANCHUAN_EXPERTS) {
      expect(expert.division).toBe(QIANCHUAN_EXPERT_DIVISION)
      expect(expert.enabledByDefault).toBe(true)
      expect(expert.toolsAllow.length).toBeGreaterThan(3)
      expect(expert.toolsAllow.every(name => name.startsWith('mcp__qianchuan__'))).toBe(true)
      expect(expert.toolsAllow).toContain(qianchuanMcpTool('qianchuan_local_shop_list'))
      expect(expert.persona).toContain('qianchuan_local_shop_list')
    }
    expect(qianchuanExpertBySlug('qianchuan-product-operator')?.access).toBe('read')
    expect(qianchuanExpertBySlug('qianchuan-campaign-builder')?.access).toBe('write')
  })

  it('blocks create until a shop and selected product exist', () => {
    const shop = { id: 'shop-1' }
    const product = { id: 'p-1' }
    expect(expertReadiness({ shops: [], action: 'read' })).toEqual({ ok: false, reason: 'no-shop' })
    expect(expertReadiness({ shops: [shop], action: 'read' })).toEqual({ ok: true })
    expect(expertReadiness({ shops: [shop], products: [], action: 'create' })).toEqual({
      ok: false,
      reason: 'no-product',
    })
    expect(expertReadiness({ shops: [shop], products: [product], action: 'create' })).toEqual({
      ok: false,
      reason: 'no-selection',
    })
    expect(expertReadiness({
      shops: [shop],
      products: [product],
      selectedProductId: 'p-1',
      action: 'create',
    })).toEqual({ ok: true })
    expect(expertMayCallTool('qianchuan_ad_create_v1', { shops: [shop], products: [product] })).toEqual({
      ok: false,
      reason: 'no-selection',
    })
    expect(expertMayCallTool(qianchuanMcpTool('qianchuan_campaign_create_v1'), {
      shops: [shop],
      products: [product],
      selectedProductId: 'p-1',
    })).toEqual({ ok: true })
    expect(isQianchuanCreateTool('qianchuan_ad_get_v1')).toBe(false)
    expect(expertGateMessage('no-product')).toContain('可投商品')
    expect(isQianchuanWriteTool('qianchuan_ad_create_v1')).toBe(true)
    expect(isQianchuanWriteTool(qianchuanMcpTool('qianchuan_ad_budget_update_v1'))).toBe(true)
    expect(isQianchuanWriteTool('qianchuan_ad_get_v1')).toBe(false)
    expect(isQianchuanProductListTool('qianchuan_product_available_get_v1')).toBe(true)
    expect(isQianchuanProductListTool('qianchuan_ad_create_v1')).toBe(false)
  })

  it('extracts product ids from list payloads and create arguments', () => {
    expect(extractProductRecords({
      data: { list: [{ product_id: 31001, name: '演示连衣裙' }, { product_id: '31002' }] },
    })).toEqual([{ product_id: '31001' }, { product_id: '31002' }])
    expect(extractSelectedProductId({ params: { product_id: 31001 } })).toBe('31001')
    expect(extractSelectedProductId({ params: { product_ids: ['31002'] } })).toBe('31002')
    expect(extractSelectedProductId({ advertiser_id: '1', params: {} })).toBeUndefined()
  })

  it('denies Qianchuan write tools on the parent session only', () => {
    const create = qianchuanMcpTool('qianchuan_ad_create_v1')
    expect(parentSessionWriteGuard({ name: create })).toBeUndefined()
    expect(parentSessionWriteGuard({
      name: create,
      agent: { session: { header: {} } },
    })).toBe(QIANCHUAN_PARENT_WRITE_DENIED)
    expect(parentSessionWriteGuard({
      name: create,
      agent: { session: { header: { parentSession: 'expert-child' } } },
    })).toBeUndefined()
    expect(parentSessionWriteGuard({
      name: qianchuanMcpTool('qianchuan_ad_get_v1'),
      agent: { session: { header: {} } },
    })).toBeUndefined()
    expect(QIANCHUAN_PARENT_WRITE_DENIED).toContain('qianchuan-campaign-builder')
  })

  it('renders Agency markdown and matches shipped persona files', () => {
    const product = qianchuanExpertBySlug('qianchuan-product-operator')
    if (product === undefined) throw new Error('missing product expert')
    const markdown = renderExpertMarkdown(product)
    expect(markdown.startsWith('---\nname: Qianchuan Product Operator\n')).toBe(true)
    expect(markdown).toContain('toolsAllow: mcp__qianchuan__qianchuan_local_shop_list')
    for (const expert of QIANCHUAN_EXPERTS) {
      const path = new URL(`../experts/qianchuan/${expert.slug}.md`, import.meta.url)
      expect(readFileSync(path, 'utf8')).toBe(renderExpertMarkdown(expert))
    }
    expect(QIANCHUAN_PARENT_ROUTE_PROMPT).toContain('qianchuan-product-operator')
    expect(QIANCHUAN_PARENT_ROUTE_PROMPT).toContain('summon_expert')
  })
})
