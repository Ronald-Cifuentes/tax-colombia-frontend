import { useRef, type FC } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useFocusTrap } from './useFocusTrap'

const Trap: FC<{ active: boolean; empty?: boolean; autoFocus?: boolean }> = ({
  active,
  empty = false,
  autoFocus = false,
}) => {
  const ref = useRef<HTMLDivElement>(null)
  useFocusTrap(ref, active)
  return (
    <div ref={ref} tabIndex={-1} aria-label='trap'>
      {!empty && (
        <>
          <button>primero</button>
          <input aria-label='medio' data-autofocus={autoFocus || undefined} />
          <button>ultimo</button>
        </>
      )}
    </div>
  )
}

describe('useFocusTrap', () => {
  it('moves focus into the container when it activates', () => {
    render(<Trap active />)

    expect(screen.getByLabelText('trap')).toHaveFocus()
  })

  it('focuses the element marked for autofocus', () => {
    render(<Trap active autoFocus />)

    expect(screen.getByLabelText('medio')).toHaveFocus()
  })

  it('wraps forward from the last to the first focusable element', async () => {
    render(<Trap active />)
    screen.getByText('ultimo').focus()

    await userEvent.tab()

    expect(screen.getByText('primero')).toHaveFocus()
  })

  it('wraps backward from the first to the last focusable element', async () => {
    render(<Trap active />)
    screen.getByText('primero').focus()

    await userEvent.tab({ shift: true })

    expect(screen.getByText('ultimo')).toHaveFocus()
  })

  it('lets tab move normally between inner elements', async () => {
    render(<Trap active />)
    screen.getByText('primero').focus()

    await userEvent.tab()

    expect(screen.getByLabelText('medio')).toHaveFocus()
  })

  it('keeps focus on an empty container', async () => {
    render(<Trap active empty />)

    await userEvent.tab()

    expect(screen.getByLabelText('trap')).toHaveFocus()
  })

  it('ignores keys other than tab', async () => {
    render(<Trap active />)
    screen.getByText('ultimo').focus()

    await userEvent.keyboard('{Enter}')

    expect(screen.getByText('ultimo')).toHaveFocus()
  })

  it('restores the previously focused element when it deactivates', () => {
    const outside = document.createElement('button')
    document.body.appendChild(outside)
    outside.focus()
    const { rerender } = render(<Trap active />)

    rerender(<Trap active={false} />)

    expect(outside).toHaveFocus()
    outside.remove()
  })

  it('does nothing while inactive', () => {
    render(<Trap active={false} />)

    expect(document.body).toHaveFocus()
  })
})
