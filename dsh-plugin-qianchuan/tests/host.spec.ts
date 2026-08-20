import { readFileSync } from 'node:fs'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { MOCK_API_KEY } from '../src/commerce/types.js'
import { emptyShopSettings } from '../src/commerce/shop-settings.js'
import { apply, Config, DEFAULT_MCP_PORT, mcpListenUrl, name, type Config as QianchuanConfig } from '../src/index.js'

const manifest = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')) as {
  dependencies?: Record<string, unknown>
  peerDependencies?: Record<string, unknown>
  peerDependenciesMeta?: Record<string, { optional?: unknown }>
  dsh?: { bundle?: { patch?: unknown }, client?: unknown }
  bin?: Record<string, unknown>
}
const patch = readFileSync(new URL('../cordis.patch.yml', import.meta.url), 'utf8')

describe('qianchuan host plugin', () => {
  const dirs: string[] = []
  const disposers: Array<() => void | Promise<void>> = []

  afterEach(async () => {
    await Promise.all(disposers.splice(0).map(dispose => dispose()))
    await Promise.all(dirs.splice(0).map(dir => rm(dir, { recursive: true, force: true })))
  })

  it('requires dsh-mcp-client as a peer and does not bundle it', () => {
    expect(name).toBe('qianchuan')
    expect(manifest.dsh?.bundle).toEqual({ patch: './cordis.patch.yml' })
    expect(manifest.dsh?.client).toBeUndefined()
    expect(manifest.bin).toEqual({ 'qianchuan-mcp': 'lib/mcp/stdio.js' })
    expect(manifest.peerDependencies).toMatchObject({
      '@deepseek-ai/dsh-mcp-client': '0.1.0-rc.8',
    })
    expect(manifest.peerDependenciesMeta?.['@deepseek-ai/dsh-mcp-client']).toBeUndefined()
    expect(manifest.dependencies ?? {}).not.toHaveProperty('@deepseek-ai/dsh-mcp-client')
    expect(manifest.dependencies ?? {}).not.toHaveProperty('dsh-plugin-desktop')
    expect(patch).toContain("name: '@deepseek-ai/dsh-mcp-client'")
    expect(patch).toContain('serverName: qianchuan')
    expect(patch).toContain(mcpListenUrl(DEFAULT_MCP_PORT))
    expect(patch).toContain('name: dsh-plugin-qianchuan')
  })

  it('defaults apiKey to test', () => {
    const resolved = (Config as unknown as (value: object) => QianchuanConfig)({})
    expect(resolved.apiKey).toBe(MOCK_API_KEY)
    expect(resolved.mcpPort).toBe(DEFAULT_MCP_PORT)
  })

  it('listens on mcpPort from apply', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'qianchuan-host-'))
    dirs.push(dir)
    const ctx = {
      effect(factory: () => () => void | Promise<void>) {
        disposers.push(factory())
      },
      inject() {},
    }
    await apply(ctx as never, {
      apiKey: MOCK_API_KEY,
      baseUrl: 'https://api.oceanengine.com',
      mcpPort: 0,
      dataDir: dir,
    })
    expect(disposers).toHaveLength(1)
  })

  it('registers a parent-session write guard when tools is composed', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'qianchuan-guard-'))
    dirs.push(dir)
    const guards: Array<(exec: {
      name: string
      agent?: { session?: { header?: { parentSession?: unknown } } }
    }) => string | undefined> = []
    const ctx = {
      effect(factory: () => () => void | Promise<void>) {
        disposers.push(factory())
      },
      inject(deps: string[], factory: (sub: {
        tools: { guard: (guard: (typeof guards)[number]) => () => void }
      }) => void) {
        if (!deps.includes('tools')) return
        factory({
          tools: {
            guard: guard => {
              guards.push(guard)
              return () => {}
            },
          },
        })
      },
    }
    await apply(ctx as never, {
      apiKey: MOCK_API_KEY,
      baseUrl: 'https://api.oceanengine.com',
      mcpPort: 0,
      dataDir: dir,
    })
    expect(guards).toHaveLength(1)
    expect(guards[0]?.({
      name: 'mcp__qianchuan__qianchuan_ad_create_v1',
      agent: { session: { header: {} } },
    })).toContain('summon_expert')
    expect(guards[0]?.({
      name: 'mcp__qianchuan__qianchuan_ad_create_v1',
      agent: { session: { header: { parentSession: 'child' } } },
    })).toBeUndefined()
  })

  it('registers the shops settings namespace when settings is composed', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'qianchuan-settings-'))
    dirs.push(dir)
    const register = vi.fn(() => ({
      get: () => emptyShopSettings(),
      watch: () => () => {},
      replace: async () => {},
    }))
    const ctx = {
      effect(factory: () => () => void | Promise<void>) {
        disposers.push(factory())
      },
      inject(deps: string[], factory: (sub: { settings: { register: typeof register } }) => void) {
        if (!deps.includes('settings')) return
        factory({ settings: { register } })
      },
    }
    await apply(ctx as never, {
      apiKey: MOCK_API_KEY,
      baseUrl: 'https://api.oceanengine.com',
      mcpPort: 0,
      dataDir: dir,
    })
    expect(register).toHaveBeenCalledWith('qianchuan', expect.anything())
  })
})
