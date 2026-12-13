import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { COMPANY_PROFILE } from '../../testing/fixtures'
import { DocumentsHeader } from './DocumentsHeader'

describe('DocumentsHeader', () => {
  it('offers the bulk upload for invoices', async () => {
    const onBulkUpload = jest.fn()
    render(
      <DocumentsHeader company={COMPANY_PROFILE} scope='invoice' onBulkUpload={onBulkUpload} />
    )

    expect(screen.getByRole('heading', { name: 'ORACLE TEST SAS - 900123456' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Subida Masiva' }))
    expect(onBulkUpload).toHaveBeenCalled()
  })

  it('shows one badge per family in the combined list', () => {
    render(<DocumentsHeader company={COMPANY_PROFILE} scope='all' onBulkUpload={jest.fn()} />)

    expect(screen.getByText(/Facturas/)).toBeInTheDocument()
    expect(screen.getByText(/Soporte/)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Subida Masiva' })).not.toBeInTheDocument()
  })
})
