import { describe, expect, it, vi } from 'vitest'
import { apply, inject, NS } from '../src/client/index.js'
import { AboutSection } from '../src/client/AboutSection.js'
import { BrandPresenter } from '../src/client/BrandPresenter.js'
import { HeroShortcuts } from '../src/client/HeroShortcuts.js'
import { QianchuanShopsSection } from '../src/client/QianchuanShopsSection.js'

interface TestContext {
  readonly effects: Array<{ effect: () => unknown; label: string }>
  readonly injections: Array<{ name: string; factory: () => unknown }>
  readonly registrations: Array<{ spec: Record<string, unknown>; component: unknown }>
  readonly context: Parameters<typeof apply>[0]
}

function testContext(): TestContext {
  const effects: TestContext['effects'] = []
  const injections: TestContext['injections'] = []
  const registrations: TestContext['registrations'] = []
  const context = {
    effect: (effect: () => unknown, label: string) => { effects.push({ effect, label }) },
    locale: {
      register: vi.fn(),
      bind: vi.fn(() => vi.fn()),
      getLocale: vi.fn(() => ({ active: 'zh' })),
    },
    settingsScope: {
      bind: () => ({
        getSnapshot: () => ({
          status: 'unavailable' as const,
          writable: false,
          value: undefined,
        }),
        subscribe: () => () => {},
        set: async () => {},
        unset: async () => {},
      }),
    },
    slots: {
      inject: (name: string, factory: () => unknown) => { injections.push({ name, factory }) },
      register: (spec: Record<string, unknown>, component: unknown) => {
        registrations.push({ spec, component })
        return spec
      },
    },
  } as unknown as Parameters<typeof apply>[0]
  return { effects, injections, registrations, context }
}

describe('qunxing client registration', () => {
  it('publishes the expected Loader dependency contract', () => {
    expect(inject).toEqual(['slots', 'locale', 'settingsScope', 'connection', 'remote'])
    expect(NS).toBe('qunxing')
  })

  it('registers locale and styles without replacing conversation or sidebar', () => {
    const test = testContext()

    apply(test.context)

    expect(test.effects.map(value => value.label)).toEqual([
      'qunxing: dictionaries',
      'qunxing: styles',
    ])
    expect(test.injections.map(value => value.name)).toEqual([
      'shell.overlay',
      'conversation.input.dock',
      'settings.section',
      'settings.section',
    ])
    expect(test.injections.map(value => value.name)).not.toContain('root')
    expect(test.injections.map(value => value.name)).not.toContain('sidebar')
    expect(test.injections.map(value => value.name)).not.toContain('sidebar.footer.action')
    expect(test.injections.map(value => value.name)).not.toContain('conversation')
  })

  it('projects the overlay presenter, Qianchuan shops, and agent about', () => {
    const test = testContext()

    apply(test.context)
    test.injections.forEach(value => { value.factory() })

    expect(test.registrations).toHaveLength(4)
    expect(test.registrations[0]?.component).toBe(BrandPresenter)
    expect(test.registrations[0]?.spec).toEqual(expect.objectContaining({
      name: 'shell.overlay',
      id: 'qunxing',
      order: 0,
      locale: NS,
    }))
    expect(test.registrations[1]?.component).toBe(HeroShortcuts)
    expect(test.registrations[1]?.spec).toEqual(expect.objectContaining({
      name: 'conversation.input.dock',
      id: 'qunxing',
      order: 40,
      locale: NS,
    }))
    expect(test.registrations[2]?.component).toBe(QianchuanShopsSection)
    expect(test.registrations[2]?.spec).toEqual(expect.objectContaining({
      name: 'settings.section',
      id: 'qunxing',
      order: 20,
      locale: NS,
    }))
    expect(typeof test.registrations[2]?.spec.label).toBe('function')
    expect(typeof test.registrations[2]?.spec.inject).toBe('function')
    expect(test.registrations[3]?.component).toBe(AboutSection)
    expect(test.registrations[3]?.spec).toEqual(expect.objectContaining({
      name: 'settings.section',
      id: 'qunxing-about',
      order: 90,
      locale: NS,
    }))
    expect(typeof test.registrations[3]?.spec.label).toBe('function')
  })
})
