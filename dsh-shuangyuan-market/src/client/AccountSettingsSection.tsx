import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import type { PropsLocale, PropsRuntime, PropsStore } from '@deepseek-ai/dsh-client-ui-slots'
import { loginAccount, logoutAccount, readAccountSession, refreshAccount } from './api.js'
import { accountErrorCopy } from './account-errors.js'
import { AccountLoginForm } from './AccountLoginForm.js'
import { viewFromSession, type createAccountViewStore } from './account-store.js'
import type { MarketAccountModel, MarketAccountSnapshot } from '../api-types.js'

export type AccountSettingsSectionProps =
  PropsRuntime<'settings.section'>
  & PropsStore<ReturnType<typeof createAccountViewStore>>
  & PropsLocale<'shuangyuan-market'>

export function AccountSettingsSection({ useStore, actions, t }: AccountSettingsSectionProps): ReactNode {
  const status = useStore(state => state.status)
  const configured = useStore(state => state.configured)
  const storedError = useStore(state => state.error)
  const account = useStore(state => state.account)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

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
    if (status !== 'signed-in') return
    const controller = new AbortController()
    void refreshAccount(controller.signal).then(
      session => { actions.replace(viewFromSession(session)) },
      cause => {
        if (controller.signal.aborted) return
        setError(accountErrorCopy(cause, t))
      },
    )
    return () => { controller.abort() }
  }, [actions, status, t])

  useEffect(() => {
    if (status === 'signed-out') setError(storedError)
  }, [status, storedError])

  if (status === 'loading') {
    return <p className="dshAccountStatus">{t('accountLoading')}</p>
  }

  if (status === 'signed-out') {
    return (
      <section className="dshAccountSection dshAccountHub">
        {configured ? (
          <AccountLoginForm
            title={t('accountNav')}
            intro={t('accountLoginIntro')}
            usernameLabel={t('accountUsername')}
            passwordLabel={t('accountPassword')}
            submitLabel={t('accountLogin')}
            submittingLabel={t('accountLoggingIn')}
            username={username}
            password={password}
            error={error}
            busy={busy}
            onUsername={setUsername}
            onPassword={setPassword}
            onSubmit={() => {
              setBusy(true)
              setError(null)
              void loginAccount(username, password).then(
                session => {
                  setBusy(false)
                  setPassword('')
                  actions.replace(viewFromSession(session))
                },
                cause => {
                  setBusy(false)
                  setError(accountErrorCopy(cause, t))
                },
              )
            }}
          />
        ) : (
          <>
            <h2 className="dshAccountTitle">{t('accountNav')}</h2>
            <p className="dshAccountIntro">{t('accountNotConfigured')}</p>
          </>
        )}
      </section>
    )
  }

  if (account === null) {
    return <p className="dshAccountStatus">{t('accountLoading')}</p>
  }

  return (
    <AccountProfilePanel
      t={t}
      account={account}
      busy={busy}
      error={error}
      onLogout={() => {
        setBusy(true)
        setError(null)
        void logoutAccount().then(
          session => {
            setBusy(false)
            actions.replace(viewFromSession(session))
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
  const displayName = account.user.nickname || account.user.name || account.user.username
  const initial = account.user.name.slice(0, 1) || account.user.username.slice(0, 1) || '?'
  const planName = account.plan.name || t('accountPlanUnknown')
  const quotaMax = account.plan.creditQuota || account.wallet.periodQuota
  const quotaLabel = `${account.wallet.balance} / ${quotaMax}`
  const quotaRatio = quotaMax > 0 ? Math.min(1, Math.max(0, account.wallet.balance / quotaMax)) : 0

  return (
    <section className="dshAccountSection dshAccountHub">
      <header className="dshAccountHero">
        <h2 className="dshAccountTitle">{t('accountNav')}</h2>
        <p className="dshAccountIntro">{t('accountHubIntro')}</p>
        {account.portalUrl.length > 0 ? (
          <a className="dshAccountHeroLink" href={account.portalUrl} target="_blank" rel="noreferrer">
            {t('accountManagePlan')}
            <HubArrow />
          </a>
        ) : null}
      </header>

      <div className="dshAccountBento">
        <article className="dshAccountFeature">
          <div className="dshAccountFeatureTop">
            {account.user.avatar.length > 0
              ? <img className="dshAccountAvatar" src={account.user.avatar} alt="" />
              : <span className="dshAccountAvatar dshAccountAvatarFallback" aria-hidden="true">{initial}</span>}
            <span className="dshAccountVerified">
              <HubCheck />
              {t('accountSignedIn')}
            </span>
          </div>
          <h3 className="dshAccountName">{displayName}</h3>
          <p className="dshAccountMeta">{account.user.username}</p>
          {account.user.email.length > 0 ? <p className="dshAccountBio">{account.user.email}</p> : null}
          <div className="dshAccountFeatureFoot">
            <span className="dshAccountChip">{planName}</span>
            <span className="dshAccountQuotaMark">{quotaLabel}</span>
          </div>
          <div
            className="dshAccountMeter"
            role="meter"
            aria-label={t('accountQuota')}
            aria-valuemin={0}
            aria-valuemax={quotaMax}
            aria-valuenow={account.wallet.balance}
          >
            <span style={{ width: `${Math.round(quotaRatio * 100)}%` }} />
          </div>
        </article>

        <div className="dshAccountList">
          <AccountFactRow
            glyph={planName.slice(0, 1) || 'P'}
            label={t('accountPlan')}
            value={planName}
            {...(account.plan.period.length > 0 ? { meta: account.plan.period } : {})}
            {...(account.portalUrl.length > 0 ? { href: account.portalUrl } : {})}
          />
          <AccountFactRow
            glyph="%"
            label={t('accountQuota')}
            value={quotaLabel}
          />
          {account.models.length > 0 ? (
            <div className="dshAccountModelGroup" role="group" aria-label={t('accountModels')}>
              {account.models.map(model => (
                <AccountFactRow
                  key={model.id}
                  glyph={modelGlyph(model)}
                  label={model.name}
                  meta={model.modality}
                />
              ))}
            </div>
          ) : null}
        </div>
      </div>

      {error === null ? null : <p className="dshAccountError" role="alert">{error}</p>}
      <div className="dshAccountLogoutRow">
        <button className="dshAccountLogout" type="button" disabled={busy} onClick={onLogout}>
          {busy ? t('accountSigningOut') : t('accountLogout')}
        </button>
      </div>
    </section>
  )
}

function AccountFactRow({
  glyph,
  label,
  value,
  meta,
  href,
}: {
  glyph: string
  label: string
  value?: string
  meta?: string
  href?: string
}): ReactNode {
  const inner = (
    <>
      <span className="dshAccountRowGlyph" aria-hidden="true">{glyph}</span>
      <div className="dshAccountRowCopy">
        <strong>{label}</strong>
        {value === undefined || value.length === 0 ? null : <span>{value}</span>}
      </div>
      {meta !== undefined && meta.length > 0 ? <span className="dshAccountRowMeta">{meta}</span> : null}
      <span className="dshAccountRowArrow" aria-hidden="true"><HubArrow /></span>
    </>
  )
  if (href !== undefined && href.length > 0) {
    return <a className="dshAccountRow" href={href} target="_blank" rel="noreferrer">{inner}</a>
  }
  return <div className="dshAccountRow">{inner}</div>
}

function modelGlyph(model: MarketAccountModel): string {
  return model.name.slice(0, 1) || model.id.slice(0, 1) || '?'
}

function HubArrow(): ReactNode {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
      <path d="M6 3.5 11 8l-5 4.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function HubCheck(): ReactNode {
  return (
    <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true">
      <path d="M3.5 8.2 6.6 11.2 12.5 4.8" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
