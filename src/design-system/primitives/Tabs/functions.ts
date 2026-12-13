import type { TabItem } from './types'

const NAVIGATION_KEYS: Readonly<Record<string, (index: number, count: number) => number>> = {
  ArrowRight: (index, count) => (index + 1) % count,
  ArrowLeft: (index, count) => (index - 1 + count) % count,
  Home: () => 0,
  End: (_index, count) => count - 1,
}

export function tabId(idPrefix: string, id: string): string {
  return `${idPrefix}-${id}-tab`
}

export function panelId(idPrefix: string, id: string): string {
  return `${idPrefix}-${id}-panel`
}

export function nextEnabledTab(
  items: readonly TabItem[],
  activeId: string,
  key: string
): TabItem | undefined {
  const move = NAVIGATION_KEYS[key]
  if (!move) return undefined
  const enabled = items.filter(item => !item.disabled)
  const index = Math.max(
    enabled.findIndex(item => item.id === activeId),
    0
  )
  return enabled[move(index, enabled.length)]
}
