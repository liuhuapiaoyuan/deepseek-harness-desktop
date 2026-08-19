import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { describe, expect, it } from 'vitest'
import {
  DESKTOP_BRAND_ENV,
  loadWorkspaceDesktopBrand,
  resolveBrandForPackaging,
  resolveDesktopBrandId,
} from '../scripts/brand-workspace.ts'

const workspaceRoot = fileURLToPath(new URL('../../', import.meta.url))

describe('desktop brand workspace', () => {
  it('loads official, example-customer, 课小搭, and 群兴 brands with isolated identities', () => {
    const official = loadWorkspaceDesktopBrand(workspaceRoot, 'default')
    const customer = loadWorkspaceDesktopBrand(workspaceRoot, 'example-customer')
    const kexiaoda = loadWorkspaceDesktopBrand(workspaceRoot, 'kexiaoda')
    const qunxing = loadWorkspaceDesktopBrand(workspaceRoot, 'qunxing')
    expect(official.id).toBe('default')
    expect(official.productName).toBe('DSH Desktop')
    expect(official.appId).toBe('ai.deepseek.dsh.desktop')
    expect(official.updatesEnabled).toBe(true)
    expect(customer.id).toBe('example-customer')
    expect(customer.productName).toBe('Example Desktop')
    expect(customer.appId).toBe('com.example.desktop')
    expect(customer.updatesEnabled).toBe(false)
    expect(kexiaoda.id).toBe('kexiaoda')
    expect(kexiaoda.productName).toBe('课小搭')
    expect(kexiaoda.userDataName).toBe('KeXiaoDa')
    expect(kexiaoda.appId).toBe('cn.qzsyzn.kexiaoda')
    expect(kexiaoda.trayColor).toBe('#00BFA5')
    expect(kexiaoda.updatesEnabled).toBe(false)
    expect(kexiaoda.plugins).toEqual(['dsh-plugin-kexiaoda'])
    expect(qunxing.id).toBe('qunxing')
    expect(qunxing.productName).toBe('群兴电商Agent')
    expect(qunxing.userDataName).toBe('Qunxing')
    expect(qunxing.appId).toBe('cn.qunxing.agent')
    expect(qunxing.trayColor).toBe('#00B9F2')
    expect(qunxing.updatesEnabled).toBe(false)
    expect(qunxing.plugins).toEqual(['dsh-plugin-qunxing'])
    expect(official.plugins).toBeUndefined()
    expect(customer.plugins).toBeUndefined()
    expect(new Set([official.appId, customer.appId, kexiaoda.appId, qunxing.appId]).size).toBe(4)
    expect(kexiaoda.productName).not.toBe(official.productName)
    expect(qunxing.productName).not.toBe(kexiaoda.productName)
  })

  it('defaults the brand id and rejects unsafe values', () => {
    expect(resolveDesktopBrandId({})).toBe('default')
    expect(resolveDesktopBrandId({ [DESKTOP_BRAND_ENV]: 'example-customer' })).toBe('example-customer')
    expect(() => resolveDesktopBrandId({ [DESKTOP_BRAND_ENV]: '../secret' })).toThrow(DESKTOP_BRAND_ENV)
  })

  it('ships bake-ready 课小搭 and 群兴 app icons and tray sources', async () => {
    for (const id of ['kexiaoda', 'qunxing'] as const) {
      const brand = loadWorkspaceDesktopBrand(workspaceRoot, id)
      const icon = await sharp(join(workspaceRoot, 'brands', id, 'icons', 'app-icon.png')).metadata()
      const tray = readFileSync(join(workspaceRoot, 'brands', id, 'icons', 'tray-icon.svg'), 'utf8')
      expect(icon).toEqual(expect.objectContaining({
        format: 'png',
        width: 1024,
        height: 1024,
        space: 'rgb16',
        depth: 'ushort',
        channels: 4,
        hasAlpha: true,
      }))
      expect(icon.icc).toBeDefined()
      expect(tray).toContain(`fill="${brand.trayColor}"`)
      expect(tray).not.toMatch(/<style\b/iu)
    }
  })

  it('uses an injected brand before reading the workspace', () => {
    const official = loadWorkspaceDesktopBrand(workspaceRoot, 'default')
    const customer = loadWorkspaceDesktopBrand(workspaceRoot, 'example-customer')
    expect(resolveBrandForPackaging(workspaceRoot, {}, customer)).toBe(customer)
    expect(resolveBrandForPackaging(workspaceRoot, {}).id).toBe(official.id)
  })
})
