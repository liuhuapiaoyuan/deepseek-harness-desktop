import { defineStore, type EngineStoreHandle } from '@deepseek-ai/dsh-client-runtime/client'
import type { MarketAccountSessionResponse, MarketAccountSnapshot } from '../api-types.js'

export interface AccountViewState {
  status: 'loading' | 'signed-out' | 'signed-in'
  configured: boolean
  error: string | null
  account: MarketAccountSnapshot | null
}

type AccountViewActions = {
  replace: (draft: AccountViewState, next: AccountViewState) => void
}

const EMPTY_ACCOUNT: MarketAccountSnapshot = {
  user: { id: '', name: '', username: '', nickname: '', email: '', avatar: '' },
  plan: { code: '', name: '', period: '', creditQuota: 0, allowedModelIds: [] },
  wallet: { balance: 0, periodQuota: 0, resetAt: '' },
  models: [],
  portalUrl: '',
}

export function viewFromSession(session: MarketAccountSessionResponse, error: string | null = null): AccountViewState {
  if (session.loggedIn) {
    return {
      status: 'signed-in',
      configured: true,
      error: null,
      account: session.account ?? EMPTY_ACCOUNT,
    }
  }
  return {
    status: 'signed-out',
    configured: session.configured,
    error,
    account: null,
  }
}

export function createAccountViewStore(): EngineStoreHandle<AccountViewState, AccountViewActions> {
  return defineStore({
    init: (): AccountViewState => ({
      status: 'loading',
      configured: false,
      error: null,
      account: null,
    }),
    actions: {
      replace: (draft, next) => {
        draft.status = next.status
        draft.configured = next.configured
        draft.error = next.error
        draft.account = next.account
      },
    },
  })
}
