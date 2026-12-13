import { render, screen } from '@testing-library/react'
import { installFakeServer } from '../../testing/http'
import { XmlQueryModal } from './XmlQueryModal'

describe('XmlQueryModal', () => {
  it('shows the DIAN answer for the CUFE', async () => {
    installFakeServer({
      'GET /admin-api/companies/900/documents/c1/xml': { body: { StatusCode: '00' } },
    })

    render(<XmlQueryModal nit='900' cufe='c1' onClose={jest.fn()} />)

    expect(await screen.findByRole('dialog', { name: 'Consulta de CUFE' })).toHaveTextContent(
      '"StatusCode": "00"'
    )
  })

  it('explains failed queries', async () => {
    installFakeServer({
      'GET /admin-api/companies/900/documents/c2/xml': { status: 500, body: { message: 'Caído' } },
    })

    render(<XmlQueryModal nit='900' cufe='c2' onClose={jest.fn()} />)

    expect(await screen.findByText('Ocurrió un error: 500 Caído')).toBeInTheDocument()
  })

  it('explains network failures', async () => {
    installFakeServer({})
    globalThis.fetch = jest.fn().mockRejectedValue('offline')

    render(<XmlQueryModal nit='900' cufe='c3' onClose={jest.fn()} />)

    expect(await screen.findByText('Ocurrió un error: 0')).toBeInTheDocument()
  })
})
