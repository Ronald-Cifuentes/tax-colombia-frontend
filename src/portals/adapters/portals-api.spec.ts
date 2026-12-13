import { installFakeServer, lastRequestBody } from '../../testing/http'
import {
  changeCustomerPassword,
  changeOwnerPassword,
  changeSellerPassword,
  checkCustomerAccess,
  checkSellerAccess,
  confirmPasswordRecovery,
  fetchCustomerDocuments,
  fetchOwnerDocuments,
  fetchSellerDocuments,
  fetchSellerReceivedDocuments,
  receiveSellerDocument,
  requestPasswordRecovery,
  sendDocumentByEmail,
  sendPortalEvent,
  signInCustomer,
  signInOwner,
  signInSeller,
} from './portals-api'
import { toWire } from '../../api-client'

const NEW_PASSWORD = crypto.randomUUID()
const OWNER_PASSWORD = crypto.randomUUID()

const ROW = toWire({
  id: 1,
  typeDocumentId: 1,
  typeDocumentName: 'Factura de Venta Nacional',
  dateIssue: '2026-12-11 10:15:30',
  identificationNumber: '900123456',
  customer: '900765432',
  prefix: 'SETP',
  number: 'SETP990000001',
  xml: 'a.xml',
  pdf: 'a.pdf',
  aceptacion: 1,
})

const CHANGE = toWire({ password: NEW_PASSWORD, passwordConfirmation: NEW_PASSWORD })

describe('portals api', () => {
  it('signs in each party', async () => {
    const server = installFakeServer({
      'POST /admin-api/portals/owner/session': { status: 204 },
      'POST /admin-api/portals/sellers/900/session': { status: 204 },
      'POST /admin-api/portals/customers/900/800/session': { status: 204 },
      'GET /admin-api/portals/sellers/900': { status: 204 },
      'GET /admin-api/portals/customers/900/800': { status: 204 },
    })

    await signInOwner(OWNER_PASSWORD)
    expect(lastRequestBody(server)).toEqual({ password: OWNER_PASSWORD })
    await signInSeller('900', 'x')
    await signInCustomer('900', '800', 'y')
    await checkSellerAccess('900')
    await checkCustomerAccess('900', '800')
    expect(server).toHaveBeenCalledTimes(5)
  })

  it('pages the documents of each party with the legacy search', async () => {
    const server = installFakeServer({
      'GET /admin-api/portals/owner/documents': {
        body: toWire({ data: [ROW], currentPage: 2, lastPage: 3 }),
      },
      'GET /admin-api/portals/sellers/900/documents': {
        body: { data: [{ ...ROW, aceptacion: 0 }] },
      },
      'GET /admin-api/portals/customers/900/800/documents': {
        body: { data: [{ ...ROW, aceptacion: undefined }] },
      },
      'GET /admin-api/portals/sellers/900/received-documents': {
        body: toWire({ data: [], currentPage: 1, lastPage: 1, total: 0 }),
      },
    })

    const owner = await fetchOwnerDocuments({ field: '7', value: '900', page: 2 })
    expect(owner).toEqual({
      currentPage: 2,
      lastPage: 3,
      documents: [
        {
          id: 1,
          typeDocumentId: 1,
          typeDocumentName: 'Factura de Venta Nacional',
          dateIssue: '2026-12-11 10:15:30',
          companyNit: '900123456',
          customer: '900765432',
          prefix: 'SETP',
          number: 'SETP990000001',
          xml: 'a.xml',
          pdf: 'a.pdf',
          tacitlyAccepted: true,
        },
      ],
    })
    expect(server.mock.calls[0][0]).toContain('search_field=7&search_value=900&page=2')
    const seller = await fetchSellerDocuments('900', { field: '', value: '', page: 1 })
    expect(seller).toMatchObject({
      currentPage: 1,
      lastPage: 1,
      documents: [{ tacitlyAccepted: false }],
    })
    expect(server.mock.calls[1][0]).not.toContain('search_field')
    expect((await fetchCustomerDocuments('900', '800')).documents[0].tacitlyAccepted).toBe(false)
    await expect(
      fetchSellerReceivedDocuments('900', { field: '', value: '', page: 1 })
    ).resolves.toMatchObject({ documents: [] })
  })

  it('changes passwords and runs the recovery flow', async () => {
    const notice = { body: { title: 'T', message: 'M' } }
    installFakeServer({
      'PUT /admin-api/portals/owner/password': notice,
      'PUT /admin-api/portals/sellers/900/password': notice,
      'PUT /admin-api/portals/customers/900/800/password': notice,
      'POST /admin-api/portals/sellers/900/password-recovery': notice,
      'POST /admin-api/portals/customers/800/password-recovery/abc': notice,
    })

    await expect(changeOwnerPassword(CHANGE)).resolves.toEqual({ title: 'T', message: 'M' })
    await changeSellerPassword('900', CHANGE)
    await changeCustomerPassword('900', '800', CHANGE)
    await requestPasswordRecovery('sellers/900')
    await expect(confirmPasswordRecovery('customers/800', 'abc')).resolves.toEqual({
      title: 'T',
      message: 'M',
    })
  })

  it('posts documents, e-mails and events as form data', async () => {
    const server = installFakeServer({
      'POST /admin-api/portals/sellers/900/received-documents': {
        body: { title: 'T', message: 'cargado' },
      },
      'POST /api/send-email-customer': { body: { success: true, message: 'enviado' } },
      'POST /api/accept-reject-document': { body: { success: true, message: 'ok' } },
    })
    const file = new File(['<xml/>'], 'att.xml')

    await receiveSellerDocument('900', file)
    expect((lastRequestBody(server) as FormData).get('formFileInput')).toBe(file)
    await sendDocumentByEmail({ prefix: 'SETP', number: '1' })
    expect((lastRequestBody(server) as FormData).get('prefix')).toBe('SETP')
    await expect(sendPortalEvent({ eventcode: '1' })).resolves.toEqual({
      success: true,
      message: 'ok',
    })
    expect((lastRequestBody(server) as FormData).get('eventcode')).toBe('1')
  })
})
