import { readFileSync, readdirSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import type { TextTree } from './types'

const SOURCE_ROOT = resolve(__dirname, '..')

const PLACEHOLDER = /\{([^}]*)\}/g

const IDENTIFIER = /^[a-z][A-Za-z]*$/

function walk(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const absolute = join(directory, entry.name)
    return entry.isDirectory() ? walk(absolute) : [absolute]
  })
}

function leaves(tree: TextTree, prefix = ''): [string, string][] {
  return Object.entries(tree).flatMap(([segment, value]) =>
    typeof value === 'string'
      ? [[`${prefix}${segment}`, value]]
      : leaves(value, `${prefix}${segment}.`)
  )
}

const files = walk(SOURCE_ROOT)
const slices = files
  .filter(file => file.endsWith('texts.json'))
  .map(file => ({
    file: relative(SOURCE_ROOT, file),
    tree: JSON.parse(readFileSync(file, 'utf8')) as TextTree,
  }))
const production = files
  .filter(
    file => /\.(ts|tsx)$/.test(file) && !/\.spec\.tsx?$/.test(file) && !file.includes('/testing/')
  )
  .map(file => readFileSync(file, 'utf8'))
  .join('\n')
const dynamicPrefixes = [...production.matchAll(/`([a-zA-Z]+(?:\.[a-zA-Z]+)*\.)\$\{/g)].map(
  match => match[1]
)

describe('text slices', () => {
  it('gives every module exactly one namespace, never shared with another module', () => {
    const namespaces = slices.flatMap(slice => Object.keys(slice.tree))

    expect(slices.every(slice => Object.keys(slice.tree).length === 1)).toBe(true)
    expect(new Set(namespaces).size).toBe(namespaces.length)
    expect(slices.length).toBeGreaterThan(1)
  })

  it('holds trimmed, non-empty Spanish texts with named placeholders only', () => {
    const invalid = slices.flatMap(slice =>
      leaves(slice.tree)
        .filter(
          ([, text]) =>
            text.trim() === '' ||
            text !== text.trim() ||
            [...text.matchAll(PLACEHOLDER)].some(([, name]) => !IDENTIFIER.test(name))
        )
        .map(([key]) => `${slice.file}: ${key}`)
    )

    expect(invalid).toEqual([])
  })

  it('keeps no text that production code never asks for', () => {
    const unused = slices.flatMap(slice =>
      leaves(slice.tree)
        .map(([key]) => key)
        .filter(
          key =>
            !production.includes(`'${key}'`) &&
            !dynamicPrefixes.some(prefix => key.startsWith(prefix))
        )
        .map(key => `${slice.file}: ${key}`)
    )

    expect(unused).toEqual([])
  })
})
