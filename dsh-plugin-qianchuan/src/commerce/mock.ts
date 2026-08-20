/** Fixture payloads returned when Config.apiKey is `test`. Writes mutate in-memory state. */

import type { OfficialTool } from './types.js'

type Row = Record<string, unknown>
type Params = Record<string, unknown>

interface AdvertiserState {
  campaigns: Row[]
  ads: Row[]
  uniAds: Row[]
  orders: Row[]
  accountBudgetMode: string
  accountBudget: number
}

interface Ctx {
  advertiserId: string
  params: Params
  state: AdvertiserState
  alloc: () => number
}

type Handler = (ctx: Ctx) => Row

const LIVE_CAMPAIGN_ID = 88002
const LIVE_ROOM_ID = 66001

function ok(data: unknown): Row {
  return { code: 0, message: 'OK', request_id: 'mock-request', mock: true, data }
}

function list(rows: unknown[]): Row {
  return ok({
    list: rows,
    page_info: { page: 1, page_size: rows.length, total_number: rows.length, total_page: 1 },
  })
}

const PRODUCTS = [
  { product_id: 31001, name: '演示连衣裙', stock: 240, price: 129.9 },
  { product_id: 31002, name: '演示口红', stock: 88, price: 89 },
]

const SEED_CAMPAIGNS: readonly Row[] = [
  { campaign_id: 88001, campaign_name: '春上新-通投', status: 'CAMPAIGN_STATUS_ENABLE', budget: 800 },
  { campaign_id: LIVE_CAMPAIGN_ID, campaign_name: '直播间-日常销售', status: 'CAMPAIGN_STATUS_ENABLE', budget: 1500 },
]

const SEED_ADS: readonly Row[] = [
  {
    ad_id: 99001,
    ad_name: '短视频带货-计划A',
    status: 'DELIVERY_OK',
    campaign_id: 88001,
    budget: 400,
    cpa_bid: 28.5,
  },
  {
    ad_id: 99002,
    ad_name: '直播加热-计划B',
    status: 'DELIVERY_OK',
    campaign_id: LIVE_CAMPAIGN_ID,
    budget: 900,
    roi2_goal: 2.4,
  },
]

const AWEME = {
  aweme_id: 11001,
  aweme_name: '演示直播号',
  aweme_show_id: 'demo_live',
  bind_type: 'OFFICIAL',
}

const LIVE_ROOM = {
  room_id: LIVE_ROOM_ID,
  aweme_id: AWEME.aweme_id,
  aweme_name: AWEME.aweme_name,
  stat_cost: 980.6,
  watch_cnt: 15200,
  pay_order_amount: 21400,
}

function seedState(): AdvertiserState {
  return {
    campaigns: SEED_CAMPAIGNS.map(row => ({ ...row })),
    ads: SEED_ADS.map(row => ({ ...row })),
    uniAds: [],
    orders: [],
    accountBudgetMode: 'BUDGET_MODE_DAY',
    accountBudget: 3000,
  }
}

function isRecord(value: unknown): value is Row {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function asNumber(value: unknown): number | undefined {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (typeof value === 'string' && value.trim().length > 0) {
    const parsed = Number(value)
    return Number.isFinite(parsed) ? parsed : undefined
  }
  return undefined
}

function asString(value: unknown): string | undefined {
  if (typeof value === 'string' && value.trim().length > 0) return value.trim()
  if (typeof value === 'number' && Number.isFinite(value)) return String(value)
  return undefined
}

function asIdList(value: unknown): number[] {
  if (Array.isArray(value)) {
    return value.flatMap(item => {
      if (isRecord(item)) {
        const nested = asNumber(item.ad_id ?? item.campaign_id ?? item.order_id ?? item.id)
        return nested === undefined ? [] : [nested]
      }
      const id = asNumber(item)
      return id === undefined ? [] : [id]
    })
  }
  if (typeof value === 'string') {
    try {
      return asIdList(JSON.parse(value) as unknown)
    } catch {
      const id = asNumber(value)
      return id === undefined ? [] : [id]
    }
  }
  if (isRecord(value)) return asIdList(value.ad_id ?? value.campaign_id ?? value.order_id ?? value.id)
  const id = asNumber(value)
  return id === undefined ? [] : [id]
}

function pick(params: Params, keys: readonly string[]): unknown {
  for (const key of keys) {
    if (params[key] !== undefined) return params[key]
  }
  for (const nestedKey of ['delivery_setting', 'audience', 'creative'] as const) {
    const nested = params[nestedKey]
    if (!isRecord(nested)) continue
    for (const key of keys) {
      if (nested[key] !== undefined) return nested[key]
    }
  }
  return undefined
}

function pickString(params: Params, keys: readonly string[]): string | undefined {
  return asString(pick(params, keys))
}

function pickNumber(params: Params, keys: readonly string[]): number | undefined {
  return asNumber(pick(params, keys))
}

function defined(row: Row): Row {
  const compact: Row = {}
  for (const [key, value] of Object.entries(row)) {
    if (value !== undefined) compact[key] = value
  }
  return compact
}

function idsFrom(params: Params, idKey: string): number[] {
  return asIdList(params[`${idKey}s`] ?? params[idKey] ?? params.data)
}

function updateRows(rows: Row[], ids: number[], idKey: string, patch: Row): number[] {
  const compact = defined(patch)
  const updated: number[] = []
  for (const row of rows) {
    const id = asNumber(row[idKey])
    if (id === undefined || !ids.includes(id)) continue
    Object.assign(row, compact)
    updated.push(id)
  }
  return updated
}

function batchResult(listKey: 'ad_ids' | 'campaign_ids', ids: number[]): Row {
  return ok({ [listKey]: ids, errors: [] })
}

function patchListed(rows: Row[], params: Params, idKey: string, listKey: 'ad_ids' | 'campaign_ids', patch: Row): Row {
  return batchResult(listKey, updateRows(rows, idsFrom(params, idKey), idKey, patch))
}

function filterById(rows: Row[], params: Params, idKey: string): Row[] {
  const ids = idsFrom(params, idKey)
  if (ids.length > 0) {
    return rows.filter(row => {
      const id = asNumber(row[idKey])
      return id !== undefined && ids.includes(id)
    })
  }
  const filtering = params.filtering
  if (typeof filtering === 'string') {
    try {
      const parsed = JSON.parse(filtering) as unknown
      if (isRecord(parsed)) return filterById(rows, parsed, idKey)
    } catch {
      return rows
    }
  }
  if (isRecord(filtering)) return filterById(rows, filtering, idKey)
  return rows
}

function adStatus(optStatus: string | undefined): string {
  if (optStatus === 'DISABLE' || optStatus === 'PAUSE') return 'DISABLED'
  if (optStatus === 'DELETE') return 'DELETED'
  return 'DELIVERY_OK'
}

function insert(rows: Row[], idKey: string, row: (id: number) => Row, alloc: () => number): number {
  const id = alloc()
  rows.push(defined({ ...row(id), [idKey]: id }))
  return id
}

function createCampaign(ctx: Ctx): Row {
  const campaign_id = insert(ctx.state.campaigns, 'campaign_id', id => ({
    campaign_name: pickString(ctx.params, ['campaign_name', 'name']) ?? `广告组-${id}`,
    status: 'CAMPAIGN_STATUS_ENABLE',
    budget: pickNumber(ctx.params, ['budget']) ?? 0,
    marketing_goal: pickString(ctx.params, ['marketing_goal']),
    marketing_scene: pickString(ctx.params, ['marketing_scene']),
  }), ctx.alloc)
  return ok({ campaign_id })
}

function createAd(ctx: Ctx): Row {
  const ad_id = insert(ctx.state.ads, 'ad_id', id => ({
    ad_name: pickString(ctx.params, ['name', 'ad_name']) ?? `计划-${id}`,
    status: 'DELIVERY_OK',
    campaign_id: pickNumber(ctx.params, ['campaign_id']) ?? LIVE_CAMPAIGN_ID,
    budget: pickNumber(ctx.params, ['budget']) ?? 0,
    cpa_bid: pickNumber(ctx.params, ['bid', 'cpa_bid']),
    roi2_goal: pickNumber(ctx.params, ['roi_goal', 'roi2_goal']),
    product_id: pickNumber(ctx.params, ['product_id']) ?? asIdList(ctx.params.product_ids)[0],
    marketing_goal: pickString(ctx.params, ['marketing_goal']),
    marketing_scene: pickString(ctx.params, ['marketing_scene']),
    delivery_mode: pickString(ctx.params, ['delivery_mode']),
    bid_mode: pickString(ctx.params, ['bid_mode']),
    budget_mode: pickString(ctx.params, ['budget_mode']),
    schedule_type: pickString(ctx.params, ['schedule_type']),
    schedule_time: pickString(ctx.params, ['schedule_time']),
  }), ctx.alloc)
  return ok({ ad_id })
}

function createUniAd(ctx: Ctx): Row {
  const ad_id = insert(ctx.state.uniAds, 'ad_id', id => ({
    name: pickString(ctx.params, ['name', 'ad_name']) ?? `全域计划-${id}`,
    status: 'DELIVERY_OK',
    budget: pickNumber(ctx.params, ['budget']) ?? 0,
    roi2_goal: pickNumber(ctx.params, ['roi_goal', 'roi2_goal']),
    product_id: pickNumber(ctx.params, ['product_id']),
    aweme_id: pickNumber(ctx.params, ['aweme_id']) ?? AWEME.aweme_id,
  }), ctx.alloc)
  return ok({ ad_id })
}

function createOrder(ctx: Ctx): Row {
  const order_id = insert(ctx.state.orders, 'order_id', id => ({
    name: pickString(ctx.params, ['name', 'order_name']) ?? `随心推-${id}`,
    status: 'DELIVERING',
    budget: pickNumber(ctx.params, ['budget']) ?? 0,
    product_id: pickNumber(ctx.params, ['product_id']),
    aweme_id: pickNumber(ctx.params, ['aweme_id']) ?? AWEME.aweme_id,
  }), ctx.alloc)
  return ok({ order_id })
}

function genericWrite(ctx: Ctx, name: string): Row {
  const data: Row = { success: true }
  if (name.includes('create')) {
    const id = ctx.alloc()
    if (name.includes('campaign')) data.campaign_id = id
    else if (name.includes('order')) data.order_id = id
    else if (name.includes('audience')) data.audience_id = id
    else if (name.includes('transfer')) data.transfer_serial = `mock-transfer-${id}`
    else data.ad_id = id
  }
  const adIds = asIdList(ctx.params.ad_ids ?? ctx.params.ad_id)
  if (adIds.length > 0) data.ad_ids = adIds
  const campaignId = pickNumber(ctx.params, ['campaign_id'])
  if (campaignId !== undefined) data.campaign_id = campaignId
  return ok(data)
}

const HANDLERS: Record<string, Handler> = {}

function handle(names: string | readonly string[], fn: Handler): void {
  for (const name of typeof names === 'string' ? [names] : names) HANDLERS[name] = fn
}

handle(['oauth2_access_token', 'oauth2_refresh_token'], () => ok({
  access_token: 'mock-access-token',
  expires_in: 86400,
  refresh_token: 'mock-refresh-token',
  refresh_token_expires_in: 2592000,
}))
handle('oauth2_advertiser_get', ctx => ok({
  list: [{ advertiser_id: Number(ctx.advertiserId), advertiser_name: '演示广告主', account_role: 'ADVERTISER' }],
}))
handle('user_info_v2', () => ok({ id: 90001, display_name: '演示授权用户', email: 'demo@example.com' }))
handle(['advertiser_info_v2', 'advertiser_public_info_v2'], ctx => ok({
  list: [{ id: Number(ctx.advertiserId), name: '演示广告主', status: 'STATUS_ENABLE' }],
}))
handle('qianchuan_account_balance_get_v1', () => ok({
  general_balance: 12800.5,
  bidding_balance: 8600,
  brand_balance: 4200.5,
}))
handle('qianchuan_account_budget_get_v1', ctx => ok({
  budget_mode: ctx.state.accountBudgetMode,
  budget: ctx.state.accountBudget,
}))
handle('qianchuan_account_budget_update_v1', ctx => {
  ctx.state.accountBudgetMode = pickString(ctx.params, ['budget_mode']) ?? ctx.state.accountBudgetMode
  ctx.state.accountBudget = pickNumber(ctx.params, ['budget']) ?? ctx.state.accountBudget
  return ok({ budget_mode: ctx.state.accountBudgetMode, budget: ctx.state.accountBudget })
})
handle('qianchuan_advertiser_type_get_v1', () => ok({ advertiser_type: 'SHOP' }))
handle('qianchuan_finance_wallet_get_v1', () => ok({
  total_balance: 12800.5,
  grant_balance: 800,
  general_balance: 8600,
  brand_balance: 3400.5,
}))
handle('qianchuan_finance_detail_get_v1', () => list([
  { create_time: '2026-08-18 10:00:00', amount: -320.4, cash_type: 'CONSUME' },
  { create_time: '2026-08-17 21:12:00', amount: 2000, cash_type: 'RECHARGE' },
]))
handle('qianchuan_campaign_list_get_v1', ctx => list(ctx.state.campaigns))
handle('qianchuan_campaign_create_v1', createCampaign)
handle('qianchuan_campaign_update_v1', ctx => patchListed(ctx.state.campaigns, ctx.params, 'campaign_id', 'campaign_ids', {
  campaign_name: pickString(ctx.params, ['campaign_name', 'name']),
  budget: pickNumber(ctx.params, ['budget']),
  status: pickString(ctx.params, ['opt_status', 'status']),
}))
handle('qianchuan_batch_campaign_status_update_v1', ctx => patchListed(
  ctx.state.campaigns,
  ctx.params,
  'campaign_id',
  'campaign_ids',
  { status: pickString(ctx.params, ['opt_status', 'status']) ?? 'CAMPAIGN_STATUS_ENABLE' },
))
handle(['qianchuan_ad_get_v1', 'qianchuan_ad_detail_get_v1'], ctx => list(filterById(ctx.state.ads, ctx.params, 'ad_id')))
handle('qianchuan_ad_create_v1', createAd)
handle('qianchuan_ad_update_v1', ctx => patchListed(ctx.state.ads, ctx.params, 'ad_id', 'ad_ids', {
  ad_name: pickString(ctx.params, ['name', 'ad_name']),
  budget: pickNumber(ctx.params, ['budget']),
  cpa_bid: pickNumber(ctx.params, ['bid', 'cpa_bid']),
  roi2_goal: pickNumber(ctx.params, ['roi_goal', 'roi2_goal']),
  schedule_type: pickString(ctx.params, ['schedule_type']),
  schedule_time: pickString(ctx.params, ['schedule_time']),
}))
handle('qianchuan_ad_status_update_v1', ctx => patchListed(ctx.state.ads, ctx.params, 'ad_id', 'ad_ids', {
  status: adStatus(pickString(ctx.params, ['opt_status', 'status'])),
}))
handle('qianchuan_ad_budget_update_v1', ctx => patchListed(ctx.state.ads, ctx.params, 'ad_id', 'ad_ids', {
  budget: pickNumber(ctx.params, ['budget']),
}))
handle('qianchuan_ad_bid_update_v1', ctx => patchListed(ctx.state.ads, ctx.params, 'ad_id', 'ad_ids', {
  cpa_bid: pickNumber(ctx.params, ['bid', 'cpa_bid']),
}))
handle('qianchuan_roi_goal_update_v1', ctx => patchListed(ctx.state.ads, ctx.params, 'ad_id', 'ad_ids', {
  roi2_goal: pickNumber(ctx.params, ['roi_goal', 'roi2_goal']),
}))
handle([
  'qianchuan_ad_schedule_date_update_v1',
  'qianchuan_ad_schedule_time_update_v1',
  'qianchuan_ad_schedule_fixed_range_update_v1',
  'qianchuan_ad_region_update_v1',
], ctx => patchListed(ctx.state.ads, ctx.params, 'ad_id', 'ad_ids', {
  schedule_type: pickString(ctx.params, ['schedule_type']),
  schedule_time: pickString(ctx.params, ['schedule_time']),
}))
handle('qianchuan_report_advertiser_get_v1', ctx => list([{
  advertiser_id: Number(ctx.advertiserId),
  stat_cost: 1860.2,
  show_cnt: 420000,
  click_cnt: 9800,
  pay_order_count: 126,
  pay_order_amount: 42880,
  roi: 23.05,
}]))
handle('qianchuan_report_ad_get_v1', ctx => list(ctx.state.ads.map((ad, index) => ({
  ad_id: ad.ad_id,
  ad_name: ad.ad_name,
  stat_cost: index === 0 ? 640.8 : 1219.4,
  show_cnt: index === 0 ? 180000 : 240000,
  click_cnt: index === 0 ? 4100 : 5700,
  pay_order_amount: index === 0 ? 16800 : 26080,
  roi: index === 0 ? 26.2 : 21.4,
}))))
handle([
  'qianchuan_report_live_get_v1',
  'qianchuan_today_live_room_get_v1',
  'qianchuan_report_today_live_room_data_get_v1',
], () => list([LIVE_ROOM]))
handle('qianchuan_today_live_room_detail_get_v1', () => ok({ ...LIVE_ROOM, status: 'LIVING' }))
handle('qianchuan_today_live_room_flow_performance_get_v1', () => ok({
  room_id: LIVE_ROOM_ID,
  natural_flow: 0.62,
  ad_flow: 0.38,
  show_cnt: 15200,
  click_cnt: 860,
}))
handle([
  'qianchuan_product_available_get_v1',
  'qianchuan_uni_promotion_product_get_v1',
  'qianchuan_uni_promotion_ad_product_get_v1',
  'qianchuan_uni_promotion_product_aweme_get_v1',
  'qianchuan_aweme_product_available_get_v1',
], () => list(PRODUCTS))
handle('qianchuan_today_live_room_product_list_get_v1', () => list(
  PRODUCTS.map(product => ({ ...product, room_id: LIVE_ROOM_ID })),
))
handle('qianchuan_shop_advertiser_list_v1', ctx => list([
  { advertiser_id: Number(ctx.advertiserId), advertiser_name: '演示广告主' },
]))
handle(['qianchuan_aweme_authorized_get_v1', 'qianchuan_uni_aweme_authorized_get_v1'], () => list([AWEME]))
handle(['qianchuan_suggest_budget_v1', 'qianchuan_uni_aweme_suggest_budget_v1'], () => ok({
  budget: 500,
  budget_min: 300,
  budget_max: 2000,
}))
handle(['qianchuan_suggest_roi_goal_v1', 'qianchuan_aweme_suggest_roi_goal_v1'], () => ok({
  ecp_roi_goal: 2.5,
  roi_goal: 2.5,
}))
handle(['qianchuan_suggest_bid_v1', 'qianchuan_aweme_suggest_bid_v1'], () => ok({ suggest_bid: 28.5 }))
handle('qianchuan_estimate_effect_v1', () => ok({ show_cnt: 120000, pay_order_amount: 8600, roi: 2.1 }))
handle('qianchuan_lq_ad_get_v1', () => list([]))
handle('qianchuan_ad_learing_status_get_v1', ctx => list(
  ctx.state.ads.map(ad => ({ ad_id: ad.ad_id, learning_status: 'LEARNED' })),
))
handle('qianchuan_ad_reject_reason_v1', () => list([]))
handle('qianchuan_ad_compensate_status_get_v1', ctx => list(
  ctx.state.ads.map(ad => ({ ad_id: ad.ad_id, compensate_status: 'COMPENSATE_STATUS_NONE' })),
))
handle('qianchuan_uni_aweme_ad_create_v1', createUniAd)
handle('qianchuan_uni_aweme_ad_update_v1', ctx => patchListed(ctx.state.uniAds, ctx.params, 'ad_id', 'ad_ids', {
  name: pickString(ctx.params, ['name', 'ad_name']),
  budget: pickNumber(ctx.params, ['budget']),
  roi2_goal: pickNumber(ctx.params, ['roi_goal', 'roi2_goal']),
}))
handle('qianchuan_uni_promotion_list_v1', ctx => list(ctx.state.uniAds))
handle('qianchuan_uni_promotion_ad_status_update_v1', ctx => patchListed(
  ctx.state.uniAds,
  ctx.params,
  'ad_id',
  'ad_ids',
  { status: adStatus(pickString(ctx.params, ['opt_status', 'status'])) },
))
handle('qianchuan_uni_promotion_ad_budget_update_v1', ctx => patchListed(ctx.state.uniAds, ctx.params, 'ad_id', 'ad_ids', {
  budget: pickNumber(ctx.params, ['budget']),
}))
handle('qianchuan_uni_promotion_ad_roi2_goal_update_v1', ctx => patchListed(ctx.state.uniAds, ctx.params, 'ad_id', 'ad_ids', {
  roi2_goal: pickNumber(ctx.params, ['roi_goal', 'roi2_goal']),
}))
handle(['qianchuan_aweme_order_create_v1', 'qianchuan_aweme_uni_promotion_order_create_v1'], createOrder)
handle(['qianchuan_aweme_order_get_v1', 'qianchuan_aweme_uni_promotion_order_get_v1'], ctx => list(ctx.state.orders))
handle('file_image_ad_v2', ctx => ok({ id: `mock-image-${ctx.alloc()}`, size: 1024 }))
handle('file_video_ad_v2', ctx => ok({ video_id: `mock-video-${ctx.alloc()}`, size: 4096 }))
handle('file_audio_ad_v2', ctx => ok({ audio_id: `mock-audio-${ctx.alloc()}`, size: 512 }))

export class MockQianchuanApi {
  #nextId = 100001
  #byAdvertiser = new Map<string, AdvertiserState>()

  invoke(tool: OfficialTool, advertiserId: string, params: Params): Row {
    const ctx: Ctx = {
      advertiserId,
      params,
      state: this.#state(advertiserId),
      alloc: () => {
        const id = this.#nextId
        this.#nextId += 1
        return id
      },
    }
    const handler = HANDLERS[tool.name]
    if (handler !== undefined) return handler(ctx)
    return tool.access === 'write' ? genericWrite(ctx, tool.name) : list([])
  }

  #state(advertiserId: string): AdvertiserState {
    const existing = this.#byAdvertiser.get(advertiserId)
    if (existing !== undefined) return existing
    const created = seedState()
    this.#byAdvertiser.set(advertiserId, created)
    return created
  }
}
