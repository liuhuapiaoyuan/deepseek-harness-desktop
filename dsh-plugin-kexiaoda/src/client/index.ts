import type { ClientContext } from '@deepseek-ai/dsh-client-runtime/client'
import type {} from '@deepseek-ai/dsh-client-locale/client'
import type {} from '@deepseek-ai/dsh-client-ui-layout/client'
import type {} from '@deepseek-ai/dsh-client-ui-sidebar/client'
import type { KexiaodaLocaleKey } from './locales.js'
import { BrandMark } from './BrandMark.js'
import { BrandPresenter } from './BrandPresenter.js'
import { en, zh } from './locales.js'
import { installKexiaodaStyles } from './styles.js'

declare module '@deepseek-ai/dsh-client-ui-slots' {
  interface LocaleNamespaceMap {
    kexiaoda: KexiaodaLocaleKey
  }
}

export const inject = ['slots', 'locale']
export const NS = 'kexiaoda'

/**
 * Register KeXiaoDa skin styles and additive slot occupants.
 * Official sidebar/conversation occupants stay in place; their hardcoded
 * DeepSeek chrome is covered through documented `data-slot` / `data-phase`
 * seams rather than by shadowing those single seats.
 */
export function apply(ctx: ClientContext): void {
  ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'kexiaoda: dictionaries')
  ctx.effect(() => installKexiaodaStyles(), 'kexiaoda: styles')
  ctx.slots.inject('sidebar.footer.action', () => ctx.slots.register({
    name: 'sidebar.footer.action',
    id: 'kexiaoda',
    order: 0,
    label: () => ctx.locale.bind(NS)('productName'),
    locale: NS,
  }, BrandMark))
  ctx.slots.inject('shell.overlay', () => ctx.slots.register({
    name: 'shell.overlay',
    id: 'kexiaoda',
    order: 0,
    locale: NS,
  }, BrandPresenter))
}
