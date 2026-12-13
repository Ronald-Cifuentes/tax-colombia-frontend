import { render, screen } from '@testing-library/react'
import { installFakeServer } from '../../testing/http'
import { DocumentRecordsPage } from './DocumentRecordsPage'
import { toWire } from '../../api-client'

describe('DocumentRecordsPage', () => {
  it('lists the records with pinned download links', async () => {
    installFakeServer({
      'GET /admin-api/documents/records': {
        body: {
          data: [
            toWire({
              key: 1,
              number: 'SETP1',
              client: 'C',
              currency: 'COP',
              date: 'd',
              sale: '1',
              totalDiscount: '0',
              totalTax: '1',
              subtotal: '1',
              total: '2',
              xml: 'a.xml',
              pdf: 'a.pdf',
            }),
          ],
        },
      },
    })

    render(<DocumentRecordsPage />)

    expect(await screen.findByRole('link', { name: 'XML SETP1' })).toHaveAttribute(
      'href',
      '/admin-api/documents/download/xml/a.xml'
    )
    expect(screen.getByRole('link', { name: 'PDF SETP1' })).toHaveAttribute(
      'href',
      '/admin-api/documents/download/pdf/a.pdf'
    )
  })

  it('shows the empty state when the records fail like the original', async () => {
    installFakeServer({ 'GET /admin-api/documents/records': { status: 500, body: {} } })

    render(<DocumentRecordsPage />)

    expect(await screen.findByText('Sin Datos')).toBeInTheDocument()
  })
})
