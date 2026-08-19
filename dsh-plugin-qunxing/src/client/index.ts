import type { ClientContext, SettingsScope } from '@deepseek-ai/dsh-client-runtime/client'
import type {} from '@deepseek-ai/dsh-client-locale/client'
import type {} from '@deepseek-ai/dsh-client-ui-conversation/client'
import type {} from '@deepseek-ai/dsh-client-ui-layout/client'
import type {} from '@deepseek-ai/dsh-client-ui-settings/client'
import type {} from '@deepseek-ai/dsh-client-ui-sidebar/client'
import type { QunxingLocaleKey } from './locales.js'
import { BrandMark } from './BrandMark.js'
import { BrandPresenter } from './BrandPresenter.js'
import { HeroShortcuts } from './HeroShortcuts.js'
import { QianchuanShopsSection } from './QianchuanShopsSection.js'
import type { QianchuanShopsSectionInjected } from './QianchuanShopsSection.js'
import { en, zh } from './locales.js'
import { openQianchuanOfficialAuth } from './open-official-auth.js'
import {
  EMPTY_QIANCHUAN_SHOP_SETTINGS,
  QIANCHUAN_SETTINGS_NAMESPACE,
  bindShopsFromPreview,
  decodeQianchuanShopSettings,
  planPreviewWrites,
  planShopWrites,
  selectShopSettings,
  shopScopeFromHost,
  unbindShopSettings,
  type QianchuanShopSettings,
} from './qianchuan-shops.js'
import { installQunxingStyles } from './styles.js'

declare module '@deepseek-ai/dsh-client-ui-slots' {
  interface LocaleNamespaceMap {
    qunxing: QunxingLocaleKey
  }
}

export const inject = ['slots', 'locale', 'settingsScope', 'connection', 'remote']
export const NS = 'qunxing'

/**
 * Register Qunxing skin styles and additive slot occupants.
 * Official sidebar/conversation occupants stay in place; their hardcoded
 * DeepSeek chrome is covered through documented `data-slot` / `data-phase`
 * seams rather than by shadowing those single seats. Hero prompt chips take
 * the additive `conversation.input.dock` list and hide after the first turn.
 * Qianchuan shop binding uses the official `settings.section` seat.
 */
export function apply(ctx: ClientContext): void {
  ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'qunxing: dictionaries')
  ctx.effect(() => installQunxingStyles(), 'qunxing: styles')
  ctx.slots.inject('sidebar.footer.action', () => ctx.slots.register({
    name: 'sidebar.footer.action',
    id: 'qunxing',
    order: 0,
    label: () => ctx.locale.bind(NS)('productName'),
    locale: NS,
  }, BrandMark))
  ctx.slots.inject('shell.overlay', () => ctx.slots.register({
    name: 'shell.overlay',
    id: 'qunxing',
    order: 0,
    locale: NS,
  }, BrandPresenter))
  ctx.slots.inject('conversation.input.dock', () => ctx.slots.register({
    name: 'conversation.input.dock',
    id: 'qunxing',
    order: 40,
    locale: NS,
  }, HeroShortcuts))
  ctx.slots.inject('settings.section', () => ctx.slots.register({
    name: 'settings.section',
    id: 'qunxing',
    order: 20,
    label: () => ctx.locale.bind(NS)('settingsNav'),
    locale: NS,
    inject: qianchuanShopsInjected(ctx),
  }, QianchuanShopsSection))
}

function qianchuanShopsInjected(ctx: ClientContext): () => QianchuanShopsSectionInjected {
  const host = ctx.settingsScope.bind<QianchuanShopSettings>({
    namespace: QIANCHUAN_SETTINGS_NAMESPACE,
    decode: decodeQianchuanShopSettings,
  })
  const scope = shopScopeFromHost(host)
  return () => ({
    scope,
    requestPreview: rawKey => commitWrites(host, current => planPreviewWrites(current, rawKey)),
    confirmBind: (advertiserIds, overwrite) => commitShopChange(
      host,
      current => bindShopsFromPreview(
        current,
        current.previewShops,
        advertiserIds,
        overwrite ? 'overwrite' : 'skip',
      ),
    ),
    selectShop: id => commitShopChange(host, current => selectShopSettings(current, id)),
    unbindShop: id => commitShopChange(host, current => unbindShopSettings(current, id)),
    openOfficialAuth: openQianchuanOfficialAuth,
  })
}

async function commitWrites(
  host: SettingsScope<QianchuanShopSettings>,
  plan: (current: QianchuanShopSettings) => Array<{ field: string, value: unknown }> | undefined,
): Promise<void> {
  const prev = host.getSnapshot().value ?? EMPTY_QIANCHUAN_SHOP_SETTINGS
  const writes = plan(prev)
  if (writes === undefined) throw new Error('invalid shop change')
  for (const write of writes) {
    await host.set(write.field, write.value)
  }
}

async function commitShopChange(
  host: SettingsScope<QianchuanShopSettings>,
  update: (current: QianchuanShopSettings) => QianchuanShopSettings | undefined,
): Promise<void> {
  await commitWrites(host, current => {
    const next = update(current)
    return next === undefined ? undefined : planShopWrites(current, next)
  })
}
