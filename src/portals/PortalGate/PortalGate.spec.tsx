import { render, screen } from '@testing-library/react'
import { ApiError } from '../../api-client'
import { PortalGate } from './PortalGate'

function renderGate(check: () => Promise<unknown>): void {
  render(
    <PortalGate
      check={check}
      checkKey={String(Math.random())}
      failureTitle='Error en el ingreso'
      failureMessage='No registrado'
    >
      <p>formulario</p>
    </PortalGate>
  )
}

describe('PortalGate', () => {
  it('shows the content once access is confirmed', async () => {
    renderGate(() => Promise.resolve(null))

    expect(screen.queryByText('formulario')).not.toBeInTheDocument()
    expect(await screen.findByText('formulario')).toBeInTheDocument()
  })

  it('explains why access was refused', async () => {
    renderGate(() =>
      Promise.reject(
        new ApiError(403, {
          title: 'Error en el ingreso para empresas',
          message: 'Esta empresa no tiene habilitada esta opcion',
        } as never)
      )
    )

    expect(
      await screen.findByRole('heading', { name: 'Error en el ingreso para empresas' })
    ).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent(
      'Esta empresa no tiene habilitada esta opcion'
    )
  })

  it('falls back to the default explanation', async () => {
    renderGate(() => Promise.reject(new Error('red')))

    expect(await screen.findByRole('heading', { name: 'Error en el ingreso' })).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('No registrado')
  })
})
