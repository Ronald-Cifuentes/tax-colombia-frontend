import { FULL_LIST_LIMIT, PAGES_AT_EDGES, PAGES_ON_EACH_SIDE } from './consts'
import type { PageSlot } from './types'

function range(from: number, to: number): number[] {
  return Array.from({ length: to - from + 1 }, (_, offset) => from + offset)
}

export function pageSlots(currentPage: number, lastPage: number): PageSlot[] {
  if (lastPage < FULL_LIST_LIMIT) return range(1, lastPage)
  const window = PAGES_ON_EACH_SIDE * 2
  const head = range(1, PAGES_AT_EDGES)
  const tail = range(lastPage - PAGES_AT_EDGES + 1, lastPage)
  if (currentPage <= window) return [...range(1, window + PAGES_AT_EDGES), 'trailing-gap', ...tail]
  if (currentPage > lastPage - window) {
    return [...head, 'leading-gap', ...range(lastPage - (window + PAGES_AT_EDGES) + 1, lastPage)]
  }
  return [
    ...head,
    'leading-gap',
    ...range(currentPage - PAGES_ON_EACH_SIDE, currentPage + PAGES_ON_EACH_SIDE),
    'trailing-gap',
    ...tail,
  ]
}
