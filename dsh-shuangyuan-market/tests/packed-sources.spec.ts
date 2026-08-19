import { describe, expect, it } from 'vitest'
import { DSH_1024STORE_KEY } from '../src/adapters/dsh-1024store.js'
import {
  packedSourceRecordId,
  packedSourceRecords,
  readPackedSourcesConfig,
} from '../src/catalog/packed-sources.js'
import { PackedCatalogSourceStore } from '../src/catalog/source-store.js'

describe('packed catalog sources', () => {
  it('reads the product config and enables the first packed built-in', () => {
    expect(readPackedSourcesConfig()).toEqual({
      sources: [DSH_1024STORE_KEY],
    })
    const records = packedSourceRecords()
    expect(records).toEqual([
      expect.objectContaining({
        sourceRecordId: packedSourceRecordId(DSH_1024STORE_KEY),
        builtInProviderKey: DSH_1024STORE_KEY,
        enabled: true,
        order: 0,
      }),
    ])
  })

  it('keeps packed source identities stable and rejects writes', async () => {
    const store = new PackedCatalogSourceStore()
    await expect(store.load()).resolves.toEqual(packedSourceRecords())
    await expect(store.save(packedSourceRecords())).rejects.toThrow(/read-only/u)
  })
})
