/** electron-builder and Windows artifact names derived from one brand. */

import type { DesktopBrand } from '../src/brand.ts'

/**
 * Build electron-builder CLI overrides for one brand.
 * @param brand - selected brand.
 * @returns argv flags that do not require a shell.
 */
export function electronBuilderBrandArgs(brand: DesktopBrand): readonly string[] {
  return [
    `--config.productName=${brand.productName}`,
    `--config.appId=${brand.appId}`,
    `--config.copyright=${brand.copyright}`,
    `--config.nsis.shortcutName=${brand.shortcutName}`,
    `--config.nsis.artifactName=${brand.artifactPrefix}-\${version}-\${arch}-Setup.\${ext}`,
    `--config.win.artifactName=${brand.artifactPrefix}-\${version}-\${arch}-Portable.\${ext}`,
  ]
}

/**
 * Windows NSIS installer filename for one brand and version.
 * @param brand - selected brand.
 * @param version - package version.
 * @returns the installer basename.
 */
export function windowsInstallerFileName(brand: DesktopBrand, version: string): string {
  return `${brand.artifactPrefix}-${version}-x64-Setup.exe`
}

/**
 * Windows portable archive filename for one brand and version.
 * @param brand - selected brand.
 * @param version - package version.
 * @returns the archive basename.
 */
export function windowsPortableFileName(brand: DesktopBrand, version: string): string {
  return `${brand.artifactPrefix}-${version}-x64-Portable.zip`
}

/**
 * Packaged Windows executable basename.
 * @param brand - selected brand.
 * @returns the `.exe` filename.
 */
export function windowsApplicationFileName(brand: DesktopBrand): string {
  return `${brand.productName}.exe`
}
