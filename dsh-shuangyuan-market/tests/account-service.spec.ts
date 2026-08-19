import { describe, expect, it, vi } from 'vitest'
import type { CredentialProvider } from '@deepseek-ai/dsh-credentials'
import type { SettingsScope } from '@deepseek-ai/dsh-settings'
import type { MarketSettingsDocument } from '../src/catalog/source-store.js'
import {
  API_KEY_REF,
  DEFAULT_MODEL_NAMESPACE,
  LLM_PROVIDER_ROUTE,
  LLM_SETTINGS_NAMESPACE,
  MarketAccountService,
  SESSION_TOKEN_REF,
} from '../src/host/account-service.js'
import { CloudAccountError, type CloudHttp } from '../src/host/cloud-http.js'

function snapshot() {
  return {
    user: {
      id: 'user-1',
      name: 'Ada',
      username: 'ada',
      nickname: 'Ada',
      email: 'ada@example.com',
      avatar: '',
    },
    plan: {
      code: 'plus',
      name: 'Plus',
      period: 'MONTHLY',
      creditQuota: 1000,
      allowedModelIds: ['gpt-test'],
    },
    wallet: { balance: 80, periodQuota: 1000, resetAt: '2026-09-01T00:00:00.000Z' },
    models: {
      items: [{
        id: 'gpt-test',
        name: 'GPT Test',
        modality: 'text',
        contextWindow: 128000,
        maxTokens: 4096,
      }],
    },
  }
}

function harness(options: {
  cloudBaseUrl?: string
  account?: MarketSettingsDocument['account']
  http?: CloudHttp
  apiKey?: string
  sessionToken?: string
} = {}) {
  let settingsDocument: MarketSettingsDocument = {
    sources: [],
    ...(options.account === undefined ? {} : { account: options.account }),
  }
  const mutate = vi.fn(async (_ns: unknown, _ops: unknown) => {})
  const updateNs = vi.fn(async (_ns: unknown, _patch: unknown) => {})
  const replaceNs = vi.fn(async (_ns: unknown, _section: unknown) => {})
  const credentials = {
    resolve: vi.fn(async (ref: string) => {
      if (ref === API_KEY_REF && options.apiKey) return { value: options.apiKey, source: 'file' }
      if (ref === SESSION_TOKEN_REF && options.sessionToken) return { value: options.sessionToken, source: 'file' }
      return undefined
    }),
    set: vi.fn(async () => {}),
    unset: vi.fn(async () => {}),
  }
  const http = options.http ?? { request: vi.fn(async () => ({ status: 500, json: {} })) }
  const service = new MarketAccountService({
    cloudBaseUrl: options.cloudBaseUrl ?? 'https://cloud.example',
    scope: {
      get: () => settingsDocument,
      update: async (patch: object) => {
        settingsDocument = { ...settingsDocument, ...patch as MarketSettingsDocument }
      },
      replace: async (section: object) => {
        settingsDocument = section as MarketSettingsDocument
      },
    } as unknown as SettingsScope<MarketSettingsDocument>,
    settings: { mutate, update: updateNs, replace: replaceNs },
    http,
  })
  service.bindCredentials(credentials as unknown as CredentialProvider)
  return { service, settingsDocument: () => settingsDocument, mutate, updateNs, replaceNs, credentials, http }
}

describe('market account service', () => {
  it('refuses login when the cloud base URL is empty', async () => {
    const { service } = harness({ cloudBaseUrl: '' })
    await expect(service.login('ada', 'secret')).rejects.toMatchObject({ code: 'not-configured' })
    await expect(service.session()).resolves.toEqual({ loggedIn: false, configured: false })
  })

  it('writes credentials, llm provider, and default model on login', async () => {
    const http: CloudHttp = {
      request: vi.fn(async () => ({
        status: 200,
        json: {
          token: { access_token: 'sess' },
          apiKey: { key: 'sk_live' },
          ...snapshot(),
        },
      })),
    }
    const { service, mutate, updateNs, credentials, settingsDocument } = harness({ http })

    const session = await service.login('ada', 'secret')

    expect(http.request).toHaveBeenCalledWith(expect.objectContaining({
      method: 'POST',
      path: '/api/desktop/bootstrap',
    }))
    expect(credentials.set).toHaveBeenCalledWith(SESSION_TOKEN_REF, 'sess')
    expect(credentials.set).toHaveBeenCalledWith(API_KEY_REF, 'sk_live')
    expect(mutate).toHaveBeenCalledWith(LLM_SETTINGS_NAMESPACE, [expect.objectContaining({
      op: 'set',
      path: ['providers', LLM_PROVIDER_ROUTE],
    })])
    expect(updateNs).toHaveBeenCalledWith(DEFAULT_MODEL_NAMESPACE, {
      provider: LLM_PROVIDER_ROUTE,
      model: 'gpt-test',
    })
    expect(session.loggedIn).toBe(true)
    expect(settingsDocument().account?.user.username).toBe('ada')
  })

  it('restores the default provider from a stored key without rotating it', async () => {
    const http: CloudHttp = {
      request: vi.fn(async () => ({ status: 200, json: snapshot() })),
    }
    const stored = {
      user: snapshot().user,
      plan: snapshot().plan,
      wallet: snapshot().wallet,
      models: snapshot().models.items,
      portalUrl: 'https://cloud.example/user',
    }
    const { service, mutate, credentials } = harness({
      http,
      apiKey: 'sk_existing',
      sessionToken: 'sess',
      account: stored,
    })

    await service.restoreOnBoot()

    expect(credentials.set).not.toHaveBeenCalled()
    expect(http.request).toHaveBeenCalledWith(expect.objectContaining({
      method: 'GET',
      path: '/api/desktop/session',
    }))
    expect(mutate.mock.calls[0]?.[1]).toEqual([expect.objectContaining({
      op: 'set',
      path: ['providers', LLM_PROVIDER_ROUTE],
      value: expect.objectContaining({ apiKeyEnv: API_KEY_REF }),
    })])
  })

  it('removes the shuangyuan provider on logout', async () => {
    const http: CloudHttp = {
      request: vi.fn(async () => ({ status: 200, json: { ok: true } })),
    }
    const { service, mutate, replaceNs, credentials, settingsDocument } = harness({
      http,
      apiKey: 'sk_existing',
      sessionToken: 'sess',
      account: {
        user: snapshot().user,
        plan: snapshot().plan,
        wallet: snapshot().wallet,
        models: snapshot().models.items,
        portalUrl: 'https://cloud.example/user',
      },
    })

    await expect(service.logout()).resolves.toEqual({ loggedIn: false, configured: true })
    expect(http.request).toHaveBeenCalledWith(expect.objectContaining({
      method: 'POST',
      path: '/api/desktop/logout',
    }))
    expect(credentials.unset).toHaveBeenCalledWith(API_KEY_REF)
    expect(credentials.unset).toHaveBeenCalledWith(SESSION_TOKEN_REF)
    expect(mutate).toHaveBeenCalledWith(LLM_SETTINGS_NAMESPACE, [{
      op: 'unset',
      path: ['providers', LLM_PROVIDER_ROUTE],
    }])
    expect(replaceNs).toHaveBeenCalledWith(DEFAULT_MODEL_NAMESPACE, {})
    expect(settingsDocument().account).toBeUndefined()
  })

  it('clears local credentials after a 401 refresh', async () => {
    const http: CloudHttp = {
      request: vi.fn(async () => ({ status: 401, json: { error: '未授权' } })),
    }
    const { service, credentials } = harness({ http, apiKey: 'sk_dead' })
    await expect(service.refresh()).resolves.toEqual({ loggedIn: false, configured: true })
    expect(credentials.unset).toHaveBeenCalledWith(API_KEY_REF)
  })

  it('maps unauthorized bootstrap failures', async () => {
    const http: CloudHttp = {
      request: vi.fn(async () => ({ status: 401, json: { error: '未授权' } })),
    }
    const { service } = harness({ http })
    await expect(service.login('ada', 'nope')).rejects.toBeInstanceOf(CloudAccountError)
    await expect(service.login('ada', 'nope')).rejects.toMatchObject({ code: 'unauthorized' })
  })
})
