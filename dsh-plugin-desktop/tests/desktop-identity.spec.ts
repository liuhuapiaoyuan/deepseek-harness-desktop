import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { loadWorkspaceDesktopBrand } from '../scripts/brand-workspace.ts'
import {
  desktopDevAppUserModelId,
  desktopDevProductName,
  desktopDevWindowTitle,
} from '../src/brand.ts'
import { resolveDesktopIdentity } from '../src/desktop-identity.ts'

const workspaceRoot = fileURLToPath(new URL('../../', import.meta.url))
const officialBrand = loadWorkspaceDesktopBrand(workspaceRoot, 'default')
const kexiaodaBrand = loadWorkspaceDesktopBrand(workspaceRoot, 'kexiaoda')

describe('desktop launch identity', () => {
  it('keeps unpackaged development names and data separate from the packaged product', () => {
    const brand = officialBrand
    const environment = {
      APPDATA: 'C:\\Users\\Example\\AppData\\Roaming',
      XDG_CONFIG_HOME: '/home/example/.config',
    }
    const packaged = resolveDesktopIdentity({
      isPackaged: true,
      platform: 'win32',
      environment,
      homeDirectory: 'C:\\Users\\Example',
      brand,
    })
    const unpackaged = resolveDesktopIdentity({
      isPackaged: false,
      platform: 'win32',
      environment,
      homeDirectory: 'C:\\Users\\Example',
      brand,
    })

    expect(packaged).toEqual({
      isPackaged: true,
      productName: brand.productName,
      windowTitle: brand.windowTitle,
      appUserModelId: brand.appId,
      userDataDir: `C:\\Users\\Example\\AppData\\Roaming\\${brand.userDataName}`,
      harnessHome: 'C:\\Users\\Example\\.dsh',
    })
    expect(unpackaged).toEqual({
      isPackaged: false,
      productName: desktopDevProductName(brand.productName),
      windowTitle: desktopDevWindowTitle(brand.windowTitle),
      appUserModelId: desktopDevAppUserModelId(brand.appId),
      userDataDir: `C:\\Users\\Example\\AppData\\Roaming\\${desktopDevProductName(brand.userDataName)}`,
      harnessHome: `C:\\Users\\Example\\AppData\\Roaming\\${desktopDevProductName(brand.userDataName)}\\dsh-home`,
    })
    expect(unpackaged.productName).not.toBe(packaged.productName)
    expect(unpackaged.userDataDir).not.toBe(packaged.userDataDir)
    expect(unpackaged.appUserModelId).not.toBe(packaged.appUserModelId)
  })

  it('resolves macOS and Linux user-data directories from the same product names', () => {
    const brand = officialBrand
    expect(resolveDesktopIdentity({
      isPackaged: true,
      platform: 'darwin',
      environment: {},
      homeDirectory: '/Users/example',
      brand,
    }).userDataDir).toBe(`/Users/example/Library/Application Support/${brand.userDataName}`)
    expect(resolveDesktopIdentity({
      isPackaged: false,
      platform: 'darwin',
      environment: {},
      homeDirectory: '/Users/example',
      brand,
    }).userDataDir).toBe(`/Users/example/Library/Application Support/${desktopDevProductName(brand.userDataName)}`)
    expect(resolveDesktopIdentity({
      isPackaged: true,
      platform: 'linux',
      environment: {},
      homeDirectory: '/home/example',
      brand,
    }).userDataDir).toBe(`/home/example/.config/${brand.userDataName}`)
    expect(resolveDesktopIdentity({
      isPackaged: false,
      platform: 'linux',
      environment: { XDG_CONFIG_HOME: '/tmp/xdg' },
      homeDirectory: '/home/example',
      brand,
    }).userDataDir).toBe(`/tmp/xdg/${desktopDevProductName(brand.userDataName)}`)
  })

  it('keeps 课小搭 display names in Chinese and the user-data folder in ASCII', () => {
    const brand = kexiaodaBrand
    const environment = { APPDATA: 'C:\\Users\\Example\\AppData\\Roaming' }
    const unpackaged = resolveDesktopIdentity({
      isPackaged: false,
      platform: 'win32',
      environment,
      homeDirectory: 'ignored',
      brand,
    })
    expect(unpackaged.productName).toBe('课小搭 Dev')
    expect(unpackaged.windowTitle).toBe('课小搭 (Dev)')
    expect(unpackaged.userDataDir).toBe('C:\\Users\\Example\\AppData\\Roaming\\KeXiaoDa Dev')
    expect(unpackaged.harnessHome).toBe('C:\\Users\\Example\\AppData\\Roaming\\KeXiaoDa Dev\\dsh-home')
    expect(unpackaged.userDataDir).not.toMatch(/[^\u0000-\u007f]/u)
    expect(unpackaged.harnessHome).not.toBe(resolveDesktopIdentity({
      isPackaged: false,
      platform: 'win32',
      environment,
      homeDirectory: 'C:\\Users\\Example',
      brand: officialBrand,
    }).harnessHome)
  })

  it('keeps 群兴电商Agent display names in Chinese and the user-data folder in ASCII', () => {
    const brand = loadWorkspaceDesktopBrand(workspaceRoot, 'qunxing')
    const environment = { APPDATA: 'C:\\Users\\Example\\AppData\\Roaming' }
    const unpackaged = resolveDesktopIdentity({
      isPackaged: false,
      platform: 'win32',
      environment,
      homeDirectory: 'ignored',
      brand,
    })
    expect(unpackaged.productName).toBe('群兴电商Agent Dev')
    expect(unpackaged.windowTitle).toBe('群兴电商Agent (Dev)')
    expect(unpackaged.userDataDir).toBe('C:\\Users\\Example\\AppData\\Roaming\\Qunxing Dev')
    expect(unpackaged.harnessHome).toBe('C:\\Users\\Example\\AppData\\Roaming\\Qunxing Dev\\dsh-home')
    expect(unpackaged.userDataDir).not.toMatch(/[^\u0000-\u007f]/u)
  })
})
