/** Unpackaged and packaged Desktop process identity. */

import { homedir } from 'node:os'
import { posix, win32 } from 'node:path'
import {
  desktopDevAppUserModelId,
  desktopDevProductName,
  desktopDevWindowTitle,
  type DesktopBrand,
} from './brand.ts'
import { loadDesktopBrandSnapshot } from './brand-snapshot.ts'

/** Inputs used to resolve one launch identity without importing Electron. */
export interface DesktopIdentityOptions {
  /** Whether the running executable came from an Electron package. */
  readonly isPackaged: boolean
  /** Host platform used to locate the user-data directory. */
  readonly platform?: NodeJS.Platform
  /** Process environment used for Windows AppData and Linux XDG roots. */
  readonly environment?: NodeJS.ProcessEnv
  /** Home directory used on macOS and as the Linux XDG fallback. */
  readonly homeDirectory?: string
  /** Override used by focused tests; defaults to the baked brand snapshot. */
  readonly brand?: DesktopBrand
}

/** Process name, window title, Windows identity, and user-data directory for one launch. */
export interface DesktopIdentity {
  /** Whether this identity belongs to a packaged executable. */
  readonly isPackaged: boolean
  /** Application and process title. */
  readonly productName: string
  /** Native window caption. */
  readonly windowTitle: string
  /** Windows AppUserModelID used for taskbar grouping. */
  readonly appUserModelId: string
  /** Absolute Electron user-data directory for this identity. */
  readonly userDataDir: string
  /** Harness home that owns sessions, workspaces, and settings for this identity. */
  readonly harnessHome: string
}

/**
 * Resolve the launch identity that keeps unpackaged development isolated from the
 * installed product.
 * @param options - packaged flag, brand, and optional path-resolution overrides.
 * @returns names and the user-data directory for that launch.
 */
export function resolveDesktopIdentity(options: DesktopIdentityOptions): DesktopIdentity {
  const brand = options.brand ?? loadDesktopBrandSnapshot()
  const isPackaged = options.isPackaged
  const productName = isPackaged ? brand.productName : desktopDevProductName(brand.productName)
  const userDataName = isPackaged ? brand.userDataName : desktopDevProductName(brand.userDataName)
  const platform = options.platform ?? process.platform
  const homeDirectory = options.homeDirectory ?? homedir()
  const userDataDir = desktopUserDataDirectory(
    userDataName,
    platform,
    options.environment ?? process.env,
    homeDirectory,
  )
  return {
    isPackaged,
    productName,
    windowTitle: isPackaged ? brand.windowTitle : desktopDevWindowTitle(brand.windowTitle),
    appUserModelId: isPackaged ? brand.appId : desktopDevAppUserModelId(brand.appId),
    userDataDir,
    harnessHome: desktopHarnessHome({
      brandId: brand.id,
      isPackaged,
      userDataDir,
      platform,
      homeDirectory,
    }),
  }
}

/**
 * Locate the Electron user-data directory for one ASCII folder name without importing Electron.
 * @param userDataName - packaged or unpackaged user-data folder name.
 * @param platform - host platform.
 * @param environment - process environment.
 * @param homeDirectory - home directory used on macOS and Linux.
 * @returns the absolute user-data directory.
 */
export function desktopUserDataDirectory(
  userDataName: string,
  platform: NodeJS.Platform = process.platform,
  environment: NodeJS.ProcessEnv = process.env,
  homeDirectory: string = homedir(),
): string {
  const path = platform === 'win32' ? win32 : posix
  if (platform === 'win32') {
    const appData = environment.APPDATA
    if (appData === undefined || appData.length === 0) {
      throw new Error('APPDATA is unavailable; cannot locate Desktop diagnostics')
    }
    return path.join(appData, userDataName)
  }
  if (platform === 'darwin') return path.join(homeDirectory, 'Library', 'Application Support', userDataName)
  const config = environment.XDG_CONFIG_HOME
  return path.join(
    config === undefined || config.length === 0 ? path.join(homeDirectory, '.config') : config,
    userDataName,
  )
}

/**
 * Locate the Harness home that must not be shared across brands or unpackaged launches.
 * Official packaged builds keep `~/.dsh` so the installed product still matches CLI data.
 * @param options - brand, packaged flag, and already-resolved user-data directory.
 * @returns the absolute Harness home.
 */
export function desktopHarnessHome(options: {
  readonly brandId: string
  readonly isPackaged: boolean
  readonly userDataDir: string
  readonly platform?: NodeJS.Platform
  readonly homeDirectory?: string
}): string {
  const platform = options.platform ?? process.platform
  const path = platform === 'win32' ? win32 : posix
  if (options.isPackaged && options.brandId === 'default') {
    return path.join(options.homeDirectory ?? homedir(), '.dsh')
  }
  return path.join(options.userDataDir, 'dsh-home')
}
