/** First-bind onboarding: open official auth, then paste the key. */
import type { QunxingLocaleKey } from './locales.js'
import { OceanEngineMark } from './OceanEngineMark.js'

export interface BindGuideProps {
  t: (key: QunxingLocaleKey) => string
  onOpenAuth: () => void
  onHaveKey: () => void
}

export function BindGuide({ t, onOpenAuth, onHaveKey }: BindGuideProps) {
  const steps = [
    { title: t('shopsGuideStep1Title'), body: t('shopsGuideStep1Body') },
    { title: t('shopsGuideStep2Title'), body: t('shopsGuideStep2Body') },
    { title: t('shopsGuideStep3Title'), body: t('shopsGuideStep3Body') },
  ]
  return (
    <section className="qunxingShopGuide">
      <OceanEngineMark t={t} />
      <div className="qunxingShopGuideBody">
        <h2 className="qunxingShopTitle">{t('shopsEmptyTitle')}</h2>
        <p className="qunxingShopIntro">{t('shopsEmptyLead')}</p>
        <ol className="qunxingShopSteps">
          {steps.map((step, index) => (
            <li key={step.title} className="qunxingShopStep">
              <span className="qunxingShopStepNum">{index + 1}</span>
              <div>
                <p className="qunxingShopStepTitle">{step.title}</p>
                <p className="qunxingShopIntro">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
        <div className="qunxingShopGuideActions">
          <button type="button" className="qunxingShopSubmit" onClick={onOpenAuth}>
            {t('shopsOpenOfficialAuth')}
          </button>
          <button type="button" className="qunxingShopAction" onClick={onHaveKey}>
            {t('shopsHaveKeyAlready')}
          </button>
        </div>
      </div>
    </section>
  )
}
