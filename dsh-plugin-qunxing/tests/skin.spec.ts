// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest'
import { QUNXING_SKIN_BINDINGS, publishQunxingSkin, type QunxingSkinTokens } from '../src/client/skin.js'
import { en, zh } from '../src/client/locales.js'

function tokensFrom(dictionary: typeof zh | typeof en): QunxingSkinTokens {
  return Object.fromEntries(
    QUNXING_SKIN_BINDINGS.map(([, key]) => [key, dictionary[key]]),
  ) as QunxingSkinTokens
}

afterEach(() => {
  document.documentElement.removeAttribute('data-qunxing-skin')
  for (const [property] of QUNXING_SKIN_BINDINGS) {
    document.documentElement.style.removeProperty(property)
  }
})

describe('qunxing skin token publisher', () => {
  it('uses 群兴Agent plus the commerce badge for the hero headline', () => {
    expect(zh.headline).toBe('群兴Agent')
    expect(zh.badge).toBe('电商版')
    expect(en.headline).toBe('Qunxing Agent')
    expect(en.badge).toBe('Commerce')
  })

  it('publishes localized brand strings as CSS content values', () => {
    const dispose = publishQunxingSkin(tokensFrom(zh))

    expect(document.documentElement.dataset.qunxingSkin).toBe('')
    expect(document.documentElement.style.getPropertyValue('--qunxing-wordmark')).toBe(JSON.stringify(zh.productName))
    expect(document.documentElement.style.getPropertyValue('--qunxing-headline')).toBe(JSON.stringify(zh.headline))
    expect(document.documentElement.style.getPropertyValue('--qunxing-badge')).toBe(JSON.stringify(zh.badge))
    expect(document.documentElement.style.getPropertyValue('--qunxing-mark')).toBe(JSON.stringify(zh.mark))
    expect(document.documentElement.style.getPropertyValue('--qunxing-ui-about-title')).toBe(JSON.stringify(zh.uiAboutTitle))
    expect(document.documentElement.style.getPropertyValue('--qunxing-ui-about-description')).toBe(
      JSON.stringify(zh.uiAboutDescription),
    )
    expect(document.documentElement.style.getPropertyValue('--qunxing-ui-about-dependency-ui')).toBe(
      JSON.stringify(zh.uiAboutDependencyUi),
    )

    dispose()
    expect(document.documentElement.dataset.qunxingSkin).toBeUndefined()
    expect(document.documentElement.style.getPropertyValue('--qunxing-wordmark')).toBe('')
  })

  it('replaces Chinese defaults when the English dictionary is published', () => {
    publishQunxingSkin(tokensFrom(en))

    expect(document.documentElement.style.getPropertyValue('--qunxing-wordmark')).toBe(JSON.stringify(en.productName))
    expect(document.documentElement.style.getPropertyValue('--qunxing-headline')).toBe(JSON.stringify(en.headline))
    expect(document.documentElement.style.getPropertyValue('--qunxing-badge')).toBe(JSON.stringify(en.badge))
    expect(document.documentElement.style.getPropertyValue('--qunxing-ui-about-title')).toBe(JSON.stringify(en.uiAboutTitle))
  })
})
