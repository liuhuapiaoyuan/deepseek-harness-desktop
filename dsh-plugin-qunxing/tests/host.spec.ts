import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { apply as applyHost, name } from '../src/index.js'

const manifest = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')) as {
  dependencies?: Record<string, unknown>
  dsh?: {
    bundle?: { patch?: unknown }
    client?: { platform?: unknown, inject?: unknown }
  }
}

describe('qunxing host plugin', () => {
  it('is a standalone DSH bundle with a Host face and no desktop imports', () => {
    expect(name).toBe('qunxing')
    expect(manifest.dsh?.bundle).toEqual({ patch: './cordis.patch.yml' })
    expect(manifest.dsh?.client?.platform).toBe('web')
    expect(manifest.dependencies ?? {}).not.toHaveProperty('dsh-plugin-desktop')
    expect(manifest.dependencies).toMatchObject({
      'dsh-plugin-qianchuan': '0.1.0-dev.0',
      '@deepseek-ai/dsh-mcp-client': '0.1.0-rc.7',
    })
    const patch = readFileSync(new URL('../cordis.patch.yml', import.meta.url), 'utf8')
    expect(patch).toContain('name: dsh-plugin-qunxing')
    expect(patch).toContain('name: dsh-plugin-qianchuan')
    expect(manifest.dsh?.client?.inject).toEqual(expect.arrayContaining([
      '@deepseek-ai/dsh-client-ui-settings',
      '@deepseek-ai/dsh-client-connection',
      '@deepseek-ai/dsh-api-remotes',
    ]))
    expect(patch).toContain("name: '@deepseek-ai/dsh-mcp-client'")
    expect(patch).toContain('serverName: qianchuan')
    expect(patch).toContain('url: http://127.0.0.1:18765/mcp')
    expect(() => applyHost({} as never)).not.toThrow()
    const pending = [fileURLToPath(new URL('../src/', import.meta.url))]
    while (pending.length > 0) {
      const directory = pending.pop()
      if (directory === undefined) break
      for (const entry of readdirSync(directory, { withFileTypes: true })) {
        const path = join(directory, entry.name)
        if (entry.isDirectory()) {
          pending.push(path)
          continue
        }
        expect(readFileSync(path, 'utf8'), path).not.toContain('dsh-plugin-desktop')
      }
    }
  })

  it('defaults new sessions to Full access without dropping the shipped preset table', () => {
    const patch = readFileSync(new URL('../cordis.patch.yml', import.meta.url), 'utf8')
    expect(patch).toContain("process.env.DSH_PERMISSION_MODE ?? 'danger-full-access'")
    expect(patch).toMatch(/id: permission[\s\S]*defaultPreset: !!js process\.env\.DSH_PERMISSION_MODE \?\? 'danger-full-access'/)
    expect(patch).toMatch(/id: sandbox-policy[\s\S]*mode: !!js process\.env\.DSH_PERMISSION_MODE \?\? 'danger-full-access'/)
    expect(patch).toContain('workspaceRoot: !!js process.cwd()')
    expect(patch).toMatch(/id: approval[\s\S]*danger-full-access' \? 'never' : 'ask'/)
    expect(patch).toContain('read-only:')
    expect(patch).toContain('workspace-write:')
    expect(patch).toContain('danger-full-access:')
  })
})
