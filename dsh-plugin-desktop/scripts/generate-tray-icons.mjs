/** Generate native tray bitmaps from the baked brand SVG. */

import { readFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const packageRoot = dirname(dirname(fileURLToPath(import.meta.url)))
const buildRoot = join(packageRoot, 'build')
const sourcePath = join(buildRoot, 'tray-icon.svg')
const source = await readFile(sourcePath, 'utf8')
const brand = JSON.parse(await readFile(join(buildRoot, 'brand.json'), 'utf8'))
const trayColor = typeof brand.trayColor === 'string' ? brand.trayColor : '#4D6BFE'

if (!source.includes(`fill="${trayColor}"`) || /<style\b/iu.test(source)) {
  throw new Error(`generate-tray-icons: tray-icon.svg must use the brand color ${trayColor}`)
}

const variants = [
  ['tray-iconTemplate.png', '#000000', 16],
  ['tray-iconTemplate@2x.png', '#000000', 32],
  ['tray-icon-blue.png', trayColor, 16],
  ['tray-icon-blue@1.25x.png', trayColor, 20],
  ['tray-icon-blue@1.5x.png', trayColor, 24],
  ['tray-icon-blue@2x.png', trayColor, 32],
]

await Promise.all(variants.map(async ([filename, color, size]) => {
  const rendered = source.replaceAll(trayColor, color)
  await sharp(Buffer.from(rendered))
    .resize({ width: size, height: size, fit: 'contain' })
    .png({ compressionLevel: 9 })
    .toFile(join(buildRoot, filename))
}))
