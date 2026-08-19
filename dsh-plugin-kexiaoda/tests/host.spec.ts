import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { apply as applyHost, name } from '../src/index.js'

const manifest = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')) as {
  dependencies?: Record<string, unknown>
  dsh?: { bundle?: { patch?: unknown }; client?: { platform?: unknown } }
}

describe('kexiaoda host plugin', () => {
  it('is a standalone DSH bundle with a Host face and no desktop imports', () => {
    expect(name).toBe('kexiaoda')
    expect(manifest.dsh?.bundle).toEqual({ patch: './cordis.patch.yml' })
    expect(manifest.dsh?.client?.platform).toBe('web')
    expect(manifest.dependencies ?? {}).not.toHaveProperty('dsh-plugin-desktop')
    expect(readFileSync(new URL('../cordis.patch.yml', import.meta.url), 'utf8')).toContain('name: dsh-plugin-kexiaoda')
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
})
