import { existsSync, readFileSync } from 'node:fs'
import { join, sep } from 'node:path'
import {
  SOURCE_ROOT,
  TEST_SUPPORT,
  readSourceFiles,
  productionFiles,
  listModules,
  listDirectories,
  listStylesheets,
  buildModuleGraph,
  findModuleCycle,
} from './source-graph'

const COMPOSITION_ROOT = 'app'

const BUSINESS_CAPABILITIES = [
  'api-documentation',
  'authentication',
  'catalogs',
  'companies',
  'company-registration',
  'electronic-documents',
  'email-settings',
  'i18n',
  'logs',
  'portals',
  'production-enablement',
  'radian-events',
  'resolutions',
  'taxes',
]

const SUPPORTING_BOUNDARIES = [
  'accessibility',
  'api-client',
  'browser',
  'design-system',
  'layouts',
  'local-state',
  'notifications',
  'storage',
]

const DUMPING_GROUND_NAMES = [
  'utils',
  'helpers',
  'common',
  'misc',
  'manager',
  'managers',
  'shared',
  'base',
  'core',
  'services',
  'stuff',
]

const UI_LIBRARIES = ['react', 'react-dom', 'react-icons']

const POLICY_DIRECTORIES = ['config', 'types', 'ports']

function describeImport(file: { path: string }, specifier: string): string {
  return `${file.path} -> ${specifier}`
}

describe('screaming architecture', () => {
  describe('the tree names business capabilities, not technologies', () => {
    it('has exactly the declared top-level boundaries', () => {
      const expected = [
        COMPOSITION_ROOT,
        ...BUSINESS_CAPABILITIES,
        ...SUPPORTING_BOUNDARIES,
        ...TEST_SUPPORT,
      ].sort()

      expect(listModules()).toEqual(expected)
    })

    it('gives every capability and supporting boundary a public entry point', () => {
      const withoutBarrel = [
        ...BUSINESS_CAPABILITIES,
        ...SUPPORTING_BOUNDARIES,
        COMPOSITION_ROOT,
      ].filter(module => !existsSync(join(SOURCE_ROOT, module, 'index.ts')))

      expect(withoutBarrel).toEqual([])
    })

    it('contains no generic dumping-ground directories', () => {
      const offenders = listDirectories().filter(directory =>
        DUMPING_GROUND_NAMES.includes(directory.split(sep).pop() ?? '')
      )

      expect(offenders).toEqual([])
    })
  })

  describe('feature isolation', () => {
    it('never lets production code reach past another boundary entry point', () => {
      const reachIns = productionFiles().flatMap(file =>
        file.imports
          .filter(dependency => dependency.reachesInternals)
          .map(dependency => describeImport(file, dependency.specifier))
      )

      expect(reachIns).toEqual([])
    })

    it('keeps the boundary dependency graph acyclic', () => {
      expect(findModuleCycle(buildModuleGraph(productionFiles()))).toBeNull()
    })
  })

  describe('dependency direction reinforces the scream', () => {
    it('keeps supporting boundaries free of capability and composition-root dependencies', () => {
      const outward = productionFiles()
        .filter(file => SUPPORTING_BOUNDARIES.includes(file.module))
        .flatMap(file =>
          file.imports
            .filter(
              dependency =>
                BUSINESS_CAPABILITIES.includes(dependency.targetModule) ||
                dependency.targetModule === COMPOSITION_ROOT
            )
            .map(dependency => describeImport(file, dependency.targetModule))
        )

      expect(outward).toEqual([])
    })

    it('never lets a capability depend on the composition root', () => {
      const inward = productionFiles()
        .filter(file => BUSINESS_CAPABILITIES.includes(file.module))
        .flatMap(file =>
          file.imports
            .filter(dependency => dependency.targetModule === COMPOSITION_ROOT)
            .map(dependency => describeImport(file, dependency.targetModule))
        )

      expect(inward).toEqual([])
    })
  })

  describe('domain policy stays independent of delivery mechanisms', () => {
    it('keeps UI libraries out of capability config, types and ports', () => {
      const leaks = productionFiles()
        .filter(file => BUSINESS_CAPABILITIES.includes(file.module))
        .filter(file => POLICY_DIRECTORIES.includes(file.path.split(sep)[1] ?? ''))
        .filter(file =>
          UI_LIBRARIES.some(library => new RegExp(`from '${library}(/[^']*)?'`).test(file.text))
        )
        .map(file => file.path)

      expect(leaks).toEqual([])
    })

    it('never selects elements by data-testid in production code', () => {
      const selectors = productionFiles()
        .filter(file => file.text.includes('[data-testid'))
        .map(file => file.path)

      expect(selectors).toEqual([])
    })
  })

  describe('code standards', () => {
    it('keeps source files free of comments', () => {
      const ALLOWED_PRAGMA = /(\/\/|\/\*)\s*(eslint|istanbul|prettier|@ts-|\/ <reference)/
      const commented = readSourceFiles().flatMap(file =>
        file.text
          .split('\n')
          .map((line, index) => ({ line, number: index + 1 }))
          .filter(({ line }) => /(^|[^:])\/\/|\/\*/.test(line))
          .filter(({ line }) => !ALLOWED_PRAGMA.test(line))
          .filter(({ line }) => !/'[^']*\/\/[^']*'|`[^`]*\/\/[^`]*`/.test(line))
          .map(({ number }) => `${file.path}:${number}`)
      )

      expect(commented).toEqual([])
    })

    it('keeps stylesheets mobile-first', () => {
      const desktopFirst = listStylesheets()
        .filter(file => /@media[^{]*max-width/.test(readFileSync(file, 'utf8')))
        .map(file => file.replace(`${SOURCE_ROOT}${sep}`, ''))

      expect(desktopFirst).toEqual([])
    })
  })
})
