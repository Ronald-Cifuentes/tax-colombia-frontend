import { installFakeServer, lastRequestBody } from '../../testing/http'
import { fetchMailSettings, saveMailSettings } from './mail-settings-api'
import { toWire } from '../../api-client'

const COMPANY = toWire({
  name: 'ORACLE',
  email: 'o@example.org',
  identificationNumber: '900',
  dv: '8',
})

describe('mail settings api', () => {
  it('maps stored settings and fills defaults', async () => {
    installFakeServer({
      'GET /admin-api/companies/1/mail-settings': {
        body: {
          company: COMPANY,
          settings: toWire({
            mailHost: 'smtp',
            mailPort: 587,
            mailUsername: 'u',
            mailEncryption: 'ssl',
            mailFromAddress: 'f@example.org',
            mailFromName: 'F',
            hasCustomConfig: true,
          }),
        },
      },
      'GET /admin-api/companies/2/mail-settings': {
        body: {
          company: COMPANY,
          settings: toWire({
            mailHost: null,
            mailPort: null,
            mailUsername: null,
            mailEncryption: null,
            mailFromAddress: null,
            mailFromName: null,
            hasCustomConfig: false,
          }),
        },
      },
    })

    await expect(fetchMailSettings('1')).resolves.toEqual({
      companyName: 'ORACLE',
      companyEmail: 'o@example.org',
      identificationNumber: '900',
      dv: '8',
      settings: {
        host: 'smtp',
        port: '587',
        username: 'u',
        encryption: 'ssl',
        fromAddress: 'f@example.org',
        fromName: 'F',
        hasCustomConfig: true,
      },
    })
    expect((await fetchMailSettings('2')).settings).toEqual({
      host: '',
      port: '',
      username: '',
      encryption: 'tls',
      fromAddress: '',
      fromName: '',
      hasCustomConfig: false,
    })
  })

  it('stores the settings', async () => {
    const server = installFakeServer({
      'PUT /admin-api/companies/1/mail-settings': { body: { message: 'ok' } },
    })
    const values = toWire({
      mailHost: 'h',
      mailPort: '1',
      mailUsername: 'u',
      mailPassword: 'p',
      mailEncryption: 'tls',
      mailFromAddress: '',
      mailFromName: '',
    })

    await expect(saveMailSettings('1', values)).resolves.toEqual({ message: 'ok' })
    expect(lastRequestBody(server)).toEqual(values)
  })
})
