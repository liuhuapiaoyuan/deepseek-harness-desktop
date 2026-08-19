/** Shared runtime for Host HTTP MCP and the stdio bin. */

import { homedir } from 'node:os'
import { join } from 'node:path'
import { createQianchuanClient, type QianchuanClient } from './client.js'
import { ShopStore } from './shops.js'
import type { CommerceConfig } from './types.js'

export const DEFAULT_MCP_PORT = 18765
export const DEFAULT_BASE_URL = 'https://api.oceanengine.com'

export interface QianchuanRuntime {
  readonly config: CommerceConfig
  readonly shops: ShopStore
  readonly client: QianchuanClient
  setApiKey(apiKey: string): void
}

export function resolveDataDir(dataDir: string): string {
  return dataDir.length > 0 ? dataDir : join(homedir(), '.dsh-plugin-qianchuan')
}

export function createRuntime(config: CommerceConfig): QianchuanRuntime {
  const resolved = {
    apiKey: config.apiKey,
    baseUrl: config.baseUrl,
    dataDir: resolveDataDir(config.dataDir),
  }
  const shops = new ShopStore(resolved.dataDir, resolved.apiKey)
  return {
    config: resolved,
    shops,
    client: createQianchuanClient(resolved, shops),
    setApiKey(apiKey: string) {
      resolved.apiKey = apiKey
    },
  }
}
