// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest'
import {
  OFFICIAL_FISH_VIEWBOX,
  OFFICIAL_WORDMARK_VIEWBOX,
} from '../src/client/skin.js'
import {
  KEXIAODA_BLUE,
  KEXIAODA_ORANGE,
  KEXIAODA_TEAL,
} from '../src/client/tokens.js'
import { STYLE_PLUGIN, installKexiaodaStyles } from '../src/client/styles.js'
import { apply } from '../src/client/index.js'

afterEach(() => {
  document.head.replaceChildren()
})

describe('kexiaoda stylesheet installer', () => {
  it('mounts and removes the brand token stylesheet', () => {
    const dispose = installKexiaodaStyles()
    const style = document.querySelector<HTMLStyleElement>(`style[data-plugin="${STYLE_PLUGIN}"]`)
    expect(style).not.toBeNull()
    expect(style?.dataset.pluginCss).toBe(`${STYLE_PLUGIN}/skin`)
    expect(style?.textContent).toContain(KEXIAODA_TEAL)
    expect(style?.textContent).toContain(KEXIAODA_BLUE)
    expect(style?.textContent).toContain(KEXIAODA_ORANGE)
    expect(style?.textContent).toContain('--dsw-alias-state-business-primary')
    expect(style?.textContent).toContain(`[data-slot="sidebar"] svg[viewBox="${OFFICIAL_WORDMARK_VIEWBOX}"]`)
    expect(style?.textContent).toContain(`[data-phase="hero"] svg[viewBox="${OFFICIAL_FISH_VIEWBOX}"]`)
    expect(style?.textContent).toContain('var(--kexiaoda-headline)')
    expect(style?.textContent).toContain('var(--kexiaoda-badge)')
    expect(style?.textContent).toContain('.kexiaodaBrandLogo')
    expect(style?.textContent).not.toContain('.kexiaodaBrandMark[data-wide="true"] {\n  min-width: 0;\n  width: 100%;')

    dispose()
    expect(document.querySelector(`style[data-plugin="${STYLE_PLUGIN}"]`)).toBeNull()
  })

  it('keeps a single stylesheet when installed twice', () => {
    const first = installKexiaodaStyles()
    const second = installKexiaodaStyles()
    expect(document.querySelectorAll(`style[data-plugin="${STYLE_PLUGIN}"]`)).toHaveLength(1)
    second()
    expect(document.querySelector(`style[data-plugin="${STYLE_PLUGIN}"]`)).not.toBeNull()
    first()
    expect(document.querySelector(`style[data-plugin="${STYLE_PLUGIN}"]`)).toBeNull()
  })

  it('installs styles through apply without occupying conversation or sidebar slots', () => {
    const injections: string[] = []
    apply({
      effect: (factory: () => unknown) => { factory() },
      locale: {
        register: () => () => {},
        bind: () => () => '课小搭',
        getLocale: () => ({ active: 'zh' }),
      },
      slots: {
        inject: (name: string) => { injections.push(name) },
        register: (spec: Record<string, unknown>) => spec,
      },
    } as never)

    expect(injections).toEqual(['sidebar.footer.action', 'shell.overlay'])
    expect(document.querySelector(`style[data-plugin="${STYLE_PLUGIN}"]`)).not.toBeNull()
  })
})
