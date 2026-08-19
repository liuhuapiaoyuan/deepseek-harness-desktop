import type { ClientContext } from '@deepseek-ai/dsh-client-runtime/client'
import type {} from '@deepseek-ai/dsh-client-locale/client'
import type {} from '@deepseek-ai/dsh-client-ui-layout/client'
import type {} from '@deepseek-ai/dsh-client-ui-settings/client'
import type {} from '@deepseek-ai/dsh-client-ui-sidebar/client'
import type { MarketLocaleKey } from './locales.js'
import { AccountOnboarding } from './AccountOnboarding.js'
import { AccountSettingsSection } from './AccountSettingsSection.js'
import { DeepSeekOnboardingSuppressor } from './DeepSeekOnboardingSuppressor.js'
import { SlotSuppressor } from './SlotSuppressor.js'
import { createAccountViewStore } from './account-store.js'
import { MarketLauncher } from './MarketLauncher.js'
import { MarketOverlay } from './MarketOverlay.js'
import { MarketSettingsTab } from './MarketSettingsTab.js'
import { createMarketViewStore } from './market-view-store.js'
import { en, zh } from './locales.js'
import { installMarketStyles } from './styles.js'

declare module '@deepseek-ai/dsh-client-ui-slots' {
  interface LocaleNamespaceMap {
    'shuangyuan-market': MarketLocaleKey
  }
}

export const inject = ['slots', 'locale']
export const NS = 'shuangyuan-market'

export function apply(ctx: ClientContext): void {
  const marketView = createMarketViewStore()
  const accountView = createAccountViewStore()
  const readLocale = () => ctx.locale.getLocale().active
  ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'shuangyuan-market: dictionaries')
  ctx.effect(() => installMarketStyles(), 'shuangyuan-market: styles')
  ctx.slots.inject('settings.plugins.tab', () => ctx.slots.register({
    name: 'settings.plugins.tab',
    id: 'shuangyuan-market',
    order: 20,
    label: () => ctx.locale.bind(NS)('tab'),
    locale: NS,
    inject: () => ({ readLocale }),
  }, MarketSettingsTab))
  ctx.slots.inject('sidebar.footer.action', () => ctx.slots.register({
    name: 'sidebar.footer.action',
    id: 'shuangyuan-market',
    order: 10,
    label: () => ctx.locale.bind(NS)('store'),
    locale: NS,
    store: marketView,
  }, MarketLauncher))
  ctx.slots.inject('shell.overlay', () => ctx.slots.register({
    name: 'shell.overlay',
    id: 'shuangyuan-market',
    order: 10,
    locale: NS,
    store: marketView,
    inject: () => ({ readLocale }),
  }, MarketOverlay))
  ctx.slots.inject('settings.onboarding', () => ctx.slots.register({
    name: 'settings.onboarding',
    id: 'shuangyuan-account',
    order: -50,
    locale: NS,
    store: accountView,
  }, AccountOnboarding))
  ctx.slots.inject('settings.onboarding', () => ctx.slots.register({
    name: 'settings.onboarding',
    id: 'deepseek-official',
    order: 0,
    priority: -1,
  }, DeepSeekOnboardingSuppressor))
  ctx.slots.inject('settings.section', () => ctx.slots.register({
    name: 'settings.section',
    id: 'shuangyuan-account',
    order: 5,
    label: () => ctx.locale.bind(NS)('accountNav'),
    locale: NS,
    store: accountView,
  }, AccountSettingsSection))
  ctx.slots.inject('settings.section', () => ctx.slots.register({
    name: 'settings.section',
    id: 'models',
    order: 10,
    priority: -1,
  }, SlotSuppressor))
  ctx.slots.inject('settings.action', () => ctx.slots.register({
    name: 'settings.action',
    id: 'open-document',
    order: 0,
    priority: -1,
  }, SlotSuppressor))
}
