/** Official DeepSeek wordmark SVG viewBox painted by ui-sidebar. */
export const OFFICIAL_WORDMARK_VIEWBOX = '0 0 182 24'

/** Official fish-logo SVG viewBox painted by the sidebar rail and hero. */
export const OFFICIAL_FISH_VIEWBOX = '0 0 23.16 17.04'

/** Locale-reactive strings the stylesheet substitutes over official chrome. */
export interface KexiaodaSkinTokens {
  readonly wordmark: string
  readonly headline: string
  readonly badge: string
  readonly mark: string
}

const PROPERTIES = [
  ['--kexiaoda-wordmark', 'wordmark'],
  ['--kexiaoda-headline', 'headline'],
  ['--kexiaoda-badge', 'badge'],
  ['--kexiaoda-mark', 'mark'],
] as const

/**
 * Publish brand substitution strings onto the document so the skin stylesheet
 * can cover official chrome without replacing the sidebar or conversation occupants.
 * @param tokens - localized product strings.
 * @returns disposer that removes the inline overrides.
 */
export function publishKexiaodaSkin(tokens: KexiaodaSkinTokens): () => void {
  const root = document.documentElement
  root.dataset.kexiaodaSkin = ''
  for (const [property, key] of PROPERTIES) {
    root.style.setProperty(property, JSON.stringify(tokens[key]))
  }
  return () => {
    delete root.dataset.kexiaodaSkin
    for (const [property] of PROPERTIES) root.style.removeProperty(property)
  }
}
