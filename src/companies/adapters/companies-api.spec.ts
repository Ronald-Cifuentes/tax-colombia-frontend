import { COMPANY_PROFILE, PROFILE_PAYLOAD } from '../../testing/fixtures'
import { installFakeServer, lastRequestBody } from '../../testing/http'
import {
  fetchCompanyDirectory,
  fetchCompanyProfile,
  fetchCompanyRecords,
  updateCompany,
  uploadCertificate,
  uploadLogo,
} from './companies-api'
import { toWire } from '../../api-client'

const API_TOKEN = crypto.randomUUID()
const CERTIFICATE_PASSWORD = crypto.randomUUID()
const RECORD_TOKEN = crypto.randomUUID()
const OTHER_RECORD_TOKEN = crypto.randomUUID()

const COMPANY = toWire({
  id: 1,
  identificationNumber: '900123456',
  dv: '8',
  totalDocuments: 1,
  user: toWire({ name: 'ORACLE TEST SAS', email: 'oracle@example.com', apiToken: API_TOKEN }),
  typeDocumentIdentificationId: 6,
  typeRegimeId: 1,
  typeLiabilityId: 14,
  municipalityId: 820,
  merchantRegistration: '0000000-00',
  address: 'CALLE 1',
  phone: '300',
  certificate: toWire({ name: 'firma.p12', expirationDate: '2027-01-01' }),
})

describe('companies api', () => {
  it('reads the directory with certificate details', async () => {
    installFakeServer({
      'GET /admin-api/companies': {
        body: toWire({
          canCreateCompanies: false,
          companies: [COMPANY, { ...COMPANY, id: 2, certificate: null }],
        }),
      },
    })

    const directory = await fetchCompanyDirectory()

    expect(directory.canCreateCompanies).toBe(false)
    expect(directory.companies[0]).toMatchObject({
      userName: 'ORACLE TEST SAS',
      apiToken: API_TOKEN,
      certificate: { name: 'firma.p12', expiresOn: '2027-01-01' },
    })
    expect(directory.companies[1].certificate).toBeNull()
  })

  it('updates companies, logos and certificates', async () => {
    const server = installFakeServer({
      'PUT /admin-api/companies/1': { body: { message: 'ok' } },
      'PUT /api/ubl2.1/config/logo': { body: { success: true } },
      'PUT /api/ubl2.1/config/certificate': { body: { success: true } },
    })

    await updateCompany(1, toWire({ identificationNumber: '900123456' }) as never)
    expect(lastRequestBody(server)).toEqual(toWire({ identificationNumber: '900123456' }))
    await uploadLogo(API_TOKEN, 'b64')
    expect(lastRequestBody(server)).toEqual({ logo: 'b64' })
    await uploadCertificate(API_TOKEN, 'cert', CERTIFICATE_PASSWORD)
    expect(lastRequestBody(server)).toEqual({ certificate: 'cert', password: CERTIFICATE_PASSWORD })
  })

  it('lists the records skipping users without company', async () => {
    installFakeServer({
      'GET /admin-api/companies/records': {
        body: {
          data: [
            toWire({
              key: 1,
              identificationNumber: 900123456,
              name: 'ORACLE',
              email: 'o@example.org',
              createdAt: '2026-12-11',
              token: RECORD_TOKEN,
            }),
            toWire({
              key: 2,
              identificationNumber: null,
              name: 'Admin',
              email: 'a@example.org',
              createdAt: '2026-12-11',
              token: OTHER_RECORD_TOKEN,
            }),
          ],
        },
      },
    })

    await expect(fetchCompanyRecords()).resolves.toEqual([
      {
        key: 1,
        identificationNumber: '900123456',
        name: 'ORACLE',
        email: 'o@example.org',
        createdAt: '2026-12-11',
        token: RECORD_TOKEN,
      },
    ])
  })

  it('reads the company profile per document family', async () => {
    installFakeServer({ 'GET /admin-api/companies/900123456': { body: PROFILE_PAYLOAD } })

    const profile = await fetchCompanyProfile('900123456')

    expect(profile).toMatchObject({ name: 'ORACLE TEST SAS', apiToken: COMPANY_PROFILE.apiToken })
    expect(profile.environments.invoice).toEqual({
      environmentId: 2,
      softwareUrl: 'https://vpfe-hab.dian.gov.co/WcfDianCustomerServices.svc',
      software: { identifier: 'sw-1', pin: COMPANY_PROFILE.environments.invoice.software?.pin },
    })
  })
})
