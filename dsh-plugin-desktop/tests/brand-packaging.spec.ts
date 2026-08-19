import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { loadWorkspaceDesktopBrand } from '../scripts/brand-workspace.ts'
import {
  electronBuilderBrandArgs,
  windowsApplicationFileName,
  windowsInstallerFileName,
  windowsPortableFileName,
} from '../scripts/brand-packaging.ts'

const workspaceRoot = fileURLToPath(new URL('../../', import.meta.url))

describe('desktop brand packaging', () => {
  it('emits electron-builder overrides from the selected brand', () => {
    const brand = loadWorkspaceDesktopBrand(workspaceRoot, 'default')
    expect(electronBuilderBrandArgs(brand)).toEqual([
      '--config.productName=DSH Desktop',
      '--config.appId=ai.deepseek.dsh.desktop',
      '--config.copyright=Copyright © DSH Desktop contributors',
      '--config.nsis.shortcutName=DSH Desktop',
      '--config.nsis.artifactName=DSH-Desktop-${version}-${arch}-Setup.${ext}',
      '--config.win.artifactName=DSH-Desktop-${version}-${arch}-Portable.${ext}',
    ])
  })

  it('derives isolated Windows artifact names from each brand', () => {
    const official = loadWorkspaceDesktopBrand(workspaceRoot, 'default')
    const customer = loadWorkspaceDesktopBrand(workspaceRoot, 'example-customer')
    const kexiaoda = loadWorkspaceDesktopBrand(workspaceRoot, 'kexiaoda')
    const qunxing = loadWorkspaceDesktopBrand(workspaceRoot, 'qunxing')
    expect(windowsInstallerFileName(customer, '2.0.1')).not.toBe(windowsInstallerFileName(official, '2.0.1'))
    expect(windowsApplicationFileName(customer)).toBe('Example Desktop.exe')
    expect(windowsApplicationFileName(kexiaoda)).toBe('课小搭.exe')
    expect(windowsApplicationFileName(qunxing)).toBe('群兴电商Agent.exe')
    expect(windowsInstallerFileName(kexiaoda, '2.0.1')).toBe('KeXiaoDa-2.0.1-x64-Setup.exe')
    expect(windowsInstallerFileName(qunxing, '2.0.1')).toBe('Qunxing-2.0.1-x64-Setup.exe')
    expect(windowsPortableFileName(official, '2.0.1')).toBe('DSH-Desktop-2.0.1-x64-Portable.zip')
  })
})
