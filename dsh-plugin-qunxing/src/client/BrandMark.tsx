import type { PropsLocale, PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots'
import {
  QUNXING_DOT,
  QUNXING_MARK_VIEWBOX,
  QUNXING_Q_PATH,
  QUNXING_X_PATH,
  QUNXING_X_PIVOT,
} from './mark.js'

export type BrandMarkProps = PropsRuntime<'sidebar.footer.action'>
  & PropsLocale<'qunxing'>

/** Product Q+X mark used by the read-only sidebar footer. */
function BrandLogo() {
  return (
    <svg
      className="qunxingBrandLogo"
      viewBox={QUNXING_MARK_VIEWBOX}
      aria-hidden="true"
    >
      <path className="qunxingBrandLogo-q" d={QUNXING_Q_PATH} />
      <path
        className="qunxingBrandLogo-x"
        transform={`rotate(45 ${QUNXING_X_PIVOT.x} ${QUNXING_X_PIVOT.y})`}
        d={QUNXING_X_PATH}
      />
      <circle
        className="qunxingBrandLogo-dot"
        cx={QUNXING_DOT.cx}
        cy={QUNXING_DOT.cy}
        r={QUNXING_DOT.r}
      />
    </svg>
  )
}

/** Read-only product logo in the official sidebar footer. */
export function BrandMark({ wide, t }: BrandMarkProps) {
  return (
    <span
      className="qunxingBrandMark"
      data-wide={wide ? 'true' : 'false'}
      aria-label={t('productName')}
    >
      <BrandLogo />
    </span>
  )
}
