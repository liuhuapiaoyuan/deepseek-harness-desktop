import type { QunxingShortcutTone } from './shortcuts.js'
import {
  QUNXING_SHORTCUT_ICON_SRC,
  isQunxingShortcutIconTone,
} from './shortcut-icons.js'

/** Shared viewBox for the commerce chip glyphs. */
export const QUNXING_SHORTCUT_ICON_VIEWBOX = '0 0 24 24'

/** Paint one chip glyph. Qianchuan chips use Grok 3D art; others stay as vector cuts. */
export function HeroShortcutIcon({ tone }: { tone: QunxingShortcutTone }) {
  if (isQunxingShortcutIconTone(tone)) {
    return (
      <img
        className="qunxingShortcutGlyphImg"
        src={QUNXING_SHORTCUT_ICON_SRC[tone]}
        alt=""
        aria-hidden="true"
        draggable={false}
      />
    )
  }

  return (
    <svg className="qunxingShortcutGlyph" viewBox={QUNXING_SHORTCUT_ICON_VIEWBOX} aria-hidden="true">
      {tone === 'products' ? (
        <>
          <path d="M8.1 7.4h7.8l1 11.8H7.1L8.1 7.4Z" />
          <path className="qunxingShortcutGlyph-cut" d="M9.5 7.4V6.5a2.5 2.5 0 0 1 5 0v.9" />
          <path className="qunxingShortcutGlyph-cut" d="M10.3 11.4h3.4" />
        </>
      ) : tone === 'orders' ? (
        <>
          <path d="M7.1 3.9h7l3.6 3.6v11.8A1.6 1.6 0 0 1 16.1 21H7.1A1.6 1.6 0 0 1 5.5 19.4V5.5A1.6 1.6 0 0 1 7.1 3.9Z" />
          <path className="qunxingShortcutGlyph-cut" d="M14 4v3.4h3.5" />
          <path className="qunxingShortcutGlyph-cut" d="M8.4 12.1h7.1M8.4 15.2h5" />
        </>
      ) : tone === 'inventory' ? (
        <>
          <path d="M5.2 13.6h3.3v6H5.2Z" />
          <path d="M10.35 8.8h3.3v10.8h-3.3Z" />
          <path d="M15.5 5.5h3.3v14.1H15.5Z" />
        </>
      ) : (
        <>
          <path d="M8.1 8.6a3.9 3.9 0 0 1 7.8 0v2.2H8.1V8.6Z" />
          <path d="M6.3 11.2h2.2v4.8H6.7a.4.4 0 0 1-.4-.4v-4.4Z" />
          <path d="M15.5 11.2h2.2v4.4a.4.4 0 0 1-.4.4h-1.8v-4.8Z" />
          <path className="qunxingShortcutGlyph-cut" d="M9.3 18.6h5.4" />
        </>
      )}
    </svg>
  )
}
