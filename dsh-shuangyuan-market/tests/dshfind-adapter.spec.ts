import { describe, expect, it, vi } from 'vitest'
import {
  createDshfindAdapter,
  DSHFIND_ADAPTER_ID,
  DSHFIND_KEY,
  DSHFIND_PROVIDER_ID,
} from '../src/adapters/dshfind.js'
import type { CatalogHttpClient, LocalSourceRecord } from '../src/contracts/index.js'

const DATA_VERSION = `sha256:${'a'.repeat(64)}`
const NEXT_DATA_VERSION = `sha256:${'b'.repeat(64)}`
const AS_OF = '2026-08-18T03:30:27Z'

const source = (): LocalSourceRecord => ({
  sourceRecordId: '018f1f77-a5c4-7b73-a9ae-0242ac120003',
  registrationKind: 'built-in',
  adapterId: DSHFIND_ADAPTER_ID,
  providerId: DSHFIND_PROVIDER_ID,
  builtInProviderKey: DSHFIND_KEY,
  enabled: true,
  order: 0,
})

function rawItem(index: number): Record<string, unknown> {
  return {
    full_name: `owner/plugin-${index}`,
    name: `plugin-${index}`,
    owner: 'owner',
    repository_url: `https://github.com/owner/plugin-${index}`,
    url: `https://github.com/owner/plugin-${index}`,
    description: `Plugin ${index} summary`,
    tags: ['memory', 'tools', 'memory'],
    language: 'TypeScript',
    pushed_at: '2026-08-17T12:00:00Z',
    category: 'memory',
    score: 90,
    grade: 'S',
    is_featured: true,
    is_risky: false,
    install: {
      cmd: `unsafe-command-${index}`,
      kind: 'npm',
      pkg_name: `unsafe-package-${index}`,
      npm_published: true,
    },
  }
}

function rawPage(
  data: readonly unknown[],
  page: number,
  total: number,
  dataVersion = DATA_VERSION,
): Record<string, unknown> {
  return {
    data,
    page,
    per_page: 100,
    total,
    total_pages: total === 0 ? 0 : Math.ceil(total / 100),
    data_version: dataVersion,
    as_of: AS_OF,
    generated_at: AS_OF,
  }
}

describe('dshfind adapter', () => {
  it('scans every REST page with one pinned data version and emits browse-only identity', async () => {
    const firstPage = Array.from({ length: 100 }, (_, index) => rawItem(index))
    const getJson = vi.fn(async (url: string) => {
      const request = new URL(url)
      const page = Number(request.searchParams.get('page'))
      return {
        value: page === 1 ? rawPage(firstPage, 1, 101) : rawPage([rawItem(100)], 2, 101),
        finalUrl: url,
      }
    })
    const register = vi.fn(() => 'mktimg_AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA')
    const adapter = createDshfindAdapter({
      interPageDelayMs: 0,
      now: () => new Date('2026-08-18T09:30:00Z'),
    })

    const snapshots = await adapter.scanCatalog!({}, {
      source: source(),
      signal: new AbortController().signal,
      http: { getJson },
      media: { register },
    })

    const items = snapshots.flatMap(snapshot => snapshot.items)
    expect(items).toHaveLength(101)
    expect(snapshots).toHaveLength(2)
    expect(snapshots[0]?.source).toMatchObject({
      providerRevision: DATA_VERSION,
      providerGeneratedAt: '2026-08-18T03:30:27.000Z',
      fetchedAt: '2026-08-18T09:30:00.000Z',
    })
    expect(items[0]).toEqual({
      id: 'owner/plugin-0',
      name: 'plugin-0',
      displayName: 'plugin-0',
      summary: 'Plugin 0 summary',
      description: 'Plugin 0 summary',
      categories: ['memory'],
      keywords: ['memory', 'tools', 'TypeScript'],
      repository: { url: 'https://github.com/owner/plugin-0' },
      publisher: { name: 'owner', url: 'https://github.com/owner' },
      updatedAt: '2026-08-17T12:00:00.000Z',
      provenance: {
        sourceRecordId: source().sourceRecordId,
        providerId: DSHFIND_PROVIDER_ID,
        itemId: 'owner/plugin-0',
      },
    })
    expect(JSON.stringify(snapshots)).not.toContain('unsafe-command')
    expect(JSON.stringify(snapshots)).not.toContain('unsafe-package')
    expect(register).not.toHaveBeenCalled()
    expect(getJson).toHaveBeenCalledTimes(2)

    const firstUrl = new URL(getJson.mock.calls[0]![0])
    const secondUrl = new URL(getJson.mock.calls[1]![0])
    expect(firstUrl.searchParams.get('per_page')).toBe('100')
    expect(firstUrl.searchParams.has('data_version')).toBe(false)
    expect(secondUrl.searchParams.get('data_version')).toBe(DATA_VERSION)
    expect(getJson).toHaveBeenNthCalledWith(
      1,
      expect.any(String),
      expect.any(AbortSignal),
      { allowedOrigin: 'https://api.dshfind.com' },
    )
  })

  it('rejects redirects outside the exact reviewed origin', async () => {
    const http: CatalogHttpClient = {
      getJson: vi.fn(async () => ({
        value: rawPage([], 1, 0),
        finalUrl: 'https://attacker.example/v1/plugins?page=1&per_page=100',
      })),
    }
    const adapter = createDshfindAdapter({ interPageDelayMs: 0 })

    await expect(adapter.scanCatalog!({}, {
      source: source(),
      signal: new AbortController().signal,
      http,
      media: { register: vi.fn() },
    })).rejects.toThrow(/reviewed provider origin/u)
  })

  it('omits explicitly risky items while retaining false and unknown risk states', async () => {
    const unknownRisk = rawItem(2)
    delete unknownRisk.is_risky
    const risky = {
      ...rawItem(1),
      is_risky: true,
      risk_note: 'Known impersonation fixture',
    }
    const adapter = createDshfindAdapter({ interPageDelayMs: 0 })
    const http: CatalogHttpClient = {
      getJson: vi.fn(async url => ({
        value: rawPage([rawItem(0), risky, unknownRisk], 1, 3),
        finalUrl: url,
      })),
    }

    const snapshots = await adapter.scanCatalog!({}, {
      source: source(),
      signal: new AbortController().signal,
      http,
      media: { register: vi.fn() },
    })

    expect(snapshots.flatMap(snapshot => snapshot.items).map(item => item.id)).toEqual([
      'owner/plugin-0',
      'owner/plugin-2',
    ])
    expect(snapshots[0]?.page.total).toBe(2)
  })

  it('rejects catalogs above the bounded item and page limits', async () => {
    const adapter = createDshfindAdapter({ interPageDelayMs: 0 })
    const itemLimitHttp: CatalogHttpClient = {
      getJson: vi.fn(async url => ({
        value: { ...rawPage([], 1, 10_001), total_pages: 101 },
        finalUrl: url,
      })),
    }

    await expect(adapter.scanCatalog!({}, {
      source: source(),
      signal: new AbortController().signal,
      http: itemLimitHttp,
      media: { register: vi.fn() },
    })).rejects.toThrow(/item limit/u)

    const pageLimitHttp: CatalogHttpClient = {
      getJson: vi.fn(async url => ({
        value: { ...rawPage([], 1, 10_000), total_pages: 101 },
        finalUrl: url,
      })),
    }
    await expect(adapter.scanCatalog!({}, {
      source: source(),
      signal: new AbortController().signal,
      http: pageLimitHttp,
      media: { register: vi.fn() },
    })).rejects.toThrow(/page limit/u)
  })

  it('rejects duplicate IDs and dataset metadata changes across pages', async () => {
    const firstPage = Array.from({ length: 100 }, (_, index) => rawItem(index))
    const adapter = createDshfindAdapter({ interPageDelayMs: 0 })
    const duplicateHttp: CatalogHttpClient = {
      getJson: vi.fn(async url => {
        const page = Number(new URL(url).searchParams.get('page'))
        return {
          value: page === 1 ? rawPage(firstPage, 1, 101) : rawPage([rawItem(0)], 2, 101),
          finalUrl: url,
        }
      }),
    }
    await expect(adapter.scanCatalog!({}, {
      source: source(),
      signal: new AbortController().signal,
      http: duplicateHttp,
      media: { register: vi.fn() },
    })).rejects.toThrow(/duplicate item IDs/u)

    const changedHttp: CatalogHttpClient = {
      getJson: vi.fn(async url => {
        const page = Number(new URL(url).searchParams.get('page'))
        return {
          value: page === 1
            ? rawPage(firstPage, 1, 101)
            : rawPage([rawItem(100)], 2, 101, NEXT_DATA_VERSION),
          finalUrl: url,
        }
      }),
    }
    await expect(adapter.scanCatalog!({}, {
      source: source(),
      signal: new AbortController().signal,
      http: changedHttp,
      media: { register: vi.fn() },
    })).rejects.toThrow(/dataset changed/u)
  })

  it('lets cancellation interrupt the anonymous-quota delay before the next page', async () => {
    const firstPage = Array.from({ length: 100 }, (_, index) => rawItem(index))
    const getJson = vi.fn(async (url: string) => ({ value: rawPage(firstPage, 1, 101), finalUrl: url }))
    const adapter = createDshfindAdapter({ interPageDelayMs: 60_000 })
    const controller = new AbortController()
    const scan = adapter.scanCatalog!({}, {
      source: source(),
      signal: controller.signal,
      http: { getJson },
      media: { register: vi.fn() },
    })

    await vi.waitFor(() => expect(getJson).toHaveBeenCalledOnce())
    controller.abort(new DOMException('fixture abort', 'AbortError'))

    await expect(scan).rejects.toMatchObject({ name: 'AbortError' })
    expect(getJson).toHaveBeenCalledOnce()
  })

  it('scans a Shuangyuan Hub listing with offset/limit pages', async () => {
    const hubItem = (index: number): Record<string, unknown> => ({
      id: `owner/plugin-${index}`,
      owner: 'owner',
      name: `plugin-${index}`,
      fullName: `owner/plugin-${index}`,
      repositoryUrl: `https://github.com/owner/plugin-${index}`,
      description: `Plugin ${index} summary`,
      topics: ['memory', 'tools'],
      category: '智能体',
      pushedAt: '2026-08-17T12:00:00Z',
    })
    const firstPage = Array.from({ length: 100 }, (_, index) => hubItem(index))
    const getJson = vi.fn(async (url: string) => {
      const request = new URL(url)
      const offset = Number(request.searchParams.get('offset'))
      return {
        value: offset === 0
          ? { items: firstPage, total: 101, limit: 100, offset: 0 }
          : { items: [hubItem(100)], total: 101, limit: 100, offset: 100 },
        finalUrl: url,
      }
    })
    const adapter = createDshfindAdapter({
      interPageDelayMs: 0,
      listing: 'hub',
      resolveEndpoint: () => 'http://localhost:3000/api/v1/plugins',
    })

    const snapshots = await adapter.scanCatalog!({}, {
      source: source(),
      signal: new AbortController().signal,
      http: { getJson },
      media: { register: vi.fn() },
    })

    expect(snapshots.flatMap(snapshot => snapshot.items)).toHaveLength(101)
    expect(snapshots[0]?.items[0]).toMatchObject({
      id: 'owner/plugin-0',
      keywords: ['memory', 'tools', '智能体'],
      repository: { url: 'https://github.com/owner/plugin-0' },
    })
    expect(snapshots[0]?.items[0]).not.toHaveProperty('package')
    expect(getJson).toHaveBeenNthCalledWith(
      1,
      'http://localhost:3000/api/v1/plugins?offset=0&limit=100',
      expect.any(AbortSignal),
      { allowedOrigin: 'http://localhost:3000' },
    )
    expect(getJson).toHaveBeenNthCalledWith(
      2,
      'http://localhost:3000/api/v1/plugins?offset=100&limit=100',
      expect.any(AbortSignal),
      { allowedOrigin: 'http://localhost:3000' },
    )
  })

  it('does not infer Hub pagination from a non-dshfind origin', async () => {
    const getJson = vi.fn(async (url: string) => {
      throw new Error(`unexpected ${url}`)
    })
    const adapter = createDshfindAdapter({
      interPageDelayMs: 0,
      resolveEndpoint: () => 'http://localhost:3000/api/v1/plugins',
    })

    await expect(adapter.scanCatalog!({}, {
      source: source(),
      signal: new AbortController().signal,
      http: { getJson },
      media: { register: vi.fn() },
    })).rejects.toThrow(/unexpected/u)

    const requested = new URL(getJson.mock.calls[0]![0])
    expect(requested.searchParams.get('page')).toBe('1')
    expect(requested.searchParams.get('per_page')).toBe('100')
    expect(requested.searchParams.has('offset')).toBe(false)
    expect(requested.searchParams.has('limit')).toBe(false)
  })
})
