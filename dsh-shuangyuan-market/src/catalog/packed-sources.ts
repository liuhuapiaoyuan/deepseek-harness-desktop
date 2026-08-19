import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { BUILT_IN_PROVIDERS } from './service.js'
import type { LocalSourceRecord } from '../contracts/types.js'

export interface PackedSourcesConfig {
  readonly sources: readonly string[]
}

const PACKAGE_ROOT = new URL('../..', import.meta.url)
const CONFIG_PATH = 'config/sources.json'
const MAX_PACKED_SOURCES = 16
const SOURCE_KEY_PATTERN = /^[a-z0-9][a-z0-9._-]{0,62}$/u

/** Stable Host identity for one packed built-in key. */
export function packedSourceRecordId(key: string): string {
  const hex = createHash('sha256').update(`dsh-shuangyuan-market:${key}`).digest('hex')
  return [
    hex.slice(0, 8),
    hex.slice(8, 12),
    `5${hex.slice(13, 16)}`,
    `8${hex.slice(17, 20)}`,
    hex.slice(20, 32),
  ].join('-')
}

/**
 * Read the product source list that is copied into the package at build time.
 * @param root - package root; defaults to this workspace package.
 */
export function readPackedSourcesConfig(root: URL = PACKAGE_ROOT): PackedSourcesConfig {
  const value = JSON.parse(readFileSync(new URL(CONFIG_PATH, root), 'utf8')) as unknown
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error('packed sources config must be an object')
  }
  const sources = (value as { sources?: unknown }).sources
  if (!Array.isArray(sources) || sources.length > MAX_PACKED_SOURCES) {
    throw new Error(`packed sources config must list at most ${String(MAX_PACKED_SOURCES)} source keys`)
  }
  if (sources.some(key => typeof key !== 'string' || !SOURCE_KEY_PATTERN.test(key))) {
    throw new Error('packed sources config contains an invalid source key')
  }
  if (new Set(sources).size !== sources.length) {
    throw new Error('packed sources config must not contain duplicate keys')
  }
  return { sources }
}

/** Materialize the packed config as local built-in source records. The first key is active. */
export function packedSourceRecords(
  config: PackedSourcesConfig = readPackedSourcesConfig(),
): readonly LocalSourceRecord[] {
  return config.sources.map((key, order) => {
    const provider = BUILT_IN_PROVIDERS.find(candidate => candidate.key === key)
    if (provider === undefined) {
      throw new Error(`packed source ${JSON.stringify(key)} is not a known built-in provider`)
    }
    return {
      sourceRecordId: packedSourceRecordId(key),
      registrationKind: 'built-in',
      adapterId: provider.adapterId,
      providerId: provider.providerId,
      builtInProviderKey: provider.key,
      enabled: order === 0,
      order,
    }
  })
}
