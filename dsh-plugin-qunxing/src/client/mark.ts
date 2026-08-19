import { QUNXING_CYAN } from './tokens.js'

/** Shared viewBox for the Qunxing Q+X mark. */
export const QUNXING_MARK_VIEWBOX = '0 0 64 64'

/** Outer Q (rounded square + tail). */
export const QUNXING_Q_PATH = [
  'M18 5h21a15 15 0 0 1 15 15v15c0 3.2 1.8 5.4 4.6 8.2l5.2 5.2a6 6 0 1 1-8.5 8.5l-4.8-4.8A15 15 0 0 1 36 58H18A15 15 0 0 1 3 43V20A15 15 0 0 1 18 5z',
].join('')

/** Thick rounded plus used as the inner X after a 45° rotation. */
export const QUNXING_X_PATH = [
  'M26.5 13h7a4 4 0 0 1 4 4v8.5h8.5a4 4 0 0 1 4 4v7a4 4 0 0 1-4 4H37.5V53a4 4 0 0 1-4 4h-7a4 4 0 0 1-4-4v-8.5H13.5a4 4 0 0 1-4-4v-7a4 4 0 0 1 4-4h8.5V17a4 4 0 0 1 4-4z',
].join('')

/** Rotation pivot for the inner X. */
export const QUNXING_X_PIVOT = { x: 30, y: 32 }

/** Cyan dot restored in the bottom-right arm of the X. */
export const QUNXING_DOT = { cx: 41.5, cy: 40.5, r: 4.2 }

/**
 * Color Qunxing mark used as a CSS `background-image` over official wordmark and fish chrome.
 * @returns an SVG data URI.
 */
export function qunxingMarkDataUri(): string {
  const svg = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${QUNXING_MARK_VIEWBOX}" fill="none">`,
    `<path fill="${QUNXING_CYAN}" d="${QUNXING_Q_PATH}"/>`,
    `<path fill="#fff" transform="rotate(45 ${QUNXING_X_PIVOT.x} ${QUNXING_X_PIVOT.y})" d="${QUNXING_X_PATH}"/>`,
    `<circle fill="${QUNXING_CYAN}" cx="${QUNXING_DOT.cx}" cy="${QUNXING_DOT.cy}" r="${QUNXING_DOT.r}"/>`,
    '</svg>',
  ].join('')
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`
}
