/** Bind a Qianchuan grant: official auth → paste key → pick shops. */
import type { QunxingLocaleKey } from './locales.js'
import type { QianchuanPreviewShop } from './qianchuan-shops.js'
import { OceanEngineMark } from './OceanEngineMark.js'

export type BindWizardStep = 'key' | 'pick'

export interface BindWizardProps {
  t: (key: QunxingLocaleKey) => string
  title: string
  step: BindWizardStep
  apiKey: string
  label: string
  previewShops: readonly QianchuanPreviewShop[]
  picked: ReadonlySet<string>
  overwrite: boolean
  existingAdvertiserIds: ReadonlySet<string>
  busy: boolean
  error: string | null
  onApiKey: (value: string) => void
  onLabel: (value: string) => void
  onOpenAuth: () => void
  onValidate: () => void
  onBack: () => void
  onToggle: (advertiserId: string, on: boolean) => void
  onSelectAll: () => void
  onOverwrite: (on: boolean) => void
  onConfirm: () => void
  onClose: () => void
}

export function BindWizard({
  t,
  title,
  step,
  apiKey,
  label,
  previewShops,
  picked,
  overwrite,
  existingAdvertiserIds,
  busy,
  error,
  onApiKey,
  onLabel,
  onOpenAuth,
  onValidate,
  onBack,
  onToggle,
  onSelectAll,
  onOverwrite,
  onConfirm,
  onClose,
}: BindWizardProps) {
  const canConfirm = previewShops.length === 0 || picked.size > 0
  return (
    <section className="qunxingShopWizard">
      <header className="qunxingShopHeader">
        <h2 className="qunxingShopTitle">{title}</h2>
        <button type="button" className="qunxingShopAction" disabled={busy} onClick={onClose}>
          {t('shopsCancel')}
        </button>
      </header>
      {step === 'key' ? (
        <form
          className="qunxingShopForm"
          onSubmit={event => {
            event.preventDefault()
            onValidate()
          }}
        >
          <OceanEngineMark t={t} compact />
          <p className="qunxingShopIntro">{t('shopsWizardKeyHint')}</p>
          <button type="button" className="qunxingShopSubmit" onClick={onOpenAuth}>
            {t('shopsOpenOfficialAuth')}
          </button>
          <p className="qunxingShopIntro">{t('shopsGuideStep2Body')}</p>
          <label className="qunxingShopField">
            <span>{t('shopsApiKeyLabel')}</span>
            <input
              type="password"
              autoComplete="off"
              value={apiKey}
              disabled={busy}
              placeholder={t('shopsApiKeyPlaceholder')}
              onChange={event => { onApiKey(event.target.value) }}
            />
          </label>
          <label className="qunxingShopField">
            <span>{t('shopsLabel')}</span>
            <input
              type="text"
              autoComplete="off"
              value={label}
              disabled={busy}
              placeholder={t('shopsLabelPlaceholder')}
              onChange={event => { onLabel(event.target.value) }}
            />
          </label>
          {error === null ? null : <p className="qunxingShopError" role="alert">{error}</p>}
          <div className="qunxingShopGuideActions">
            <button type="submit" className="qunxingShopSubmit" disabled={busy || apiKey.trim().length === 0}>
              {busy ? t('shopsValidating') : t('shopsValidate')}
            </button>
          </div>
        </form>
      ) : (
        <div className="qunxingShopForm">
          {previewShops.length === 0 ? (
            <p className="qunxingShopIntro">{t('shopsNoShopsFromKey')}</p>
          ) : (
            <>
              <div className="qunxingShopHeader">
                <h3 className="qunxingShopStepTitle">{t('shopsPickShops')}</h3>
                <button type="button" className="qunxingShopAction" onClick={onSelectAll}>
                  {t('shopsSelectAll')}
                </button>
              </div>
              <ul className="qunxingShopPickList">
                {previewShops.map(shop => (
                  <li key={shop.advertiserId}>
                    <label className="qunxingShopPick">
                      <input
                        type="checkbox"
                        checked={picked.has(shop.advertiserId)}
                        onChange={event => { onToggle(shop.advertiserId, event.target.checked) }}
                      />
                      <span>
                        <span className="qunxingShopName">{shop.name}</span>
                        <span className="qunxingShopMeta">
                          {shop.advertiserId}
                          {shop.awemeId.length > 0 ? ` · ${shop.awemeId}` : ''}
                        </span>
                      </span>
                    </label>
                  </li>
                ))}
              </ul>
              {previewShops.some(shop => existingAdvertiserIds.has(shop.advertiserId)) ? (
                <label className="qunxingShopPick">
                  <input
                    type="checkbox"
                    checked={overwrite}
                    onChange={event => { onOverwrite(event.target.checked) }}
                  />
                  <span>{t('shopsOverwriteExisting')}</span>
                </label>
              ) : null}
            </>
          )}
          {error === null ? null : <p className="qunxingShopError" role="alert">{error}</p>}
          <div className="qunxingShopGuideActions">
            <button type="button" className="qunxingShopAction" disabled={busy} onClick={onBack}>
              {t('shopsBack')}
            </button>
            <button
              type="button"
              className="qunxingShopSubmit"
              disabled={busy || !canConfirm}
              onClick={onConfirm}
            >
              {busy ? t('shopsValidating') : previewShops.length === 0 ? t('shopsSaveEmpty') : t('shopsConfirmAdd')}
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
