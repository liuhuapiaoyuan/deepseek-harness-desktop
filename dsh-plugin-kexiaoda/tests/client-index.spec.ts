import { describe, expect, it, vi } from 'vitest'
import { apply, inject, NS } from '../src/client/index.js'
import { BrandMark } from '../src/client/BrandMark.js'
import { BrandPresenter } from '../src/client/BrandPresenter.js'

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

describe('kexiaoda client registration', () => {
  it('publishes the expected Loader dependency contract', () => {
    expect(inject).toEqual(['slots', 'locale'])
    expect(NS).toBe('kexiaoda')
  })

  it('registers locale, styles, and a sidebar footer mark without replacing conversation or sidebar', () => {
    const test = testContext()

    apply(test.context)

    expect(test.effects.map(value => value.label)).toEqual([
      'kexiaoda: dictionaries',
      'kexiaoda: styles',
    ])
    expect(test.injections.map(value => value.name)).toEqual([
      'sidebar.footer.action',
      'shell.overlay',
    ])
    expect(test.injections.map(value => value.name)).not.toContain('root')
    expect(test.injections.map(value => value.name)).not.toContain('sidebar')
    expect(test.injections.map(value => value.name)).not.toContain('conversation')
  })

  it('projects the footer mark and overlay presenter with the kexiaoda identity', () => {
    const test = testContext()

    apply(test.context)
    test.injections.forEach(value => { value.factory() })

    expect(test.registrations).toHaveLength(2)
    expect(test.registrations[0]?.component).toBe(BrandMark)
    expect(test.registrations[0]?.spec).toEqual(expect.objectContaining({
      name: 'sidebar.footer.action',
      id: 'kexiaoda',
      order: 0,
      locale: NS,
    }))
    expect(typeof test.registrations[0]?.spec.label).toBe('function')
    expect(test.registrations[1]?.component).toBe(BrandPresenter)
    expect(test.registrations[1]?.spec).toEqual(expect.objectContaining({
      name: 'shell.overlay',
      id: 'kexiaoda',
      order: 0,
      locale: NS,
    }))
  })
})
