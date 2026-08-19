/**
 * Emit src/commerce/catalog.ts from brands/qunxing/千川API接口.md.
 * Runtime source of truth is the generated TypeScript; this script keeps it aligned.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const packageRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const markdown = readFileSync(resolve(packageRoot, '../brands/qunxing/千川API接口.md'), 'utf8')

const WRITE_SEGMENTS = new Set([
  'create',
  'update',
  'delete',
  'submit',
  'add',
  'remove',
  'hide',
  'reply',
  'terminate',
  'apply',
  'push',
  'upload',
  'part_upload',
  'create_by_file',
  'access_token',
  'refresh_token',
  'set',
  'generate_remittance_code',
  'create_transfer',
  'init',
])

const WRITE_PATH_MARKERS = [
  '/file/image/ad/',
  '/file/video/ad/',
  '/file/audio/ad/',
  '/tools/aweme_auth/',
  '/tools/shop_auth/',
  '/credit_charge/',
  '/prepay_charge/',
]

function accessOf(path) {
  if (WRITE_PATH_MARKERS.some(marker => path.includes(marker))) return 'write'
  const segments = path.split('/').filter(Boolean)
  const last = segments[segments.length - 1]
  return last !== undefined && WRITE_SEGMENTS.has(last) ? 'write' : 'read'
}

const tools = []
const row = /^\| \d+ \| `([^`]+)` \| (.+?) \| `([^`]+)` \|/u
for (const line of markdown.split(/\r?\n/u)) {
  const match = row.exec(line)
  if (match === null) continue
  const name = match[1]
  const description = match[2]
  const path = match[3]
  const access = accessOf(path)
  tools.push({
    name,
    description,
    path,
    method: access === 'write' ? 'POST' : 'GET',
    access,
  })
}

if (tools.length !== 220) {
  throw new Error(`expected 220 official tools, parsed ${tools.length}`)
}

const entries = tools.map(tool => `  ${JSON.stringify(tool)},`).join('\n')
const source = `/** Official Qianchuan MCP tools generated from brands/qunxing/千川API接口.md. */

import type { OfficialTool } from './types.js'

export const OFFICIAL_TOOL_COUNT = 220

export const OFFICIAL_TOOLS: readonly OfficialTool[] = [
${entries}
]
`

writeFileSync(resolve(packageRoot, 'src/commerce/catalog.ts'), source)
process.stdout.write(`generate-catalog: wrote ${tools.length} official tools\n`)
