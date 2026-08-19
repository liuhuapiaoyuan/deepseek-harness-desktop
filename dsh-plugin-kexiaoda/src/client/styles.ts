import {
  OFFICIAL_FISH_VIEWBOX,
  OFFICIAL_WORDMARK_VIEWBOX,
} from './skin.js'
import {
  KEXIAODA_BLUE,
  KEXIAODA_ORANGE,
  KEXIAODA_TEAL,
} from './tokens.js'

export const STYLE_PLUGIN = 'dsh-plugin-kexiaoda'

const css = `
:root {
  --kexiaoda-teal: ${KEXIAODA_TEAL};
  --kexiaoda-blue: ${KEXIAODA_BLUE};
  --kexiaoda-orange: ${KEXIAODA_ORANGE};
  --kexiaoda-wordmark: "课小搭";
  --kexiaoda-headline: "课小搭";
  --kexiaoda-badge: "教育版";
  --kexiaoda-mark: "搭";
  --dsw-alias-state-business-primary: var(--kexiaoda-teal);
  --dsw-alias-state-business-secondary: #009e8b;
  --dsw-alias-state-business-tertiary: color-mix(in srgb, var(--kexiaoda-teal) 16%, transparent);
}

[data-slot="sidebar"] svg[viewBox="${OFFICIAL_WORDMARK_VIEWBOX}"] {
  display: none !important;
}

[data-slot="sidebar"] button:has(> svg[viewBox="${OFFICIAL_WORDMARK_VIEWBOX}"])::after {
  content: var(--kexiaoda-wordmark);
  font-size: 18px;
  font-weight: 650;
  letter-spacing: 0.04em;
  line-height: 1;
  color: var(--dsw-alias-label-primary);
}

[data-slot="sidebar"] svg[viewBox="${OFFICIAL_FISH_VIEWBOX}"] {
  display: none !important;
}

[data-slot="sidebar"] button:has(svg[viewBox="${OFFICIAL_FISH_VIEWBOX}"])::before {
  content: var(--kexiaoda-mark);
  font-size: 15px;
  font-weight: 700;
  color: var(--kexiaoda-teal);
}

[data-slot="sidebar"] button:has(svg[viewBox="${OFFICIAL_FISH_VIEWBOX}"]):hover::before {
  content: none;
}

[data-phase="hero"] svg[viewBox="${OFFICIAL_FISH_VIEWBOX}"] {
  display: none !important;
}

[data-phase="hero"] span:has(> svg[viewBox="${OFFICIAL_FISH_VIEWBOX}"]) {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  background: var(--dsw-alias-state-business-tertiary);
  color: var(--kexiaoda-teal);
}

[data-phase="hero"] span:has(> svg[viewBox="${OFFICIAL_FISH_VIEWBOX}"])::after {
  content: var(--kexiaoda-mark);
  font-size: 18px;
  font-weight: 700;
  line-height: 1;
}

[data-phase="hero"] span:has(> svg[viewBox="${OFFICIAL_FISH_VIEWBOX}"]) + span {
  font-size: 0 !important;
}

[data-phase="hero"] span:has(> svg[viewBox="${OFFICIAL_FISH_VIEWBOX}"]) + span::after {
  content: var(--kexiaoda-headline);
  font-size: 26px;
  font-weight: 500;
  line-height: 32px;
  color: var(--dsw-alias-label-primary);
}

[data-phase="hero"] span:has(> svg[viewBox="${OFFICIAL_FISH_VIEWBOX}"]) + span + span {
  font-size: 0 !important;
}

[data-phase="hero"] span:has(> svg[viewBox="${OFFICIAL_FISH_VIEWBOX}"]) + span + span::after {
  content: var(--kexiaoda-badge);
  font-size: 12px;
  line-height: 18px;
  font-weight: 500;
}

.kexiaodaBrandMark {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  width: 28px;
  height: 28px;
  margin: 7px 6px 7px 2px;
  padding: 0;
  border-radius: 8px;
  background: linear-gradient(135deg, var(--kexiaoda-teal), var(--kexiaoda-blue));
  user-select: none;
}

.kexiaodaBrandMark[data-wide="true"] {
  width: 32px;
  height: 32px;
  margin: 5px 8px 5px 2px;
}

.kexiaodaBrandLogo {
  display: block;
  width: 18px;
  height: 18px;
}

.kexiaodaBrandMark[data-wide="true"] .kexiaodaBrandLogo {
  width: 22px;
  height: 22px;
}

.kexiaodaBrandLogo-face {
  fill: #fff;
}

.kexiaodaBrandLogo-eyeLeft {
  fill: var(--kexiaoda-teal);
}

.kexiaodaBrandLogo-eyeRight {
  fill: var(--kexiaoda-blue);
}

.kexiaodaBrandLogo-sparkle {
  fill: var(--kexiaoda-orange);
}
`

/** Install and remove the KeXiaoDa skin stylesheet. @returns the style disposer. */
export function installKexiaodaStyles(): () => void {
  const existing = document.querySelector<HTMLStyleElement>(`style[data-plugin="${STYLE_PLUGIN}"]`)
  if (existing !== null) return () => {}
  const style = document.createElement('style')
  style.dataset.plugin = STYLE_PLUGIN
  style.dataset.pluginCss = `${STYLE_PLUGIN}/skin`
  style.textContent = css
  document.head.append(style)
  return () => { style.remove() }
}
