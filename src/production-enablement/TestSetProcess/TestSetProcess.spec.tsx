import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { installFakeServer, type FakeRequest } from '../../testing/http'
import { TestSetProcess } from './TestSetProcess'

type Answer = Record<number, { error?: string; zipkey?: string }>

async function run(answers: Answer): Promise<void> {
  installFakeServer({
    'POST /admin-api/companies/900/production/process': (request: FakeRequest) => ({
      body: answers[(request.body as { step: number }).step],
    }),
  })
  render(<TestSetProcess nit='900' />)
  await userEvent.type(screen.getByLabelText('Set de Pruebas DIAN'), 'set-1')
  await userEvent.click(screen.getByRole('button', { name: 'Iniciar Paso a Producción' }))
}

describe('TestSetProcess', () => {
  it('sends the test invoice, checks the zip key and switches to production', async () => {
    await run({ 1: { zipkey: 'z' }, 2: {}, 3: {} })

    expect(await screen.findByText('¡Proceso completado correctamente!')).toHaveAttribute(
      'aria-live',
      'polite'
    )
    expect(screen.getByText('Factura enviada correctamente')).toBeInTheDocument()
    expect(screen.getByText('ZipKey consultado correctamente')).toBeInTheDocument()
    expect(screen.getByText('Ambiente cambiado a producción correctamente')).toBeInTheDocument()
  })

  it.each([
    [{ 1: { error: 'Set inválido' } }, 'Set inválido'],
    [{ 1: { zipkey: 'z' }, 2: { error: 'ZipKey rechazado' } }, 'ZipKey rechazado'],
    [{ 1: { zipkey: 'z' }, 2: {}, 3: { error: 'No cambió' } }, 'No cambió'],
  ])('stops at the failing step %#', async (answers, message) => {
    await run(answers)

    expect(await screen.findByRole('alert')).toHaveTextContent(message)
    expect(screen.getAllByText(message)).toHaveLength(2)
  })

  it('explains unexpected failures', async () => {
    installFakeServer({
      'POST /admin-api/companies/900/production/process': { status: 500, body: {} },
    })
    render(<TestSetProcess nit='900' />)
    await userEvent.type(screen.getByLabelText('Set de Pruebas DIAN'), 'set-1')
    await userEvent.click(screen.getByRole('button', { name: 'Iniciar Paso a Producción' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Error inesperado')
  })
})
