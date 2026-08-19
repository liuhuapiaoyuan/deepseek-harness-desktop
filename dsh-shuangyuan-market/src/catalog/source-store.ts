import type { SettingsScope } from '@deepseek-ai/dsh-settings'
import type { MarketAccountSnapshot, MarketInstallReceipt } from '../api-types.js'
import { validateLocalSourceRecords } from '../contracts/validate.js'
import type { CatalogSourceStore, LocalSourceRecord } from '../contracts/types.js'
import { packedSourceRecords } from './packed-sources.js'

export interface MarketSettingsDocument {
  readonly sources: readonly LocalSourceRecord[]
  readonly installReceipts?: readonly MarketInstallReceipt[]
  readonly account?: MarketAccountSnapshot
}

/**
 * Reconcile legacy multi-enabled settings into the single active-source model.
 * The first enabled record by user order wins. An all-disabled registry keeps
 * its explicit no-selection state.
 */
export function normalizeActiveSourceRecords(
  records: readonly LocalSourceRecord[],
): readonly LocalSourceRecord[] {
  const ordered = [...records].sort((left, right) => left.order - right.order)
  const activeSourceRecordId = ordered.find(record => record.enabled)?.sourceRecordId
  return ordered.map(record => ({
    ...record,
    enabled: record.sourceRecordId === activeSourceRecordId,
  }))
}

export class SettingsCatalogSourceStore implements CatalogSourceStore {
  constructor(private readonly scope: SettingsScope<MarketSettingsDocument>) {}

  async load(): Promise<readonly LocalSourceRecord[]> {
    const records = [...this.scope.get().sources]
    validateLocalSourceRecords(records)
    return normalizeActiveSourceRecords(records)
  }

  async save(records: readonly LocalSourceRecord[]): Promise<void> {
    const normalized = normalizeActiveSourceRecords(records)
    validateLocalSourceRecords(normalized)
    await this.scope.update({ sources: normalized })
  }
}

export class MemoryCatalogSourceStore implements CatalogSourceStore {
  private records: readonly LocalSourceRecord[]

  constructor(records: readonly LocalSourceRecord[] = []) {
    this.records = records.length === 0 ? [] : normalizeActiveSourceRecords(records)
    if (this.records.length > 0) validateLocalSourceRecords(this.records)
  }

  async load(): Promise<readonly LocalSourceRecord[]> {
    return this.records
  }

  async save(records: readonly LocalSourceRecord[]): Promise<void> {
    const normalized = normalizeActiveSourceRecords(records)
    validateLocalSourceRecords(normalized)
    this.records = normalized.map(record => ({ ...record }))
  }
}

/** Built-in catalog sources taken from the packaged product config. */
export class PackedCatalogSourceStore extends MemoryCatalogSourceStore {
  constructor(records: readonly LocalSourceRecord[] = packedSourceRecords()) {
    super(records)
  }

  override async save(_records: readonly LocalSourceRecord[]): Promise<void> {
    throw new Error('packed catalog sources are read-only')
  }
}
