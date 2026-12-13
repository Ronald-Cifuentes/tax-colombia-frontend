import { useEffect, type RefObject } from 'react'
import { findFocusableElements } from './focus'

function cycleFocus(container: HTMLElement, event: KeyboardEvent): void {
  const focusable = findFocusableElements(container)
  const first = focusable[0] ?? container
  const last = focusable[focusable.length - 1] ?? container
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault()
    last.focus()
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault()
    first.focus()
  }
}

export function useFocusTrap(containerRef: RefObject<HTMLElement | null>, isActive: boolean): void {
  useEffect(() => {
    const container = containerRef.current
    if (!isActive || !container) return undefined

    const previouslyFocused = document.activeElement as HTMLElement | null
    const autoFocused = container.querySelector<HTMLElement>('[autofocus], [data-autofocus]')
    ;(autoFocused ?? container).focus()

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Tab') cycleFocus(container, event)
    }
    container.addEventListener('keydown', handleKeyDown)

    return (): void => {
      container.removeEventListener('keydown', handleKeyDown)
      previouslyFocused?.focus()
    }
  }, [containerRef, isActive])
}
