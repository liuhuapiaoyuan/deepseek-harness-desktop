import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

/** Process-env key that wins over `.env` when Desktop development is active. */
export const DEV_CATALOG_ORIGIN_ENV = 'DSH_SHUANGYUAN_MARKET_API_BASE_URL'
/** Fallback used by the local DSH Hub `.env` template. */
export const DEV_CATALOG_ORIGIN_FALLBACK_ENV = 'APP_BASEURL'
/** Explicit opt-in used by tests; unpackaged Electron also enables the override. */
export const DEV_CATALOG_MODE_ENV = 'DSH_SHUANGYUAN_MARKET_DEV'
export const DEFAULT_DEV_CATALOG_ORIGIN = 'http://localhost:3000'

const PACKAGE_ROOT = new URL('../..', import.meta.url)
const WORKSPACE_ROOT = new URL('../../..', import.meta.url)
const ENV_FILE_CANDIDATES = [
  new URL('.env', WORKSPACE_ROOT),
  new URL('.env', PACKAGE_ROOT),
] as const

export interface DevCatalogOriginOptions {
  readonly env?: NodeJS.ProcessEnv
  readonly defaultApp?: boolean
  readonly envFiles?: Readonly<Record<string, string>>
}

function processDefaultApp(): boolean {
  return (process as NodeJS.Process & { readonly defaultApp?: boolean }).defaultApp === true
}

function parseEnvFile(contents: string): Record<string, string> {
  const values: Record<string, string> = {}
  for (const line of contents.split(/\r?\n/u)) {
    const trimmed = line.trim()
    if (trimmed.length === 0 || trimmed.startsWith('#')) continue
    const separator = trimmed.indexOf('=')
    if (separator <= 0) continue
    const key = trimmed.slice(0, separator).trim()
    let value = trimmed.slice(separator + 1).trim()
    if (
      value.length >= 2
      && (value.startsWith('"') && value.endsWith('"') || value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1)
    }
    if (key.length > 0) values[key] = value
  }
  return values
}

function readEnvFile(fileUrl: URL): Record<string, string> {
  try {
    return parseEnvFile(readFileSync(fileUrl, 'utf8'))
  } catch (cause) {
    if (cause instanceof Error && 'code' in cause && cause.code === 'ENOENT') return {}
    throw cause
  }
}

/** Load workspace and package `.env` files without writing them into `process.env`. */
export function readMarketDevEnvFiles(cwd = process.cwd()): Record<string, string> {
  const values: Record<string, string> = {}
  for (const fileUrl of [...ENV_FILE_CANDIDATES, new URL('.env', pathToDirectoryUrl(cwd))]) {
    Object.assign(values, readEnvFile(fileUrl))
  }
  return values
}

function pathToDirectoryUrl(directory: string): URL {
  const url = pathToFileURL(directory)
  if (!url.pathname.endsWith('/')) url.pathname += '/'
  return url
}

export function isMarketCatalogDevMode(options: DevCatalogOriginOptions = {}): boolean {
  const env = options.env ?? process.env
  if (env[DEV_CATALOG_MODE_ENV] === '1') return true
  if (env.NODE_ENV === 'production' || env.VITEST === 'true' || env.NODE_ENV === 'test') return false
  return options.defaultApp ?? processDefaultApp()
}

function firstNonEmpty(...values: readonly (string | undefined)[]): string | undefined {
  for (const value of values) {
    const trimmed = value?.trim()
    if (trimmed) return trimmed
  }
  return undefined
}

export function isLoopbackCatalogOrigin(value: string): boolean {
  let url: URL
  try {
    url = new URL(value)
  } catch {
    return false
  }
  const hostname = url.hostname.replace(/^\[|\]$/gu, '').toLowerCase()
  return (
    (url.protocol === 'http:' || url.protocol === 'https:')
    && !url.username
    && !url.password
    && !url.hash
    && !url.search
    && (hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '::1')
  )
}

function originFromBaseUrl(value: string): string | undefined {
  if (!isLoopbackCatalogOrigin(value)) return undefined
  return new URL(value).origin
}

/**
 * Resolve the development catalog origin from process env, then `.env`.
 * Production and tests keep the compiled provider origin unless tests opt in.
 */
export function resolveDevCatalogOrigin(options: DevCatalogOriginOptions = {}): string | undefined {
  if (!isMarketCatalogDevMode(options)) return undefined
  const env = options.env ?? process.env
  const fromEnv = firstNonEmpty(env[DEV_CATALOG_ORIGIN_ENV], env[DEV_CATALOG_ORIGIN_FALLBACK_ENV])
  if (fromEnv !== undefined) return originFromBaseUrl(fromEnv) ?? DEFAULT_DEV_CATALOG_ORIGIN
  const files = options.envFiles ?? readMarketDevEnvFiles()
  const configured = firstNonEmpty(
    files[DEV_CATALOG_ORIGIN_ENV],
    files[DEV_CATALOG_ORIGIN_FALLBACK_ENV],
  )
  if (configured === undefined) return DEFAULT_DEV_CATALOG_ORIGIN
  return originFromBaseUrl(configured) ?? DEFAULT_DEV_CATALOG_ORIGIN
}
