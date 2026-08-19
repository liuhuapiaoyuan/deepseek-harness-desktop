import { describe, expect, it, vi } from 'vitest'
import { HeroShortcuts, type HeroShortcutsProps } from '../src/client/HeroShortcuts.js'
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
  it('keeps four commerce starter chips', () => {
    expect(QUNXING_SHORTCUTS.map(item => item.id)).toEqual([
      'products',
      'orders',
      'inventory',
      'afterSales',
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
    expect(buttons).toHaveLength(4)
    expect(buttons.map(button => button.props['data-tone'])).toEqual([
      'products',
      'orders',
      'inventory',
      'afterSales',
    ])
    expect(buttons.map(button => buttonCopy(button)[0]?.props.children)).toEqual([
      zh.shortcutProducts,
      zh.shortcutOrders,
      zh.shortcutInventory,
      zh.shortcutAfterSales,
    ])
    expect(buttons.map(button => buttonCopy(button)[1]?.props.children)).toEqual([
      zh.shortcutProductsHint,
      zh.shortcutOrdersHint,
      zh.shortcutInventoryHint,
      zh.shortcutAfterSalesHint,
    ])
    expect(buttons[0]?.props['aria-label']).toBe(`${zh.shortcutProducts}，${zh.shortcutProductsHint}`)
    expect(buttons.every(button => button.props.type === 'button')).toBe(true)

    buttons[0]?.props.onClick()
    expect(setDraft).toHaveBeenCalledTimes(1)
    expect(setDraft).toHaveBeenCalledWith(zh.shortcutProductsPrompt)
  })
})
