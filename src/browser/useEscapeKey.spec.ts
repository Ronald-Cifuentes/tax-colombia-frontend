import { renderHook } from '@testing-library/react'
import { useEscapeKey } from './useEscapeKey'

function press(key: string): void {
  document.dispatchEvent(new KeyboardEvent('keydown', { key }))
}

describe('useEscapeKey', () => {
  it('invokes the handler when Escape is pressed', () => {
    const onEscape = jest.fn()
    renderHook(() => useEscapeKey(true, onEscape))

    press('Escape')

    expect(onEscape).toHaveBeenCalledTimes(1)
  })

  it('ignores other keys', () => {
    const onEscape = jest.fn()
    renderHook(() => useEscapeKey(true, onEscape))

    press('Enter')

    expect(onEscape).not.toHaveBeenCalled()
  })

  it('does nothing while disabled', () => {
    const onEscape = jest.fn()
    renderHook(() => useEscapeKey(false, onEscape))

    press('Escape')

    expect(onEscape).not.toHaveBeenCalled()
  })

  it('stops listening after unmount', () => {
    const onEscape = jest.fn()
    const { unmount } = renderHook(() => useEscapeKey(true, onEscape))

    unmount()
    press('Escape')

    expect(onEscape).not.toHaveBeenCalled()
  })
})
