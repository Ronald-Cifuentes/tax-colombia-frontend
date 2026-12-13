import { installFakeServer, lastRequestBody } from '../../testing/http'
import {
  changeEnvironment,
  consultNumberingRanges,
  runProcessStep,
  saveSoftware,
} from './enablement-api'
import { toWire } from '../../api-client'

describe('enablement api', () => {
  it('drives software, environment, test set and numbering ranges', async () => {
    const server = installFakeServer({
      'PUT /admin-api/companies/900/software/invoice': { body: { message: 'ok' } },
      'PUT /admin-api/companies/900/environments/event': { body: {} },
      'POST /admin-api/companies/900/production/process': { body: { zipkey: 'z' } },
      'POST /admin-api/companies/900/production/numbering-ranges': { body: {} },
    })

    await expect(saveSoftware('900', 'invoice', { id: 'a', pin: '1' })).resolves.toEqual({
      message: 'ok',
    })
    expect(lastRequestBody(server)).toEqual({ id: 'a', pin: '1' })
    await changeEnvironment('900', 'event', '1')
    expect(lastRequestBody(server)).toEqual(toWire({ environmentId: 1 }))
    await expect(
      runProcessStep('900', { step: 2, testSetId: 'set', zipkey: 'z' })
    ).resolves.toEqual({ zipkey: 'z' })
    expect(lastRequestBody(server)).toEqual(
      toWire({ testSetId: 'set', step: 2, type: 'invoice', zipkey: 'z' })
    )
    await consultNumberingRanges('900', 'support')
    expect(lastRequestBody(server)).toEqual({ type: 'support' })
  })
})
