import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { Modal } from '@deepseek-ai/dsh-client-ui-primitives'
import type { PropsLocale, PropsRuntime, PropsStore } from '@deepseek-ai/dsh-client-ui-slots'
import { loginAccount, readAccountSession } from './api.js'
import { accountErrorCopy } from './account-errors.js'
import { AccountLoginForm } from './AccountLoginForm.js'
import { viewFromSession, type createAccountViewStore } from './account-store.js'
import type { MarketLocaleKey } from './locales.js'

const ignoreImplicitDismiss = (): void => {}

export type AccountOnboardingProps =
  PropsRuntime<'settings.onboarding'>
  & PropsStore<ReturnType<typeof createAccountViewStore>>
  & PropsLocale<'shuangyuan-market'>

export function AccountOnboarding({ complete, useStore, actions, t }: AccountOnboardingProps): ReactNode {
  const status = useStore(state => state.status)
  const configured = useStore(state => state.configured)
  const error = useStore(state => state.error)

  useEffect(() => {
    if (status !== 'loading') return
    const controller = new AbortController()
    void readAccountSession(controller.signal).then(
      session => { actions.replace(viewFromSession(session)) },
      cause => {
        if (controller.signal.aborted) return
        actions.replace({
          status: 'signed-out',
          configured: true,
          error: accountErrorCopy(cause, t),
          account: null,
        })
      },
    )
    return () => { controller.abort() }
  }, [actions, status, t])

  useEffect(() => {
    if (status === 'signed-in') complete()
  }, [complete, status])

  if (status === 'loading' || status === 'signed-in') return null

  return (
    <AccountOnboardingDialog
      t={t}
      configured={configured}
      error={error}
      onLogin={async (username, password) => {
        const session = await loginAccount(username, password)
        actions.replace(viewFromSession(session))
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
  const title = t('accountLoginTitle')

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
    <Modal
      open
      title={title}
      onClose={ignoreImplicitDismiss}
      headless
      className="dshAccountOnboarding"
    >
      <div className="dshAccountOnboardingContent">
        <h2 className="dshAccountOnboardingTitle">{title}</h2>
        <div className="dshAccountOnboardingBody">
          {configured ? (
            <AccountLoginForm
              intro={t('accountLoginIntro')}
              usernameLabel={t('accountUsername')}
              passwordLabel={t('accountPassword')}
              submitLabel={t('accountLogin')}
              submittingLabel={t('accountLoggingIn')}
              username={username}
              password={password}
              error={formError}
              busy={busy}
              autoFocus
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
          ) : (
            <p className="dshAccountIntro">{t('accountNotConfigured')}</p>
          )}
        </div>
      </div>
    </Modal>
  )
}
