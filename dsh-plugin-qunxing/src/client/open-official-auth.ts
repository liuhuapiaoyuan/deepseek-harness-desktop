/** Official Qianchuan MCP authorization page. */
export const QIANCHUAN_OFFICIAL_AUTH_URL = 'https://open.oceanengine.com/labels/12/docs/1839622960207943'

/** Open the official Qianchuan MCP auth page in a new browsing context. */
export function openQianchuanOfficialAuth(): void {
  window.open(QIANCHUAN_OFFICIAL_AUTH_URL, '_blank', 'noopener,noreferrer')
}
