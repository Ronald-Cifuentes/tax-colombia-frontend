import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative, resolve, dirname, sep } from 'node:path'

const SOURCE_ROOT = resolve(__dirname, '..')

const SOURCE_EXTENSIONS = ['.ts', '.tsx']

const ROOT_MODULE = 'root'

interface SourceImport {
  specifier: string
  targetModule: string
  reachesInternals: boolean
}

export interface SourceFile {
  path: string
  module: string
  isSpec: boolean
  isProduction: boolean
  text: string
  imports: SourceImport[]
}

function listSourceFiles(directory: string): string[] {
  return readdirSync(directory).flatMap(entry => {
    const absolute = join(directory, entry)
    if (statSync(absolute).isDirectory()) {
      return listSourceFiles(absolute)
    }
    return SOURCE_EXTENSIONS.some(extension => entry.endsWith(extension)) ? [absolute] : []
  })
}

export function moduleOf(relativePath: string): string {
  const segments = relativePath.split(sep)
  if (segments.length === 1) {
    return segments[0].includes('.') ? ROOT_MODULE : segments[0]
  }
  return segments[0]
}

function isModuleEntryPoint(relativePath: string, module: string): boolean {
  return (
    relativePath === module ||
    relativePath === join(module, 'index') ||
    relativePath === join(module, 'index.ts')
  )
}

function parseImports(fileAbsolutePath: string, text: string, ownModule: string): SourceImport[] {
  const specifiers = [...text.matchAll(/from '([^']+)'|import\('([^']+)'\)/g)].map(
    match => match[1] ?? match[2]
  )

  return specifiers
    .filter(specifier => specifier.startsWith('.'))
    .map(specifier => {
      const targetAbsolute = resolve(dirname(fileAbsolutePath), specifier)
      const targetRelative = relative(SOURCE_ROOT, targetAbsolute)
      const targetModule = moduleOf(targetRelative)
      return {
        specifier,
        targetModule,
        reachesInternals:
          targetModule !== ownModule && !isModuleEntryPoint(targetRelative, targetModule),
      }
    })
}

let cachedFiles: SourceFile[] | null = null

export function readSourceFiles(): SourceFile[] {
  if (cachedFiles) {
    return cachedFiles
  }

  cachedFiles = listSourceFiles(SOURCE_ROOT).map(absolute => {
    const path = relative(SOURCE_ROOT, absolute)
    const module = moduleOf(path)
    const isSpec = /\.spec\.tsx?$/.test(path)
    const text = readFileSync(absolute, 'utf8')
    return {
      path,
      module,
      isSpec,
      isProduction: !isSpec && !path.endsWith('.d.ts') && !TEST_SUPPORT.includes(module),
      text,
      imports: parseImports(absolute, text, module),
    }
  })

  return cachedFiles
}

export const TEST_SUPPORT = ['architecture', 'testing']

export function productionFiles(): SourceFile[] {
  return readSourceFiles().filter(file => file.isProduction)
}

export function listModules(): string[] {
  return [...new Set(readSourceFiles().map(file => file.module))]
    .filter(module => module !== ROOT_MODULE)
    .sort((a, b) => a.localeCompare(b))
}

export function buildModuleGraph(files: SourceFile[]): Map<string, Set<string>> {
  const edges = new Map<string, Set<string>>()
  for (const file of files) {
    const targets = edges.get(file.module) ?? new Set<string>()
    for (const dependency of file.imports) {
      if (dependency.targetModule !== file.module) {
        targets.add(dependency.targetModule)
      }
    }
    edges.set(file.module, targets)
  }
  return edges
}

export function findModuleCycle(edges: Map<string, Set<string>>): string[] | null {
  const visiting = new Set<string>()
  const visited = new Set<string>()

  function walk(node: string, trail: string[]): string[] | null {
    if (visiting.has(node)) {
      return [...trail.slice(trail.indexOf(node)), node]
    }
    if (visited.has(node)) {
      return null
    }
    visiting.add(node)
    for (const next of edges.get(node) ?? []) {
      const cycle = walk(next, [...trail, node])
      if (cycle) {
        return cycle
      }
    }
    visiting.delete(node)
    visited.add(node)
    return null
  }

  for (const node of edges.keys()) {
    const cycle = walk(node, [])
    if (cycle) {
      return cycle
    }
  }
  return null
}

export function listDirectories(): string[] {
  const out: string[] = []
  const walk = (directory: string): void => {
    for (const entry of readdirSync(directory)) {
      const absolute = join(directory, entry)
      if (statSync(absolute).isDirectory()) {
        out.push(relative(SOURCE_ROOT, absolute))
        walk(absolute)
      }
    }
  }
  walk(SOURCE_ROOT)
  return out
}

export function listStylesheets(): string[] {
  const out: string[] = []
  const walk = (directory: string): void => {
    for (const entry of readdirSync(directory)) {
      const absolute = join(directory, entry)
      if (statSync(absolute).isDirectory()) {
        walk(absolute)
      } else if (entry.endsWith('.scss')) {
        out.push(absolute)
      }
    }
  }
  walk(SOURCE_ROOT)
  return out
}

export { SOURCE_ROOT }
