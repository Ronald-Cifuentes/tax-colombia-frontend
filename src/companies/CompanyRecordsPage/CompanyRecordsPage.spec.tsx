import { render, screen } from '@testing-library/react'
import { installFakeServer } from '../../testing/http'
import { CompanyRecordsPage } from './CompanyRecordsPage'
import { toWire } from '../../api-client'

describe('CompanyRecordsPage', () => {
  it('lists the users that own a company', async () => {
    installFakeServer({
      'GET /admin-api/companies/records': {
        body: {
          data: [
            toWire({
              key: 1,
              id: 1,
              identificationNumber: null,
              name: 'Admin',
              email: 'a@example.net',
              createdAt: '2026-12-11 10:00:00',
              token: 'x',
            }),
            toWire({
              key: 2,
              id: 2,
              identificationNumber: '900123456',
              name: 'ORACLE TEST SAS',
              email: 'oracle@example.com',
              createdAt: '2026-12-11 11:35:43',
              token: 'tok',
            }),
          ],
        },
      },
    })
    render(<CompanyRecordsPage />)

    expect(await screen.findByRole('cell', { name: 'ORACLE TEST SAS' })).toBeInTheDocument()
    expect(screen.queryByRole('cell', { name: 'Admin' })).not.toBeInTheDocument()
    expect(screen.getByText('Lista de Empresa')).toBeInTheDocument()
  })

  it('shows an empty list when the records cannot be loaded', async () => {
    installFakeServer({ 'GET /admin-api/companies/records': { status: 500, body: {} } })
    render(<CompanyRecordsPage />)

    expect(await screen.findByText('Sin Datos')).toBeInTheDocument()
  })
})
