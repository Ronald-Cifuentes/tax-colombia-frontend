import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { PortalDocumentsTable } from './PortalDocumentsTable'

const DOCUMENT = {
  id: 1,
  typeDocumentId: 1,
  typeDocumentName: 'Factura de Venta Nacional',
  dateIssue: '2026-12-11 10:15:30',
  companyNit: '900123456',
  customer: '900765432',
  prefix: 'SETP',
  number: '990000001',
  xml: 'a.xml',
  pdf: 'a.pdf',
  tacitlyAccepted: false,
}

describe('PortalDocumentsTable', () => {
  it('lists every company with download links for the owner', async () => {
    const onSend = jest.fn()
    render(<PortalDocumentsTable documents={[DOCUMENT]} columns='owner' onSend={onSend} />)

    expect(screen.getByRole('columnheader', { name: 'Nit Empresa' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Descargar XML SETP990000001' })).toHaveAttribute(
      'href',
      '/api/download/900123456/a.xml'
    )
    expect(screen.getByRole('link', { name: 'Descargar ZipAtt SETP990000001' })).toHaveAttribute(
      'href',
      '/api/download/900123456/ZipAttachm-SETP990000001.xml'
    )
    await userEvent.click(
      screen.getByRole('button', { name: 'Enviar por correo el documento SETP990000001' })
    )
    expect(onSend).toHaveBeenCalledWith(DOCUMENT)
  })

  it('lets the seller register a tacit acceptance of pending invoices', async () => {
    const onTacitAccept = jest.fn()
    render(
      <PortalDocumentsTable
        documents={[
          DOCUMENT,
          { ...DOCUMENT, id: 2, tacitlyAccepted: true },
          { ...DOCUMENT, id: 3, typeDocumentId: 4 },
        ]}
        columns='seller'
        companyNit='800'
        onSend={jest.fn()}
        onTacitAccept={onTacitAccept}
      />
    )

    expect(screen.queryByRole('columnheader', { name: 'Nit Empresa' })).not.toBeInTheDocument()
    expect(screen.getByLabelText('Aceptación tácita registrada')).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: 'Aceptacion Tacita' })).toHaveLength(1)
    await userEvent.click(screen.getByRole('button', { name: 'Aceptacion Tacita' }))
    expect(onTacitAccept).toHaveBeenCalledWith(DOCUMENT)
    expect(screen.getAllByRole('link', { name: /Descargar XML/ })[0]).toHaveAttribute(
      'href',
      '/api/download/800/a.xml'
    )
  })

  it('shows the acquirer columns and ignores tacit acceptance without handler', async () => {
    render(
      <PortalDocumentsTable
        documents={[DOCUMENT]}
        columns='customer'
        companyNit='800'
        onSend={jest.fn()}
      />
    )

    expect(screen.getByRole('columnheader', { name: 'Número' })).toBeInTheDocument()
    expect(screen.queryByRole('columnheader', { name: 'ID Cliente' })).not.toBeInTheDocument()
  })

  it('tolerates a seller table without tacit handler', async () => {
    render(<PortalDocumentsTable documents={[DOCUMENT]} columns='seller' onSend={jest.fn()} />)

    await userEvent.click(screen.getByRole('button', { name: 'Aceptacion Tacita' }))
    expect(screen.getByRole('table')).toBeInTheDocument()
  })
})
