/** Pull product_id values out of Ocean Engine payloads and MCP create arguments. */

function asProductId(value: unknown): string | undefined {
  if (typeof value === 'string') {
    const trimmed = value.trim()
    return trimmed.length > 0 ? trimmed : undefined
  }
  if (typeof value === 'number' && Number.isFinite(value)) return String(value)
  return undefined
}

function recordProductId(record: Record<string, unknown>): string | undefined {
  return asProductId(record.product_id ?? record.productId)
}

function walkProductIds(value: unknown, ids: Set<string>): void {
  if (Array.isArray(value)) {
    for (const item of value) walkProductIds(item, ids)
    return
  }
  if (typeof value !== 'object' || value === null) return
  const record = value as Record<string, unknown>
  const id = recordProductId(record)
  if (id !== undefined) ids.add(id)
  for (const nested of Object.values(record)) walkProductIds(nested, ids)
}

export function extractProductRecords(payload: unknown): Array<{ product_id: string }> {
  const ids = new Set<string>()
  walkProductIds(payload, ids)
  return [...ids].map(product_id => ({ product_id }))
}

function firstProductId(value: unknown): string | undefined {
  const direct = asProductId(value)
  if (direct !== undefined) return direct
  if (!Array.isArray(value)) return undefined
  for (const item of value) {
    const id = asProductId(item) ?? (typeof item === 'object' && item !== null
      ? recordProductId(item as Record<string, unknown>)
      : undefined)
    if (id !== undefined) return id
  }
  return undefined
}

/** product_id (or a single product_ids entry) from a create-tool argument object. */
export function extractSelectedProductId(args: unknown): string | undefined {
  if (typeof args !== 'object' || args === null) return undefined
  const record = args as Record<string, unknown>
  const fromRoot = firstProductId(record.product_id ?? record.productId ?? record.product_ids)
  if (fromRoot !== undefined) return fromRoot
  const params = record.params
  if (typeof params !== 'object' || params === null) return undefined
  const nested = params as Record<string, unknown>
  return firstProductId(nested.product_id ?? nested.productId ?? nested.product_ids)
}
