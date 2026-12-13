import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {
  COMPANY_PROFILE,
  DOCUMENT_PAYLOAD,
  RESOLUTION_PAYLOAD,
  TYPE_DOCUMENTS,
} from '../../testing/fixtures'
import { installFakeServer, type FakeRoute, type FakeServer } from '../../testing/http'
import { currentPath, renderRoute, type RoutedRender } from '../../testing/routing'
import type { DocumentListScope } from '../types'
import { DocumentsList } from './DocumentsList'
import { toWire } from '../../api-client'

const ACCEPTED = {
  Envelope: {
    Body: { SendBillSyncResponse: { SendBillSyncResult: { IsValid: 'true', StatusCode: '00' } } },
  },
}

const DOCUMENTS = [
  toWire({ ...DOCUMENT_PAYLOAD, responseDian: ACCEPTED }),
  toWire({
    ...DOCUMENT_PAYLOAD,
    id: 2,
    number: '2',
    ambientId: 1,
    stateDocumentId: null,
    cufe: null,
    client: null,
    typeDocument: { id: 4, name: 'Nota Crédito' },
  }),
]

function renderList(
  scope: DocumentListScope,
  routes: Record<string, FakeRoute> = {},
  path = '/list'
): RoutedRender & { server: FakeServer } {
  const server = installFakeServer({
    'GET /admin-api/companies/900123456/documents': {
      body: toWire({ data: DOCUMENTS, currentPage: 1, lastPage: 2, total: 2 }),
    },
    'GET /admin-api/catalogs': { body: toWire({ typeDocuments: TYPE_DOCUMENTS }) },
    'GET /admin-api/companies/900123456/resolutions': {
      body: toWire({
        data: [toWire({ ...RESOLUTION_PAYLOAD, typeDocumentId: 4, prefix: 'NC' })],
        currentPage: 1,
        lastPage: 1,
      }),
    },
    ...routes,
  })
  const rendered = renderRoute(
    <DocumentsList company={COMPANY_PROFILE} scope={scope} />,
    path,
    '/list'
  )
  return { ...rendered, server }
}

describe('DocumentsList', () => {
  it('lists the issued documents with their DIAN actions', async () => {
    renderList('invoice')

    const rows = await screen.findAllByRole('row')
    const [first, second] = rows.slice(1)
    expect(within(first).getByRole('button', { name: 'Respuesta DIAN' })).toBeInTheDocument()
    expect(within(first).getByRole('link', { name: 'XML' })).toHaveAttribute(
      'href',
      '/api/view/900123456/FES-SETP990000204.xml'
    )
    expect(first).toHaveTextContent('CLIENTE DEMO S.A.S.NIT 900765432-6')
    expect(within(first).getByRole('cell', { name: '114950' })).toBeInTheDocument()
    expect(within(first).getByRole('button', { name: 'Nota de crédito' })).toBeInTheDocument()
    expect(within(second).getByText('Producción')).toBeInTheDocument()
    expect(second).toHaveTextContent('Sin nombre sin identificación-')
    expect(within(second).getByRole('button', { name: 'ESTADO' })).toBeInTheDocument()
    expect(within(second).queryByRole('button', { name: 'Ver CUFE' })).not.toBeInTheDocument()
  })

  it('opens each dialog from its button', async () => {
    renderList('invoice', {
      'GET /admin-api/companies/900123456/documents/cufe-204/xml': { body: {} },
    })
    const first = (await screen.findAllByRole('row'))[1]

    const open = async (name: string, title: string | RegExp): Promise<void> => {
      await userEvent.click(within(first).getByRole('button', { name }))
      const dialog = await screen.findByRole('dialog', { name: title })
      await userEvent.click(within(dialog).getAllByRole('button', { name: /Cerrar|Cancelar/ })[0])
      await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    }

    await open('Respuesta DIAN', 'Respuesta dada por el API')
    await open('Ver CUFE', 'CUFE del documento')
    await open('Consultar Xml', 'Consulta de CUFE')
    await open('Nota de crédito', /Seleccionar Resolución/)
    await userEvent.click(screen.getByRole('button', { name: 'ESTADO' }))
    expect(screen.getByRole('dialog', { name: 'Cambio de Estado' })).toBeInTheDocument()
    await userEvent.click(
      within(screen.getByRole('dialog')).getAllByRole('button', { name: 'Cerrar' })[0]
    )
    await userEvent.click(screen.getByRole('button', { name: 'Subida Masiva' }))
    expect(screen.getByRole('dialog', { name: /Subida Masiva de Facturas/ })).toBeInTheDocument()
  })

  it('searches, clears and pages through the address', async () => {
    const { location } = renderList('support')
    await screen.findAllByRole('row')

    await userEvent.type(screen.getByLabelText('Valor a buscar'), 'SETP')
    await userEvent.click(screen.getByRole('button', { name: 'Buscar' }))
    expect(currentPath(location)).toBe('/list?support_search_field=number&support_search=SETP')
    await userEvent.click(await screen.findByRole('button', { name: /Limpiar/ }))
    expect(currentPath(location)).toBe('/list?support_search_field=number')
    await userEvent.click(await screen.findByRole('button', { name: '2' }))
    expect(currentPath(location)).toBe('/list?support_search_field=number&support_page=2')
  })

  it.each([
    [
      'invoice',
      '',
      'No hay facturas electrónicas generadas para esta empresa. Configura y empieza a crear facturas.',
    ],
    [
      'all',
      '?search_field=state&search=si',
      'No se encontraron documentos que coincidan con "Sí" en el campo Válido.',
    ],
    [
      'all',
      '?search_field=date&search=2026-01-01&search_to=2026-02-01',
      'No se encontraron documentos que coincidan con "2026-01-01 a 2026-02-01" en el campo Fecha.',
    ],
    [
      'all',
      '?search_field=date&search_to=2026-02-01',
      'No se encontraron documentos que coincidan con "2026-02-01" en el campo Fecha.',
    ],
    [
      'all',
      '?search_field=unknown&search=x',
      'No se encontraron documentos que coincidan con "x" en el campo unknown.',
    ],
  ] as [DocumentListScope, string, string][])(
    'explains empty %s results',
    async (scope, query, message) => {
      renderList(
        scope,
        {
          'GET /admin-api/companies/900123456/documents': {
            body: toWire({ data: [], currentPage: 1, lastPage: 1, total: 0 }),
          },
          'GET /admin-api/catalogs': { status: 500, body: {} },
          'GET /admin-api/companies/900123456/resolutions': { status: 500, body: {} },
        },
        `/list${query}`
      )

      expect(await screen.findByText(message)).toBeInTheDocument()
    }
  )
})
