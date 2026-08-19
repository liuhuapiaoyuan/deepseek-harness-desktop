// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest'
import { publishKexiaodaSkin } from '../src/client/skin.js'
import { en, zh } from '../src/client/locales.js'

afterEach(() => {
  document.documentElement.removeAttribute('data-kexiaoda-skin')
  document.documentElement.style.removeProperty('--kexiaoda-wordmark')
  document.documentElement.style.removeProperty('--kexiaoda-headline')
  document.documentElement.style.removeProperty('--kexiaoda-badge')
  document.documentElement.style.removeProperty('--kexiaoda-mark')
})

describe('kexiaoda skin token publisher', () => {
  it('publishes localized brand strings as CSS content values', () => {
    const dispose = publishKexiaodaSkin({
      wordmark: zh.productName,
      headline: zh.headline,
      badge: zh.badge,
      mark: zh.mark,
    })

    expect(document.documentElement.dataset.kexiaodaSkin).toBe('')
    expect(document.documentElement.style.getPropertyValue('--kexiaoda-wordmark')).toBe(JSON.stringify(zh.productName))
    expect(document.documentElement.style.getPropertyValue('--kexiaoda-headline')).toBe(JSON.stringify(zh.headline))
    expect(document.documentElement.style.getPropertyValue('--kexiaoda-badge')).toBe(JSON.stringify(zh.badge))
    expect(document.documentElement.style.getPropertyValue('--kexiaoda-mark')).toBe(JSON.stringify(zh.mark))

    dispose()
    expect(document.documentElement.dataset.kexiaodaSkin).toBeUndefined()
    expect(document.documentElement.style.getPropertyValue('--kexiaoda-wordmark')).toBe('')
  })

  it('replaces Chinese defaults when the English dictionary is published', () => {
    publishKexiaodaSkin({
      wordmark: en.productName,
      headline: en.headline,
      badge: en.badge,
      mark: en.mark,
    })

    expect(document.documentElement.style.getPropertyValue('--kexiaoda-wordmark')).toBe(JSON.stringify(en.productName))
    expect(document.documentElement.style.getPropertyValue('--kexiaoda-headline')).toBe(JSON.stringify(en.headline))
    expect(document.documentElement.style.getPropertyValue('--kexiaoda-badge')).toBe(JSON.stringify(en.badge))
  })
})
