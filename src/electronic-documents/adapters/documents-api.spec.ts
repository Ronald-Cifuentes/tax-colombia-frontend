import { DOCUMENT_PAYLOAD } from '../../testing/fixtures'
import { installFakeServer, lastRequestBody } from '../../testing/http'
import {
  confirmDocumentState,
  fetchCompanyDocuments,
  fetchDocumentRecords,
  fetchDocumentXml,
  nextConsecutive,
  sendCreditNote,
  sendInvoice,
} from './documents-api'
import { toWire } from '../../api-client'

describe('documents api', () => {
  it('pages the issued documents of a scope', async () => {
    const server = installFakeServer({
      'GET /admin-api/companies/900/documents': {
        body: toWire({
          data: [
            DOCUMENT_PAYLOAD,
            toWire({
              ...DOCUMENT_PAYLOAD,
              id: 2,
              prefix: null,
              stateDocumentId: null,
              client: { name: null },
            }),
            { ...DOCUMENT_PAYLOAD, id: 3, client: null },
          ],
          currentPage: 1,
          lastPage: 3,
          total: 21,
        }),
      },
    })

    const page = await fetchCompanyDocuments('900', 'invoice', {
      field: 'number',
      term: '9',
      to: '',
      page: 1,
    })

    expect(server.mock.calls[0][0]).toContain('scope=invoice&search_field=number&search=9&page=1')
    expect(page).toMatchObject({ currentPage: 1, lastPage: 3, total: 21 })
    expect(page.documents[0]).toMatchObject({
      companyNit: '900123456',
      prefix: 'SETP',
      isValid: true,
      typeDocumentId: 1,
      client: {
        name: 'CLIENTE DEMO S.A.S.',
        identificationNumber: '900765432',
        dv: '6',
        documentTypeName: 'NIT',
      },
      totalTax: 19950,
    })
    expect(page.documents[1]).toMatchObject({
      prefix: '',
      isValid: false,
      client: { name: null, identificationNumber: null, dv: null, documentTypeName: null },
    })
    expect(page.documents[2].client).toBeNull()
  })

  it('reads XML, confirms states and lists the legacy records', async () => {
    installFakeServer({
      'GET /admin-api/companies/900/documents/cufe/xml': { body: { ok: 1 } },
      'POST /admin-api/documents/5/state': { body: { success: true } },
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

    await expect(fetchDocumentXml('900', 'cufe')).resolves.toEqual({ ok: 1 })
    await expect(confirmDocumentState(5)).resolves.toEqual({ success: true })
    await expect(fetchDocumentRecords()).resolves.toEqual([
      {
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
      },
    ])
  })

  it('calls the issuing API with the company token', async () => {
    const server = installFakeServer({
      'POST /api/ubl2.1/next-consecutive': { body: { number: 8 } },
      'POST /api/ubl2.1/credit-note': { body: { message: 'nc' } },
      'POST /api/ubl2.1/invoice': { body: { message: 'fe' } },
    })

    await expect(nextConsecutive('tok', 4, 'NC')).resolves.toEqual({ number: 8 })
    expect(lastRequestBody(server)).toEqual(toWire({ typeDocumentId: 4, prefix: 'NC' }))
    await expect(sendCreditNote('tok', { a: 1 })).resolves.toEqual({ message: 'nc' })
    await expect(sendInvoice('tok', { b: 1 })).resolves.toEqual({ message: 'fe' })
    expect(server.mock.calls[2][1]?.headers).toMatchObject({ Authorization: 'Bearer tok' })
  })
})
