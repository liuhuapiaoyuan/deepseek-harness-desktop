import type { MarketAccountSessionResponse, MarketAccountSnapshot } from '../api-types.js'

export type AccountViewState =
  | { readonly status: 'loading' }
  | { readonly status: 'signed-out'; readonly configured: boolean; readonly error: string | null }
  | { readonly status: 'signed-in'; readonly account: MarketAccountSnapshot }

export interface AccountViewStore {
  getSnapshot(): AccountViewState
  subscribe(listener: () => void): () => void
  set(next: AccountViewState): void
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
    return { status: 'signed-in', account: session.account ?? EMPTY_ACCOUNT }
  }
  return { status: 'signed-out', configured: session.configured, error }
}

export function createAccountViewStore(): AccountViewStore {
  let state: AccountViewState = { status: 'loading' }
  const listeners = new Set<() => void>()
  return {
    getSnapshot: () => state,
    subscribe(listener) {
      listeners.add(listener)
      return () => { listeners.delete(listener) }
    },
    set(next) {
      state = next
      for (const listener of listeners) listener()
    },
  }
}
