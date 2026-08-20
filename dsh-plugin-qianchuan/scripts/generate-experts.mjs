/**
 * Write Agency-loadable persona files from the TypeScript expert roster.
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { QIANCHUAN_EXPERTS, renderExpertMarkdown } from '../lib/experts/index.js'

const packageRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const divisionDir = resolve(packageRoot, 'experts/qianchuan')
mkdirSync(divisionDir, { recursive: true })
for (const expert of QIANCHUAN_EXPERTS) {
  writeFileSync(resolve(divisionDir, `${expert.slug}.md`), renderExpertMarkdown(expert), 'utf8')
}
console.log(`generate-experts: wrote ${QIANCHUAN_EXPERTS.length} personas`)
