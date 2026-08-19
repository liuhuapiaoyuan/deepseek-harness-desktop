import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { parseDesktopBrand } from '../src/brand.ts'
import { loadWorkspaceDesktopBrand } from '../scripts/brand-workspace.ts'

const workspaceRoot = fileURLToPath(new URL('../../', import.meta.url))
const official = loadWorkspaceDesktopBrand(workspaceRoot, 'default')

describe('desktop brand document', () => {
  it('rejects incomplete or unsafe brand documents', () => {
    expect(() => parseDesktopBrand(null)).toThrow('object')
    expect(() => parseDesktopBrand({ ...official, id: 'Bad' })).toThrow('id')
    expect(() => parseDesktopBrand({ ...official, productName: 'A/B' })).toThrow('productName')
    expect(() => parseDesktopBrand({ ...official, userDataName: '课小搭' })).toThrow('userDataName')
    expect(() => parseDesktopBrand({ ...official, appId: 'desktop' })).toThrow('appId')
    expect(() => parseDesktopBrand({ ...official, plugins: ['Not a package'] })).toThrow('plugins')
    expect(() => parseDesktopBrand({ ...official, plugins: ['dup', 'dup'] })).toThrow('duplicates')
    expect(parseDesktopBrand({ ...official, plugins: ['example-brand-plugin'] }).plugins)
      .toEqual(['example-brand-plugin'])
    expect(parseDesktopBrand({ ...official, plugins: [] }).plugins).toBeUndefined()
  })

  it('keeps package.json fallback identity aligned with the official brand', () => {
    const manifest = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')) as {
      build?: {
        productName?: unknown
        appId?: unknown
        nsis?: { shortcutName?: unknown; artifactName?: unknown }
        win?: { artifactName?: unknown }
      }
    }
    expect(manifest.build?.productName).toBe(official.productName)
    expect(manifest.build?.appId).toBe(official.appId)
    expect(manifest.build?.nsis?.shortcutName).toBe(official.shortcutName)
    expect(manifest.build?.nsis?.artifactName).toBe(
      `${official.artifactPrefix}-\${version}-\${arch}-Setup.\${ext}`,
    )
    expect(manifest.build?.win?.artifactName).toBe(
      `${official.artifactPrefix}-\${version}-\${arch}-Portable.\${ext}`,
    )
  })
})
