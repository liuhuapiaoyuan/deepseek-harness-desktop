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
import {
  SCENE_MASCOT_GOLD,
  SCENE_MASCOT_MINT,
  SCENE_MASCOT_SKY,
} from '../src/client/scene-mascots.js'
import { STYLE_PLUGIN, installQunxingStyles } from '../src/client/styles.js'
import { apply } from '../src/client/index.js'

function pngHasTransparency(cssUrl: string): boolean {
  const match = /data:image\/png;base64,([^")]+)/.exec(cssUrl)
  expect(match?.[1]).toBeTruthy()
  const bytes = Buffer.from(match?.[1] ?? '', 'base64')
  expect(bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))).toBe(true)
  const colorType = bytes[25] ?? -1
  if (colorType === 4 || colorType === 6) return true
  if (colorType !== 3) return false
  let offset = 8
  while (offset + 8 <= bytes.length) {
    const length = bytes.readUInt32BE(offset)
    const type = bytes.subarray(offset + 4, offset + 8).toString('latin1')
    if (type === 'tRNS') return length > 0
    if (type === 'IEND') break
    offset += 12 + length
  }
  return false
}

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
    expect(style?.textContent).toContain(
      `[data-phase="hero"] span:has(svg[viewBox="${OFFICIAL_FISH_VIEWBOX}"]) + span`,
    )
    expect(style?.textContent).not.toContain(
      `[data-phase="hero"] span:has(> svg[viewBox="${OFFICIAL_FISH_VIEWBOX}"])`,
    )
    expect(style?.textContent).toContain('var(--qunxing-headline)')
    expect(style?.textContent).toContain('var(--qunxing-badge)')
    expect(style?.textContent).toContain('--qunxing-headline: "群兴Agent"')
    expect(style?.textContent).toContain('.qunxingShortcuts')
    expect(style?.textContent).toContain('.qunxingShortcut')
    expect(style?.textContent).toContain(QUNXING_CHIP_PEACH)
    expect(style?.textContent).toContain('.qunxingShortcutTitle')
    expect(style?.textContent).toContain('.qunxingShortcutHint')
    expect(style?.textContent).toContain('.qunxingShortcutGlyphImg')
    expect(style?.textContent).toContain('[data-tone="products"]')
    expect(style?.textContent).toContain('[data-tone="available"]')
    expect(style?.textContent).toContain('[data-tone="spend"]')
    expect(style?.textContent).toContain('[data-tone="campaign"]')
    expect(style?.textContent).toContain('.qunxingShopSection')
    expect(style?.textContent).toContain('.qunxingShopGuide')
    expect(style?.textContent).toContain('.qunxingShopForm')
    expect(style?.textContent).toContain('.qunxingShopBinding')
    expect(style?.textContent).toContain('--qunxing-ocean-well')
    expect(style?.textContent).toContain('[data-qunxing-skin] .dcu-about > h2')
    expect(style?.textContent).toContain('[data-qunxing-skin] .dcu-connector[data-tone="cyan"]')
    expect(style?.textContent).toContain('--dcu-connector-tint: var(--qunxing-cyan)')
    expect(style?.textContent).toContain('var(--qunxing-ui-about-title)')
    expect(style?.textContent).toContain('var(--qunxing-ui-about-dependency-ui)')
    expect(style?.textContent).toContain('data:image/svg+xml')
    expect(style?.textContent).toContain('data:image/png;base64,')
    expect(style?.textContent).toContain('.aag-scene-cover::after')
    expect(style?.textContent).toContain('.aag-scene[data-tone="sky"] .aag-scene-cover::after')
    expect(style?.textContent).toContain('.aag-scene[data-tone="gold"] .aag-scene-cover::after')
    expect(style?.textContent).toContain('.aag-scene[data-tone="mint"] .aag-scene-cover::after')
    expect(style?.textContent).toContain('qunxingSceneFloat')
    expect(pngHasTransparency(SCENE_MASCOT_SKY)).toBe(true)
    expect(pngHasTransparency(SCENE_MASCOT_GOLD)).toBe(true)
    expect(pngHasTransparency(SCENE_MASCOT_MINT)).toBe(true)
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
    ])
    expect(document.querySelector(`style[data-plugin="${STYLE_PLUGIN}"]`)).not.toBeNull()
  })
})
