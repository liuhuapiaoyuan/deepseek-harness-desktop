import { fileURLToPath } from 'node:url'
import { QIANCHUAN_EXPERT_DIVISION } from './types.js'

/** Directory that Agency scans as an extra catalog root (\`<root>/<division>/*.md\`). */
export function qianchuanExpertsRoot(): string {
  return fileURLToPath(new URL('../../experts/', import.meta.url))
}

export function qianchuanExpertDivisionDir(): string {
  return fileURLToPath(new URL(`../../experts/${QIANCHUAN_EXPERT_DIVISION}/`, import.meta.url))
}
