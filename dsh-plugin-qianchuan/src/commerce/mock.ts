/** Fixture payloads returned when Config.apiKey is `test`. */

function ok(data: unknown): Record<string, unknown> {
  return { code: 0, message: 'OK', request_id: 'mock-request', mock: true, data }
}

function list(rows: unknown[]): Record<string, unknown> {
  return ok({
    list: rows,
    page_info: { page: 1, page_size: rows.length, total_number: rows.length, total_page: 1 },
  })
}

const CAMPAIGNS = [
  { campaign_id: 88001, campaign_name: '春上新-通投', status: 'CAMPAIGN_STATUS_ENABLE', budget: 800 },
  { campaign_id: 88002, campaign_name: '直播间-日常销售', status: 'CAMPAIGN_STATUS_ENABLE', budget: 1500 },
]

const ADS = [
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
    campaign_id: 88002,
    budget: 900,
    roi2_goal: 2.4,
  },
]

const FIXTURES: Record<string, (advertiserId: string) => Record<string, unknown>> = {
  oauth2_advertiser_get: advertiserId => ok({
    list: [
      { advertiser_id: Number(advertiserId), advertiser_name: '演示广告主', account_role: 'ADVERTISER' },
    ],
  }),
  advertiser_info_v2: advertiserInfo,
  advertiser_public_info_v2: advertiserInfo,
  qianchuan_account_balance_get_v1: () => ok({
    general_balance: 12800.5,
    bidding_balance: 8600,
    brand_balance: 4200.5,
  }),
  qianchuan_account_budget_get_v1: () => ok({ budget_mode: 'BUDGET_MODE_DAY', budget: 3000 }),
  qianchuan_advertiser_type_get_v1: () => ok({ advertiser_type: 'SHOP' }),
  qianchuan_finance_wallet_get_v1: () => ok({
    total_balance: 12800.5,
    grant_balance: 800,
    general_balance: 8600,
    brand_balance: 3400.5,
  }),
  qianchuan_finance_detail_get_v1: () => list([
    { create_time: '2026-08-18 10:00:00', amount: -320.4, cash_type: 'CONSUME' },
    { create_time: '2026-08-17 21:12:00', amount: 2000, cash_type: 'RECHARGE' },
  ]),
  qianchuan_campaign_list_get_v1: () => list(CAMPAIGNS),
  qianchuan_ad_get_v1: () => list(ADS),
  qianchuan_ad_detail_get_v1: () => list(ADS),
  qianchuan_report_advertiser_get_v1: advertiserId => list([{
    advertiser_id: Number(advertiserId),
    stat_cost: 1860.2,
    show_cnt: 420000,
    click_cnt: 9800,
    pay_order_count: 126,
    pay_order_amount: 42880,
    roi: 23.05,
  }]),
  qianchuan_report_ad_get_v1: () => list(ADS.map((ad, index) => ({
    ad_id: ad.ad_id,
    stat_cost: index === 0 ? 640.8 : 1219.4,
    show_cnt: index === 0 ? 180000 : 240000,
    click_cnt: index === 0 ? 4100 : 5700,
    pay_order_amount: index === 0 ? 16800 : 26080,
    roi: index === 0 ? 26.2 : 21.4,
  }))),
  qianchuan_report_live_get_v1: liveRoom,
  qianchuan_today_live_room_get_v1: liveRoom,
  qianchuan_product_available_get_v1: () => list([
    { product_id: 31001, name: '演示连衣裙', stock: 240, price: 129.9 },
    { product_id: 31002, name: '演示口红', stock: 88, price: 89 },
  ]),
  qianchuan_shop_advertiser_list_v1: advertiserId => list([
    { advertiser_id: Number(advertiserId), advertiser_name: '演示广告主' },
  ]),
}

function advertiserInfo(advertiserId: string): Record<string, unknown> {
  return ok({
    list: [{ id: Number(advertiserId), name: '演示广告主', status: 'STATUS_ENABLE' }],
  })
}

function liveRoom(): Record<string, unknown> {
  return list([{
    room_id: 66001,
    aweme_name: '演示直播号',
    stat_cost: 980.6,
    watch_cnt: 15200,
    pay_order_amount: 21400,
  }])
}

export function mockOfficialTool(name: string, advertiserId: string): Record<string, unknown> {
  const fixture = FIXTURES[name]
  return fixture === undefined ? list([]) : fixture(advertiserId)
}
