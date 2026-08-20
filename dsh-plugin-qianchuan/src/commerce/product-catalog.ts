/** In-memory deliverable products seen from product-list MCP reads. */

export interface CachedProduct {
  readonly product_id: string
}

export class ProductCatalog {
  readonly #byAdvertiser = new Map<string, readonly CachedProduct[]>()

  remember(advertiserId: string, products: readonly CachedProduct[]): void {
    this.#byAdvertiser.set(advertiserId, products)
  }

  list(advertiserId?: string): readonly CachedProduct[] {
    if (advertiserId !== undefined && advertiserId.length > 0) {
      return this.#byAdvertiser.get(advertiserId) ?? []
    }
    return [...this.#byAdvertiser.values()].flat()
  }
}
