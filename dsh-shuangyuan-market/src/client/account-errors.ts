import type { MarketLocaleKey } from './locales.js'
import { MarketApiError } from './api.js'

export function accountErrorCopy(error: unknown, t: (key: MarketLocaleKey) => string): string {
  if (error instanceof MarketApiError) {
    if (error.code === 'not-configured') return t('accountNotConfigured')
    if (error.code === 'unauthorized' || error.status === 401) return t('accountLoginInvalid')
    if (error.code === 'unavailable' || error.code === 'invalid-response') return t('accountUnavailable')
  }
  return t('accountUnavailable')
}
