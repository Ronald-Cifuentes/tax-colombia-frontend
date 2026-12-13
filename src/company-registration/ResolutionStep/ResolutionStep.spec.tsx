import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { notices } from '../../notifications'
import { installFakeServer, type FakeRoute, type FakeServer } from '../../testing/http'
import type { ExistingResolution } from '../types'
import { ResolutionStep } from './ResolutionStep'

const texts = (): string[] => notices.value.map(notice => notice.text)

function renderStep(
  route: FakeRoute,
  existing: ExistingResolution | null = null
): { server: FakeServer; onSkip: jest.Mock; onContinue: jest.Mock; onFinish: jest.Mock } {
  const handlers = { onSkip: jest.fn(), onContinue: jest.fn(), onFinish: jest.fn() }
  const server = installFakeServer({ 'PUT /api/ubl2.1/config/resolution': route })
  render(<ResolutionStep token='tok' existing={existing} {...handlers} />)
  return { ...handlers, server }
}

describe('ResolutionStep', () => {
  beforeEach(() => {
    notices.value = []
  })

  it('offers to skip when the company already has an invoice resolution', async () => {
    const { onSkip } = renderStep(
      { body: { success: true } },
      { prefix: 'SETP', resolution: '187' }
    )

    expect(
      screen.getByText('Esta empresa ya tiene una resolución de factura registrada.')
    ).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Omitir este paso →' }))

    expect(onSkip).toHaveBeenCalled()
  })

  it('saves the habilitation defaults and the credit note resolution, then continues', async () => {
    const { onContinue, server } = renderStep(request => ({
      body: {
        success: true,
        message:
          (request.body as { prefix: string }).prefix === 'NC' ? 'nc' : 'Resolución guardada',
      },
    }))
    expect(screen.getByText(/Valores por defecto de la DIAN/)).toBeInTheDocument()

    await userEvent.clear(screen.getByLabelText('Prefijo NC'))
    await userEvent.type(screen.getByLabelText('Prefijo NC'), 'NCX')
    await userEvent.click(screen.getByRole('button', { name: 'Siguiente (factura JSON opcional)' }))

    await waitFor(() =>
      expect(onContinue).toHaveBeenCalledWith(expect.objectContaining({ prefix: 'SETP' }))
    )
    await waitFor(() =>
      expect(texts()).toEqual([
        'Resolución guardada',
        'Resolución de Nota Crédito (prefijo NCX) creada.',
      ])
    )
    expect(server).toHaveBeenCalledTimes(2)
  })

  it('finishes after storing the credit note resolution', async () => {
    const { onFinish } = renderStep({ body: { success: true, message: 'ok' } })

    await userEvent.click(screen.getByRole('button', { name: 'Terminar' }))

    await waitFor(() => expect(onFinish).toHaveBeenCalled())
    expect(texts()).toEqual(['ok', 'Resolución de Nota Crédito (prefijo NC) creada.'])
  })

  it('skips the credit note resolution when unchecked', async () => {
    const { onFinish, server } = renderStep({ body: { success: true } })

    await userEvent.click(screen.getByRole('checkbox'))
    expect(screen.queryByLabelText('Prefijo NC')).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Terminar' }))

    await waitFor(() => expect(onFinish).toHaveBeenCalled())
    expect(server).toHaveBeenCalledTimes(1)
  })

  it('warns when the credit note resolution cannot be stored', async () => {
    renderStep(request =>
      (request.body as { prefix: string }).prefix === 'NC'
        ? { status: 422, body: { errors: { prefix: ['Prefijo repetido'] } } }
        : { body: { success: true, message: 'ok' } }
    )

    await userEvent.click(screen.getByRole('button', { name: 'Terminar' }))

    await waitFor(() =>
      expect(texts()).toContain(
        'No se pudo crear la resolución de Nota Crédito: Prefijo repetido. Puede registrarla luego vía PUT /api/ubl2.1/config/resolution.'
      )
    )
    installFakeServer({
      'PUT /api/ubl2.1/config/resolution': request =>
        (request.body as { prefix: string }).prefix === 'NC'
          ? { status: 500, body: {} }
          : { body: { success: true } },
    })
    notices.value = []
    await userEvent.click(screen.getByRole('button', { name: 'Terminar' }))
    await waitFor(() =>
      expect(texts()).toContain(
        'No se pudo crear la resolución de Nota Crédito. Puede registrarla luego vía PUT /api/ubl2.1/config/resolution.'
      )
    )
  })

  it('validates locally before calling DIAN configuration', async () => {
    const { server } = renderStep({ body: { success: true } })

    const [to] = screen.getAllByLabelText('Rango Final (hasta)')
    await userEvent.clear(to)
    await userEvent.type(to, '1')
    await userEvent.click(screen.getByRole('button', { name: 'Siguiente (factura JSON opcional)' }))

    expect(screen.getByText('El rango final debe ser mayor al rango inicial.')).toBeInTheDocument()
    expect(texts()).toEqual(['El rango final debe ser mayor al rango inicial.'])
    expect(server).not.toHaveBeenCalled()
  })

  it.each([
    [{ body: { success: false, message: 'Duplicada' } }, 'Duplicada'],
    [{ body: { success: false } }, 'Error al guardar la resolución.'],
    [{ status: 422, body: { errors: { prefix: ['Prefijo inválido'] } } }, 'Prefijo inválido'],
    [{ status: 500, body: {} }, 'Error inesperado al guardar la resolución.'],
  ])('reports the outcome %#', async (reply, message) => {
    renderStep(reply)

    await userEvent.click(screen.getByRole('button', { name: 'Siguiente (factura JSON opcional)' }))

    await waitFor(() => expect(texts()).toEqual([message]))
  })

  it('reports a success without message', async () => {
    const { onContinue } = renderStep(request =>
      (request.body as { prefix: string }).prefix === 'NC'
        ? { body: {} }
        : { body: { success: true } }
    )

    await userEvent.click(screen.getByRole('button', { name: 'Siguiente (factura JSON opcional)' }))

    await waitFor(() => expect(onContinue).toHaveBeenCalled())
    expect(texts()[0]).toBe('')
  })
})
