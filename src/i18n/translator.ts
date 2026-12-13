import type { TextKey, TextParams, TextTree, Translate } from './types'

const PLACEHOLDER = /\{(\w+)\}/g

function lookup(tree: TextTree, key: string): string {
  return key
    .split('.')
    .reduce<string | TextTree>((node, segment) => (node as TextTree)[segment], tree) as string
}

export function createTranslator<Tree extends TextTree>(tree: Tree): Translate<Tree> {
  return (key: TextKey<Tree>, params: TextParams = {}) =>
    lookup(tree, key).replaceAll(PLACEHOLDER, (placeholder, name: string) =>
      String(params[name] ?? placeholder)
    )
}

export { default as commonTexts } from './texts.json'
