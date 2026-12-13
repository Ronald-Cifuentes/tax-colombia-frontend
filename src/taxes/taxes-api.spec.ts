import { installFakeServer } from '../testing/http'
import { fetchTaxes } from './taxes-api'

describe('fetchTaxes', () => {
  it('reads the tax catalog', async () => {
    installFakeServer({
      'GET /admin-api/taxes': { body: [{ id: 1, name: 'IVA', description: 'x', code: '01' }] },
    })

    await expect(fetchTaxes()).resolves.toEqual([
      { id: 1, name: 'IVA', description: 'x', code: '01' },
    ])
  })
})
