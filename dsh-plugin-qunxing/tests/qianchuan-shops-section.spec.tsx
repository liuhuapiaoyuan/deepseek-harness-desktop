import { describe, expect, it, vi } from 'vitest'
import { BindGuide } from '../src/client/BindGuide.js'
import { BindWizard } from '../src/client/BindWizard.js'
import { QianchuanShopsList, type QianchuanShopsListProps } from '../src/client/QianchuanShopsSection.js'
import { emptyQianchuanShopsView } from '../src/client/qianchuan-shops.js'
import { zh } from '../src/client/locales.js'

const t: QianchuanShopsListProps['t'] = key => key in zh ? zh[key as keyof typeof zh] : key

function childrenOf(node: { props: { children: unknown } }): unknown[] {
  const value = node.props.children
  return Array.isArray(value) ? value : [value]
}

function byClass(node: { props: { children: unknown } }, className: string): {
  props: Record<string, unknown> & {
    children?: unknown
    onSubmit?: (event: { preventDefault: () => void }) => void
    onClick?: () => void
  }
} | undefined {
  return childrenOf(node).find(child => (
    typeof child === 'object'
    && child !== null
    && 'props' in child
    && (child as { props: { className?: string } }).props.className === className
  )) as {
    props: Record<string, unknown> & {
      children?: unknown
      onSubmit?: (event: { preventDefault: () => void }) => void
      onClick?: () => void
    }
  } | undefined
}

interface ShopAction {
  props: { onClick: () => void, disabled: boolean }
}

interface ShopCard {
  props: { children: [unknown, { props: { children: ShopAction[] } }] }
}

describe('qunxing Qianchuan shops bind UI', () => {
  it('shows the official-auth guide when no shops are bound', () => {
    const onOpenAuth = vi.fn()
    const onHaveKey = vi.fn()
    const tree = BindGuide({ t, onOpenAuth, onHaveKey })
    expect(tree.props.className).toBe('qunxingShopGuide')
    const body = byClass(tree, 'qunxingShopGuideBody')
    expect(byClass(body as { props: { children: unknown } }, 'qunxingShopTitle')?.props.children).toBe(zh.shopsEmptyTitle)
    const actions = byClass(body as { props: { children: unknown } }, 'qunxingShopGuideActions')
    const buttons = childrenOf(actions as { props: { children: unknown } }) as Array<{ props: { onClick: () => void, children: string } }>
    expect(buttons[0]?.props.children).toBe(zh.shopsOpenOfficialAuth)
    buttons[0]?.props.onClick()
    expect(onOpenAuth).toHaveBeenCalledTimes(1)
    buttons[1]?.props.onClick()
    expect(onHaveKey).toHaveBeenCalledTimes(1)
  })

  it('validates a pasted key from the bind wizard', () => {
    const onValidate = vi.fn()
    const onOpenAuth = vi.fn()
    const tree = BindWizard({
      t,
      title: zh.shopsBindFirst,
      step: 'key',
      apiKey: 'test',
      label: '',
      previewShops: [],
      picked: new Set(),
      overwrite: false,
      existingAdvertiserIds: new Set(),
      busy: false,
      error: null,
      onApiKey: vi.fn(),
      onLabel: vi.fn(),
      onOpenAuth,
      onValidate,
      onBack: vi.fn(),
      onToggle: vi.fn(),
      onSelectAll: vi.fn(),
      onOverwrite: vi.fn(),
      onConfirm: vi.fn(),
      onClose: vi.fn(),
    })
    const form = byClass(tree, 'qunxingShopForm')
    form?.props.onSubmit?.({ preventDefault: vi.fn() })
    expect(onValidate).toHaveBeenCalledTimes(1)
  })

  it('lists bound shops and lets the user select or remove them', () => {
    const onSelect = vi.fn()
    const onUnbind = vi.fn()
    const tree = QianchuanShopsList({
      t,
      view: {
        ...emptyQianchuanShopsView('ready'),
        writable: true,
        currentShopId: 'shop-1',
        shops: [
          { id: 'shop-1', name: 'A', advertiserId: '1', bindingId: 'b1', awemeId: '' },
          { id: 'shop-2', name: 'B', advertiserId: '2', bindingId: 'b1', awemeId: '' },
        ],
        bindings: [{
          id: 'b1',
          label: 'MCP 1',
          apiKeyMasked: 'acce…-one',
          status: 'ok',
          lastValidatedAt: '',
          error: '',
        }],
      },
      busy: false,
      onAdd: vi.fn(),
      onSelect,
      onUnbind,
      onRemoveBinding: vi.fn(),
    })
    const list = byClass(tree, 'qunxingShopList')
    const cards = childrenOf(list as { props: { children: unknown } }) as ShopCard[]
    const actions = cards[1]?.props.children[1].props.children
    expect(actions?.[0]?.props.disabled).toBe(false)
    actions?.[0]?.props.onClick()
    expect(onSelect).toHaveBeenCalledWith('shop-2')
    actions?.[1]?.props.onClick()
    expect(onUnbind).toHaveBeenCalledWith('shop-2')
  })

  it('lists MCP bindings and lets the user remove a whole grant', () => {
    const onRemoveBinding = vi.fn()
    const tree = QianchuanShopsList({
      t,
      view: {
        ...emptyQianchuanShopsView('ready'),
        writable: true,
        currentShopId: 'shop-1',
        shops: [
          { id: 'shop-1', name: 'A', advertiserId: '1', bindingId: 'b1', awemeId: '' },
        ],
        bindings: [{
          id: 'b1',
          label: '投放账号 A',
          apiKeyMasked: 'acce…-one',
          status: 'ok',
          lastValidatedAt: '',
          error: '',
        }],
      },
      busy: false,
      onAdd: vi.fn(),
      onSelect: vi.fn(),
      onUnbind: vi.fn(),
      onRemoveBinding,
    })
    const list = byClass(tree, 'qunxingShopBindings')
    const rows = childrenOf(list as { props: { children: unknown } }) as Array<{
      props: { children: [unknown, { props: { onClick: () => void } }] }
    }>
    rows[0]?.props.children[1].props.onClick()
    expect(onRemoveBinding).toHaveBeenCalledWith('b1')
  })
})
