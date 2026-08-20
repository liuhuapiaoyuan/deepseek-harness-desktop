import {
  BID_TOOLS,
  BUILD_TOOLS,
  DIAGNOSE_TOOLS,
  LIVE_TOOLS,
  PRODUCT_TOOLS,
} from './mcp.js'
import {
  BID_PERSONA,
  BUILD_PERSONA,
  DIAGNOSE_PERSONA,
  LIVE_PERSONA,
  PRODUCT_PERSONA,
} from './personas.js'
import { QIANCHUAN_EXPERT_DIVISION, type QianchuanExpert } from './types.js'

export const QIANCHUAN_EXPERTS: readonly QianchuanExpert[] = [
  {
    slug: 'qianchuan-product-operator',
    division: QIANCHUAN_EXPERT_DIVISION,
    name: '千川商品运营',
    nameEn: 'Qianchuan Product Operator',
    description: '拉当前店铺可投商品，区分商家/达人/直播间商品，空列表要说明原因。',
    descriptionEn: 'Lists deliverable products for the current shop and explains empty catalogs.',
    emoji: '📦',
    enabledByDefault: true,
    access: 'read',
    intents: ['商品', '可投', '选品', '没品', '有品', 'product', 'sku'],
    toolsAllow: PRODUCT_TOOLS,
    persona: PRODUCT_PERSONA,
  },
  {
    slug: 'qianchuan-delivery-diagnoser',
    division: QIANCHUAN_EXPERT_DIVISION,
    name: '千川投放诊断',
    nameEn: 'Qianchuan Delivery Diagnoser',
    description: '用报表和计划状态诊断消耗、ROI、低效、拒审和学习期，结论必须带 id 和数字。',
    descriptionEn: 'Diagnoses spend, ROI, rejects, and inefficient ads from live reports.',
    emoji: '📊',
    enabledByDefault: true,
    access: 'read',
    intents: ['消耗', 'roi', 'ROI', '掉量', '低效', '拒审', '学习期', '效果', 'spend'],
    toolsAllow: DIAGNOSE_TOOLS,
    persona: DIAGNOSE_PERSONA,
  },
  {
    slug: 'qianchuan-campaign-builder',
    division: QIANCHUAN_EXPERT_DIVISION,
    name: '千川计划创编',
    nameEn: 'Qianchuan Campaign Builder',
    description: '先拉可投商品并选定 product_id，再创建广告组或计划。未选品禁止 create。',
    descriptionEn: 'Creates campaigns only after a deliverable product_id is selected.',
    emoji: '🛠️',
    enabledByDefault: true,
    access: 'write',
    intents: ['开计划', '创编', '通投', '全域', '随心推', '投这个品', 'create campaign'],
    toolsAllow: BUILD_TOOLS,
    persona: BUILD_PERSONA,
  },
  {
    slug: 'qianchuan-bid-budget',
    division: QIANCHUAN_EXPERT_DIVISION,
    name: '千川预算出价',
    nameEn: 'Qianchuan Bid and Budget',
    description: '先读现状和建议值，再改预算、出价或 ROI 目标。',
    descriptionEn: 'Updates budget, bid, or ROI goal after reading current values.',
    emoji: '💰',
    enabledByDefault: true,
    access: 'write',
    intents: ['改预算', '改出价', 'roi目标', '日预算', 'budget', 'bid'],
    toolsAllow: BID_TOOLS,
    persona: BID_PERSONA,
  },
  {
    slug: 'qianchuan-live-operator',
    division: QIANCHUAN_EXPERT_DIVISION,
    name: '千川直播投放',
    nameEn: 'Qianchuan Live Operator',
    description: '先拉直播间和直播间商品，再看直播投放数据。',
    descriptionEn: 'Reads live rooms and their products before live-delivery analysis.',
    emoji: '📺',
    enabledByDefault: true,
    access: 'read',
    intents: ['直播', '直播间', '今日直播', '推直播', 'live'],
    toolsAllow: LIVE_TOOLS,
    persona: LIVE_PERSONA,
  },
]

export const QIANCHUAN_EXPERT_SLUGS = QIANCHUAN_EXPERTS.map(expert => expert.slug)

export function qianchuanExpertBySlug(slug: string): QianchuanExpert | undefined {
  return QIANCHUAN_EXPERTS.find(expert => expert.slug === slug)
}
