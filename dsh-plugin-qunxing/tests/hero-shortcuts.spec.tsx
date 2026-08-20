import { describe, expect, it, vi } from 'vitest'
import { HeroShortcutIcon } from '../src/client/HeroShortcutIcon.js'
import { HeroShortcuts, type HeroShortcutsProps } from '../src/client/HeroShortcuts.js'
import { QUNXING_SHORTCUT_ICON_SRC } from '../src/client/shortcut-icons.js'
import { QUNXING_SHORTCUTS } from '../src/client/shortcuts.js'
import { zh } from '../src/client/locales.js'

const t: HeroShortcutsProps['t'] = key => key in zh ? zh[key as keyof typeof zh] : key

function render(session: { composerPhase: string; removed: boolean }, setDraft = vi.fn()) {
  return {
    setDraft,
    tree: HeroShortcuts({
      session,
      inputActions: { setDraft },
      t,
    } as unknown as HeroShortcutsProps),
  }
}

function buttonCopy(button: { props: { children: [unknown, { props: { children: [{ props: { children: string } }, { props: { children: string } }] } }] } }) {
  return button.props.children[1].props.children
}

describe('qunxing hero shortcuts', () => {
  it('keeps Qianchuan starter chips', () => {
    expect(QUNXING_SHORTCUTS.map(item => item.id)).toEqual([
      'available',
      'spend',
      'campaign',
    ])
  })

  it('hides after the blank startup page and on a removed session', () => {
    expect(render({ composerPhase: 'active', removed: false }).tree).toBeNull()
    expect(render({ composerPhase: 'blank', removed: true }).tree).toBeNull()
  })

  it('paints titled pastel chips and fills the draft without sending', () => {
    const { setDraft, tree } = render({ composerPhase: 'blank', removed: false })
    expect(tree).not.toBeNull()
    expect(tree?.props['aria-label']).toBe(zh.shortcuts)
    expect(tree?.props.className).toBe('qunxingShortcuts')

    const buttons = tree?.props.children as Array<{
      key: string
      props: {
        type: string
        'data-tone': string
        'aria-label': string
        onClick: () => void
        children: [unknown, { props: { children: [{ props: { children: string } }, { props: { children: string } }] } }]
      }
    }>
    expect(buttons).toHaveLength(3)
    expect(buttons.map(button => button.props['data-tone'])).toEqual([
      'available',
      'spend',
      'campaign',
    ])
    expect(buttons.map(button => buttonCopy(button)[0]?.props.children)).toEqual([
      zh.shortcutAvailable,
      zh.shortcutSpend,
      zh.shortcutCampaign,
    ])
    expect(buttons.map(button => buttonCopy(button)[1]?.props.children)).toEqual([
      zh.shortcutAvailableHint,
      zh.shortcutSpendHint,
      zh.shortcutCampaignHint,
    ])
    expect(buttons[0]?.props['aria-label']).toBe(`${zh.shortcutAvailable}，${zh.shortcutAvailableHint}`)
    expect(buttons.every(button => button.props.type === 'button')).toBe(true)

    buttons[0]?.props.onClick()
    expect(setDraft).toHaveBeenCalledTimes(1)
    expect(setDraft).toHaveBeenCalledWith(zh.shortcutAvailablePrompt)
  })

  it('paints Grok 3D art on the Qianchuan chips', () => {
    for (const tone of ['available', 'spend', 'campaign'] as const) {
      const glyph = HeroShortcutIcon({ tone }) as unknown as {
        type: string
        props: { className: string; src: string; alt: string; 'aria-hidden': string }
      }
      expect(glyph.type).toBe('img')
      expect(glyph.props.className).toBe('qunxingShortcutGlyphImg')
      expect(glyph.props.src).toBe(QUNXING_SHORTCUT_ICON_SRC[tone])
      expect(glyph.props.alt).toBe('')
      expect(glyph.props['aria-hidden']).toBe('true')
    }
  })
})
