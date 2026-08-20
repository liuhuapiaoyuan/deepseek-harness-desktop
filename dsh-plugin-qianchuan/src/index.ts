/** Qianchuan Host face: local MCP HTTP server. Does not load dsh-mcp-client. */

import type { Context } from '@deepseek-ai/cordis'
import z from '@deepseek-ai/schemastery'
import { addBindingFromPreview, migrateLegacyCatalog, removeBinding } from './commerce/catalog-state.js'
import { previewShopsFromKey } from './commerce/preview.js'
import { DEFAULT_BASE_URL, DEFAULT_MCP_PORT, createRuntime, type QianchuanRuntime } from './commerce/runtime.js'
import {
  QIANCHUAN_SETTINGS_NAMESPACE,
  QianchuanShopSettingsSchema,
  emptyShopSettings,
  type QianchuanShopSettings,
  type ShopSettingsHandle,
} from './commerce/shop-settings.js'
import { MOCK_API_KEY } from './commerce/types.js'
import { parentSessionWriteGuard } from './experts/parent-guard.js'
import { listenQianchuanHttp } from './mcp/http.js'

interface ToolsHost {
  readonly tools: {
    guard: (guard: typeof parentSessionWriteGuard) => () => void
  }
}

export { DEFAULT_BASE_URL, DEFAULT_MCP_PORT } from './commerce/runtime.js'
export { QIANCHUAN_SETTINGS_NAMESPACE } from './commerce/shop-settings.js'
export { MCP_PATH, mcpListenUrl } from './mcp/http.js'

export const name = 'qianchuan'

export interface Config {
  /** Ocean Engine Access-Token. The value `test` enables fixture data. */
  apiKey: string
  /** Marketing API host. */
  baseUrl: string
  /** Loopback port for Streamable HTTP MCP; must match the mcp-client url. */
  mcpPort: number
  /** Directory for shops.json. Empty uses ~/.dsh-plugin-qianchuan. */
  dataDir: string
}

export const Config: z<Config> = z.object({
  apiKey: z.string().role('secret').default(MOCK_API_KEY),
  baseUrl: z.string().default(DEFAULT_BASE_URL),
  mcpPort: z.number().step(1).min(0).default(DEFAULT_MCP_PORT),
  dataDir: z.string().default(''),
})

/**
 * Start the local Qianchuan MCP HTTP server.
 * Tools reach the model only when @deepseek-ai/dsh-mcp-client is installed
 * and composed (see cordis.patch.yml).
 */
export async function apply(ctx: Context, config: Config): Promise<void> {
  const runtime = createRuntime({
    apiKey: config.apiKey,
    baseUrl: config.baseUrl,
    dataDir: config.dataDir,
  })
  const server = await listenQianchuanHttp(runtime, config.mcpPort)
  ctx.effect(() => () => server.close(), 'qianchuan: mcp http')
  ctx.inject(['tools'], toolsCtx => {
    (toolsCtx as Context & ToolsHost).tools.guard(parentSessionWriteGuard)
  })
  let attached = Promise.resolve()
  ctx.inject(['settings'], settingsCtx => {
    const settings = (settingsCtx as Context & {
      settings: { register: (ns: string, schema: unknown) => ShopSettingsHandle }
    }).settings
    const scope = settings.register(QIANCHUAN_SETTINGS_NAMESPACE, QianchuanShopSettingsSchema)
    attached = attachShopSettings(runtime, scope)
  })
  await attached
}

async function attachShopSettings(
  runtime: QianchuanRuntime,
  scope: ShopSettingsHandle,
): Promise<void> {
  const current = { ...emptyShopSettings(), ...scope.get() }
  const migrated = migrateLegacyCatalog(current)
  if (catalogNeedsWrite(current, migrated)) {
    await scope.replace({ ...current, ...migrated })
  }
  await runtime.shops.attachSettings(scope)
  applySelectedKey(runtime, scope.get())
  let previewGeneration = 0
  let bindGeneration = 0
  scope.watch((next, prev) => {
    applySelectedKey(runtime, next)
    const previewNonce = next.previewNonce ?? 0
    const prevPreview = prev.previewNonce ?? 0
    if (previewNonce !== prevPreview && previewNonce > 0) {
      void runPreview(
        scope,
        runtime,
        next.draftApiKey ?? '',
        ++previewGeneration,
        generation => generation === previewGeneration,
      )
    }
    const bindNonce = next.bindNonce ?? 0
    const prevBind = prev.bindNonce ?? 0
    if (bindNonce !== prevBind && bindNonce > 0) {
      void runBind(scope, ++bindGeneration, generation => generation === bindGeneration)
    }
    const removeNonce = next.removeBindingNonce ?? 0
    const prevRemove = prev.removeBindingNonce ?? 0
    if (removeNonce !== prevRemove && removeNonce > 0 && (next.removeBindingId ?? '').length > 0) {
      void runRemoveBinding(scope, next.removeBindingId)
    }
  })
}

function catalogNeedsWrite(
  current: QianchuanShopSettings,
  migrated: ReturnType<typeof migrateLegacyCatalog>,
): boolean {
  return current.apiKey !== migrated.apiKey
    || current.currentShopId !== migrated.currentShopId
    || JSON.stringify(current.shops) !== JSON.stringify(migrated.shops)
    || JSON.stringify(current.bindings) !== JSON.stringify(migrated.bindings)
}

function applySelectedKey(runtime: QianchuanRuntime, section: QianchuanShopSettings): void {
  const shop = section.shops.find(item => item.id === section.currentShopId) ?? section.shops[0]
  const binding = shop === undefined
    ? undefined
    : section.bindings.find(item => item.id === shop.bindingId)
  const selected = binding ?? section.bindings[0]
  if (selected !== undefined && selected.apiKey.length > 0) runtime.setApiKey(selected.apiKey)
}

async function runPreview(
  handle: ShopSettingsHandle,
  runtime: QianchuanRuntime,
  rawKey: string,
  generation: number,
  isCurrent: (generation: number) => boolean,
): Promise<void> {
  await handle.replace({
    ...handle.get(),
    previewStatus: 'loading',
    previewError: '',
    previewShops: [],
  })
  try {
    const previewShops = await previewShopsFromKey({
      apiKey: rawKey,
      baseUrl: runtime.config.baseUrl,
    })
    if (!isCurrent(generation)) return
    await handle.replace({
      ...handle.get(),
      previewShops,
      previewStatus: 'ready',
      previewError: '',
    })
  } catch {
    if (!isCurrent(generation)) return
    await handle.replace({
      ...handle.get(),
      previewShops: [],
      previewStatus: 'error',
      previewError: 'Could not reach Qianchuan.',
    })
  }
}

async function runBind(
  handle: ShopSettingsHandle,
  generation: number,
  isCurrent: (generation: number) => boolean,
): Promise<void> {
  await handle.replace({ ...handle.get(), bindStatus: 'loading', bindError: '' })
  const current = handle.get()
  const added = addBindingFromPreview({
    currentShopId: current.currentShopId,
    shops: current.shops,
    bindings: current.bindings,
  }, {
    apiKey: current.draftApiKey,
    label: current.draftLabel,
    preview: current.previewShops,
    advertiserIds: current.bindAdvertiserIds,
    overwrite: current.bindOverwrite,
    now: new Date().toISOString(),
  })
  if (!isCurrent(generation)) return
  if (added === undefined) {
    await handle.replace({
      ...handle.get(),
      bindStatus: 'error',
      bindError: 'Select at least one shop.',
    })
    return
  }
  await handle.replace({
    ...handle.get(),
    ...added.catalog,
    draftApiKey: '',
    draftLabel: '',
    previewShops: [],
    previewStatus: 'idle',
    previewError: '',
    bindAdvertiserIds: [],
    bindOverwrite: false,
    bindStatus: 'ready',
    bindError: '',
  })
}

async function runRemoveBinding(handle: ShopSettingsHandle, bindingId: string): Promise<void> {
  const current = handle.get()
  const catalog = removeBinding({
    currentShopId: current.currentShopId,
    shops: current.shops,
    bindings: current.bindings,
  }, bindingId)
  await handle.replace({
    ...current,
    ...catalog,
    removeBindingId: '',
  })
}
