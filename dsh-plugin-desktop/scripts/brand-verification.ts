/** Shared brand resolution for packaged-artifact verifiers. */

import { join } from 'node:path'
import { loadDesktopBrandSnapshot } from '../src/brand-snapshot.ts'
import type { DesktopBrand } from '../src/brand.ts'

/**
 * Resolve the brand used to name packaged artifacts.
 * @param desktopRoot - desktop package that owns `build/brand.json`.
 * @param brand - explicit override used by focused tests.
 * @returns the baked or injected brand.
 */
export function resolveBrandForVerification(desktopRoot: string, brand?: DesktopBrand): DesktopBrand {
  if (brand !== undefined) return brand
  return loadDesktopBrandSnapshot(join(desktopRoot, 'build', 'brand.json'))
}
