import { readFileSync, readdirSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { DARK_MODE_STORAGE_KEY, TABLE_STATE_STORAGE_KEY } from '../logs'
import { PRODUCTION_TAB_STORAGE_KEY } from '../production-enablement'

const SOURCE_ROOT = resolve(__dirname, '..')

const DESIGN_SYSTEM_ROOT = join(SOURCE_ROOT, 'design-system', 'styles')

const PALETTE_FILE = join(DESIGN_SYSTEM_ROOT, 'settings', '_palette.scss')

const THEME_FILE = join(DESIGN_SYSTEM_ROOT, 'themes', '_light.scss')

const STORAGE_KEY_CONVENTION = /^app-[a-z]+$/

function readCustomProperties(file: string): Map<string, string> {
  const source = readFileSync(file, 'utf8')
  return new Map(
    [...source.matchAll(/^\s*(--[a-z0-9-]+):\s*([^;]+);/gm)].map(match => [
      match[1],
      match[2].trim(),
    ])
  )
}

function listStylesheets(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const absolute = join(directory, entry.name)
    if (entry.isDirectory()) return listStylesheets(absolute)
    return entry.name.endsWith('.scss') ? [absolute] : []
  })
}

describe('design system', () => {
  const tokens = readCustomProperties(THEME_FILE)

  describe('theme contract', () => {
    it('defines at least one token', () => {
      expect(tokens.size).toBeGreaterThan(0)
    })
  })

  describe('colour sourcing', () => {
    it('declares literal colours only in the palette', () => {
      const leaks = listStylesheets(SOURCE_ROOT)
        .filter(file => file !== PALETTE_FILE)
        .filter(file => /#[0-9a-fA-F]{3,8}\b|rgba?\(/.test(readFileSync(file, 'utf8')))
        .map(file => file.replace(`${SOURCE_ROOT}/`, ''))

      expect(leaks).toEqual([])
    })

    it('resolves every theme colour token to a palette entry or another token', () => {
      const unresolved = [...tokens]
        .filter(([name]) => name.startsWith('--color-'))
        .filter(([, value]) => !value.includes('$palette-') && !value.includes('var(--'))
        .map(([name]) => name)

      expect(unresolved).toEqual([])
    })
  })

  describe('storage key convention', () => {
    const keys = [PRODUCTION_TAB_STORAGE_KEY, DARK_MODE_STORAGE_KEY, TABLE_STATE_STORAGE_KEY]

    it.each(keys)('namespaces the %s key', key => {
      expect(key).toMatch(STORAGE_KEY_CONVENTION)
    })

    it('never reuses a storage key across domains', () => {
      expect(new Set(keys).size).toBe(keys.length)
    })
  })
})
