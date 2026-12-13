import { render, screen, type RenderResult } from '@testing-library/react'
import { COMPANY_PROFILE } from '../../testing/fixtures'
import { installFakeServer } from '../../testing/http'
import type { DocumentDialog } from '../DocumentsList/types'
import type { IssuedDocument } from '../types'
import { DocumentDialogs } from './DocumentDialogs'

const DOCUMENT = {
  id: 1,
  prefix: 'SETP',
  number: '1',
  cufe: 'c',
  requestApi: null,
  dateIssue: '2026-12-11',
} as IssuedDocument

function renderDialog(dialog: DocumentDialog | null): RenderResult {
  installFakeServer({ 'GET /admin-api/companies/900123456/documents/c/xml': { body: {} } })
  return render(
    <DocumentDialogs
      dialog={dialog}
      company={COMPANY_PROFILE}
      documents={[DOCUMENT]}
      creditResolutions={[]}
      onClose={jest.fn()}
      onChanged={jest.fn()}
    />
  )
}

describe('DocumentDialogs', () => {
  it.each([
    [{ kind: 'response', content: { a: 1 } }, 'Respuesta dada por el API'],
    [{ kind: 'cufe', cufe: 'c' }, 'CUFE del documento'],
    [{ kind: 'state', documentId: 1 }, 'Cambio de Estado'],
    [{ kind: 'credit-note', documentId: 1 }, 'Seleccionar Resolución para Nota de Crédito'],
    [{ kind: 'bulk' }, 'Subida Masiva de Facturas'],
  ] as [DocumentDialog, string][])('opens the %o dialog', (dialog, title) => {
    renderDialog(dialog)

    expect(screen.getByRole('dialog', { name: new RegExp(title) })).toBeInTheDocument()
  })

  it('opens the XML query', async () => {
    renderDialog({ kind: 'xml', cufe: 'c' })

    expect(await screen.findByRole('dialog', { name: 'Consulta de CUFE' })).toBeInTheDocument()
  })

  it('renders nothing without dialog or document', () => {
    const { container, rerender } = renderDialog(null)
    expect(container).toBeEmptyDOMElement()

    rerender(
      <DocumentDialogs
        dialog={{ kind: 'credit-note', documentId: 9 }}
        company={COMPANY_PROFILE}
        documents={[]}
        creditResolutions={[]}
        onClose={jest.fn()}
        onChanged={jest.fn()}
      />
    )
    expect(container).toBeEmptyDOMElement()
  })
})
