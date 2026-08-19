import { useEffect, useState, useSyncExternalStore } from 'react'
import type { ReactNode } from 'react'
import type { InjectFace, PropsLocale, PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots'
import { loginAccount, readAccountSession } from './api.js'
import { accountErrorCopy } from './account-errors.js'
import { AccountLoginForm } from './AccountLoginForm.js'
import { viewFromSession, type AccountViewStore } from './account-store.js'
import type { MarketLocaleKey } from './locales.js'

export interface AccountOnboardingInjected {
  store: AccountViewStore
}

export type AccountOnboardingProps =
  PropsRuntime<'settings.onboarding'>
  & PropsLocale<'shuangyuan-market'>
  & InjectFace<AccountOnboardingInjected>

export function AccountOnboarding({ complete, store, t }: AccountOnboardingProps): ReactNode {
  const state = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot)

  useEffect(() => {
    if (state.status !== 'loading') return
    const controller = new AbortController()
    void readAccountSession(controller.signal).then(
      session => { store.set(viewFromSession(session)) },
      error => {
        if (controller.signal.aborted) return
        store.set({ status: 'signed-out', configured: true, error: accountErrorCopy(error, t) })
      },
    )
    return () => { controller.abort() }
  }, [state.status, store, t])

  useEffect(() => {
    if (state.status === 'signed-in') complete()
  }, [complete, state.status])

  if (state.status === 'loading' || state.status === 'signed-in') return null

  return (
    <AccountOnboardingDialog
      t={t}
      configured={state.configured}
      error={state.error}
      onLogin={async (username, password) => {
        const session = await loginAccount(username, password)
        store.set(viewFromSession(session))
      }}
    />
  )
}

export function AccountOnboardingDialog({
  t,
  configured,
  error,
  onLogin,
}: {
  t: (key: MarketLocaleKey) => string
  configured: boolean
  error: string | null
  onLogin: (username: string, password: string) => Promise<void>
}): ReactNode {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [formError, setFormError] = useState<string | null>(error)

  useEffect(() => {
    setFormError(error)
  }, [error])

  useEffect(() => {
    const appRoot = document.getElementById('root')
    if (appRoot === null) return
    const previous = appRoot.inert
    appRoot.inert = true
    return () => { appRoot.inert = previous }
  }, [])

  return (
    <div className="dshAccountOnboarding" role="dialog" aria-modal="true" aria-label={t('accountLoginTitle')}>
      <div className="dshAccountOnboardingMask" />
      <div className="dshAccountOnboardingPanel">
        <AccountLoginForm
          title={t('accountLoginTitle')}
          intro={configured ? t('accountLoginIntro') : t('accountNotConfigured')}
          usernameLabel={t('accountUsername')}
          passwordLabel={t('accountPassword')}
          submitLabel={t('accountLogin')}
          submittingLabel={t('accountLoggingIn')}
          username={username}
          password={password}
          error={formError}
          busy={busy}
          disabled={!configured}
          onUsername={setUsername}
          onPassword={setPassword}
          onSubmit={() => {
            setBusy(true)
            setFormError(null)
            void onLogin(username, password).then(
              () => { setBusy(false) },
              cause => {
                setBusy(false)
                setFormError(accountErrorCopy(cause, t))
              },
            )
          }}
        />
      </div>
    </div>
  )
}
