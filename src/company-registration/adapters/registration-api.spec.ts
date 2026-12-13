import { installFakeServer, lastRequestBody } from '../../testing/http'
import { CREDIT_NOTE_RESOLUTION } from '../consts'
import {
  createCompany,
  extractRut,
  findInvoiceResolution,
  saveResolution,
  saveSoftware,
} from './registration-api'
import { toWire } from '../../api-client'

const FORM = toWire({
  nit: '900123456',
  dv: '8',
  businessName: 'ORACLE',
  merchantRegistration: '1',
  phone: '1',
  email: 'a@example.net',
  address: 'x',
  departmentId: '31',
  municipalityId: '820',
  typeDocumentIdentificationId: '6',
  typeLiabilityId: '14',
  typeOrganizationId: '1',
  typeRegimeId: '2',
})

describe('registration api', () => {
  it('uploads the RUT as multipart form data', async () => {
    const server = installFakeServer({
      'POST /admin-api/companies/rut': { body: { success: true, fields: {} } },
    })
    const file = new File(['%PDF'], 'rut.pdf')

    await expect(extractRut(file)).resolves.toEqual({ success: true, fields: {} })
    expect((lastRequestBody(server) as FormData).get('rut')).toBe(file)
  })

  it('creates the company with numeric catalogue identifiers', async () => {
    const server = installFakeServer({
      'POST /api/ubl2.1/config/900123456/8': { body: { success: true, token: 't' } },
    })

    await expect(createCompany(FORM)).resolves.toEqual({ success: true, token: 't' })
    expect(lastRequestBody(server)).toEqual(
      toWire({
        ...FORM,
        generatedToDate: 0,
        departmentId: 31,
        municipalityId: 820,
        typeDocumentIdentificationId: 6,
        typeLiabilityId: 14,
        typeOrganizationId: 1,
        typeRegimeId: 2,
      })
    )
  })

  it('stores software and resolutions with the company token', async () => {
    const server = installFakeServer({
      'PUT /api/ubl2.1/config/software': { body: { success: true } },
      'PUT /api/ubl2.1/config/resolution': { body: { success: true } },
    })

    await saveSoftware('tok', 'id', 'pin')
    expect(lastRequestBody(server)).toEqual({
      id: 'id',
      pin: 'pin',
      idsupportdocument: null,
      pinsupportdocument: null,
    })
    expect(server.mock.calls[0][1]?.headers).toMatchObject({ Authorization: 'Bearer tok' })
    await saveResolution('tok', CREDIT_NOTE_RESOLUTION)
    expect(lastRequestBody(server)).toMatchObject({ prefix: 'NC', from: 1, to: 99999999 })
  })

  it('finds the sales invoice resolution, falling back to the first one', async () => {
    installFakeServer({
      'GET /api/ubl2.1/table/resolutions/1/1': {
        body: {
          resolutions: [
            toWire({ typeDocumentId: '4', prefix: 'NC', resolution: '1' }),
            toWire({ typeDocumentId: 1, prefix: 'SETP', resolution: '187' }),
          ],
        },
      },
      'GET /api/ubl2.1/table/resolutions/2/1': {
        body: { resolutions: [toWire({ typeDocumentId: 4, prefix: 'NC', resolution: null })] },
      },
      'GET /api/ubl2.1/table/resolutions/3/1': { body: {} },
    })

    await expect(findInvoiceResolution('t', '1')).resolves.toEqual({
      prefix: 'SETP',
      resolution: '187',
    })
    await expect(findInvoiceResolution('t', '2')).resolves.toEqual({
      prefix: 'NC',
      resolution: null,
    })
    await expect(findInvoiceResolution('t', '3')).resolves.toBeNull()
  })
})
