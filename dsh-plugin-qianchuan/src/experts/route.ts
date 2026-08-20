import { QIANCHUAN_EXPERTS } from './roster.js'
import type { QianchuanExpertSlug } from './types.js'

function slugsList(slugs: readonly string[]): string {
  return slugs.map(slug => `\`${slug}\``).join(', ')
}

const PRODUCT = slugsList(['qianchuan-product-operator'] satisfies QianchuanExpertSlug[])
const DIAGNOSE = slugsList(['qianchuan-delivery-diagnoser'] satisfies QianchuanExpertSlug[])
const BUILD = slugsList(['qianchuan-campaign-builder'] satisfies QianchuanExpertSlug[])
const BID = slugsList(['qianchuan-bid-budget'] satisfies QianchuanExpertSlug[])
const LIVE = slugsList(['qianchuan-live-operator'] satisfies QianchuanExpertSlug[])

/**
 * Parent-session routing: summon Qianchuan experts by exact slug.
 * Child expert sessions must not inherit this section.
 */
export const QIANCHUAN_PARENT_ROUTE_PROMPT = `## Qianchuan expert routing
When the user talks about Qianchuan shops, deliverable products, ad spend, campaigns, or live ads, do not answer from general marketing knowledge and do not scan the full Qianchuan MCP tool list yourself.
Call \`summon_expert\` with an exact slug and a self-contained task (shop clues, product names, time range, and the user request).
Routing:
- products / 可投 / 选品 / 没品 / 有品 → ${PRODUCT}
- spend / ROI / 消耗 / 掉量 / 低效 / 拒审 / 学习期 → ${DIAGNOSE}
- create campaign / 开计划 / 通投 / 全域 / 投这个品 → ${BUILD}
- budget / bid / 改预算 / 改出价 → ${BID}
- live / 直播间 / 今日直播 → ${LIVE}
The product operator must run before campaign creation when no product_id is known.
If the user only asks how many shops are bound, you may call the local shop list tool directly.
Enabled Qianchuan experts: ${QIANCHUAN_EXPERTS.map(expert => expert.slug).join(', ')}.`
