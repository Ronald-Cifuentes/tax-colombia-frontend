import { installFakeServer } from '../../testing/http'
import { fetchCatalogs } from './catalogs-api'
import { toWire } from '../../api-client'

describe('fetchCatalogs', () => {
  it('requests the named DIAN catalogs and maps their entries', async () => {
    const server = installFakeServer({
      'GET /admin-api/catalogs': {
        body: toWire({
          typeRegimes: [{ id: 1, name: 'Responsable de IVA', code: '48' }],
          municipalities: [toWire({ id: 820, name: 'Bogotá', departmentId: 5 })],
        }),
      },
    })

    const catalogs = await fetchCatalogs(['type_regimes', 'municipalities'])

    expect(server.mock.calls[0][0]).toBe('/admin-api/catalogs?names=type_regimes%2Cmunicipalities')
    expect(catalogs).toEqual(
      toWire({
        typeRegimes: [{ id: 1, name: 'Responsable de IVA', code: '48' }],
        municipalities: [{ id: 820, name: 'Bogotá', departmentId: 5 }],
      })
    )
  })
})
