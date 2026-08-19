/** Harness user-settings document for bound Qianchuan MCP grants and shops. */

import z from '@deepseek-ai/schemastery'
import type { Binding, Shop, ShopState } from './types.js'
import type { PreviewShop } from './preview.js'

/** Settings namespace the Qunxing settings page binds through `settingsScope`. */
export const QIANCHUAN_SETTINGS_NAMESPACE = 'qianchuan'

export type QianchuanPreviewStatus = 'idle' | 'loading' | 'ready' | 'error'

export interface QianchuanShopSettings {
  currentShopId: string
  shops: Shop[]
  bindings: Binding[]
  /** Legacy single-key field kept so older documents can migrate. */
  apiKey: string
  draftApiKey: string
  draftLabel: string
  previewNonce: number
  previewShops: PreviewShop[]
  previewStatus: QianchuanPreviewStatus
  previewError: string
  bindNonce: number
  bindAdvertiserIds: string[]
  bindOverwrite: boolean
  bindStatus: QianchuanPreviewStatus
  bindError: string
  removeBindingNonce: number
  removeBindingId: string
}

const previewStatus = z.union([
  z.const('idle' as const),
  z.const('loading' as const),
  z.const('ready' as const),
  z.const('error' as const),
]).default('idle')

export const QianchuanShopSettingsSchema: z<QianchuanShopSettings> = z.object({
  currentShopId: z.string().default(''),
  shops: z.array(z.object({
    id: z.string(),
    name: z.string(),
    advertiserId: z.string(),
    bindingId: z.string().default(''),
    awemeId: z.string().default(''),
  })).default([]),
  bindings: z.array(z.object({
    id: z.string(),
    label: z.string().default(''),
    apiKey: z.string().role('secret').default(''),
    apiKeyMasked: z.string().default(''),
    status: z.union([z.const('ok' as const), z.const('error' as const)]).default('ok'),
    lastValidatedAt: z.string().default(''),
    error: z.string().default(''),
  })).default([]),
  apiKey: z.string().role('secret').default(''),
  draftApiKey: z.string().role('secret').default(''),
  draftLabel: z.string().default(''),
  previewNonce: z.number().default(0),
  previewShops: z.array(z.object({
    advertiserId: z.string(),
    name: z.string(),
    awemeId: z.string().default(''),
  })).default([]),
  previewStatus,
  previewError: z.string().default(''),
  bindNonce: z.number().default(0),
  bindAdvertiserIds: z.array(z.string()).default([]),
  bindOverwrite: z.boolean().default(false),
  bindStatus: previewStatus,
  bindError: z.string().default(''),
  removeBindingNonce: z.number().default(0),
  removeBindingId: z.string().default(''),
})

/** Host `ctx.settings.register` owner handle used by ShopStore. */
export interface ShopSettingsHandle {
  get(): QianchuanShopSettings
  watch(callback: (next: QianchuanShopSettings, prev: QianchuanShopSettings) => void): () => void
  replace(section: QianchuanShopSettings): Promise<void>
}

export function emptyShopSettings(): QianchuanShopSettings {
  return {
    currentShopId: '',
    shops: [],
    bindings: [],
    apiKey: '',
    draftApiKey: '',
    draftLabel: '',
    previewNonce: 0,
    previewShops: [],
    previewStatus: 'idle',
    previewError: '',
    bindNonce: 0,
    bindAdvertiserIds: [],
    bindOverwrite: false,
    bindStatus: 'idle',
    bindError: '',
    removeBindingNonce: 0,
    removeBindingId: '',
  }
}

export function toShopState(settings: Pick<QianchuanShopSettings, 'currentShopId' | 'shops' | 'bindings'>): ShopState {
  return {
    currentShopId: settings.currentShopId.length > 0 ? settings.currentShopId : null,
    shops: settings.shops,
    bindings: settings.bindings,
  }
}

export function fromShopState(state: ShopState): Pick<QianchuanShopSettings, 'currentShopId' | 'shops' | 'bindings'> {
  return {
    currentShopId: state.currentShopId ?? '',
    shops: [...state.shops],
    bindings: [...state.bindings],
  }
}
