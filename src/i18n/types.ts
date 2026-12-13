export interface TextTree {
  readonly [segment: string]: string | TextTree
}

export type TextKey<Tree> =
  Tree extends Record<string, unknown>
    ? {
        [Segment in keyof Tree & string]: Tree[Segment] extends Record<string, unknown>
          ? `${Segment}.${TextKey<Tree[Segment]>}`
          : Segment
      }[keyof Tree & string]
    : never

export type TextParams = Readonly<Record<string, string | number>>

export type Translate<Tree> = (key: TextKey<Tree>, params?: TextParams) => string
