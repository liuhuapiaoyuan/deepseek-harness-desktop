import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const assets = path.join(root, 'src/client/assets')
const names = ['available', 'spend', 'campaign']

const entries = names.map(name => {
  const buf = fs.readFileSync(path.join(assets, `${name}.png`))
  return `  ${name}: ${JSON.stringify(`data:image/png;base64,${buf.toString('base64')}`)},`
})

const source = `/** Grok-designed 3D starter-chip icons, inlined for the client bundle. Regenerated with \`node scripts/embed-shortcut-icons.mjs\`. */
export const QUNXING_SHORTCUT_ICON_SRC = {
${entries.join('\n')}
} as const

export type QunxingShortcutIconTone = keyof typeof QUNXING_SHORTCUT_ICON_SRC

export function isQunxingShortcutIconTone(tone: string): tone is QunxingShortcutIconTone {
  return tone in QUNXING_SHORTCUT_ICON_SRC
}
`

fs.writeFileSync(path.join(root, 'src/client/shortcut-icons.ts'), source)
console.log('wrote src/client/shortcut-icons.ts')
