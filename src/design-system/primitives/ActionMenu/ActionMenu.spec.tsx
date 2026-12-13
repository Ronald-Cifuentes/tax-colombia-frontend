import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ActionMenu } from './ActionMenu'

function renderMenu(onEdit = jest.fn()): jest.Mock {
  render(
    <>
      <ActionMenu
        label='Acciones de la empresa'
        trigger={<span>…</span>}
        items={[
          { id: 'edit', label: 'Editar Empresa', icon: <i>e</i>, onSelect: onEdit },
          { id: 'users', label: 'Usuarios', badge: <b>Enterprise</b>, dividerBefore: true },
        ]}
      />
      <button>fuera</button>
    </>
  )
  return onEdit
}

describe('ActionMenu', () => {
  it('starts collapsed', () => {
    renderMenu()

    expect(screen.getByRole('button', { name: 'Acciones de la empresa' })).toHaveAttribute(
      'aria-expanded',
      'false'
    )
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
  })

  it('opens and focuses the first action', async () => {
    renderMenu()

    await userEvent.click(screen.getByRole('button', { name: 'Acciones de la empresa' }))

    expect(screen.getByRole('menu')).toBeInTheDocument()
    expect(screen.getByRole('menuitem', { name: 'e Editar Empresa' })).toHaveFocus()
    expect(screen.getByRole('menuitem', { name: 'Usuarios Enterprise' }).parentElement).toHaveClass(
      'divided'
    )
  })

  it('runs the chosen action and collapses back to the trigger', async () => {
    const onEdit = renderMenu()
    await userEvent.click(screen.getByRole('button', { name: 'Acciones de la empresa' }))

    await userEvent.click(screen.getByRole('menuitem', { name: 'e Editar Empresa' }))

    expect(onEdit).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Acciones de la empresa' })).toHaveFocus()
  })

  it('collapses when an action without handler is chosen', async () => {
    renderMenu()
    await userEvent.click(screen.getByRole('button', { name: 'Acciones de la empresa' }))

    await userEvent.click(screen.getByRole('menuitem', { name: 'Usuarios Enterprise' }))

    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
  })

  it('moves between actions with the arrow keys, wrapping around', async () => {
    renderMenu()
    await userEvent.click(screen.getByRole('button', { name: 'Acciones de la empresa' }))

    await userEvent.keyboard('{ArrowDown}')
    expect(screen.getByRole('menuitem', { name: 'Usuarios Enterprise' })).toHaveFocus()

    await userEvent.keyboard('{ArrowDown}')
    expect(screen.getByRole('menuitem', { name: 'e Editar Empresa' })).toHaveFocus()

    await userEvent.keyboard('{ArrowUp}')
    expect(screen.getByRole('menuitem', { name: 'Usuarios Enterprise' })).toHaveFocus()
  })

  it('ignores other keys inside the menu', async () => {
    renderMenu()
    await userEvent.click(screen.getByRole('button', { name: 'Acciones de la empresa' }))

    await userEvent.keyboard('x')

    expect(screen.getByRole('menuitem', { name: 'e Editar Empresa' })).toHaveFocus()
  })

  it('closes with escape', async () => {
    renderMenu()
    await userEvent.click(screen.getByRole('button', { name: 'Acciones de la empresa' }))

    await userEvent.keyboard('{Escape}')

    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
  })

  it('closes when the pointer goes down outside it', async () => {
    renderMenu()
    await userEvent.click(screen.getByRole('button', { name: 'Acciones de la empresa' }))

    await userEvent.click(screen.getByRole('button', { name: 'fuera' }))

    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
  })

  it('stays open when the pointer goes down inside it', async () => {
    renderMenu()
    await userEvent.click(screen.getByRole('button', { name: 'Acciones de la empresa' }))

    await userEvent.pointer({ keys: '[MouseLeft>]', target: screen.getByRole('menu') })

    expect(screen.getByRole('menu')).toBeInTheDocument()
  })

  it('shows a heading above the actions when given', async () => {
    render(
      <ActionMenu
        label='Cuenta'
        trigger={<span>AD</span>}
        heading={<strong>Admin</strong>}
        className='account'
        triggerClassName='bare'
        items={[{ id: 'logout', label: 'Cerrar Sesión' }]}
      />
    )

    await userEvent.click(screen.getByRole('button', { name: 'Cuenta' }))

    expect(screen.getByText('Admin').parentElement).toHaveClass('heading')
    expect(screen.getByRole('menu')).not.toContainElement(screen.getByText('Admin'))
    expect(screen.getByRole('button', { name: 'Cuenta' }).parentElement).toHaveClass('account')
    expect(screen.getByRole('button', { name: 'Cuenta' })).toHaveClass('trigger', 'bare')
  })

  it('toggles closed from the trigger', async () => {
    renderMenu()
    const trigger = screen.getByRole('button', { name: 'Acciones de la empresa' })

    await userEvent.click(trigger)
    await userEvent.click(trigger)

    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
  })
})
