import { statSync } from 'node:fs'
import { basename, dirname, join } from 'node:path'
import { defineConfig } from 'knip/config'

const SASS_MODULE_RULE = /@(?:use|forward|import)\s+['"]([^'"]+)['"]/g

const SASS_BUILT_IN_PREFIX = 'sass:'

function isFile(path: string): boolean {
  return statSync(path, { throwIfNoEntry: false })?.isFile() ?? false
}

function sassModuleFile(specifier: string, folder: string): string {
  const target = join(folder, specifier)
  const candidates = [
    target,
    `${target}.scss`,
    join(dirname(target), `_${basename(target)}.scss`),
    join(target, '_index.scss'),
    join(target, 'index.scss'),
  ]
  return candidates.find(isFile) ?? target
}

function sassImports(source: string, path: string): string {
  return [...source.matchAll(SASS_MODULE_RULE)]
    .map(([, specifier]) => specifier)
    .filter(specifier => !specifier.startsWith(SASS_BUILT_IN_PREFIX))
    .map(specifier => `import '${sassModuleFile(specifier, dirname(path))}'`)
    .join('\n')
}

export default defineConfig({
  compilers: {
    scss: sassImports,
  },
  workspaces: {
    '.': {
      entry: ['demo-api/server.mjs'],
    },
    e2e: {},
  },
})
