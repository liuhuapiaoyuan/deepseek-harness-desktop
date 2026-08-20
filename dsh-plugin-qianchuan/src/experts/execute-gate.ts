import type { QianchuanRuntime } from '../commerce/runtime.js'
import { isQianchuanCreateTool, isQianchuanProductListTool } from './mcp.js'
import { extractProductRecords, extractSelectedProductId } from './product-ids.js'
import { expertGateMessage, expertMayCallTool } from './protocol.js'

export interface OfficialToolArgs {
  readonly advertiser_id?: string | undefined
  readonly params?: Record<string, unknown> | undefined
}

async function advertiserKey(
  runtime: QianchuanRuntime,
  advertiserId: string | undefined,
): Promise<string> {
  if (advertiserId !== undefined && advertiserId.length > 0) return advertiserId
  try {
    return await runtime.shops.resolveAdvertiserId(advertiserId)
  } catch {
    return ''
  }
}

/** Cache product ids from a successful product-list read so later creates can gate. */
export async function rememberProductList(
  runtime: QianchuanRuntime,
  toolName: string,
  args: OfficialToolArgs,
  payload: unknown,
): Promise<void> {
  if (!isQianchuanProductListTool(toolName)) return
  const key = await advertiserKey(runtime, args.advertiser_id)
  runtime.products.remember(key.length > 0 ? key : '_', extractProductRecords(payload))
}

/** Return a model-facing denial for create tools that are not shop/product ready. */
export async function gateCreateTool(
  runtime: QianchuanRuntime,
  toolName: string,
  args: OfficialToolArgs,
): Promise<string | undefined> {
  if (!isQianchuanCreateTool(toolName)) return undefined
  const state = await runtime.shops.list()
  const key = await advertiserKey(runtime, args.advertiser_id)
  const selected = extractSelectedProductId(args)
  const gate = expertMayCallTool(toolName, {
    shops: state.shops,
    products: runtime.products.list(key.length > 0 ? key : undefined),
    ...(selected === undefined ? {} : { selectedProductId: selected }),
  })
  if (gate.ok) return undefined
  return expertGateMessage(gate.reason)
}
