/** Bake one workspace brand into the desktop package build directory. */

import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { DEFAULT_DESKTOP_BRAND_ID, desktopBrandDirectory, loadWorkspaceDesktopBrand, resolveDesktopBrandId } from './brand-workspace.ts'
import type { DesktopBrand } from '../src/brand.ts'

const APP_ICON = 'app-icon.png'
const TRAY_ICON = 'tray-icon.svg'

/** Injectable apply-brand boundary used by focused tests. */
export interface ApplyDesktopBrandOptions {
  /** Product workspace that contains `brands/`. */
  readonly workspaceRoot: string
  /** Desktop package that owns `build/`. */
  readonly desktopRoot: string
  /** Selected brand id. */
  readonly brandId: string
}

/**
 * Copy brand source files into `dsh-plugin-desktop/build` and write the runtime snapshot.
 * @param options - workspace, package, and brand id.
 * @returns the baked brand.
 */
export function applyDesktopBrand(options: ApplyDesktopBrandOptions): DesktopBrand {
  const brand = loadWorkspaceDesktopBrand(options.workspaceRoot, options.brandId)
  assertDefaultPackageFallback(options.desktopRoot, brand)
  const sourceRoot = desktopBrandDirectory(options.workspaceRoot, options.brandId)
  const buildRoot = join(options.desktopRoot, 'build')
  mkdirSync(buildRoot, { recursive: true })
  copyFileSync(join(sourceRoot, 'icons', APP_ICON), join(buildRoot, APP_ICON))
  copyFileSync(join(sourceRoot, 'icons', TRAY_ICON), join(buildRoot, TRAY_ICON))
  writeFileSync(join(buildRoot, 'brand.json'), `${JSON.stringify(brand, null, 2)}\n`)
  return brand
}

/** Keep electron-builder's package.json fallback identical to the official brand. */
function assertDefaultPackageFallback(desktopRoot: string, brand: DesktopBrand): void {
  if (brand.id !== DEFAULT_DESKTOP_BRAND_ID) return
  const manifestPath = join(desktopRoot, 'package.json')
  if (!existsSync(manifestPath)) return
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8')) as {
    build?: {
      productName?: unknown
      appId?: unknown
      nsis?: { shortcutName?: unknown; artifactName?: unknown }
      win?: { artifactName?: unknown }
    }
  }
  const setupName = `${brand.artifactPrefix}-\${version}-\${arch}-Setup.\${ext}`
  const portableName = `${brand.artifactPrefix}-\${version}-\${arch}-Portable.\${ext}`
  if (
    manifest.build?.productName !== brand.productName
    || manifest.build?.appId !== brand.appId
    || manifest.build?.nsis?.shortcutName !== brand.shortcutName
    || manifest.build?.nsis?.artifactName !== setupName
    || manifest.build?.win?.artifactName !== portableName
  ) {
    throw new Error(
      'dsh-plugin-desktop/package.json build identity drifted from brands/default; '
      + 'update the fallback fields or change the official brand in one commit',
    )
  }
}

function defaultOptions(): ApplyDesktopBrandOptions {
  const desktopRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')
  return {
    workspaceRoot: resolve(desktopRoot, '..'),
    desktopRoot,
    brandId: resolveDesktopBrandId(),
  }
}

const invokedPath = process.argv[1]
if (invokedPath !== undefined && resolve(invokedPath) === fileURLToPath(import.meta.url)) {
  try {
    const brand = applyDesktopBrand(defaultOptions())
    process.stdout.write(`applied desktop brand ${brand.id} (${brand.productName})\n`)
  } catch (error) {
    process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`)
    process.exitCode = 1
  }
}
