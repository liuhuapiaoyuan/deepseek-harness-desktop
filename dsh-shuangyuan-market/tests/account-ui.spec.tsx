// @vitest-environment jsdom
import { useSyncExternalStore } from 'react'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { PropsLocale } from '@deepseek-ai/dsh-client-ui-slots'
import { AccountOnboarding, AccountOnboardingDialog, type AccountOnboardingProps } from '../src/client/AccountOnboarding.js'
import { AccountProfilePanel, AccountSettingsSection, type AccountSettingsSectionProps } from '../src/client/AccountSettingsSection.js'
import { DeepSeekOnboardingSuppressor, type DeepSeekOnboardingSuppressorProps } from '../src/client/DeepSeekOnboardingSuppressor.js'
import { SlotSuppressor } from '../src/client/SlotSuppressor.js'
import {
  createAccountViewStore,
  viewFromSession,
  type AccountViewState,
} from '../src/client/account-store.js'
import { loginAccount, logoutAccount, readAccountSession, refreshAccount } from '../src/client/api.js'
import { en } from '../src/client/locales.js'

vi.mock('../src/client/api.js', () => ({
  loginAccount: vi.fn(),
  logoutAccount: vi.fn(),
  readAccountSession: vi.fn(),
  refreshAccount: vi.fn(),
}))

afterEach(() => {
  cleanup()
  vi.resetAllMocks()
})

const t = ((key: string) => en[key as keyof typeof en] ?? key) as PropsLocale<'shuangyuan-market'>['t']
const account = {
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
  wallet: { balance: 80, periodQuota: 1000, resetAt: '' },
  models: [{ id: 'gpt-test', name: 'GPT Test', modality: 'text', contextWindow: 128000, maxTokens: 4096 }],
  portalUrl: 'https://cloud.example/user',
}

function bindAccountStore(initial?: AccountViewState) {
  const instance = createAccountViewStore().create()
  if (initial !== undefined) instance.actions.replace(initial)
  const useStore = <T,>(selector: (state: AccountViewState) => T): T => useSyncExternalStore(
    instance.subscribe,
    () => selector(instance.getSnapshot()),
  )
  return { instance, useStore, actions: instance.actions }
}

describe('account onboarding', () => {
  it('completes immediately when a session already exists', async () => {
    vi.mocked(readAccountSession).mockResolvedValue({
      loggedIn: true,
      configured: true,
      account,
    })
    const complete = vi.fn()
    const { useStore, actions } = bindAccountStore()
    const props = { complete, useStore, actions, t } as unknown as AccountOnboardingProps
    render(<AccountOnboarding {...props} />)
    await waitFor(() => expect(complete).toHaveBeenCalled())
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('shows the login form when signed out', async () => {
    vi.mocked(readAccountSession).mockResolvedValue({ loggedIn: false, configured: true })
    vi.mocked(loginAccount).mockResolvedValue({ loggedIn: true, configured: true, account })
    const complete = vi.fn()
    const { useStore, actions } = bindAccountStore()
    const props = { complete, useStore, actions, t } as unknown as AccountOnboardingProps
    render(<AccountOnboarding {...props} />)
    expect(await screen.findByRole('dialog', { name: en.accountLoginTitle })).not.toBeNull()
    fireEvent.change(screen.getByLabelText(en.accountUsername), { target: { value: 'ada' } })
    fireEvent.change(screen.getByLabelText(en.accountPassword), { target: { value: 'secret' } })
    fireEvent.submit(screen.getByRole('button', { name: en.accountLogin }).closest('form') as HTMLFormElement)
    await waitFor(() => expect(loginAccount).toHaveBeenCalledWith('ada', 'secret'))
  })

  it('renders a blocking dialog with username and password fields', () => {
    const onLogin = vi.fn(async () => {})
    render(<AccountOnboardingDialog
      t={t}
      configured
      error={null}
      onLogin={onLogin}
    />)
    expect(screen.getByRole('dialog')).not.toBeNull()
    expect(screen.getByLabelText(en.accountUsername)).not.toBeNull()
    expect(screen.getByLabelText(en.accountPassword)).not.toBeNull()
  })

  it('does not paint a disabled login form when the cloud URL is missing', () => {
    render(<AccountOnboardingDialog
      t={t}
      configured={false}
      error={null}
      onLogin={async () => {}}
    />)
    expect(screen.getByRole('dialog', { name: en.accountLoginTitle })).not.toBeNull()
    expect(screen.getByText(en.accountNotConfigured)).not.toBeNull()
    expect(screen.queryByLabelText(en.accountUsername)).toBeNull()
  })
})

describe('deepseek onboarding suppressor', () => {
  it('completes without rendering the official API key form', async () => {
    const complete = vi.fn()
    const props = { complete } as unknown as DeepSeekOnboardingSuppressorProps
    const tree = render(<DeepSeekOnboardingSuppressor {...props} />)
    await waitFor(() => expect(complete).toHaveBeenCalled())
    expect(tree.container.textContent).toBe('')
  })
})

describe('settings slot suppressor', () => {
  it('renders nothing so official models and open-document cells stay blank', () => {
    const tree = render(<SlotSuppressor />)
    expect(tree.container.textContent).toBe('')
    expect(tree.container.firstChild).toBeNull()
  })
})

describe('account settings section', () => {
  it('shows user, plan, and a sign-out action when signed in', async () => {
    const { useStore, actions } = bindAccountStore(viewFromSession({ loggedIn: true, configured: true, account }))
    vi.mocked(refreshAccount).mockResolvedValue({ loggedIn: true, configured: true, account })
    vi.mocked(logoutAccount).mockResolvedValue({ loggedIn: false, configured: true })
    const props = { useStore, actions, t } as unknown as AccountSettingsSectionProps
    render(<AccountSettingsSection {...props} />)
    expect(screen.getByText('Ada')).not.toBeNull()
    expect(screen.getByText(en.accountSignedIn)).not.toBeNull()
    expect(screen.getAllByText('Plus').length).toBeGreaterThan(0)
    fireEvent.click(screen.getByRole('button', { name: en.accountLogout }))
    await waitFor(() => expect(logoutAccount).toHaveBeenCalled())
  })

  it('refreshes quota from the cloud each time the signed-in section opens', async () => {
    const fresh = {
      ...account,
      wallet: { balance: 42, periodQuota: 1000, resetAt: '' },
    }
    const { useStore, actions } = bindAccountStore(viewFromSession({ loggedIn: true, configured: true, account }))
    vi.mocked(refreshAccount).mockResolvedValue({ loggedIn: true, configured: true, account: fresh })
    const props = { useStore, actions, t } as unknown as AccountSettingsSectionProps
    render(<AccountSettingsSection {...props} />)
    expect(screen.getAllByText('80 / 1000').length).toBeGreaterThan(0)
    await waitFor(() => expect(refreshAccount).toHaveBeenCalled())
    await waitFor(() => expect(screen.getAllByText('42 / 1000').length).toBeGreaterThan(0))
  })

  it('exposes profile facts through the presentational panel', () => {
    render(<AccountProfilePanel
      t={t}
      account={account}
      busy={false}
      error={null}
      onLogout={() => {}}
    />)
    expect(screen.getByText(en.accountHubIntro)).not.toBeNull()
    expect(screen.getByText(en.accountPlan)).not.toBeNull()
    expect(screen.getByText('GPT Test')).not.toBeNull()
    expect(screen.getByRole('group', { name: en.accountModels })).not.toBeNull()
    expect(screen.getByRole('link', { name: en.accountManagePlan }).getAttribute('href')).toBe(account.portalUrl)
  })
})
