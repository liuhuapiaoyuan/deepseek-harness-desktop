// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest'
import {
  OFFICIAL_FISH_VIEWBOX,
  OFFICIAL_WORDMARK_VIEWBOX,
} from '../src/client/skin.js'
import {
  QUNXING_CHIP_PEACH,
  QUNXING_CYAN,
  QUNXING_CYAN_DEEP,
  QUNXING_NAVY,
} from '../src/client/tokens.js'
import { STYLE_PLUGIN, installQunxingStyles } from '../src/client/styles.js'
import { apply } from '../src/client/index.js'

afterEach(() => {
  document.head.replaceChildren()
})

describe('qunxing stylesheet installer', () => {
  it('mounts and removes the brand token stylesheet', () => {
    const dispose = installQunxingStyles()
    const style = document.querySelector<HTMLStyleElement>(`style[data-plugin="${STYLE_PLUGIN}"]`)
    expect(style).not.toBeNull()
    expect(style?.dataset.pluginCss).toBe(`${STYLE_PLUGIN}/skin`)
    expect(style?.textContent).toContain(QUNXING_CYAN)
    expect(style?.textContent).toContain(QUNXING_CYAN_DEEP)
    expect(style?.textContent).toContain(QUNXING_NAVY)
    expect(style?.textContent).toContain('--dsw-alias-state-business-primary')
    expect(style?.textContent).toContain('--dsw-alias-button-info-fill')
    expect(style?.textContent).toContain(`[data-slot="sidebar"] svg[viewBox="${OFFICIAL_WORDMARK_VIEWBOX}"]`)
    expect(style?.textContent).toContain(`[data-slot="sidebar"] button:has(> svg[viewBox="${OFFICIAL_WORDMARK_VIEWBOX}"])::before`)
    expect(style?.textContent).toContain(`[data-phase="hero"] svg[viewBox="${OFFICIAL_FISH_VIEWBOX}"]`)
    expect(style?.textContent).toContain('var(--qunxing-headline)')
    expect(style?.textContent).toContain('var(--qunxing-badge)')
    expect(style?.textContent).toContain('.qunxingShortcuts')
    expect(style?.textContent).toContain('.qunxingShortcut')
    expect(style?.textContent).toContain(QUNXING_CHIP_PEACH)
    expect(style?.textContent).toContain('.qunxingShortcutTitle')
    expect(style?.textContent).toContain('.qunxingShortcutHint')
    expect(style?.textContent).toContain('[data-tone="products"]')
    expect(style?.textContent).toContain('.qunxingShopSection')
    expect(style?.textContent).toContain('.qunxingShopGuide')
    expect(style?.textContent).toContain('.qunxingShopForm')
    expect(style?.textContent).toContain('.qunxingShopBinding')
    expect(style?.textContent).toContain('--qunxing-ocean-well')
    expect(style?.textContent).toContain('.qunxingAbout')
    expect(style?.textContent).toContain('.qunxingAboutFeatures')
    expect(style?.textContent).toContain('[data-qunxing-skin] .dcu-about > h2')
    expect(style?.textContent).toContain('var(--qunxing-ui-about-title)')
    expect(style?.textContent).toContain('var(--qunxing-ui-about-dependency-ui)')
    expect(style?.textContent).toContain('data:image/svg+xml')
    expect(style?.textContent).not.toContain('.qunxingBrandMark')

    dispose()
    expect(document.querySelector(`style[data-plugin="${STYLE_PLUGIN}"]`)).toBeNull()
  })

  it('keeps a single stylesheet when installed twice', () => {
    const first = installQunxingStyles()
    const second = installQunxingStyles()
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
        bind: () => () => '群兴电商Agent',
        getLocale: () => ({ active: 'zh' }),
      },
      settingsScope: {
        bind: () => ({
          getSnapshot: () => ({ status: 'unavailable', writable: false, currentShopId: '', shops: [] }),
          subscribe: () => () => {},
          set: async () => {},
          unset: async () => {},
        }),
      },
      slots: {
        inject: (name: string) => { injections.push(name) },
        register: (spec: Record<string, unknown>) => spec,
      },
    } as never)

    expect(injections).toEqual([
      'shell.overlay',
      'conversation.input.dock',
      'settings.section',
      'settings.section',
    ])
    expect(document.querySelector(`style[data-plugin="${STYLE_PLUGIN}"]`)).not.toBeNull()
  })
})
