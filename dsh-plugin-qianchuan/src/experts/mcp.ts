import { OFFICIAL_TOOLS } from '../commerce/catalog.js'
import { LOCAL_SHOP_TOOLS } from '../commerce/local-tools.js'
import { QIANCHUAN_MCP_SERVER } from './types.js'

/** Model-facing MCP name: `mcp__qianchuan__<raw>`. */
export function qianchuanMcpTool(rawName: string): string {
  return `mcp__${QIANCHUAN_MCP_SERVER}__${rawName}`
}

export function qianchuanMcpTools(rawNames: readonly string[]): string[] {
  return rawNames.map(qianchuanMcpTool)
}

export const LOCAL_SHOP_LIST_TOOL = qianchuanMcpTool(LOCAL_SHOP_TOOLS[0].name)

const PRODUCT_RAW = [
  LOCAL_SHOP_TOOLS[0].name,
  'qianchuan_advertiser_type_get_v1',
  'qianchuan_product_available_get_v1',
  'qianchuan_uni_promotion_product_get_v1',
  'qianchuan_uni_promotion_ad_product_get_v1',
  'qianchuan_uni_promotion_product_aweme_get_v1',
  'qianchuan_aweme_product_available_get_v1',
  'qianchuan_today_live_room_product_list_get_v1',
] as const

const DIAGNOSE_RAW = [
  LOCAL_SHOP_TOOLS[0].name,
  'qianchuan_advertiser_type_get_v1',
  'qianchuan_product_available_get_v1',
  'qianchuan_account_balance_get_v1',
  'qianchuan_finance_wallet_get_v1',
  'qianchuan_campaign_list_get_v1',
  'qianchuan_ad_get_v1',
  'qianchuan_ad_detail_get_v1',
  'qianchuan_report_ad_get_v1',
  'qianchuan_report_advertiser_get_v1',
  'qianchuan_lq_ad_get_v1',
  'qianchuan_ad_learing_status_get_v1',
  'qianchuan_ad_reject_reason_v1',
  'qianchuan_ad_compensate_status_get_v1',
] as const

const BUILD_RAW = [
  ...PRODUCT_RAW,
  'qianchuan_aweme_authorized_get_v1',
  'qianchuan_suggest_budget_v1',
  'qianchuan_suggest_roi_goal_v1',
  'qianchuan_suggest_bid_v1',
  'qianchuan_estimate_effect_v1',
  'qianchuan_campaign_list_get_v1',
  'qianchuan_campaign_create_v1',
  'qianchuan_campaign_update_v1',
  'qianchuan_ad_get_v1',
  'qianchuan_ad_create_v1',
  'qianchuan_ad_update_v1',
  'qianchuan_ad_status_update_v1',
  'qianchuan_uni_aweme_ad_create_v1',
  'qianchuan_uni_aweme_ad_update_v1',
  'qianchuan_uni_promotion_list_v1',
  'qianchuan_uni_promotion_ad_status_update_v1',
  'qianchuan_aweme_order_create_v1',
  'qianchuan_aweme_uni_promotion_order_create_v1',
] as const

const BID_RAW = [
  LOCAL_SHOP_TOOLS[0].name,
  'qianchuan_ad_get_v1',
  'qianchuan_report_ad_get_v1',
  'qianchuan_account_budget_get_v1',
  'qianchuan_finance_wallet_get_v1',
  'qianchuan_suggest_budget_v1',
  'qianchuan_suggest_bid_v1',
  'qianchuan_suggest_roi_goal_v1',
  'qianchuan_uni_aweme_suggest_budget_v1',
  'qianchuan_ad_budget_update_v1',
  'qianchuan_ad_bid_update_v1',
  'qianchuan_roi_goal_update_v1',
  'qianchuan_account_budget_update_v1',
  'qianchuan_uni_promotion_ad_budget_update_v1',
  'qianchuan_uni_promotion_ad_roi2_goal_update_v1',
] as const

const LIVE_RAW = [
  LOCAL_SHOP_TOOLS[0].name,
  'qianchuan_today_live_room_get_v1',
  'qianchuan_today_live_room_detail_get_v1',
  'qianchuan_today_live_room_product_list_get_v1',
  'qianchuan_today_live_room_flow_performance_get_v1',
  'qianchuan_report_live_get_v1',
  'qianchuan_report_today_live_room_data_get_v1',
  'qianchuan_aweme_authorized_get_v1',
] as const

export const PRODUCT_TOOLS = qianchuanMcpTools(PRODUCT_RAW)
export const DIAGNOSE_TOOLS = qianchuanMcpTools(DIAGNOSE_RAW)
export const BUILD_TOOLS = qianchuanMcpTools(BUILD_RAW)
export const BID_TOOLS = qianchuanMcpTools(BID_RAW)
export const LIVE_TOOLS = qianchuanMcpTools(LIVE_RAW)

export const QIANCHUAN_CREATE_RAW_TOOLS = [
  'qianchuan_campaign_create_v1',
  'qianchuan_ad_create_v1',
  'qianchuan_uni_aweme_ad_create_v1',
  'qianchuan_aweme_order_create_v1',
  'qianchuan_aweme_uni_promotion_order_create_v1',
] as const

const PRODUCT_LIST_RAW_TOOLS = [
  'qianchuan_product_available_get_v1',
  'qianchuan_uni_promotion_product_get_v1',
  'qianchuan_uni_promotion_ad_product_get_v1',
  'qianchuan_uni_promotion_product_aweme_get_v1',
  'qianchuan_aweme_product_available_get_v1',
  'qianchuan_today_live_room_product_list_get_v1',
] as const

const CREATE_PUBLIC = new Set(qianchuanMcpTools(QIANCHUAN_CREATE_RAW_TOOLS))
const CREATE_RAW = new Set<string>(QIANCHUAN_CREATE_RAW_TOOLS)
const PRODUCT_LIST_PUBLIC = new Set(qianchuanMcpTools(PRODUCT_LIST_RAW_TOOLS))
const PRODUCT_LIST_RAW = new Set<string>(PRODUCT_LIST_RAW_TOOLS)
const WRITE_RAW = new Set(OFFICIAL_TOOLS.filter(tool => tool.access === 'write').map(tool => tool.name))
const WRITE_PUBLIC = new Set(qianchuanMcpTools([...WRITE_RAW]))

export function isQianchuanCreateTool(name: string): boolean {
  return CREATE_PUBLIC.has(name) || CREATE_RAW.has(name)
}

export function isQianchuanProductListTool(name: string): boolean {
  return PRODUCT_LIST_PUBLIC.has(name) || PRODUCT_LIST_RAW.has(name)
}

export function isQianchuanWriteTool(name: string): boolean {
  return WRITE_PUBLIC.has(name) || WRITE_RAW.has(name)
}
