/** Build an unsigned unpacked application for the current host platform. */

import { spawnSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { loadDesktopBrandSnapshot } from '../src/brand-snapshot.ts'
import { electronBuilderBrandArgs } from './brand-packaging.ts'

const packageRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const require = createRequire(import.meta.url)
const builderCli = require.resolve('electron-builder/cli.js')
const result = spawnSync(process.execPath, [
  builderCli,
  '--dir',
  ...electronBuilderBrandArgs(loadDesktopBrandSnapshot()),
], {
  cwd: packageRoot,
  env: {
    ...process.env,
    CSC_IDENTITY_AUTO_DISCOVERY: 'false',
  },
  stdio: 'inherit',
})

if (result.error !== undefined) throw result.error
if (result.status !== 0) {
  throw new Error(`electron-builder --dir exited with ${String(result.status)}`)
}
