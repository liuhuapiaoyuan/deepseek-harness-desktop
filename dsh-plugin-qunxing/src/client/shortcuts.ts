import type { QunxingLocaleKey } from './locales.js'

/** Pastel tone key consumed by the stylesheet via `data-tone`. */
export type QunxingShortcutTone =
  | 'products'
  | 'orders'
  | 'inventory'
  | 'afterSales'
  | 'available'
  | 'spend'
  | 'campaign'

/** One hero prompt chip. Labels and draft text live in locale, not here. */
export interface QunxingShortcut {
  readonly id: QunxingShortcutTone
  readonly label: QunxingLocaleKey
  readonly hint: QunxingLocaleKey
  readonly prompt: QunxingLocaleKey
}

/**
 * Commerce starter chips for the blank-session composer.
 * Click fills the draft; the user still sends.
 */
export const QUNXING_SHORTCUTS: readonly QunxingShortcut[] = [
  // Temporarily hidden until commerce lookup is ready.
  // { id: 'products', label: 'shortcutProducts', hint: 'shortcutProductsHint', prompt: 'shortcutProductsPrompt' },
  // { id: 'orders', label: 'shortcutOrders', hint: 'shortcutOrdersHint', prompt: 'shortcutOrdersPrompt' },
  // { id: 'inventory', label: 'shortcutInventory', hint: 'shortcutInventoryHint', prompt: 'shortcutInventoryPrompt' },
  // { id: 'afterSales', label: 'shortcutAfterSales', hint: 'shortcutAfterSalesHint', prompt: 'shortcutAfterSalesPrompt' },
  { id: 'available', label: 'shortcutAvailable', hint: 'shortcutAvailableHint', prompt: 'shortcutAvailablePrompt' },
  { id: 'spend', label: 'shortcutSpend', hint: 'shortcutSpendHint', prompt: 'shortcutSpendPrompt' },
  { id: 'campaign', label: 'shortcutCampaign', hint: 'shortcutCampaignHint', prompt: 'shortcutCampaignPrompt' },
]
