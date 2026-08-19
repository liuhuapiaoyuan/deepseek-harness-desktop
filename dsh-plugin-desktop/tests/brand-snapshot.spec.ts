import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterEach, describe, expect, it } from 'vitest'
import { loadWorkspaceDesktopBrand } from '../scripts/brand-workspace.ts'
import { loadDesktopBrandSnapshot } from '../src/brand-snapshot.ts'

const workspaceRoot = fileURLToPath(new URL('../../', import.meta.url))
const temporaryRoots: string[] = []

afterEach(() => {
  for (const root of temporaryRoots.splice(0)) rmSync(root, { recursive: true, force: true })
})

describe('desktop brand snapshot', () => {
  it('throws when the baked snapshot is missing', () => {
    const root = mkdtempSync(join(tmpdir(), 'dsh-brand-snapshot-'))
    temporaryRoots.push(root)
    const missing = join(root, 'brand.json')
    expect(() => loadDesktopBrandSnapshot(missing)).toThrow('desktop brand snapshot is missing')
  })

  it('loads only the supplied snapshot path', () => {
    const root = mkdtempSync(join(tmpdir(), 'dsh-brand-snapshot-'))
    temporaryRoots.push(root)
    const official = loadWorkspaceDesktopBrand(workspaceRoot, 'default')
    const snapshot = { ...official, productName: 'Snapshot Desktop' }
    const snapshotPath = join(root, 'brand.json')
    writeFileSync(snapshotPath, `${JSON.stringify(snapshot)}\n`)
    expect(loadDesktopBrandSnapshot(snapshotPath)).toEqual(snapshot)
  })
})
