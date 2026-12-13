import {
  moduleOf,
  findModuleCycle,
  buildModuleGraph,
  listModules,
  readSourceFiles,
} from './source-graph'
import type { SourceFile } from './source-graph'

function graphOf(edges: Record<string, string[]>): Map<string, Set<string>> {
  return new Map(Object.entries(edges).map(([node, targets]) => [node, new Set(targets)]))
}

function fileIn(module: string, targets: string[]): SourceFile {
  return {
    path: `${module}/thing.ts`,
    module,
    isSpec: false,
    isProduction: true,
    text: '',
    imports: targets.map(targetModule => ({
      specifier: `../${targetModule}`,
      targetModule,
      reachesInternals: false,
    })),
  }
}

describe('moduleOf', () => {
  it('attributes a nested path to its top-level boundary', () => {
    expect(moduleOf('preferences/components/Navbar/Navbar.tsx')).toBe('preferences')
  })

  it('treats a bare top-level directory as that boundary', () => {
    expect(moduleOf('theme')).toBe('theme')
  })

  it('treats a top-level file as belonging to no boundary', () => {
    expect(moduleOf('main.tsx')).toBe('root')
  })
})

describe('buildModuleGraph', () => {
  it('records an edge for each cross-boundary import', () => {
    const graph = buildModuleGraph([fileIn('preferences', ['theme', 'i18n'])])

    expect(graph.get('preferences')).toEqual(new Set(['theme', 'i18n']))
  })

  it('ignores imports that stay inside the boundary', () => {
    const graph = buildModuleGraph([fileIn('preferences', ['preferences'])])

    expect(graph.get('preferences')).toEqual(new Set())
  })
})

describe('findModuleCycle', () => {
  it('returns null for an acyclic graph', () => {
    expect(findModuleCycle(graphOf({ app: ['theme'], theme: ['storage'], storage: [] }))).toBeNull()
  })

  it('returns null for a diamond that never revisits a node', () => {
    const diamond = graphOf({ app: ['left', 'right'], left: ['base'], right: ['base'], base: [] })

    expect(findModuleCycle(diamond)).toBeNull()
  })

  it('detects a direct cycle', () => {
    expect(findModuleCycle(graphOf({ a: ['b'], b: ['a'] }))).toEqual(['a', 'b', 'a'])
  })

  it('detects an indirect cycle and names the boundaries involved', () => {
    const cycle = findModuleCycle(graphOf({ a: ['b'], b: ['c'], c: ['a'] }))

    expect(cycle).toEqual(['a', 'b', 'c', 'a'])
  })

  it('detects a self-referential boundary', () => {
    expect(findModuleCycle(graphOf({ a: ['a'] }))).toEqual(['a', 'a'])
  })

  it('tolerates edges pointing at boundaries with no outgoing edges recorded', () => {
    expect(findModuleCycle(graphOf({ a: ['missing'] }))).toBeNull()
  })
})

describe('readSourceFiles', () => {
  it('classifies specs, production code and test support', () => {
    const files = readSourceFiles()

    expect(files.some(file => file.isSpec)).toBe(true)
    expect(files.some(file => file.isProduction)).toBe(true)
    expect(files.every(file => !(file.isSpec && file.isProduction))).toBe(true)
  })

  it('caches the scan so repeated fitness checks share one traversal', () => {
    expect(readSourceFiles()).toBe(readSourceFiles())
  })
})

describe('listModules', () => {
  it('returns the top-level boundaries in sorted order without duplicates', () => {
    const modules = listModules()

    expect(modules).toEqual([...new Set(modules)].sort())
    expect(modules).not.toContain('root')
  })
})
