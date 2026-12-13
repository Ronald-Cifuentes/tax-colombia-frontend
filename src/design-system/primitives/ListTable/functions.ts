import type { ListColumn } from './types'

export function pinnedOffsets<Row>(columns: readonly ListColumn<Row>[]): Map<string, number> {
  const offsets = new Map<string, number>()
  let right = 0
  for (const column of [...columns].reverse()) {
    if (!column.pinned) continue
    offsets.set(column.key, right)
    right += column.width
  }
  return offsets
}
