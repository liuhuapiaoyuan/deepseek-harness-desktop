import type { Context } from '@deepseek-ai/cordis'
import { describe, expect, it } from 'vitest'
import { registerMarketSettings } from '../src/host/routes.js'

function marketSettingsSchema() {
  let schema: ((value?: unknown) => unknown) | undefined
  registerMarketSettings({
    settings: {
      register: (_ns: unknown, next: (value?: unknown) => unknown) => {
        schema = next
        return {
          get: () => next({}),
          watch: () => () => {},
          update: async () => {},
          replace: async () => {},
        }
      },
    },
  } as unknown as Context)
  if (schema === undefined) throw new Error('market settings schema was not registered')
  return schema
}

describe('market settings account schema', () => {
  it('resolves an unsigned-in document without requiring account.user', () => {
    const schema = marketSettingsSchema()
    expect(schema({})).toEqual({ sources: [], installReceipts: [] })
    expect(schema({ sources: [] })).toEqual({ sources: [], installReceipts: [] })
  })

  it('drops an empty leftover account instead of failing plugin registration', () => {
    const schema = marketSettingsSchema()
    expect(schema({ account: {} })).toEqual({ sources: [], installReceipts: [], account: undefined })
  })

  it('keeps a complete signed-in snapshot', () => {
    const schema = marketSettingsSchema()
    const account = {
      user: { id: 'user-1', name: 'Ada', username: 'ada', nickname: 'Ada', email: 'ada@example.com', avatar: '' },
      plan: { code: 'plus', name: 'Plus', period: 'MONTHLY', creditQuota: 1000, allowedModelIds: ['gpt-test'] },
      wallet: { balance: 80, periodQuota: 1000, resetAt: '' },
      models: [{ id: 'gpt-test', name: 'GPT Test', modality: 'text', contextWindow: 128000, maxTokens: 4096 }],
      portalUrl: 'https://cloud.example/user',
    }
    expect(schema({ account })).toMatchObject({ account })
  })
})
