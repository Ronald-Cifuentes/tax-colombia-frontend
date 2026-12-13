import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { installFakeServer, type FakeReply } from '../../testing/http'
import { renderRoute } from '../../testing/routing'
import { NumberingRanges } from './NumberingRanges'

const answer = (result: unknown): FakeReply => ({
  body: {
    ResponseDian: {
      Envelope: { Body: { GetNumberingRangeResponse: { GetNumberingRangeResult: result } } },
    },
  },
})

async function consult(reply: FakeReply, scope: 'invoice' | 'support' = 'invoice'): Promise<void> {
  installFakeServer({ 'POST /admin-api/companies/900/production/numbering-ranges': reply })
  renderRoute(<NumberingRanges nit='900' scope={scope} />, '/p', '/p')
  await userEvent.click(screen.getByRole('button', { name: 'Consultar' }))
}

describe('NumberingRanges', () => {
  it.each(['invoice', 'support'] as const)(
    'lists the authorised %s ranges with a shortcut to create each resolution',
    async scope => {
      await consult(
        answer({
          ResponseList: {
            NumberRangeResponse: {
              Prefix: 'FE',
              ResolutionNumber: '187',
              ResolutionDate: '2024-01-01',
              FromNumber: '1',
              ToNumber: '10',
              ValidDateFrom: '2024-01-01',
              ValidDateTo: '2026-01-01',
              TechnicalKey: 'k',
            },
          },
        }),
        scope
      )

      expect(await screen.findByRole('cell', { name: '1 - 10' })).toBeInTheDocument()
      expect(screen.getByRole('link', { name: 'Crear' })).toHaveAttribute(
        'href',
        expect.stringContaining('/companies/900/configuration/resolutions/create?prefix=FE')
      )
    }
  )

  it.each([
    [answer({ OperationDescription: 'Sin rangos vigentes' }), 'Sin rangos vigentes'],
    [answer({}), 'No se encontraron resoluciones válidas.'],
    [{ body: { error: 'x' } }, 'No se encontraron resoluciones válidas'],
    [{ status: 500, body: {} }, 'Error consultando resoluciones'],
  ])('explains empty or failed consultations %#', async (reply, message) => {
    await consult(reply, 'support')

    expect(await screen.findByText(message)).toBeInTheDocument()
  })

  it('shows progress while consulting', async () => {
    installFakeServer({
      'POST /admin-api/companies/900/production/numbering-ranges': () =>
        new Promise(() => undefined),
    })
    renderRoute(<NumberingRanges nit='900' scope='invoice' />, '/p', '/p')

    await userEvent.click(screen.getByRole('button', { name: 'Consultar' }))

    expect(screen.getByText('Consultando...')).toBeInTheDocument()
  })

  it('previews where to find the ranges in the DIAN portal', async () => {
    installFakeServer({})
    renderRoute(<NumberingRanges nit='900' scope='invoice' />, '/p', '/p')

    await userEvent.click(screen.getByRole('button', { name: 'Vista Previa' }))
    expect(screen.getByRole('dialog', { name: 'Vista previa de Resoluciones' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Cerrar' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})
