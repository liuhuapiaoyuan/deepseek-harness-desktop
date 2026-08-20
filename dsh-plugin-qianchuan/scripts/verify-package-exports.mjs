import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const packageRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const manifest = JSON.parse(readFileSync(resolve(packageRoot, 'package.json'), 'utf8'))
const paths = [
  manifest.types,
  manifest.exports['.'].types,
  manifest.exports['./experts'].types,
  manifest.bin['qianchuan-mcp'],
  'experts/qianchuan/qianchuan-product-operator.md',
]
for (const path of paths) {
  const absolute = resolve(packageRoot, path)
  if (!existsSync(absolute)) throw new Error(`missing package export: ${path}`)
}
if (manifest.exports['./experts'] === undefined) {
  throw new Error('qianchuan must export expert personas for Agency extraRoots')
}
if (manifest.exports['./client'] !== undefined) {
  throw new Error('qianchuan is Host-only and must not declare a client export')
}
if (manifest.dsh?.client !== undefined) {
  throw new Error('qianchuan is Host-only and must not declare dsh.client')
}
console.log(`verify-package-exports: ${paths.length} exports exist`)
