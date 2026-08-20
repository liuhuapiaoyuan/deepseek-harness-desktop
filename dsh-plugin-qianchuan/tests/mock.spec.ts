import { describe, expect, it } from 'vitest'
import { OFFICIAL_TOOLS } from '../src/commerce/catalog.js'
import { MockQianchuanApi } from '../src/commerce/mock.js'
import { DEMO_ADVERTISER_ID, DEMO_LIVE_AD_PARAMS, officialTool } from './fixtures.js'

describe('qianchuan mock API', () => {
  it('returns code 0 for every official read and write tool', () => {
    const api = new MockQianchuanApi()
    for (const tool of OFFICIAL_TOOLS) {
      const result = api.invoke(tool, DEMO_ADVERTISER_ID, {
        name: 'demo',
        product_id: 31001,
        ad_id: 99001,
        ad_ids: [99001],
        campaign_id: 88001,
        campaign_ids: [88001],
        budget: 300,
      })
      expect(result, tool.name).toEqual(expect.objectContaining({ code: 0, mock: true }))
    }
  })

  it('creates a live-hosting plan and lists it afterwards', () => {
    const api = new MockQianchuanApi()
    const created = api.invoke(officialTool('qianchuan_ad_create_v1'), DEMO_ADVERTISER_ID, DEMO_LIVE_AD_PARAMS)
    const adId = (created.data as { ad_id?: number }).ad_id
    expect(adId).toEqual(expect.any(Number))
    const listed = api.invoke(officialTool('qianchuan_ad_get_v1'), DEMO_ADVERTISER_ID, {})
    expect((listed.data as { list?: unknown[] }).list).toEqual(expect.arrayContaining([
      expect.objectContaining({
        ad_id: adId,
        ad_name: DEMO_LIVE_AD_PARAMS.name,
        product_id: 31001,
        budget: 30000,
        roi2_goal: 2,
      }),
    ]))
  })

  it('returns campaign_ids for campaign status writes, not ad_ids', () => {
    const api = new MockQianchuanApi()
    const result = api.invoke(officialTool('qianchuan_batch_campaign_status_update_v1'), DEMO_ADVERTISER_ID, {
      campaign_ids: [88001],
      opt_status: 'DISABLE',
    })
    expect(result.data).toEqual({ campaign_ids: [88001], errors: [] })
  })
})
