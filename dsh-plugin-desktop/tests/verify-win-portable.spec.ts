import { mkdirSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import AdmZip from 'adm-zip'
import { afterEach, describe, expect, it } from 'vitest'
import { loadWorkspaceDesktopBrand } from '../scripts/brand-workspace.ts'
import { verifyWindowsPortable } from '../scripts/verify-win-portable.ts'

const officialBrand = loadWorkspaceDesktopBrand(fileURLToPath(new URL('../../', import.meta.url)), 'default')

const temporaryRoots: string[] = []

function portableExecutable(): Buffer {
  const executable = Buffer.alloc(132)
  executable.write('MZ', 0, 'ascii')
  executable.writeUInt32LE(128, 0x3c)
  executable.write('PE\0\0', 128, 'binary')
  return executable
}

function fixture(version = '2.0.0'): { readonly root: string; readonly portable: string } {
  const root = mkdtempSync(join(tmpdir(), 'dsh-win-portable-'))
  temporaryRoots.push(root)
  const dist = join(root, 'dist')
  mkdirSync(dist, { recursive: true })
  const portable = join(dist, `DSH-Desktop-${version}-x64-Portable.zip`)
  const archive = new AdmZip()
  archive.addFile('DSH Desktop.exe', portableExecutable())
  archive.addFile('resources/app.asar', Buffer.from('asar'))
  archive.writeZip(portable)
  return { root, portable }
}

afterEach(() => {
  for (const root of temporaryRoots.splice(0)) rmSync(root, { recursive: true, force: true })
})

describe('Windows portable artifact verification', () => {
  it('requires a baked snapshot when no brand is injected', () => {
    const root = mkdtempSync(join(tmpdir(), 'dsh-win-portable-'))
    temporaryRoots.push(root)

    expect(() => verifyWindowsPortable({ desktopRoot: root, version: '2.0.0' }))
      .toThrow('desktop brand snapshot is missing')
  })

  it('accepts the exact versioned portable ZIP archive', () => {
    const value = fixture()

    expect(verifyWindowsPortable({
      desktopRoot: value.root,
      version: '2.0.0',
      brand: officialBrand,
    })).toBe(value.portable)
  })

  it('rejects a stale portable archive from a different version', () => {
    const value = fixture('1.9.0')

    expect(() => verifyWindowsPortable({
      desktopRoot: value.root,
      version: '2.0.0',
      brand: officialBrand,
    })).toThrow('DSH-Desktop-2.0.0-x64-Portable.zip')
  })

  it('rejects an application entry without a Windows PE header', () => {
    const value = fixture()
    const invalid = portableExecutable()
    invalid.write('NO', 0, 'ascii')
    const archive = new AdmZip()
    archive.addFile('DSH Desktop.exe', invalid)
    archive.addFile('resources/app.asar', Buffer.from('asar'))
    archive.writeZip(value.portable)

    expect(() => verifyWindowsPortable({
      desktopRoot: value.root,
      version: '2.0.0',
      brand: officialBrand,
    })).toThrow('does not have a Windows PE header')
  })
})
