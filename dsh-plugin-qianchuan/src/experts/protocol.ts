import { isQianchuanCreateTool } from './mcp.js'
import type { ExpertGateReason, ExpertReadiness, ExpertReadinessInput } from './types.js'

/** Block create until a shop and a selected available product exist. */
export function expertReadiness(input: ExpertReadinessInput): ExpertReadiness {
  if (input.shops.length === 0) return { ok: false, reason: 'no-shop' }
  if (input.action === 'read') return { ok: true }
  const products = input.products ?? []
  if (products.length === 0) return { ok: false, reason: 'no-product' }
  const selected = input.selectedProductId?.trim() ?? ''
  if (selected.length === 0) return { ok: false, reason: 'no-selection' }
  return { ok: true }
}

export function expertMayCallTool(
  toolName: string,
  input: Omit<ExpertReadinessInput, 'action'>,
): ExpertReadiness {
  const action = isQianchuanCreateTool(toolName) ? 'create' : 'read'
  return expertReadiness({ ...input, action })
}

export function expertGateMessage(reason: ExpertGateReason): string {
  switch (reason) {
    case 'no-shop':
      return '还没有绑定千川店铺。请先去设置 → 千川店铺完成授权，再继续。'
    case 'no-product':
      return '当前店铺没有可投商品。先拉可投商品列表；达人账户请改用达人商品接口，不要编造商品。'
    case 'no-selection':
      return '还没有选定 product_id。先列出可投商品并选定一个，再创建计划。'
  }
}
