import { RECEIVED_PAYLOAD } from '../../testing/fixtures'
import { installFakeServer, lastRequestBody } from '../../testing/http'
import {
  downloadReceivedFile,
  fetchReceivedDocuments,
  sendEvent,
  toReceivedPage,
} from './events-api'
import { toWire } from '../../api-client'

describe('events api', () => {
  it('maps received documents and their event flags', async () => {
    const server = installFakeServer({
      'GET /admin-api/companies/900/received-documents': {
        body: toWire({
          data: [toWire({ ...RECEIVED_PAYLOAD, total: '119000.50', acuRecibo: 1, aceptacion: 1 })],
          currentPage: 1,
          lastPage: 1,
          total: 1,
        }),
      },
    })

    const page = await fetchReceivedDocuments('900', {
      field: 'number',
      term: 'FE',
      to: '',
      page: 2,
    })

    expect(server.mock.calls[0][0]).toContain('search_field=number&search=FE&page=2')
    expect(page.documents[0]).toMatchObject({
      total: 119000.5,
      acknowledged: true,
      goodsReceived: false,
      accepted: true,
      rejected: false,
      sellerDv: '6',
    })
    expect(toReceivedPage(toWire({ data: [], currentPage: 1, lastPage: 1, total: 0 }))).toEqual({
      documents: [],
      currentPage: 1,
      lastPage: 1,
      total: 0,
    })
  })

  it('sends events with the optional rejection reason', async () => {
    const server = installFakeServer({
      'POST /api/accept-reject-document': { body: { success: true, message: 'ok' } },
    })
    const [document] = toReceivedPage(
      toWire({ data: [RECEIVED_PAYLOAD], currentPage: 1, lastPage: 1, total: 1 })
    ).documents

    await sendEvent({ document, customerNit: '900123456', eventCode: 1 })
    expect(Object.fromEntries(lastRequestBody(server) as FormData)).toEqual(
      toWire({
        companyIdnumber: '900765432',
        companyDv: '6',
        companyName: 'CLIENTE DEMO S.A.S.',
        customerIdnumber: '900123456',
        prefix: 'FEPV',
        docnumber: 'FEPV1234',
        issuedate: '2026-12-10 09:30:00',
        cufe: 'cufe-1',
        eventcode: '1',
      })
    )
    await sendEvent({ document, customerNit: '900123456', eventCode: 2, rejectionId: '3' })
    expect((lastRequestBody(server) as FormData).get('rejection_id')).toBe('3')
  })

  it('downloads received files', async () => {
    installFakeServer({
      'GET /api/receivedfile/900/a.pdf': { body: new Blob(['%PDF'], { type: 'application/pdf' }) },
    })

    await expect(downloadReceivedFile('900', 'a.pdf')).resolves.toMatchObject({
      contentType: 'application/pdf',
    })
  })
})
