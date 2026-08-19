/** Read the brand snapshot baked into the desktop package. */

import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { readDesktopBrandFile, type DesktopBrand } from './brand.ts'

/**
 * Default baked snapshot next to the desktop package `build/` directory.
 * @returns the absolute snapshot path.
 */
export function defaultDesktopBrandSnapshotPath(): string {
  return fileURLToPath(new URL('../build/brand.json', import.meta.url))
}

/**
 * Load the brand baked by `apply-brand`. Does not read the git workspace.
 * @param snapshotPath - absolute `build/brand.json` path.
 * @returns the validated baked brand.
 */
export function loadDesktopBrandSnapshot(
  snapshotPath: string = defaultDesktopBrandSnapshotPath(),
): DesktopBrand {
  if (!existsSync(snapshotPath)) {
    throw new Error(`desktop brand snapshot is missing: ${snapshotPath}; run the desktop build`)
  }
  return readDesktopBrandFile(snapshotPath)
}
