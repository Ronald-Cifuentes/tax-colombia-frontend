import { RESOLUTION_PAYLOAD } from '../../testing/fixtures'
import { installFakeServer, lastRequestBody } from '../../testing/http'
import {
  adoptCompanyEnvironment,
  createResolution,
  fetchResolutions,
  updateResolution,
} from './resolutions-api'
import { toWire } from '../../api-client'

const INPUT = toWire({
  typeDocumentId: '1',
  prefix: 'SETP',
  resolution: '1',
  resolutionDate: '',
  technicalKey: '',
  from: '1',
  to: '9',
  dateFrom: '',
  dateTo: '',
})

describe('resolutions api', () => {
  it('pages the resolutions filtered by document type', async () => {
    const server = installFakeServer({
      'GET /admin-api/companies/900/resolutions': {
        body: toWire({
          data: [RESOLUTION_PAYLOAD, toWire({ ...RESOLUTION_PAYLOAD, id: 8, typeDocument: null })],
          currentPage: 1,
          lastPage: 2,
        }),
      },
    })

    const page = await fetchResolutions('900', [1, 4], 2)

    expect(server.mock.calls[0][0]).toContain('type_document_ids=1%2C4&page=2')
    expect(page.currentPage).toBe(1)
    expect(page.lastPage).toBe(2)
    expect(page.resolutions[0]).toEqual({
      id: 7,
      typeDocumentId: 1,
      typeDocumentName: 'Factura de Venta Nacional',
      typeDocumentCode: '01',
      prefix: 'SETP',
      resolution: '18760000001',
      resolutionDate: '2019-01-19',
      technicalKey: 'fc8eac422eba16e22ffd8c6f94b3f40a6e38162c',
      from: 990000000,
      to: 995000000,
      dateFrom: '2019-01-19',
      dateTo: '2030-01-19',
      environmentId: 2,
    })
    expect(page.resolutions[1]).toMatchObject({ typeDocumentName: '', typeDocumentCode: '' })
  })

  it('creates, updates and adopts the company environment', async () => {
    const server = installFakeServer({
      'POST /admin-api/companies/900/resolutions': { body: { message: 'creada' } },
      'PUT /admin-api/companies/900/resolutions/7': { body: { message: 'actualizada' } },
      'PATCH /admin-api/companies/900/resolutions/7/environment': { body: {} },
    })

    await expect(createResolution('900', INPUT)).resolves.toEqual({ message: 'creada' })
    expect(lastRequestBody(server)).toEqual(INPUT)
    await expect(updateResolution('900', 7, INPUT)).resolves.toEqual({ message: 'actualizada' })
    await expect(adoptCompanyEnvironment('900', 7)).resolves.toEqual({})
  })
})
