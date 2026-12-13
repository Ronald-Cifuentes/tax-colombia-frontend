export function focusSibling(current: Element | null, step: 1 | -1): void {
  const items = [
    ...(current?.closest('[role="menu"]')?.querySelectorAll<HTMLElement>('[role="menuitem"]') ??
      []),
  ]
  const index = items.indexOf(current as HTMLElement)
  items[(index + step + items.length) % items.length]?.focus()
}
