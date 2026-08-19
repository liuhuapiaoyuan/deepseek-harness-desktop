import { useEffect, useState } from 'react'
import type { InjectFace, PropsLocale, PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots'
import type {} from '@deepseek-ai/dsh-client-ui-settings/client'
import { BindGuide } from './BindGuide.js'
import { BindWizard, type BindWizardStep } from './BindWizard.js'
import {
  emptyQianchuanShopsView,
  isQianchuanCatalogEmpty,
  type QianchuanShopScope,
  type QianchuanShopsView,
} from './qianchuan-shops.js'

export interface QianchuanShopsSectionInjected {
  scope: QianchuanShopScope
  requestPreview: (apiKey: string, label?: string) => Promise<void>
  confirmBind: (advertiserIds: readonly string[], overwrite: boolean) => Promise<void>
  selectShop: (id: string) => Promise<void>
  unbindShop: (id: string) => Promise<void>
  unbindBinding: (id: string) => Promise<void>
  openOfficialAuth: () => void
}

export type QianchuanShopsSectionProps =
  PropsRuntime<'settings.section'>
  & PropsLocale<'qunxing'>
  & Partial<InjectFace<QianchuanShopsSectionInjected>>

export interface QianchuanShopsListProps {
  t: QianchuanShopsSectionProps['t']
  view: QianchuanShopsView
  busy: boolean
  onAdd: () => void
  onSelect: (id: string) => void
  onUnbind: (id: string) => void
  onRemoveBinding: (id: string) => void
}

/** Bound MCP grants and shop roster modeled on the code-study shops page. */
export function QianchuanShopsList({
  t,
  view,
  busy,
  onAdd,
  onSelect,
  onUnbind,
  onRemoveBinding,
}: QianchuanShopsListProps) {
  const canEdit = view.status === 'ready' && view.writable && !busy
  return (
    <section className="qunxingShopSection">
      <header className="qunxingShopHeader">
        <div>
          <h2 className="qunxingShopTitle">{t('shopsTitle')}</h2>
          <p className="qunxingShopIntro">{t('shopsIntro')}</p>
        </div>
        <button type="button" className="qunxingShopSubmit" disabled={!canEdit} onClick={onAdd}>
          {t('shopsAdd')}
        </button>
      </header>
      {view.bindings.length > 0 ? (
        <h3 className="qunxingShopStepTitle">{t('shopsBindingsTitle')}</h3>
      ) : null}
      {view.bindings.length > 0 ? (
        <ul className="qunxingShopBindings">
          {view.bindings.map(binding => (
            <li key={binding.id} className="qunxingShopBinding">
              <div className="qunxingShopCardBody">
                <span className="qunxingShopName">{binding.label}</span>
                <span className="qunxingShopMeta">
                  {t('shopsBindingKey')}
                  {binding.apiKeyMasked}
                </span>
              </div>
              <button
                type="button"
                className="qunxingShopAction"
                data-kind="danger"
                disabled={!canEdit}
                onClick={() => { onRemoveBinding(binding.id) }}
              >
                {t('shopsRemoveBinding')}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      {view.shops.length > 0 ? (
        <ul className="qunxingShopList">
          {view.shops.map(shop => {
            const current = shop.id === view.currentShopId
            const binding = view.bindings.find(item => item.id === shop.bindingId)
            return (
              <li
                key={shop.id}
                className="qunxingShopCard"
                data-current={current ? 'true' : 'false'}
              >
                <div className="qunxingShopCardBody">
                  <span className="qunxingShopName">{shop.name}</span>
                  <span className="qunxingShopMeta">
                    {t('shopsAdvertiserLabel')}
                    {shop.advertiserId}
                    {shop.awemeId ? ` · ${t('shopsAwemeLabel')} ${shop.awemeId}` : ''}
                    {binding ? ` · ${t('shopsBinding')} ${binding.label}` : ''}
                  </span>
                  {current ? <span className="qunxingShopBadge">{t('shopsCurrent')}</span> : null}
                </div>
                <div className="qunxingShopCardActions">
                  <button
                    type="button"
                    className="qunxingShopAction"
                    disabled={!canEdit || current}
                    onClick={() => { onSelect(shop.id) }}
                  >
                    {t('shopsSelect')}
                  </button>
                  <button
                    type="button"
                    className="qunxingShopAction"
                    data-kind="danger"
                    disabled={!canEdit}
                    onClick={() => { onUnbind(shop.id) }}
                  >
                    {t('shopsUnbind')}
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      ) : null}
    </section>
  )
}

/** Settings section that binds Qianchuan advertiser shops through Host settings. */
export function QianchuanShopsSection({
  t,
  scope,
  requestPreview,
  confirmBind,
  selectShop,
  unbindShop,
  unbindBinding,
  openOfficialAuth,
}: QianchuanShopsSectionProps) {
  const translate = t ?? ((key: string) => key)
  const [view, setView] = useState<QianchuanShopsView>(
    () => scope?.getSnapshot() ?? emptyQianchuanShopsView(),
  )
  const [wizardOpen, setWizardOpen] = useState(false)
  const [step, setStep] = useState<BindWizardStep>('key')
  const [apiKey, setApiKey] = useState('')
  const [label, setLabel] = useState('')
  const [picked, setPicked] = useState<Set<string>>(new Set())
  const [overwrite, setOverwrite] = useState(false)
  const [pendingNonce, setPendingNonce] = useState<number | null>(null)
  const [pendingBindNonce, setPendingBindNonce] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (scope === undefined) {
      setView(emptyQianchuanShopsView())
      return
    }
    setView(scope.getSnapshot())
    return scope.subscribe(() => { setView(scope.getSnapshot()) })
  }, [scope])

  useEffect(() => {
    if (pendingNonce === null || view.previewNonce !== pendingNonce) return
    if (view.previewStatus === 'ready') {
      setPicked(new Set(view.previewShops.map(shop => shop.advertiserId)))
      setStep('pick')
      setBusy(false)
      setPendingNonce(null)
    } else if (view.previewStatus === 'error') {
      setError(translate('shopsPreviewError'))
      setBusy(false)
      setPendingNonce(null)
    }
  }, [pendingNonce, translate, view.previewNonce, view.previewShops, view.previewStatus])

  useEffect(() => {
    if (pendingBindNonce === null || view.bindNonce !== pendingBindNonce) return
    if (view.bindStatus === 'ready') {
      closeWizard()
    } else if (view.bindStatus === 'error') {
      setError(translate('shopsBindError'))
      setBusy(false)
      setPendingBindNonce(null)
    }
  }, [pendingBindNonce, translate, view.bindError, view.bindNonce, view.bindStatus])

  const run = async (operation: () => Promise<void>): Promise<void> => {
    setBusy(true)
    setError(null)
    try {
      await operation()
    } catch {
      setError(translate('shopsBindError'))
    } finally {
      setBusy(false)
    }
  }

  const closeWizard = (): void => {
    setWizardOpen(false)
    setStep('key')
    setApiKey('')
    setLabel('')
    setPicked(new Set())
    setOverwrite(false)
    setPendingNonce(null)
    setPendingBindNonce(null)
    setError(null)
    setBusy(false)
  }

  const openWizard = (): void => {
    setWizardOpen(true)
    setStep('key')
    setApiKey('')
    setLabel('')
    setPicked(new Set())
    setOverwrite(false)
    setPendingNonce(null)
    setPendingBindNonce(null)
    setError(null)
  }

  const empty = isQianchuanCatalogEmpty(view)
  if (view.status === 'loading') {
    return (
      <section className="qunxingShopSection">
        <p className="qunxingShopStatus">{translate('shopsLoading')}</p>
      </section>
    )
  }
  if (view.status === 'unavailable') {
    return (
      <section className="qunxingShopSection">
        <p className="qunxingShopStatus">{translate('shopsUnavailable')}</p>
      </section>
    )
  }
  if (wizardOpen) {
    return (
      <BindWizard
        t={translate}
        title={empty ? translate('shopsBindFirst') : translate('shopsAdd')}
        step={step}
        apiKey={apiKey}
        label={label}
        previewShops={view.previewShops}
        picked={picked}
        overwrite={overwrite}
        existingAdvertiserIds={new Set(view.shops.map(shop => shop.advertiserId))}
        busy={busy}
        error={error}
        onApiKey={setApiKey}
        onLabel={setLabel}
        onOpenAuth={() => { openOfficialAuth?.() }}
        onValidate={() => {
          if (requestPreview === undefined) return
          setPendingNonce(view.previewNonce + 1)
          setBusy(true)
          setError(null)
          void requestPreview(apiKey, label).catch(() => {
            setError(translate('shopsBindError'))
            setBusy(false)
            setPendingNonce(null)
          })
        }}
        onBack={() => {
          setStep('key')
          setError(null)
        }}
        onToggle={(id, on) => {
          const next = new Set(picked)
          if (on) next.add(id)
          else next.delete(id)
          setPicked(next)
        }}
        onSelectAll={() => { setPicked(new Set(view.previewShops.map(shop => shop.advertiserId))) }}
        onOverwrite={setOverwrite}
        onConfirm={() => {
          if (confirmBind === undefined) return
          setPendingBindNonce(view.bindNonce + 1)
          setBusy(true)
          setError(null)
          void confirmBind([...picked], overwrite).catch(() => {
            setError(translate('shopsBindError'))
            setBusy(false)
            setPendingBindNonce(null)
          })
        }}
        onClose={closeWizard}
      />
    )
  }
  if (empty) {
    return (
      <BindGuide
        t={translate}
        onOpenAuth={() => {
          openOfficialAuth?.()
          openWizard()
        }}
        onHaveKey={openWizard}
      />
    )
  }
  return (
    <QianchuanShopsList
      t={translate}
      view={view}
      busy={busy}
      onAdd={openWizard}
      onSelect={id => {
        if (selectShop === undefined) return
        void run(async () => selectShop(id))
      }}
      onUnbind={id => {
        if (unbindShop === undefined) return
        void run(async () => unbindShop(id))
      }}
      onRemoveBinding={id => {
        if (unbindBinding === undefined) return
        void run(async () => unbindBinding(id))
      }}
    />
  )
}
