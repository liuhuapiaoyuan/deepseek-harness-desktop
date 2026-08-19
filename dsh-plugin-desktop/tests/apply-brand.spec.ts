import { mkdtempSync, readFileSync, rmSync, writeFileSync, mkdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterEach, describe, expect, it } from 'vitest'
import { applyDesktopBrand } from '../scripts/apply-brand.ts'
import { loadWorkspaceDesktopBrand } from '../scripts/brand-workspace.ts'

const workspaceRoot = fileURLToPath(new URL('../../', import.meta.url))
const official = loadWorkspaceDesktopBrand(workspaceRoot, 'default')
const temporaryRoots: string[] = []

afterEach(() => {
  for (const root of temporaryRoots.splice(0)) rmSync(root, { recursive: true, force: true })
})

function writeBrandWorkspace(brand = official, directoryId = brand.id): string {
  const root = mkdtempSync(join(tmpdir(), 'dsh-brand-'))
  temporaryRoots.push(root)
  mkdirSync(join(root, 'brands', directoryId, 'icons'), { recursive: true })
  writeFileSync(join(root, 'brands', directoryId, 'brand.json'), `${JSON.stringify(brand, null, 2)}\n`)
  writeFileSync(join(root, 'brands', directoryId, 'icons', 'app-icon.png'), 'icon')
  writeFileSync(join(root, 'brands', directoryId, 'icons', 'tray-icon.svg'), '<svg></svg>')
  return root
}

describe('applyDesktopBrand', () => {
  it('copies icons and writes a runtime snapshot for the selected brand', () => {
    const root = writeBrandWorkspace()
    const desktopRoot = join(root, 'dsh-plugin-desktop')

    expect(applyDesktopBrand({
      workspaceRoot: root,
      desktopRoot,
      brandId: 'default',
    })).toEqual(official)
    expect(JSON.parse(readFileSync(join(desktopRoot, 'build', 'brand.json'), 'utf8'))).toEqual(official)
    expect(readFileSync(join(desktopRoot, 'build', 'app-icon.png'), 'utf8')).toBe('icon')
    expect(readFileSync(join(desktopRoot, 'build', 'tray-icon.svg'), 'utf8')).toBe('<svg></svg>')
  })

  it('persists brand plugin package names into the runtime snapshot', () => {
    const brand = { ...official, plugins: ['example-brand-plugin'] }
    const root = writeBrandWorkspace(brand)
    const desktopRoot = join(root, 'dsh-plugin-desktop')

    expect(applyDesktopBrand({
      workspaceRoot: root,
      desktopRoot,
      brandId: 'default',
    }).plugins).toEqual(['example-brand-plugin'])
    expect(JSON.parse(readFileSync(join(desktopRoot, 'build', 'brand.json'), 'utf8'))).toEqual(brand)
  })

  it('rejects a brand id that does not match its document', () => {
    const root = writeBrandWorkspace({ ...official, id: 'other' }, 'default')

    expect(() => applyDesktopBrand({
      workspaceRoot: root,
      desktopRoot: join(root, 'dsh-plugin-desktop'),
      brandId: 'default',
    })).toThrow('does not match directory')
  })

  it('rejects an official bake when package.json identity drifted', () => {
    const root = writeBrandWorkspace()
    const desktopRoot = join(root, 'dsh-plugin-desktop')
    mkdirSync(desktopRoot, { recursive: true })
    writeFileSync(join(desktopRoot, 'package.json'), `${JSON.stringify({
      build: {
        productName: 'Wrong Desktop',
        appId: official.appId,
        nsis: {
          shortcutName: official.shortcutName,
          artifactName: `${official.artifactPrefix}-\${version}-\${arch}-Setup.\${ext}`,
        },
        win: {
          artifactName: `${official.artifactPrefix}-\${version}-\${arch}-Portable.\${ext}`,
        },
      },
    })}\n`)

    expect(() => applyDesktopBrand({
      workspaceRoot: root,
      desktopRoot,
      brandId: 'default',
    })).toThrow('package.json build identity drifted')
  })
})
