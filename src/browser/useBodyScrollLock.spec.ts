import { renderHook } from '@testing-library/react'
import { useBodyScrollLock } from './useBodyScrollLock'

describe('useBodyScrollLock', () => {
  afterEach(() => {
    document.body.style.overflow = ''
  })

  it('hides body overflow while locked', () => {
    renderHook(() => useBodyScrollLock(true))

    expect(document.body.style.overflow).toBe('hidden')
  })

  it('leaves body overflow alone when not locked', () => {
    renderHook(() => useBodyScrollLock(false))

    expect(document.body.style.overflow).toBe('')
  })

  it('restores the previous overflow when unlocking', () => {
    document.body.style.overflow = 'scroll'

    const { rerender } = renderHook(({ locked }) => useBodyScrollLock(locked), {
      initialProps: { locked: true },
    })
    expect(document.body.style.overflow).toBe('hidden')

    rerender({ locked: false })

    expect(document.body.style.overflow).toBe('scroll')
  })

  it('restores the previous overflow on unmount', () => {
    const { unmount } = renderHook(() => useBodyScrollLock(true))

    unmount()

    expect(document.body.style.overflow).toBe('')
  })
})
