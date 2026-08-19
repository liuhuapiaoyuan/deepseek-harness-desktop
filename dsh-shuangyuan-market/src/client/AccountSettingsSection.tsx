import { useEffect, useState, useSyncExternalStore } from 'react'
import type { ReactNode } from 'react'
import type { InjectFace, PropsLocale, PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots'
import { loginAccount, logoutAccount, readAccountSession } from './api.js'
import { accountErrorCopy } from './account-errors.js'
import { AccountLoginForm } from './AccountLoginForm.js'
import { viewFromSession, type AccountViewStore } from './account-store.js'
import type { MarketAccountSnapshot } from '../api-types.js'

export interface AccountSettingsSectionInjected {
  store: AccountViewStore
}

export type AccountSettingsSectionProps =
  PropsRuntime<'settings.section'>
  & PropsLocale<'shuangyuan-market'>
  & InjectFace<AccountSettingsSectionInjected>

export function AccountSettingsSection({ store, t }: AccountSettingsSectionProps): ReactNode {
  const state = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (state.status !== 'loading') return
    const controller = new AbortController()
    void readAccountSession(controller.signal).then(
      session => { store.set(viewFromSession(session)) },
      cause => {
        if (controller.signal.aborted) return
        store.set({ status: 'signed-out', configured: true, error: accountErrorCopy(cause, t) })
      },
    )
    return () => { controller.abort() }
  }, [state.status, store, t])

  useEffect(() => {
    if (state.status === 'signed-out') setError(state.error)
  }, [state])

  if (state.status === 'loading') {
    return <p className="dshAccountStatus">{t('accountLoading')}</p>
  }

  if (state.status === 'signed-out') {
    return (
      <section className="dshAccountSection">
        <AccountLoginForm
          title={t('accountNav')}
          intro={state.configured ? t('accountLoginIntro') : t('accountNotConfigured')}
          usernameLabel={t('accountUsername')}
          passwordLabel={t('accountPassword')}
          submitLabel={t('accountLogin')}
          submittingLabel={t('accountLoggingIn')}
          username={username}
          password={password}
          error={error}
          busy={busy}
          disabled={!state.configured}
          onUsername={setUsername}
          onPassword={setPassword}
          onSubmit={() => {
            setBusy(true)
            setError(null)
            void loginAccount(username, password).then(
              session => {
                setBusy(false)
                setPassword('')
                store.set(viewFromSession(session))
              },
              cause => {
                setBusy(false)
                setError(accountErrorCopy(cause, t))
              },
            )
          }}
        />
      </section>
    )
  }

  return (
    <AccountProfilePanel
      t={t}
      account={state.account}
      busy={busy}
      error={error}
      onLogout={() => {
        setBusy(true)
        setError(null)
        void logoutAccount().then(
          session => {
            setBusy(false)
            store.set(viewFromSession(session))
          },
          cause => {
            setBusy(false)
            setError(accountErrorCopy(cause, t))
          },
        )
      }}
    />
  )
}

export function AccountProfilePanel({
  t,
  account,
  busy,
  error,
  onLogout,
}: {
  t: AccountSettingsSectionProps['t']
  account: MarketAccountSnapshot
  busy: boolean
  error: string | null
  onLogout: () => void
}): ReactNode {
  return (
    <section className="dshAccountSection">
      <h2 className="dshAccountTitle">{t('accountNav')}</h2>
      <div className="dshAccountProfile">
        {account.user.avatar.length > 0
          ? <img className="dshAccountAvatar" src={account.user.avatar} alt="" />
          : <span className="dshAccountAvatar dshAccountAvatarFallback" aria-hidden="true">{account.user.name.slice(0, 1) || account.user.username.slice(0, 1) || '?'}</span>}
        <div>
          <p className="dshAccountName">{account.user.nickname || account.user.name || account.user.username}</p>
          <p className="dshAccountMeta">{account.user.username}</p>
        </div>
      </div>
      <dl className="dshAccountFacts">
        <div>
          <dt>{t('accountPlan')}</dt>
          <dd>{account.plan.name || t('accountPlanUnknown')}</dd>
        </div>
        <div>
          <dt>{t('accountQuota')}</dt>
          <dd>{`${account.wallet.balance} / ${account.plan.creditQuota || account.wallet.periodQuota}`}</dd>
        </div>
      </dl>
      {account.models.length > 0 ? (
        <ul className="dshAccountModels">
          {account.models.map(model => (
            <li key={model.id}>{model.name}</li>
          ))}
        </ul>
      ) : null}
      {account.portalUrl.length > 0 ? (
        <a className="dshAccountPortal" href={account.portalUrl} target="_blank" rel="noreferrer">{t('accountManagePlan')}</a>
      ) : null}
      {error === null ? null : <p className="dshAccountError" role="alert">{error}</p>}
      <button className="dshAccountSubmit" type="button" disabled={busy} onClick={onLogout}>
        {busy ? t('accountSigningOut') : t('accountLogout')}
      </button>
    </section>
  )
}
