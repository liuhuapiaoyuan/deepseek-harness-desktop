/** Official 巨量引擎开放平台 lockup, drawn so TSX never carries hex. */
import type { QunxingLocaleKey } from './locales.js'

export function OceanEngineMark({
  t,
  compact = false,
}: {
  t: (key: QunxingLocaleKey) => string
  compact?: boolean
}) {
  return (
    <div className="qunxingShopOcean" data-compact={compact ? 'true' : 'false'}>
      <span className="qunxingShopOceanBrand">{t('shopsOceanEngine')}</span>
      <span className="qunxingShopOceanPlat">{t('shopsOceanPlatform')}</span>
    </div>
  )
}
