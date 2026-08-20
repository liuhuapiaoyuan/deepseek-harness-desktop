import { createRequire } from 'node:module'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const packageRoot = dirname(dirname(fileURLToPath(import.meta.url)))
const require = createRequire(join(packageRoot, '../dsh-plugin-desktop/package.json'))
const sharp = require('sharp')
const dir = join(packageRoot, 'src/client/scene-mascots')
mkdirSync(dir, { recursive: true })

const names = ['sky', 'gold', 'mint']
const dataUris = {}

function isCheckerBackdrop(r, g, b) {
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const luma = (r + g + b) / 3
  return max - min <= 18 && luma >= 215
}

function knockoutCheckerboard(rgba, width, height) {
  const visited = new Uint8Array(width * height)
  const stack = []
  const push = (x, y) => {
    if (x < 0 || y < 0 || x >= width || y >= height) return
    const index = y * width + x
    if (visited[index] === 1) return
    const offset = index * 4
    if (!isCheckerBackdrop(rgba[offset], rgba[offset + 1], rgba[offset + 2])) return
    visited[index] = 1
    stack.push(index)
  }

  for (let x = 0; x < width; x += 1) {
    push(x, 0)
    push(x, height - 1)
  }
  for (let y = 0; y < height; y += 1) {
    push(0, y)
    push(width - 1, y)
  }

  while (stack.length > 0) {
    const index = stack.pop()
    const offset = index * 4
    rgba[offset + 3] = 0
    const x = index % width
    const y = (index - x) / width
    push(x - 1, y)
    push(x + 1, y)
    push(x, y - 1)
    push(x, y + 1)
  }

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const offset = (y * width + x) * 4
      if (rgba[offset + 3] === 0) continue
      if (!isCheckerBackdrop(rgba[offset], rgba[offset + 1], rgba[offset + 2])) continue
      const neighbors = [
        [x - 1, y],
        [x + 1, y],
        [x, y - 1],
        [x, y + 1],
      ]
      const besideHole = neighbors.some(([nx, ny]) => {
        if (nx < 0 || ny < 0 || nx >= width || ny >= height) return true
        return rgba[(ny * width + nx) * 4 + 3] === 0
      })
      if (!besideHole) continue
      const luma = (rgba[offset] + rgba[offset + 1] + rgba[offset + 2]) / 3
      rgba[offset + 3] = Math.max(0, Math.min(255, Math.round((255 - luma) * 6.5)))
    }
  }
}

for (const name of names) {
  const src = join(dir, `${name}.png`)
  const meta = await sharp(src).metadata()
  const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  knockoutCheckerboard(data, info.width, info.height)
  const knocked = await sharp(Buffer.from(data), {
    raw: { width: info.width, height: info.height, channels: 4 },
  }).png().toBuffer()
  const trimmed = await sharp(knocked).trim({ threshold: 0 }).toBuffer()
  const out = await sharp(trimmed)
    .resize(384, 384, { fit: 'inside', withoutEnlargement: true })
    .png({ compressionLevel: 9, effort: 10 })
    .toFile(src)
  dataUris[name] = `url("data:image/png;base64,${readFileSync(src).toString('base64')}")`
  console.log(`${name}.png`, `${meta.width}x${meta.height}`, '->', `${out.width}x${out.height}`, out.size, 'alpha', out.hasAlpha)
}

writeFileSync(join(packageRoot, 'src/client/scene-mascots.ts'), [
  '/** Featured-scene mascot data URIs painted onto Agency scene covers. */',
  `export const SCENE_MASCOT_SKY: string = ${JSON.stringify(dataUris.sky)}`,
  `export const SCENE_MASCOT_GOLD: string = ${JSON.stringify(dataUris.gold)}`,
  `export const SCENE_MASCOT_MINT: string = ${JSON.stringify(dataUris.mint)}`,
  '',
].join('\n'))
