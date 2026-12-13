import { mkdirSync, readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import pixelmatch from 'pixelmatch'
import { PNG } from 'pngjs'

const ROOT = dirname(fileURLToPath(import.meta.url))
const REFERENCE = join(ROOT, 'reference')
const ACTUAL = join(ROOT, 'actual')
const DIFF = join(ROOT, 'diff')
const WHITE = 255
const PIXEL_THRESHOLD = 0.1

function readPng(file) {
  return PNG.sync.read(readFileSync(file))
}

function padTo(image, width, height) {
  const padded = new PNG({ width, height })
  padded.data.fill(WHITE)
  PNG.bitblt(image, padded, 0, 0, image.width, image.height, 0, 0)
  return padded
}

function compare(name) {
  const reference = readPng(join(REFERENCE, name))
  const actual = readPng(join(ACTUAL, name))
  const width = Math.max(reference.width, actual.width)
  const height = Math.max(reference.height, actual.height)
  const diff = new PNG({ width, height })
  const different = pixelmatch(
    padTo(reference, width, height).data,
    padTo(actual, width, height).data,
    diff.data,
    width,
    height,
    { threshold: PIXEL_THRESHOLD }
  )
  writeFileSync(join(DIFF, name), PNG.sync.write(diff))
  return {
    screen: name.replace(/\.png$/, ''),
    reference: `${reference.width}x${reference.height}`,
    actual: `${actual.width}x${actual.height}`,
    ratio: different / (width * height),
  }
}

mkdirSync(DIFF, { recursive: true })
const names = readdirSync(REFERENCE)
  .filter(name => name.endsWith('.png'))
  .sort()
const missing = names.filter(name => !existsSync(join(ACTUAL, name)))
const results = names.filter(name => !missing.includes(name)).map(compare)

console.table(results.map(result => ({ ...result, ratio: `${(result.ratio * 100).toFixed(2)}%` })))
const mean = results.reduce((sum, result) => sum + result.ratio, 0) / Math.max(results.length, 1)
console.log(`screens compared: ${results.length}, mean difference: ${(mean * 100).toFixed(2)}%`)
if (missing.length > 0) {
  console.error(`missing captures of the port: ${missing.join(', ')}`)
  process.exit(1)
}
