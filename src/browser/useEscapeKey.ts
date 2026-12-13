import { useEffect } from 'react'

export function useEscapeKey(isEnabled: boolean, onEscape: () => void): void {
  useEffect(() => {
    if (!isEnabled) return undefined

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        onEscape()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return (): void => {
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isEnabled, onEscape])
}
