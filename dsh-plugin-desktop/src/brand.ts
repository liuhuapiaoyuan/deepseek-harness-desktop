/** Product identity document carried by `brands/<id>/brand.json`. */

import { readFileSync } from 'node:fs'

const BRAND_ID = /^[a-z][a-z0-9-]{0,62}$/u
const APP_ID = /^[a-z][a-z0-9-]*(\.[a-z][a-z0-9-]*)+$/u
const ARTIFACT_PREFIX = /^[A-Za-z][A-Za-z0-9-]*$/u
const USER_DATA_NAME = /^[A-Za-z][A-Za-z0-9 -]{0,62}$/u
const TRAY_COLOR = /^#[0-9A-Fa-f]{6}$/u
const PACKAGE_NAME = /^(?:@[a-z0-9][a-z0-9._-]*\/)?[a-z0-9][a-z0-9._-]*$/u
const CONTROL_OR_SEPARATOR = /[\0\r\n\\/:]/u
const MAX_BRAND_PLUGINS = 16

/** Packaged product names, installer identity, and tray color for one brand. */
export interface DesktopBrand {
  /** Directory name and `DSH_DESKTOP_BRAND` value. */
  readonly id: string
  /** Packaged process name and executable name. */
  readonly productName: string
  /** ASCII folder name under AppData / Application Support / XDG config. */
  readonly userDataName: string
  /** Native window caption. */
  readonly windowTitle: string
  /** electron-builder appId and Windows AppUserModelID. */
  readonly appId: string
  /** Installer and portable archive filename prefix. */
  readonly artifactPrefix: string
  /** Start Menu and desktop shortcut label. */
  readonly shortcutName: string
  /** Publisher shown in package metadata. */
  readonly companyName: string
  /** Copyright string passed to electron-builder. */
  readonly copyright: string
  /** Fill color required by the tray SVG source. */
  readonly trayColor: string
  /** Whether packaged builds may check or download updates. */
  readonly updatesEnabled: boolean
  /** Ordinary DSH profile bundles composed for this edition. */
  readonly plugins?: readonly string[]
}

/**
 * Accept a lowercase brand directory id.
 * @param value - candidate id.
 * @returns the same id.
 */
export function assertDesktopBrandId(value: string): string {
  if (!BRAND_ID.test(value)) throw new Error(`invalid desktop brand id: ${value}`)
  return value
}

/**
 * Parse and validate one brand document.
 * @param value - decoded JSON object.
 * @returns the validated brand.
 */
export function parseDesktopBrand(value: unknown): DesktopBrand {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error('desktop brand must be an object')
  }
  const record = value as Record<string, unknown>
  const plugins = optionalPackageNames(record.plugins, 'plugins')
  return {
    id: requiredPattern(record.id, 'id', BRAND_ID),
    productName: requiredLabel(record.productName, 'productName'),
    userDataName: requiredPattern(record.userDataName, 'userDataName', USER_DATA_NAME),
    windowTitle: requiredLabel(record.windowTitle, 'windowTitle'),
    appId: requiredPattern(record.appId, 'appId', APP_ID),
    artifactPrefix: requiredPattern(record.artifactPrefix, 'artifactPrefix', ARTIFACT_PREFIX),
    shortcutName: requiredLabel(record.shortcutName, 'shortcutName'),
    companyName: requiredLabel(record.companyName, 'companyName'),
    copyright: requiredLabel(record.copyright, 'copyright'),
    trayColor: requiredPattern(record.trayColor, 'trayColor', TRAY_COLOR),
    updatesEnabled: requiredBoolean(record.updatesEnabled, 'updatesEnabled'),
    ...(plugins === undefined ? {} : { plugins }),
  }
}

/**
 * Read a brand.json file from a caller-supplied path.
 * @param path - absolute brand.json path.
 * @returns the validated brand.
 */
export function readDesktopBrandFile(path: string): DesktopBrand {
  return parseDesktopBrand(JSON.parse(readFileSync(path, 'utf8')))
}

/**
 * Derive the unpackaged development product name.
 * @param productName - packaged product name.
 * @returns the isolated development name.
 */
export function desktopDevProductName(productName: string): string {
  return `${productName} Dev`
}

/**
 * Derive the unpackaged development window title.
 * @param windowTitle - packaged window title.
 * @returns the isolated development title.
 */
export function desktopDevWindowTitle(windowTitle: string): string {
  return `${windowTitle} (Dev)`
}

/**
 * Derive the unpackaged development Windows AppUserModelID.
 * @param appId - packaged appId.
 * @returns the isolated development AppUserModelID.
 */
export function desktopDevAppUserModelId(appId: string): string {
  return `${appId}.dev`
}

function requiredBoolean(value: unknown, field: string): boolean {
  if (typeof value !== 'boolean') throw new Error(`desktop brand ${field} must be a boolean`)
  return value
}

function requiredLabel(value: unknown, field: string): string {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new Error(`desktop brand ${field} must be a non-empty string`)
  }
  if (CONTROL_OR_SEPARATOR.test(value)) {
    throw new Error(`desktop brand ${field} must not contain path or control characters`)
  }
  return value
}

function requiredPattern(value: unknown, field: string, pattern: RegExp): string {
  if (typeof value !== 'string' || !pattern.test(value)) {
    throw new Error(`desktop brand ${field} is invalid`)
  }
  return value
}

function optionalPackageNames(value: unknown, field: string): readonly string[] | undefined {
  if (value === undefined || (Array.isArray(value) && value.length === 0)) return undefined
  if (!Array.isArray(value) || value.length > MAX_BRAND_PLUGINS) {
    throw new Error(`desktop brand ${field} must be an array of at most ${String(MAX_BRAND_PLUGINS)} package names`)
  }
  const names = value.map((entry, index) => {
    if (typeof entry !== 'string' || !PACKAGE_NAME.test(entry)) {
      throw new Error(`desktop brand ${field}[${String(index)}] is invalid`)
    }
    return entry
  })
  if (new Set(names).size !== names.length) {
    throw new Error(`desktop brand ${field} must not contain duplicates`)
  }
  return names
}
