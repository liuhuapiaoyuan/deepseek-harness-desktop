import type { PropsLocale, PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots'
import type {} from '@deepseek-ai/dsh-client-ui-settings/client'
import type { QunxingLocaleKey } from './locales.js'

export type AboutSectionProps = PropsRuntime<'settings.section'>
  & PropsLocale<'qunxing'>

const AGENT_FEATURES: readonly QunxingLocaleKey[] = [
  'agentAboutFeatureBrand',
  'agentAboutFeatureShortcuts',
  'agentAboutFeatureShops',
  'agentAboutFeatureCompanion',
]

/**
 * Product page for 群兴电商Agent. Workspace chrome stays on Codex UI's About
 * page and is rebranded through the Qunxing skin overlay.
 */
export function AboutSection({ t }: AboutSectionProps) {
  return (
    <section className="qunxingAbout" aria-label={t('agentAboutNav')}>
      <h2 className="qunxingAboutTitle">{t('agentAboutTitle')}</h2>
      <p className="qunxingAboutIntro">{t('agentAboutIntro')}</p>
      <h3 className="qunxingAboutHeading">{t('agentAboutFeatures')}</h3>
      <ul className="qunxingAboutFeatures">
        {AGENT_FEATURES.map(key => (
          <li key={key}>{t(key)}</li>
        ))}
      </ul>
    </section>
  )
}
