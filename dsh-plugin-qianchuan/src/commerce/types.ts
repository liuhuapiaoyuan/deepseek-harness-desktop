/** Shared Qianchuan commerce types. */

export type ToolAccess = 'read' | 'write'

export type HttpMethod = 'GET' | 'POST'

export interface OfficialTool {
  readonly name: string
  readonly description: string
  readonly path: string
  readonly method: HttpMethod
  readonly access: ToolAccess
}

export interface Shop {
  readonly id: string
  readonly name: string
  readonly advertiserId: string
  readonly bindingId: string
  readonly awemeId: string
}

export type BindingStatus = 'ok' | 'error'

export interface Binding {
  readonly id: string
  readonly label: string
  readonly apiKey: string
  readonly apiKeyMasked: string
  readonly status: BindingStatus
  readonly lastValidatedAt: string
  readonly error: string
}

export interface ShopState {
  readonly currentShopId: string | null
  readonly shops: readonly Shop[]
  readonly bindings: readonly Binding[]
}

export interface ShopInput {
  readonly id: string
  readonly name: string
  readonly advertiserId: string
  readonly bindingId?: string
  readonly awemeId?: string
}

export interface CommerceConfig {
  readonly apiKey: string
  readonly baseUrl: string
  readonly dataDir: string
}

export interface ToolCallInput {
  readonly advertiser_id?: string | undefined
  readonly params?: Record<string, unknown> | undefined
}

export const MOCK_API_KEY = 'test'
export const DEMO_BINDING_ID = 'b-demo'

export const DEMO_BINDING: Binding = {
  id: DEMO_BINDING_ID,
  label: '演示 MCP',
  apiKey: MOCK_API_KEY,
  apiKeyMasked: MOCK_API_KEY,
  status: 'ok',
  lastValidatedAt: '',
  error: '',
}

export const DEMO_SHOPS: readonly Shop[] = [
  { id: 'shop-demo-1', name: '演示店铺·服饰', advertiserId: '1700000001', bindingId: DEMO_BINDING_ID, awemeId: '' },
  { id: 'shop-demo-2', name: '演示店铺·美妆', advertiserId: '1700000002', bindingId: DEMO_BINDING_ID, awemeId: '' },
  { id: 'shop-demo-3', name: '演示店铺·食品', advertiserId: '1700000003', bindingId: DEMO_BINDING_ID, awemeId: '' },
]

export function isMockApiKey(apiKey: string): boolean {
  return apiKey === MOCK_API_KEY
}

export function normalizeShop(input: ShopInput): Shop {
  return {
    id: input.id,
    name: input.name,
    advertiserId: input.advertiserId,
    bindingId: input.bindingId ?? '',
    awemeId: input.awemeId ?? '',
  }
}
