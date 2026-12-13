import type { CompanyProfile } from '../companies'
import { toWire } from '../api-client'

const COMPANY_TOKEN = crypto.randomUUID()
const SOFTWARE_PIN = crypto.randomUUID()
const HABILITATION_URL = 'https://vpfe-hab.dian.gov.co/WcfDianCustomerServices.svc'

export const PRODUCTION_URL = 'https://vpfe.dian.gov.co/WcfDianCustomerServices.svc'

export const PROFILE_PAYLOAD = toWire({
  id: 1,
  identificationNumber: '900123456',
  dv: '8',
  name: 'ORACLE TEST SAS',
  email: 'oracle@example.com',
  apiToken: COMPANY_TOKEN,
  environments: {
    invoice: toWire({
      environmentId: 2,
      softwareUrl: HABILITATION_URL,
      software: { identifier: 'sw-1', pin: SOFTWARE_PIN },
    }),
    support: toWire({ environmentId: 2, softwareUrl: HABILITATION_URL, software: null }),
    event: toWire({ environmentId: 1, softwareUrl: PRODUCTION_URL, software: null }),
  },
})

export const COMPANY_PROFILE: CompanyProfile = {
  id: 1,
  identificationNumber: '900123456',
  dv: '8',
  name: 'ORACLE TEST SAS',
  email: 'oracle@example.com',
  apiToken: COMPANY_TOKEN,
  environments: {
    invoice: {
      environmentId: 2,
      softwareUrl: HABILITATION_URL,
      software: { identifier: 'sw-1', pin: SOFTWARE_PIN },
    },
    support: { environmentId: 2, softwareUrl: HABILITATION_URL, software: null },
    event: { environmentId: 1, softwareUrl: PRODUCTION_URL, software: null },
  },
}

export const TYPE_DOCUMENTS = [
  { id: 1, name: 'Factura de Venta Nacional', code: '01' },
  { id: 4, name: 'Nota Crédito', code: '91' },
  { id: 11, name: 'Documento Soporte Electrónico', code: '05' },
]

export const RESOLUTION_PAYLOAD = toWire({
  id: 7,
  typeDocumentId: 1,
  typeDocument: { name: 'Factura de Venta Nacional', code: '01' },
  prefix: 'SETP',
  resolution: '18760000001',
  resolutionDate: '2019-01-19',
  technicalKey: 'fc8eac422eba16e22ffd8c6f94b3f40a6e38162c',
  from: 990000000,
  to: 995000000,
  dateFrom: '2019-01-19',
  dateTo: '2030-01-19',
  typeEnvironmentId: 2,
})

export const DOCUMENT_PAYLOAD = toWire({
  id: 300,
  identificationNumber: '900123456',
  prefix: 'SETP',
  number: '990000204',
  dateIssue: '2026-12-11 12:37:50',
  ambientId: 2,
  stateDocumentId: 1,
  typeDocument: { id: 1, name: 'Factura de Venta Nacional' },
  client: toWire({
    name: 'CLIENTE DEMO S.A.S.',
    identificationNumber: '900765432',
    dv: '6',
    typeDocumentIdentificationName: 'NIT',
  }),
  totalTax: 19950,
  subtotal: 105000,
  total: 114950,
  xml: 'FES-SETP990000204.xml',
  pdf: 'FES-SETP990000204.pdf',
  cufe: 'cufe-204',
  responseDian: null,
  requestApi: null,
})

export const RECEIVED_PAYLOAD = toWire({
  id: 1,
  typeDocumentId: 1,
  typeDocumentName: 'Factura de Venta Nacional',
  dateIssue: '2026-12-10 09:30:00',
  identificationNumber: '900765432',
  dv: '6',
  nameSeller: 'CLIENTE DEMO S.A.S.',
  prefix: 'FEPV',
  number: 'FEPV1234',
  totalTax: 19000,
  total: 119000,
  xml: 'attached.xml',
  pdf: 'document.pdf',
  cufe: 'cufe-1',
  acuRecibo: 0,
  recBienes: 0,
  aceptacion: 0,
  rechazo: 0,
})
