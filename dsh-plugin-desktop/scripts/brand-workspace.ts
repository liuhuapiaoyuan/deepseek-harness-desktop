/** Workspace brand selection used only by build and packaging scripts. */

import { join } from 'node:path'
import {
  assertDesktopBrandId,
  readDesktopBrandFile,
  type DesktopBrand,
} from '../src/brand.ts'

/** Environment variable that selects `brands/<id>` at build and package time. */
export const DESKTOP_BRAND_ENV = 'DSH_DESKTOP_BRAND'

/** Official product identity used when the variable is unset. */
export const DEFAULT_DESKTOP_BRAND_ID = 'default'

/**
 * Resolve the brand id from the process environment.
 * @param environment - process environment.
 * @returns a validated brand id.
 */
export function resolveDesktopBrandId(environment: NodeJS.ProcessEnv = process.env): string {
  const raw = environment[DESKTOP_BRAND_ENV]
  if (raw === undefined || raw.length === 0) return DEFAULT_DESKTOP_BRAND_ID
  try {
    return assertDesktopBrandId(raw)
  } catch {
    throw new Error(`${DESKTOP_BRAND_ENV} must be a lowercase id such as default or example-customer`)
  }
}

/**
 * Locate `brands/<id>` under the product workspace.
 * @param workspaceRoot - repository root that contains `brands/`.
 * @param brandId - selected brand id.
 * @returns the brand directory.
 */
export function desktopBrandDirectory(workspaceRoot: string, brandId: string): string {
  return join(workspaceRoot, 'brands', assertDesktopBrandId(brandId))
}

/**
 * Load one workspace brand and confirm it matches its directory name.
 * @param workspaceRoot - repository root that contains `brands/`.
 * @param brandId - selected brand id.
 * @returns the validated brand.
 */
export function loadWorkspaceDesktopBrand(workspaceRoot: string, brandId: string): DesktopBrand {
  const brand = readDesktopBrandFile(join(desktopBrandDirectory(workspaceRoot, brandId), 'brand.json'))
  if (brand.id !== brandId) {
    throw new Error(`desktop brand id ${JSON.stringify(brand.id)} does not match directory ${JSON.stringify(brandId)}`)
  }
  return brand
}

/**
 * Resolve the brand that packaging scripts inject into electron-builder.
 * @param workspaceRoot - repository root that contains `brands/`.
 * @param environment - process environment.
 * @param brand - explicit override used by focused tests.
 * @returns the selected brand.
 */
export function resolveBrandForPackaging(
  workspaceRoot: string,
  environment: NodeJS.ProcessEnv = process.env,
  brand?: DesktopBrand,
): DesktopBrand {
  if (brand !== undefined) return brand
  return loadWorkspaceDesktopBrand(workspaceRoot, resolveDesktopBrandId(environment))
}
