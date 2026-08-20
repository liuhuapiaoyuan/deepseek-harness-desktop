/** Qianchuan expert contribution that Agency can load as a persona catalog. */

export const QIANCHUAN_EXPERT_DIVISION = 'qianchuan'

export const QIANCHUAN_MCP_SERVER = 'qianchuan'

export type QianchuanExpertAccess = 'read' | 'write'

export type QianchuanExpertSlug =
  | 'qianchuan-product-operator'
  | 'qianchuan-delivery-diagnoser'
  | 'qianchuan-campaign-builder'
  | 'qianchuan-bid-budget'
  | 'qianchuan-live-operator'

export interface QianchuanExpert {
  readonly slug: QianchuanExpertSlug
  readonly division: typeof QIANCHUAN_EXPERT_DIVISION
  readonly name: string
  readonly nameEn: string
  readonly description: string
  readonly descriptionEn: string
  readonly emoji: string
  readonly enabledByDefault: true
  readonly access: QianchuanExpertAccess
  readonly intents: readonly string[]
  readonly toolsAllow: readonly string[]
  readonly persona: string
}

export type ExpertGateReason = 'no-shop' | 'no-product' | 'no-selection'

export type ExpertAction = 'read' | 'create'

export interface ExpertReadinessInput {
  readonly shops: readonly unknown[]
  readonly products?: readonly unknown[]
  readonly selectedProductId?: string
  readonly action: ExpertAction
}

export type ExpertReadiness =
  | { readonly ok: true }
  | { readonly ok: false; readonly reason: ExpertGateReason }
