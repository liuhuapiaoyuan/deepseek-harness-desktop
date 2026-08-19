import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { OFFICIAL_TOOL_COUNT, OFFICIAL_TOOLS } from '../src/commerce/catalog.js'
import { LOCAL_SHOP_TOOLS } from '../src/commerce/local-tools.js'

const srcRoot = fileURLToPath(new URL('../src/', import.meta.url))
const markdown = readFileSync(new URL('../../brands/qunxing/千川API接口.md', import.meta.url), 'utf8')

function walk(directory: string): string[] {
  const files: string[] = []
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name)
    if (entry.isDirectory()) files.push(...walk(path))
    else files.push(path)
  }
  return files
}

describe('qianchuan catalog', () => {
  it('registers 220 official tools matching the Qianchuan API list', () => {
    const names = [...markdown.matchAll(/\| \d+ \| `([^`]+)` \|/gu)].map(match => match[1])
    expect(names).toHaveLength(OFFICIAL_TOOL_COUNT)
    expect(OFFICIAL_TOOLS.map(tool => tool.name)).toEqual(names)
    expect(new Set(OFFICIAL_TOOLS.map(tool => tool.name)).size).toBe(OFFICIAL_TOOL_COUNT)
  })

  it('marks create/update as write and report/get as read', () => {
    const byName = new Map(OFFICIAL_TOOLS.map(tool => [tool.name, tool]))
    expect(byName.get('qianchuan_ad_get_v1')?.access).toBe('read')
    expect(byName.get('qianchuan_report_ad_get_v1')?.access).toBe('read')
    expect(byName.get('qianchuan_ad_create_v1')?.access).toBe('write')
    expect(byName.get('qianchuan_ad_status_update_v1')?.access).toBe('write')
    expect(byName.get('oauth2_access_token')?.access).toBe('write')
  })

  it('keeps local shop tools out of the official Ocean Engine names', () => {
    const official = new Set(OFFICIAL_TOOLS.map(tool => tool.name))
    for (const tool of LOCAL_SHOP_TOOLS) {
      expect(official.has(tool.name)).toBe(false)
      expect(tool.name.startsWith('qianchuan_local_shop_')).toBe(true)
    }
  })

  it('does not import desktop or dsh-mcp-client from source', () => {
    for (const path of walk(srcRoot)) {
      const source = readFileSync(path, 'utf8')
      expect(source, path).not.toContain('dsh-plugin-desktop')
      expect(source, path).not.toMatch(/from ['"]@deepseek-ai\/dsh-mcp-client/)
      expect(source, path).not.toContain('ctx.plugin')
    }
  })
})
