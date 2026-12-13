import { readdirSync, statSync } from 'node:fs'
import { join, dirname, basename, sep } from 'node:path'
import { SOURCE_ROOT, readSourceFiles } from './source-graph'

const COMPONENT_STYLESHEET = 'styles.module.scss'

const ENTRY_POINT_FILES = ['main.tsx']

const MODULE_LEVEL_DECLARATION =
  /^(?:export\s+)?(const|let|var|function|interface|type|class|enum)\s+(\w+)/

interface ComponentFile {
  path: string
  name: string
  directory: string
  text: string
  siblings: string[]
}

function componentFiles(): ComponentFile[] {
  return readSourceFiles()
    .filter(file => file.path.endsWith('.tsx') && !file.isSpec)
    .filter(file => !ENTRY_POINT_FILES.includes(file.path))
    .map(file => {
      const directory = dirname(join(SOURCE_ROOT, file.path))
      return {
        path: file.path,
        name: basename(file.path, '.tsx'),
        directory,
        text: file.text,
        siblings: readdirSync(directory),
      }
    })
}

function declaredNames(text: string): { kind: string; name: string }[] {
  return text
    .split('\n')
    .filter(line => !line.startsWith(' ') && !line.startsWith('\t'))
    .map(line => MODULE_LEVEL_DECLARATION.exec(line))
    .filter((match): match is RegExpExecArray => match !== null)
    .map(match => ({ kind: match[1], name: match[2] }))
}

describe('component file structure', () => {
  const components = componentFiles()

  it('finds component files to check', () => {
    expect(components.length).toBeGreaterThan(0)
  })

  describe('a component file contains only its component', () => {
    it('declares no constants, types, interfaces or functions of its own', () => {
      const offenders = components.flatMap(component =>
        declaredNames(component.text)
          .filter(declaration => declaration.name !== component.name)
          .map(declaration => `${component.path}: ${declaration.kind} ${declaration.name}`)
      )

      expect(offenders).toEqual([])
    })

    it('declares no inline style objects', () => {
      const offenders = components
        .filter(component =>
          /^(?:export\s+)?const\s+\w*[Ss]tyles?\s*[:=]\s*\{/m.test(component.text)
        )
        .map(component => component.path)

      expect(offenders).toEqual([])
    })
  })

  describe('supporting files use the prescribed names', () => {
    it('never names a types file interfaces.ts', () => {
      const offenders = components
        .filter(component => component.siblings.includes('interfaces.ts'))
        .map(component => component.path)

      expect(offenders).toEqual([])
    })

    it('names every component stylesheet styles.module.scss', () => {
      const offenders = components.flatMap(component =>
        component.siblings
          .filter(sibling => sibling.endsWith('.scss') && sibling !== COMPONENT_STYLESHEET)
          .map(sibling => `${component.path} -> ${sibling}`)
      )

      expect(offenders).toEqual([])
    })

    it('imports its stylesheet from the prescribed path when it has one', () => {
      const offenders = components
        .filter(component => component.siblings.includes(COMPONENT_STYLESHEET))
        .filter(component => component.text.includes('.scss'))
        .filter(component => !component.text.includes(`./${COMPONENT_STYLESHEET}`))
        .map(component => component.path)

      expect(offenders).toEqual([])
    })
  })

  describe('every component is testable in its own right', () => {
    it('has a colocated spec named after the component', () => {
      const untested = components
        .filter(component => !component.siblings.includes(`${component.name}.spec.tsx`))
        .map(component => component.path)

      expect(untested).toEqual([])
    })
  })

  describe('a component directory is reachable through a barrel', () => {
    it('exposes an index.ts beside the component or in an ancestor it belongs to', () => {
      const unreachable = components
        .filter(component => !component.siblings.includes('index.ts'))
        .filter(component => {
          const parent = dirname(component.directory)
          return !parent.startsWith(SOURCE_ROOT) || !readdirSync(parent).includes('index.ts')
        })
        .map(component => component.path)

      expect(unreachable).toEqual([])
    })
  })

  describe('extracted files stay inside the component they belong to', () => {
    it('places consts.ts, types.ts and functions.ts beside a component', () => {
      const orphans: string[] = []
      const walk = (directory: string): void => {
        for (const entry of readdirSync(directory)) {
          const absolute = join(directory, entry)
          if (statSync(absolute).isDirectory()) {
            walk(absolute)
            continue
          }
          if (!['consts.ts', 'functions.ts'].includes(entry)) continue
          const hasComponent = readdirSync(directory).some(
            sibling => sibling.endsWith('.tsx') && !sibling.endsWith('.spec.tsx')
          )
          const hasModule = readdirSync(directory).some(sibling => sibling === 'index.ts')
          if (!hasComponent && !hasModule) {
            orphans.push(absolute.replace(`${SOURCE_ROOT}${sep}`, ''))
          }
        }
      }
      walk(SOURCE_ROOT)

      expect(orphans).toEqual([])
    })
  })
})
