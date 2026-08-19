// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest'
import { publishQunxingSkin } from '../src/client/skin.js'
import { en, zh } from '../src/client/locales.js'

afterEach(() => {
  document.documentElement.removeAttribute('data-qunxing-skin')
  document.documentElement.style.removeProperty('--qunxing-wordmark')
  document.documentElement.style.removeProperty('--qunxing-headline')
  document.documentElement.style.removeProperty('--qunxing-badge')
  document.documentElement.style.removeProperty('--qunxing-mark')
})

describe('qunxing skin token publisher', () => {
  it('publishes localized brand strings as CSS content values', () => {
    const dispose = publishQunxingSkin({
      wordmark: zh.productName,
      headline: zh.headline,
      badge: zh.badge,
      mark: zh.mark,
    })

    expect(document.documentElement.dataset.qunxingSkin).toBe('')
    expect(document.documentElement.style.getPropertyValue('--qunxing-wordmark')).toBe(JSON.stringify(zh.productName))
    expect(document.documentElement.style.getPropertyValue('--qunxing-headline')).toBe(JSON.stringify(zh.headline))
    expect(document.documentElement.style.getPropertyValue('--qunxing-badge')).toBe(JSON.stringify(zh.badge))
    expect(document.documentElement.style.getPropertyValue('--qunxing-mark')).toBe(JSON.stringify(zh.mark))

    dispose()
    expect(document.documentElement.dataset.qunxingSkin).toBeUndefined()
    expect(document.documentElement.style.getPropertyValue('--qunxing-wordmark')).toBe('')
  })

  it('replaces Chinese defaults when the English dictionary is published', () => {
    publishQunxingSkin({
      wordmark: en.productName,
      headline: en.headline,
      badge: en.badge,
      mark: en.mark,
    })

    expect(document.documentElement.style.getPropertyValue('--qunxing-wordmark')).toBe(JSON.stringify(en.productName))
    expect(document.documentElement.style.getPropertyValue('--qunxing-headline')).toBe(JSON.stringify(en.headline))
    expect(document.documentElement.style.getPropertyValue('--qunxing-badge')).toBe(JSON.stringify(en.badge))
  })
})
