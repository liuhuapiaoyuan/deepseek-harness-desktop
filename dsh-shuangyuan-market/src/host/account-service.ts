import { credentialRef, type CredentialProvider } from '@deepseek-ai/dsh-credentials'
import { settingsNamespace, type SettingsPathOp, type SettingsScope } from '@deepseek-ai/dsh-settings'
import type {
  MarketAccountModel,
  MarketAccountPlan,
  MarketAccountSessionResponse,
  MarketAccountSnapshot,
  MarketAccountUser,
  MarketAccountWallet,
} from '../api-types.js'
import type { MarketSettingsDocument } from '../catalog/source-store.js'
import {
  CloudAccountError,
  createCloudHttp,
  normalizeCloudBaseUrl,
  type CloudHttp,
} from './cloud-http.js'

export const SESSION_TOKEN_REF = credentialRef('SHUANGYUAN_SESSION_TOKEN')
export const API_KEY_REF = credentialRef('SHUANGYUAN_API_KEY')
export const LLM_PROVIDER_ROUTE = 'shuangyuan'
export const LLM_SETTINGS_NAMESPACE = settingsNamespace('llm-pi-ai')
export const DEFAULT_MODEL_NAMESPACE = settingsNamespace('agent-default-model')

export interface AccountSettingsWriter {
  mutate(ns: ReturnType<typeof settingsNamespace>, ops: readonly SettingsPathOp[]): Promise<void>
  update(ns: ReturnType<typeof settingsNamespace>, patch: object): Promise<void>
  replace(ns: ReturnType<typeof settingsNamespace>, section: object): Promise<void>
}

export interface AccountServiceOptions {
  readonly cloudBaseUrl: string
  readonly portalPath?: string
  readonly scope: SettingsScope<MarketSettingsDocument>
  readonly settings: AccountSettingsWriter
  readonly http?: CloudHttp
}

type CloudUser = {
  id?: unknown
  name?: unknown
  username?: unknown
  nickname?: unknown
  email?: unknown
  avatar?: unknown
}

type CloudPlan = {
  code?: unknown
  name?: unknown
  period?: unknown
  creditQuota?: unknown
  allowedModelIds?: unknown
}

type CloudWallet = {
  balance?: unknown
  periodQuota?: unknown
  resetAt?: unknown
}

type CloudModel = {
  id?: unknown
  name?: unknown
  modality?: unknown
  contextWindow?: unknown
  maxTokens?: unknown
}

type CloudBootstrap = {
  token?: { access_token?: unknown }
  user?: CloudUser
  plan?: CloudPlan | null
  wallet?: CloudWallet
  apiKey?: { key?: unknown }
  models?: { items?: unknown }
}

function asRecord(value: unknown): Record<string, unknown> | undefined {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? value as Record<string, unknown>
    : undefined
}

function asString(value: unknown): string {
  return typeof value === 'string' ? value : ''
}

function asNumber(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : 0
}

function asStringArray(value: unknown): readonly string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : []
}

function readUser(value: CloudUser | undefined): MarketAccountUser {
  return {
    id: asString(value?.id),
    name: asString(value?.name),
    username: asString(value?.username),
    nickname: asString(value?.nickname),
    email: asString(value?.email),
    avatar: asString(value?.avatar),
  }
}

function readPlan(value: CloudPlan | null | undefined): MarketAccountPlan {
  return {
    code: asString(value?.code),
    name: asString(value?.name),
    period: asString(value?.period),
    creditQuota: asNumber(value?.creditQuota),
    allowedModelIds: asStringArray(value?.allowedModelIds),
  }
}

function readWallet(value: CloudWallet | undefined): MarketAccountWallet {
  return {
    balance: asNumber(value?.balance),
    periodQuota: asNumber(value?.periodQuota),
    resetAt: asString(value?.resetAt),
  }
}

function readModels(value: unknown): readonly MarketAccountModel[] {
  if (!Array.isArray(value)) return []
  return value.flatMap((item) => {
    const row = asRecord(item) as CloudModel | undefined
    const id = asString(row?.id)
    if (id.length === 0) return []
    return [{
      id,
      name: asString(row?.name) || id,
      modality: asString(row?.modality) || 'text',
      contextWindow: asNumber(row?.contextWindow) || 256000,
      maxTokens: asNumber(row?.maxTokens) || 4096,
    }]
  })
}

function modalityInput(modality: string): readonly string[] {
  const value = modality.trim().toLowerCase()
  if (value === 'multimodal' || value === 'document') return ['text', 'image']
  return ['text']
}

function throwForStatus(status: number, json: unknown): never {
  const record = asRecord(json)
  const message = asString(record?.error) || asString(record?.message) || 'cloud account request failed'
  if (status === 401 || status === 403 || message.includes('未授权')) {
    throw new CloudAccountError('unauthorized', 'cloud account credentials were rejected')
  }
  throw new CloudAccountError('unavailable', message)
}

export class MarketAccountService {
  private readonly cloudBaseUrl: string
  private readonly portalPath: string
  private readonly scope: SettingsScope<MarketSettingsDocument>
  private readonly settings: AccountSettingsWriter
  private readonly http: CloudHttp
  private credentials: CredentialProvider | undefined

  constructor(options: AccountServiceOptions) {
    this.cloudBaseUrl = normalizeCloudBaseUrl(options.cloudBaseUrl)
    this.portalPath = options.portalPath ?? '/user'
    this.scope = options.scope
    this.settings = options.settings
    this.http = options.http ?? createCloudHttp(this.cloudBaseUrl)
  }

  bindCredentials(credentials: CredentialProvider | undefined): void {
    this.credentials = credentials
  }

  configured(): boolean {
    return this.cloudBaseUrl.length > 0
  }

  async session(): Promise<MarketAccountSessionResponse> {
    if (!this.configured()) {
      return { loggedIn: false, configured: false }
    }
    const key = await this.resolveSecret(API_KEY_REF)
    if (key === undefined) {
      return { loggedIn: false, configured: true }
    }
    const account = this.scope.get().account
    return account === undefined
      ? { loggedIn: true, configured: true }
      : { loggedIn: true, configured: true, account }
  }

  async login(username: string, password: string): Promise<MarketAccountSessionResponse> {
    this.assertReady()
    const response = await this.http.request({
      method: 'POST',
      path: '/api/desktop/bootstrap',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ username, password }),
    })
    if (response.status < 200 || response.status >= 300) throwForStatus(response.status, response.json)
    const payload = asRecord(response.json) as CloudBootstrap | undefined
    const token = asString(payload?.token?.access_token)
    const apiKey = asString(payload?.apiKey?.key)
    if (token.length === 0 || apiKey.length === 0 || asString(payload?.user?.id).length === 0) {
      throw new CloudAccountError('invalid-response', 'cloud bootstrap did not return account credentials')
    }
    const snapshot = this.snapshotFromCloud(payload)
    await this.credentialsHandle().set(SESSION_TOKEN_REF, token)
    await this.credentialsHandle().set(API_KEY_REF, apiKey)
    await this.persistSnapshot(snapshot)
    await this.applyLlm(snapshot.models)
    return { loggedIn: true, configured: true, account: snapshot }
  }

  async refresh(): Promise<MarketAccountSessionResponse> {
    if (!this.configured()) {
      return { loggedIn: false, configured: false }
    }
    const apiKey = await this.resolveSecret(API_KEY_REF)
    if (apiKey === undefined) {
      return { loggedIn: false, configured: true }
    }
    const headers: Record<string, string> = { 'x-api-key': apiKey }
    const sessionToken = await this.resolveSecret(SESSION_TOKEN_REF)
    if (sessionToken !== undefined) {
      headers.authorization = `Bearer ${sessionToken}`
    }
    const response = await this.http.request({
      method: 'GET',
      path: '/api/desktop/session',
      headers,
    })
    if (response.status === 401 || response.status === 403) {
      await this.clearLocal()
      return { loggedIn: false, configured: true }
    }
    if (response.status < 200 || response.status >= 300) throwForStatus(response.status, response.json)
    const snapshot = this.snapshotFromCloud(asRecord(response.json) as CloudBootstrap | undefined)
    await this.persistSnapshot(snapshot)
    await this.applyLlm(snapshot.models)
    return { loggedIn: true, configured: true, account: snapshot }
  }

  async logout(): Promise<MarketAccountSessionResponse> {
    const apiKey = await this.resolveSecret(API_KEY_REF)
    const sessionToken = await this.resolveSecret(SESSION_TOKEN_REF)
    if (this.configured() && (apiKey !== undefined || sessionToken !== undefined)) {
      const headers: Record<string, string> = {}
      if (apiKey !== undefined) headers['x-api-key'] = apiKey
      if (sessionToken !== undefined) headers.authorization = `Bearer ${sessionToken}`
      try {
        await this.http.request({
          method: 'POST',
          path: '/api/desktop/logout',
          headers,
          body: '{}',
        })
      } catch {
        // Local sign-out still proceeds if the cloud call fails.
      }
    }
    await this.clearLocal()
    return { loggedIn: false, configured: this.configured() }
  }

  async restoreOnBoot(): Promise<void> {
    if (!this.configured()) return
    const apiKey = await this.resolveSecret(API_KEY_REF)
    if (apiKey === undefined) return
    const stored = this.scope.get().account
    try {
      await this.applyLlm(stored?.models ?? [])
    } catch {
      // llm-pi-ai may be unregistered during isolated Host tests.
    }
    try {
      await this.refresh()
    } catch {
      // Keep the restored local provider even if the profile refresh fails.
    }
  }

  private async clearAccountSnapshot(): Promise<void> {
    const current = this.scope.get()
    await this.scope.replace({
      sources: current.sources,
      ...(current.installReceipts === undefined ? {} : { installReceipts: current.installReceipts }),
    })
  }

  private assertReady(): void {
    if (!this.configured()) {
      throw new CloudAccountError('not-configured', 'cloud account base URL is not configured')
    }
    this.credentialsHandle()
  }

  private credentialsHandle(): CredentialProvider {
    if (this.credentials === undefined) {
      throw new CloudAccountError('unavailable', 'credential store is unavailable')
    }
    return this.credentials
  }

  private async resolveSecret(ref: ReturnType<typeof credentialRef>): Promise<string | undefined> {
    if (this.credentials === undefined) return undefined
    const resolved = await this.credentials.resolve(ref)
    const value = resolved?.value.trim()
    return value && value.length > 0 ? value : undefined
  }

  private snapshotFromCloud(payload: CloudBootstrap | undefined): MarketAccountSnapshot {
    const user = readUser(payload?.user)
    if (user.id.length === 0) {
      throw new CloudAccountError('invalid-response', 'cloud session did not include a user')
    }
    return {
      user,
      plan: readPlan(payload?.plan),
      wallet: readWallet(payload?.wallet),
      models: readModels(payload?.models?.items),
      portalUrl: `${this.cloudBaseUrl}${this.portalPath.startsWith('/') ? this.portalPath : `/${this.portalPath}`}`,
    }
  }

  private async persistSnapshot(account: MarketAccountSnapshot): Promise<void> {
    await this.scope.update({ account })
  }

  private async applyLlm(models: readonly MarketAccountModel[]): Promise<void> {
    const chatModels = models.filter(model => model.modality.trim().toLowerCase() !== 'image')
    const catalog = (chatModels.length > 0 ? chatModels : models).map(model => ({
      id: model.id,
      name: model.name,
      contextWindow: model.contextWindow,
      maxTokens: model.maxTokens,
      input: modalityInput(model.modality),
    }))
    await this.settings.mutate(LLM_SETTINGS_NAMESPACE, [{
      op: 'set',
      path: ['providers', LLM_PROVIDER_ROUTE],
      value: {
        displayName: '双源',
        apiKeyEnv: API_KEY_REF,
        api: 'openai-completions',
        baseURL: `${this.cloudBaseUrl}/api/ai/v1`,
        models: catalog,
      },
    }])
    const first = catalog[0]
    if (first === undefined) return
    await this.settings.update(DEFAULT_MODEL_NAMESPACE, {
      provider: LLM_PROVIDER_ROUTE,
      model: first.id,
    })
  }

  private async clearLocal(): Promise<void> {
    if (this.credentials !== undefined) {
      await this.credentials.unset(SESSION_TOKEN_REF)
      await this.credentials.unset(API_KEY_REF)
    }
    await this.clearAccountSnapshot()
    try {
      await this.settings.mutate(LLM_SETTINGS_NAMESPACE, [{
        op: 'unset',
        path: ['providers', LLM_PROVIDER_ROUTE],
      }])
    } catch {
      // llm-pi-ai may be unregistered in unit tests.
    }
    try {
      await this.settings.replace(DEFAULT_MODEL_NAMESPACE, {})
    } catch {
      // agent-default-model may be unregistered in unit tests.
    }
  }
}
