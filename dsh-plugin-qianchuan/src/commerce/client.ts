/** Qianchuan Marketing API client: mock when apiKey is `test`, otherwise live HTTP. */

import { MockQianchuanApi } from './mock.js'
import type { ShopStore } from './shops.js'
import type { CommerceConfig, OfficialTool, ToolCallInput } from './types.js'
import { isMockApiKey } from './types.js'

export interface QianchuanClient {
  invoke(tool: OfficialTool, input: ToolCallInput, signal: AbortSignal | undefined): Promise<unknown>
}

export function createQianchuanClient(config: CommerceConfig, shops: ShopStore): QianchuanClient {
  const mock = new MockQianchuanApi()
  return {
    async invoke(tool, input, signal) {
      const advertiserId = await shops.resolveAdvertiserId(input.advertiser_id)
      const apiKey = await shops.resolveApiKey(advertiserId)
      if (isMockApiKey(apiKey)) return mock.invoke(tool, advertiserId, input.params ?? {})
      return liveInvoke({ ...config, apiKey }, tool, advertiserId, input.params ?? {}, signal)
    },
  }
}

async function liveInvoke(
  config: CommerceConfig,
  tool: OfficialTool,
  advertiserId: string,
  params: Record<string, unknown>,
  signal: AbortSignal | undefined,
): Promise<unknown> {
  const url = new URL(tool.path, config.baseUrl)
  const payload = { advertiser_id: advertiserId, ...params }
  const headers: Record<string, string> = { 'Access-Token': config.apiKey }
  const init: RequestInit = { method: tool.method, headers }
  if (tool.method === 'GET') {
    for (const [key, value] of Object.entries(payload)) {
      if (value === undefined) continue
      url.searchParams.set(key, typeof value === 'string' ? value : JSON.stringify(value))
    }
  } else {
    headers['Content-Type'] = 'application/json'
    init.body = JSON.stringify(payload)
  }
  if (signal !== undefined) init.signal = signal
  const response = await fetch(url, init)
  if (!response.ok) {
    throw new Error(`Qianchuan API HTTP ${response.status}`)
  }
  return response.json() as Promise<unknown>
}
