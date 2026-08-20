import { qunxingMarkDataUri } from './mark.js'
import {
  SCENE_MASCOT_GOLD,
  SCENE_MASCOT_MINT,
  SCENE_MASCOT_SKY,
} from './scene-mascots.js'
import {
  OFFICIAL_FISH_VIEWBOX,
  OFFICIAL_WORDMARK_VIEWBOX,
} from './skin.js'
import {
  QUNXING_CHIP_CORAL,
  QUNXING_CHIP_CORAL_INK,
  QUNXING_CHIP_GOLD,
  QUNXING_CHIP_GOLD_INK,
  QUNXING_CHIP_LAVENDER,
  QUNXING_CHIP_LAVENDER_INK,
  QUNXING_CHIP_MINT,
  QUNXING_CHIP_MINT_INK,
  QUNXING_CHIP_PEACH,
  QUNXING_CHIP_PEACH_INK,
  QUNXING_CHIP_ROSE,
  QUNXING_CHIP_ROSE_INK,
  QUNXING_CHIP_SKY,
  QUNXING_CHIP_SKY_INK,
  QUNXING_CYAN,
  QUNXING_CYAN_DEEP,
  QUNXING_NAVY,
  OCEAN_ENGINE_INK,
  OCEAN_ENGINE_RING,
  OCEAN_ENGINE_WELL,
} from './tokens.js'

export const STYLE_PLUGIN = 'dsh-plugin-qunxing'

const markImage = qunxingMarkDataUri()

const css = `
:root {
  --qunxing-cyan: ${QUNXING_CYAN};
  --qunxing-cyan-deep: ${QUNXING_CYAN_DEEP};
  --qunxing-navy: ${QUNXING_NAVY};
  --qunxing-wordmark: "群兴电商Agent";
  --qunxing-headline: "群兴Agent";
  --qunxing-badge: "电商版";
  --qunxing-mark: "兴";
  --qunxing-radius: 16px;
  --qunxing-chip-peach: ${QUNXING_CHIP_PEACH};
  --qunxing-chip-sky: ${QUNXING_CHIP_SKY};
  --qunxing-chip-mint: ${QUNXING_CHIP_MINT};
  --qunxing-chip-lavender: ${QUNXING_CHIP_LAVENDER};
  --qunxing-chip-rose: ${QUNXING_CHIP_ROSE};
  --qunxing-chip-gold: ${QUNXING_CHIP_GOLD};
  --qunxing-chip-coral: ${QUNXING_CHIP_CORAL};
  --qunxing-chip-peach-ink: ${QUNXING_CHIP_PEACH_INK};
  --qunxing-chip-sky-ink: ${QUNXING_CHIP_SKY_INK};
  --qunxing-chip-mint-ink: ${QUNXING_CHIP_MINT_INK};
  --qunxing-chip-lavender-ink: ${QUNXING_CHIP_LAVENDER_INK};
  --qunxing-chip-rose-ink: ${QUNXING_CHIP_ROSE_INK};
  --qunxing-chip-gold-ink: ${QUNXING_CHIP_GOLD_INK};
  --qunxing-chip-coral-ink: ${QUNXING_CHIP_CORAL_INK};
  --qunxing-ocean-well: ${OCEAN_ENGINE_WELL};
  --qunxing-ocean-ring: ${OCEAN_ENGINE_RING};
  --qunxing-ocean-ink: ${OCEAN_ENGINE_INK};
  --dsw-alias-state-business-primary: var(--qunxing-cyan);
  --dsw-alias-state-business-secondary: var(--qunxing-cyan-deep);
  --dsw-alias-state-business-tertiary: color-mix(in srgb, var(--qunxing-cyan) 16%, transparent);
  --dsw-alias-button-info-fill: var(--qunxing-cyan);
  --dsw-alias-button-info-hover: var(--qunxing-cyan-deep);
}

[data-slot="sidebar"] svg[viewBox="${OFFICIAL_WORDMARK_VIEWBOX}"] {
  display: none !important;
}

[data-slot="sidebar"] button:has(> svg[viewBox="${OFFICIAL_WORDMARK_VIEWBOX}"]) {
  gap: 8px;
}

[data-slot="sidebar"] button:has(> svg[viewBox="${OFFICIAL_WORDMARK_VIEWBOX}"])::before {
  content: "";
  flex: none;
  width: 28px;
  height: 28px;
  border-radius: 10px;
  background-color: color-mix(in srgb, var(--qunxing-cyan) 14%, transparent);
  background-image: ${markImage};
  background-position: center;
  background-repeat: no-repeat;
  background-size: 20px 20px;
}

[data-slot="sidebar"] button:has(> svg[viewBox="${OFFICIAL_WORDMARK_VIEWBOX}"])::after {
  content: var(--qunxing-wordmark);
  overflow: hidden;
  font-size: 17px;
  font-weight: 650;
  letter-spacing: 0.02em;
  line-height: 1;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--dsw-alias-label-primary);
}

[data-slot="sidebar"] svg[viewBox="${OFFICIAL_FISH_VIEWBOX}"] {
  display: none !important;
}

[data-slot="sidebar"] button:has(svg[viewBox="${OFFICIAL_FISH_VIEWBOX}"])::before {
  content: "";
  width: 18px;
  height: 18px;
  border-radius: 6px;
  background: ${markImage} center / contain no-repeat;
}

[data-slot="sidebar"] button:has(svg[viewBox="${OFFICIAL_FISH_VIEWBOX}"]):hover::before {
  background: none;
}

[data-phase="hero"] svg[viewBox="${OFFICIAL_FISH_VIEWBOX}"] {
  display: none !important;
}

/* Slot outlets wrap the fish in a display:contents div, so the svg is not a
   direct child of the headline span. Match any descendant fish, not a direct svg. */
[data-phase="hero"] span:has(svg[viewBox="${OFFICIAL_FISH_VIEWBOX}"]) {
  width: 36px;
  height: 36px;
  border-radius: var(--qunxing-radius);
  background: ${markImage} center / contain no-repeat;
}

[data-phase="hero"] span:has(svg[viewBox="${OFFICIAL_FISH_VIEWBOX}"])::after {
  content: none;
}

[data-phase="hero"] span:has(svg[viewBox="${OFFICIAL_FISH_VIEWBOX}"]) + span {
  font-size: 0 !important;
}

[data-phase="hero"] span:has(svg[viewBox="${OFFICIAL_FISH_VIEWBOX}"]) + span::after {
  content: var(--qunxing-headline);
  font-size: 26px;
  font-weight: 500;
  line-height: 32px;
  color: var(--dsw-alias-label-primary);
}

[data-phase="hero"] span:has(svg[viewBox="${OFFICIAL_FISH_VIEWBOX}"]) + span + span {
  font-size: 0 !important;
}

[data-phase="hero"] span:has(svg[viewBox="${OFFICIAL_FISH_VIEWBOX}"]) + span + span::after {
  content: var(--qunxing-badge);
  font-size: 12px;
  line-height: 18px;
  font-weight: 500;
  color: var(--qunxing-cyan-deep);
}

.qunxingShortcuts {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 12px;
  box-sizing: border-box;
  width: 100%;
  padding: 8px 16px 2px;
}

.qunxingShortcut {
  display: flex;
  flex: 1 1 140px;
  align-items: center;
  gap: 10px;
  box-sizing: border-box;
  min-width: 0;
  max-width: 188px;
  margin: 0;
  padding: 10px 16px 10px 10px;
  border: none;
  border-radius: 999px;
  background: var(--qunxing-chip-sky);
  color: var(--dsw-alias-label-primary);
  text-align: left;
  cursor: pointer;
  appearance: none;
  transition: transform 120ms ease, box-shadow 120ms ease, filter 120ms ease;
}

.qunxingShortcut[data-tone="products"] { background: var(--qunxing-chip-peach); }
.qunxingShortcut[data-tone="orders"] { background: var(--qunxing-chip-sky); }
.qunxingShortcut[data-tone="inventory"] { background: var(--qunxing-chip-mint); }
.qunxingShortcut[data-tone="afterSales"] { background: var(--qunxing-chip-lavender); }
.qunxingShortcut[data-tone="available"] { background: var(--qunxing-chip-rose); }
.qunxingShortcut[data-tone="spend"] { background: var(--qunxing-chip-gold); }
.qunxingShortcut[data-tone="campaign"] { background: var(--qunxing-chip-coral); }

.qunxingShortcut:hover {
  transform: translateY(-1px);
  filter: saturate(1.06);
  box-shadow: 0 8px 18px color-mix(in srgb, var(--qunxing-navy) 10%, transparent);
}

.qunxingShortcutIcon {
  display: grid;
  flex: none;
  place-items: center;
  width: 36px;
  height: 36px;
  border-radius: 12px;
  background: color-mix(in srgb, var(--dsw-alias-bg-base) 78%, transparent);
}

.qunxingShortcut[data-tone="available"] .qunxingShortcutIcon,
.qunxingShortcut[data-tone="spend"] .qunxingShortcutIcon,
.qunxingShortcut[data-tone="campaign"] .qunxingShortcutIcon {
  width: 42px;
  height: 42px;
  background: transparent;
}

.qunxingShortcut[data-tone="products"] .qunxingShortcutGlyph { color: var(--qunxing-chip-peach-ink); }
.qunxingShortcut[data-tone="orders"] .qunxingShortcutGlyph { color: var(--qunxing-chip-sky-ink); }
.qunxingShortcut[data-tone="inventory"] .qunxingShortcutGlyph { color: var(--qunxing-chip-mint-ink); }
.qunxingShortcut[data-tone="afterSales"] .qunxingShortcutGlyph { color: var(--qunxing-chip-lavender-ink); }

.qunxingShortcutGlyph {
  display: block;
  width: 22px;
  height: 22px;
  fill: currentColor;
}

.qunxingShortcutGlyphImg {
  display: block;
  width: 42px;
  height: 42px;
  object-fit: contain;
  pointer-events: none;
  user-select: none;
}

.qunxingShortcutGlyph-cut {
  fill: none;
  stroke: var(--dsw-alias-bg-base);
  stroke-width: 1.6;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.qunxingShortcutCopy {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 1px;
}

.qunxingShortcutTitle {
  overflow: hidden;
  font-size: 14px;
  font-weight: 650;
  line-height: 20px;
  letter-spacing: 0.01em;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.qunxingShortcutHint {
  overflow: hidden;
  color: var(--dsw-alias-label-tertiary);
  font-size: 11px;
  font-weight: 500;
  line-height: 16px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.qunxingShopSection,
.qunxingShopGuide,
.qunxingShopWizard {
  display: flex;
  flex-direction: column;
  gap: 16px;
  box-sizing: border-box;
  max-width: 720px;
  color: var(--dsw-alias-label-primary);
}

.qunxingShopHeader {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.qunxingShopTitle {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
}

.qunxingShopIntro,
.qunxingShopStatus {
  margin: 0;
  color: var(--dsw-alias-label-tertiary);
  font-size: 13px;
  line-height: 20px;
}

.qunxingShopGuide {
  overflow: hidden;
  border: 1px solid color-mix(in srgb, var(--qunxing-navy) 14%, transparent);
  border-radius: var(--qunxing-radius);
  background: var(--dsw-alias-bg-base);
}

.qunxingShopOcean {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 8px;
  padding: 16px 20px;
  background: var(--qunxing-ocean-well);
  color: var(--qunxing-ocean-ink);
  box-shadow: inset 0 0 0 1px var(--qunxing-ocean-ring);
}

.qunxingShopOcean[data-compact="true"] {
  justify-content: center;
  padding: 10px 12px;
  border-radius: 10px;
}

.qunxingShopOceanBrand {
  font-size: 18px;
  font-weight: 700;
  letter-spacing: 0.04em;
}

.qunxingShopOceanPlat {
  font-size: 13px;
  font-weight: 600;
  opacity: 0.72;
}

.qunxingShopGuideBody {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 20px;
}

.qunxingShopSteps {
  display: flex;
  flex-direction: column;
  gap: 14px;
  margin: 8px 0 0;
  padding: 0;
  list-style: none;
}

.qunxingShopStep {
  display: flex;
  gap: 12px;
}

.qunxingShopStepNum {
  display: grid;
  flex: none;
  place-items: center;
  width: 24px;
  height: 24px;
  margin-top: 1px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--qunxing-cyan) 16%, transparent);
  color: var(--qunxing-cyan-deep);
  font-size: 12px;
  font-weight: 650;
}

.qunxingShopStepTitle {
  margin: 0;
  font-size: 13px;
  font-weight: 650;
}

.qunxingShopGuideActions,
.qunxingShopCardActions,
.qunxingShopForm {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.qunxingShopList,
.qunxingShopPickList,
.qunxingShopBindings {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.qunxingShopCard,
.qunxingShopBinding {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  box-sizing: border-box;
  padding: 12px 14px;
  border: 1px solid color-mix(in srgb, var(--qunxing-navy) 14%, transparent);
  border-radius: var(--qunxing-radius);
  background: color-mix(in srgb, var(--qunxing-cyan) 6%, var(--dsw-alias-bg-base));
}

.qunxingShopCard[data-current="true"] {
  border-color: var(--qunxing-cyan);
}

.qunxingShopCardBody {
  display: flex;
  min-width: 0;
  flex: 1 1 180px;
  flex-direction: column;
  gap: 2px;
}

.qunxingShopName {
  display: block;
  font-size: 14px;
  font-weight: 650;
}

.qunxingShopMeta {
  display: block;
  color: var(--dsw-alias-label-tertiary);
  font-size: 12px;
}

.qunxingShopBadge {
  width: fit-content;
  margin-top: 4px;
  padding: 1px 8px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--qunxing-cyan) 16%, transparent);
  color: var(--qunxing-cyan-deep);
  font-size: 11px;
  font-weight: 600;
}

.qunxingShopAction,
.qunxingShopSubmit {
  margin: 0;
  padding: 6px 12px;
  border: none;
  border-radius: 999px;
  background: var(--dsw-alias-button-info-fill);
  color: #fff;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}

.qunxingShopAction {
  background: color-mix(in srgb, var(--qunxing-navy) 10%, transparent);
  color: var(--dsw-alias-label-primary);
}

.qunxingShopAction:disabled,
.qunxingShopSubmit:disabled {
  cursor: default;
  opacity: 0.45;
}

.qunxingShopAction[data-kind="danger"] {
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 12%, transparent);
  color: var(--dsw-alias-label-primary);
}

.qunxingShopField {
  display: flex;
  min-width: 0;
  flex: 1 1 180px;
  flex-direction: column;
  gap: 6px;
  font-size: 12px;
  font-weight: 600;
}

.qunxingShopField input {
  box-sizing: border-box;
  width: 100%;
  padding: 8px 10px;
  border: 1px solid color-mix(in srgb, var(--qunxing-navy) 16%, transparent);
  border-radius: 10px;
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-primary);
  font-size: 13px;
  font-weight: 500;
}

.qunxingShopPick {
  display: flex;
  cursor: pointer;
  align-items: flex-start;
  gap: 8px;
  padding: 6px 4px;
  font-size: 13px;
}

.qunxingShopError {
  margin: 0;
  color: var(--dsw-alias-label-primary);
  font-size: 12px;
}

.qunxingShopSubmit {
  align-self: end;
  padding: 8px 16px;
}

[data-qunxing-skin] .dcu-about > h2,
[data-qunxing-skin] .dcu-about > h2 + p,
[data-qunxing-skin] .dcu-about-features li,
[data-qunxing-skin] .dcu-about > h3:nth-of-type(2) + p,
[data-qunxing-skin] .dcu-about-dependency:first-child .dcu-about-name {
  font-size: 0;
  line-height: 0;
}

[data-qunxing-skin] .dcu-about > h2::after {
  content: var(--qunxing-ui-about-title);
  font-size: 20px;
  line-height: 28px;
}

[data-qunxing-skin] .dcu-about > h2 + p::after,
[data-qunxing-skin] .dcu-about > h3:nth-of-type(2) + p::after {
  font-size: 13px;
  line-height: 20px;
}

[data-qunxing-skin] .dcu-about > h2 + p::after {
  content: var(--qunxing-ui-about-description);
}

[data-qunxing-skin] .dcu-about > h3:nth-of-type(2) + p::after {
  content: var(--qunxing-ui-about-dependencies);
}

[data-qunxing-skin] .dcu-about-features li::after {
  font-size: 13px;
  line-height: 24px;
}

[data-qunxing-skin] .dcu-about-features li:nth-child(1)::after {
  content: var(--qunxing-ui-about-feature-sidebar);
}

[data-qunxing-skin] .dcu-about-features li:nth-child(2)::after {
  content: var(--qunxing-ui-about-feature-search);
}

[data-qunxing-skin] .dcu-about-features li:nth-child(3)::after {
  content: var(--qunxing-ui-about-feature-workspace);
}

[data-qunxing-skin] .dcu-about-features li:nth-child(4)::after {
  content: var(--qunxing-ui-about-feature-sessions);
}

[data-qunxing-skin] .dcu-about-features li:nth-child(5)::after {
  content: var(--qunxing-ui-about-feature-conversation);
}

[data-qunxing-skin] .dcu-about-features li:nth-child(6)::after {
  content: var(--qunxing-ui-about-feature-navigator);
}

[data-qunxing-skin] .dcu-about-dependency:first-child .dcu-about-name::after {
  content: var(--qunxing-ui-about-dependency-ui);
  font-size: 13px;
  font-weight: 600;
  line-height: 20px;
}

[data-qunxing-skin] .dcu-connector[data-tone="cyan"] {
  --dcu-connector-tint: var(--qunxing-cyan);
}

.aag-scenes {
  overflow: visible;
  padding-top: 56px;
}

.aag-scene {
  overflow: visible !important;
}

.aag-scene-cover {
  position: relative;
  overflow: visible;
  height: 108px;
}

.aag-scene-cover::after {
  content: "";
  position: absolute;
  right: -8px;
  top: -44px;
  z-index: 2;
  width: 140px;
  height: 140px;
  background-repeat: no-repeat;
  background-position: center;
  background-size: contain;
  pointer-events: none;
  filter: drop-shadow(0 16px 20px color-mix(in srgb, var(--qunxing-navy) 22%, transparent));
  animation: qunxingSceneFloat 3.6s ease-in-out infinite;
}

.aag-scene[data-tone="sky"] .aag-scene-cover::after { background-image: ${SCENE_MASCOT_SKY}; }
.aag-scene[data-tone="gold"] .aag-scene-cover::after { background-image: ${SCENE_MASCOT_GOLD}; }
.aag-scene[data-tone="mint"] .aag-scene-cover::after { background-image: ${SCENE_MASCOT_MINT}; }

@keyframes qunxingSceneFloat {
  0%, 100% { transform: translate3d(0, 0, 0); }
  50% { transform: translate3d(0, -7px, 0); }
}

@media (prefers-reduced-motion: reduce) {
  .aag-scene-cover::after { animation: none; }
}
`

/** Install and remove the Qunxing skin stylesheet. @returns the style disposer. */
export function installQunxingStyles(): () => void {
  const existing = document.querySelector<HTMLStyleElement>(`style[data-plugin="${STYLE_PLUGIN}"]`)
  if (existing !== null) return () => {}
  const style = document.createElement('style')
  style.dataset.plugin = STYLE_PLUGIN
  style.dataset.pluginCss = `${STYLE_PLUGIN}/skin`
  style.textContent = css
  document.head.append(style)
  return () => { style.remove() }
}
