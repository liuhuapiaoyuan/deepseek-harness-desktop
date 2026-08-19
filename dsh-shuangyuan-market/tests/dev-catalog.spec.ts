import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { dsh1024StoreAdapter, DSH_1024STORE_ENDPOINT, resolveDsh1024StoreEndpoint } from '../src/adapters/dsh-1024store.js'
import {
  DEFAULT_DEV_CATALOG_ORIGIN,
  DEV_CATALOG_MODE_ENV,
  DEV_CATALOG_ORIGIN_ENV,
  DEV_CATALOG_ORIGIN_FALLBACK_ENV,
  isMarketCatalogDevMode,
  readMarketDevEnvFiles,
  resolveDevCatalogOrigin,
} from '../src/catalog/dev-catalog.js'
import { createRestrictedHttpClient } from '../src/network/restricted-http.js'
import type { CatalogHttpClient, LocalSourceRecord } from '../src/contracts/types.js'

const source: LocalSourceRecord = {
  sourceRecordId: '018f1f77-a5c4-7b73-a9ae-0242ac120002',
  registrationKind: 'built-in',
  adapterId: 'market.dsh-1024store-v1',
  providerId: 'com.deepseek1024.catalog',
  builtInProviderKey: 'dsh-1024store',
  enabled: true,
  order: 0,
}

describe('development catalog origin', () => {
  const previousDev = process.env[DEV_CATALOG_MODE_ENV]
  const previousOrigin = process.env[DEV_CATALOG_ORIGIN_ENV]
  const previousAppBase = process.env[DEV_CATALOG_ORIGIN_FALLBACK_ENV]

  afterEach(() => {
    if (previousDev === undefined) delete process.env[DEV_CATALOG_MODE_ENV]
    else process.env[DEV_CATALOG_MODE_ENV] = previousDev
    if (previousOrigin === undefined) delete process.env[DEV_CATALOG_ORIGIN_ENV]
    else process.env[DEV_CATALOG_ORIGIN_ENV] = previousOrigin
    if (previousAppBase === undefined) delete process.env[DEV_CATALOG_ORIGIN_FALLBACK_ENV]
    else process.env[DEV_CATALOG_ORIGIN_FALLBACK_ENV] = previousAppBase
  })

  it('keeps the compiled catalog origin outside unpackaged development', () => {
    expect(isMarketCatalogDevMode({ env: { NODE_ENV: 'test', VITEST: 'true' } })).toBe(false)
    expect(resolveDevCatalogOrigin({ env: { NODE_ENV: 'test', VITEST: 'true' }, envFiles: {} })).toBeUndefined()
    expect(resolveDsh1024StoreEndpoint({ env: { NODE_ENV: 'test', VITEST: 'true' }, envFiles: {} })).toBe(DSH_1024STORE_ENDPOINT)
  })

  it('defaults to localhost:3000 when development is enabled and .env is empty', () => {
    expect(resolveDevCatalogOrigin({
      env: { [DEV_CATALOG_MODE_ENV]: '1' },
      envFiles: {},
    })).toBe(DEFAULT_DEV_CATALOG_ORIGIN)
    expect(resolveDsh1024StoreEndpoint({
      env: { [DEV_CATALOG_MODE_ENV]: '1' },
      envFiles: {},
    })).toBe('http://localhost:3000/api/v1/plugins')
  })

  it('prefers the market env var, then APP_BASEURL, then .env files', () => {
    expect(resolveDevCatalogOrigin({
      env: {
        [DEV_CATALOG_MODE_ENV]: '1',
        [DEV_CATALOG_ORIGIN_ENV]: 'http://127.0.0.1:4100',
        [DEV_CATALOG_ORIGIN_FALLBACK_ENV]: 'http://localhost:3999',
      },
      envFiles: {
        [DEV_CATALOG_ORIGIN_ENV]: 'http://localhost:3998',
      },
    })).toBe('http://127.0.0.1:4100')
    expect(resolveDevCatalogOrigin({
      env: {
        [DEV_CATALOG_MODE_ENV]: '1',
        [DEV_CATALOG_ORIGIN_FALLBACK_ENV]: 'http://localhost:3999',
      },
      envFiles: {
        [DEV_CATALOG_ORIGIN_ENV]: 'http://localhost:3998',
      },
    })).toBe('http://localhost:3999')
    expect(resolveDevCatalogOrigin({
      env: { [DEV_CATALOG_MODE_ENV]: '1' },
      envFiles: {
        [DEV_CATALOG_ORIGIN_FALLBACK_ENV]: 'http://localhost:3998/',
      },
    })).toBe('http://localhost:3998')
  })

  it('ignores a non-loopback override and keeps the development default', () => {
    expect(resolveDevCatalogOrigin({
      env: {
        [DEV_CATALOG_MODE_ENV]: '1',
        [DEV_CATALOG_ORIGIN_ENV]: 'https://evil.example',
      },
      envFiles: {},
    })).toBe(DEFAULT_DEV_CATALOG_ORIGIN)
  })

  it('reads quoted values from a cwd .env file', () => {
    const directory = mkdtempSync(join(tmpdir(), 'dsh-market-env-'))
    writeFileSync(join(directory, '.env'), `${DEV_CATALOG_ORIGIN_ENV}="http://127.0.0.1:3210"\n`)
    expect(readMarketDevEnvFiles(directory)[DEV_CATALOG_ORIGIN_ENV]).toBe('http://127.0.0.1:3210')
  })

  it('adapter requests the development catalog listing URL', async () => {
    process.env[DEV_CATALOG_MODE_ENV] = '1'
    process.env[DEV_CATALOG_ORIGIN_ENV] = DEFAULT_DEV_CATALOG_ORIGIN
    const getJson = vi.fn(async (url: string) => ({
      value: { packages: [] },
      finalUrl: url,
    }))
    const http: CatalogHttpClient = { getJson }
    await dsh1024StoreAdapter.fetch({}, {
      source,
      signal: new AbortController().signal,
      http,
      media: { register: () => 'mktimg_AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA' },
    })
    expect(getJson.mock.calls[0]?.[0]).toBe('http://localhost:3000/api/v1/plugins')
  })

  it('allows HTTP only for an exact development loopback origin', async () => {
    const request = jsonRequest()
    const client = createRestrictedHttpClient({
      loopbackOrigins: ['http://localhost:3000'],
      lookupAddresses: async () => [{ address: '127.0.0.1', family: 4 }],
      request,
    })

    await expect(client.getJson(
      'http://localhost:3000/api/v1/plugins',
      new AbortController().signal,
    )).resolves.toMatchObject({ value: { packages: [] } })
    expect(request).toHaveBeenCalledOnce()

    await expect(client.getJson(
      'http://localhost:3001/api/v1/plugins',
      new AbortController().signal,
    )).rejects.toMatchObject({ code: 'invalid-url' })
  })

  it('still rejects loopback HTTP without the development origin allowlist', async () => {
    const client = createRestrictedHttpClient({
      lookupAddresses: async () => [{ address: '127.0.0.1', family: 4 }],
      request: jsonRequest(),
    })
    await expect(client.getJson(
      'http://localhost:3000/api/v1/plugins',
      new AbortController().signal,
    )).rejects.toMatchObject({ code: 'invalid-url' })
  })
})

function jsonRequest() {
  return vi.fn(async () => ({
    body: Buffer.from('{"packages":[]}'),
    headers: { 'content-type': 'application/json' },
    statusCode: 200,
  }))
}
