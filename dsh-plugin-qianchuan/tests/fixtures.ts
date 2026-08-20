import { OFFICIAL_TOOLS } from '../src/commerce/catalog.js'

export const DEMO_ADVERTISER_ID = '1700000001'

export const DEMO_LIVE_AD_PARAMS: Record<string, unknown> = {
  name: '演示连衣裙-直播间托管计划-0912',
  marketing_goal: 'LIVE_PROM_GOODS',
  marketing_scene: 'DAILY_SALE',
  delivery_mode: 'TONG_TOU',
  budget_mode: 'DAY_BUDGET',
  budget: 30000,
  bid_mode: 'ROI_BID',
  roi_goal: 2,
  product_id: 31001,
  schedule_type: 'SCHEDULE_FROM_NOW',
  schedule_time: '00:00-24:00',
}

export function officialTool(name: string) {
  const tool = OFFICIAL_TOOLS.find(item => item.name === name)
  if (tool === undefined) throw new Error(`catalog missing ${name}`)
  return tool
}
