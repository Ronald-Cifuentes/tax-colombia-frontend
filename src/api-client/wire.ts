type SnakeCase<Key extends string> = Key extends `${infer Head}${infer Rest}`
  ? `${Head extends Lowercase<Head> ? Head : `_${Lowercase<Head>}`}${SnakeCase<Rest>}`
  : Key

export type Wire<Shape> = {
  [Key in keyof Shape as Key extends string ? SnakeCase<Key> : Key]: Shape[Key]
}

export function wireKey(key: string): string {
  return key.replaceAll(/[A-Z]/g, letter => `_${letter.toLowerCase()}`)
}

export function toWire<Shape extends object>(record: Shape): Wire<Shape> {
  return Object.fromEntries(
    Object.entries(record).map(([key, value]) => [wireKey(key), value])
  ) as Wire<Shape>
}
