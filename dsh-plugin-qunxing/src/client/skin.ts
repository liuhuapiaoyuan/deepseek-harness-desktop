import type { QunxingLocaleKey } from './locales.js'

/** Official DeepSeek wordmark SVG viewBox painted by ui-sidebar. */
export const OFFICIAL_WORDMARK_VIEWBOX = '0 0 182 24'

/** Official fish-logo SVG viewBox painted by the sidebar rail and hero. */
export const OFFICIAL_FISH_VIEWBOX = '0 0 23.16 17.04'

/**
 * CSS custom properties published for brand chrome and the Codex About overlay.
 * Locale keys stay in `locales.ts`; this table only maps them onto the document.
 */
export const QUNXING_SKIN_BINDINGS = [
  ['--qunxing-wordmark', 'productName'],
  ['--qunxing-headline', 'headline'],
  ['--qunxing-badge', 'badge'],
  ['--qunxing-mark', 'mark'],
  ['--qunxing-ui-about-title', 'uiAboutTitle'],
  ['--qunxing-ui-about-description', 'uiAboutDescription'],
  ['--qunxing-ui-about-feature-sidebar', 'uiAboutFeatureSidebar'],
  ['--qunxing-ui-about-feature-search', 'uiAboutFeatureSearch'],
  ['--qunxing-ui-about-feature-workspace', 'uiAboutFeatureWorkspace'],
  ['--qunxing-ui-about-feature-sessions', 'uiAboutFeatureSessions'],
  ['--qunxing-ui-about-feature-conversation', 'uiAboutFeatureConversation'],
  ['--qunxing-ui-about-feature-navigator', 'uiAboutFeatureNavigator'],
  ['--qunxing-ui-about-dependencies', 'uiAboutDependenciesDescription'],
  ['--qunxing-ui-about-dependency-ui', 'uiAboutDependencyUi'],
] as const satisfies ReadonlyArray<readonly [string, QunxingLocaleKey]>

export type QunxingSkinToken = (typeof QUNXING_SKIN_BINDINGS)[number][1]

/** Locale-reactive strings the stylesheet substitutes over official chrome. */
export type QunxingSkinTokens = Record<QunxingSkinToken, string>

/**
 * Publish brand substitution strings onto the document so the skin stylesheet
 * can cover official chrome without replacing the sidebar or conversation occupants.
 * @param tokens - localized product strings.
 * @returns disposer that removes the inline overrides.
 */
export function publishQunxingSkin(tokens: QunxingSkinTokens): () => void {
  const root = document.documentElement
  root.dataset.qunxingSkin = ''
  for (const [property, key] of QUNXING_SKIN_BINDINGS) {
    root.style.setProperty(property, JSON.stringify(tokens[key]))
  }
  return () => {
    delete root.dataset.qunxingSkin
    for (const [property] of QUNXING_SKIN_BINDINGS) root.style.removeProperty(property)
  }
}
