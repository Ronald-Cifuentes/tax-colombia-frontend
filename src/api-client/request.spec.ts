import { installFakeServer, lastRequestBody } from '../testing/http'
import { ApiError } from './api-error'
import { request, requestFile, resolveUrl } from './request'

const BEARER_TOKEN = crypto.randomUUID()

describe('request', () => {
  it('sends an authenticated-session JSON request and returns the parsed body', async () => {
    const server = installFakeServer({ 'GET /admin/companies': { body: { data: [1] } } })

    await expect(request('/admin/companies')).resolves.toEqual({ data: [1] })

    const [, init] = server.mock.calls[0]
    expect(init).toMatchObject({
      method: 'GET',
      credentials: 'include',
      headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
    })
  })

  it('encodes query parameters and skips empty ones', async () => {
    const server = installFakeServer({ 'GET /admin/documents': { body: [] } })

    await request('/admin/documents', { query: { page: 2, search: '', field: undefined } })

    expect(server.mock.calls[0][0]).toBe('/admin/documents?page=2')
  })

  it('serialises JSON bodies with a bearer token', async () => {
    const server = installFakeServer({ 'PUT /api/ubl2.1/config/logo': { body: { success: true } } })

    await request('/api/ubl2.1/config/logo', {
      method: 'PUT',
      body: { logo: 'abc' },
      bearerToken: BEARER_TOKEN,
    })

    expect(lastRequestBody(server)).toEqual({ logo: 'abc' })
    expect(server.mock.calls[0][1]?.headers).toMatchObject({
      Authorization: `Bearer ${BEARER_TOKEN}`,
      'Content-Type': 'application/json',
    })
  })

  it('sends form data untouched', async () => {
    const server = installFakeServer({ 'POST /admin/rut': { body: { success: true } } })
    const form = new FormData()

    await request('/admin/rut', { method: 'POST', body: form })

    expect(server.mock.calls[0][1]?.body).toBe(form)
    expect(server.mock.calls[0][1]?.headers).not.toHaveProperty('Content-Type')
  })

  it('turns failed responses into an ApiError with the server payload', async () => {
    installFakeServer({
      'PUT /admin/companies/1': {
        status: 422,
        body: { message: 'Error de validación.', errors: {} },
      },
    })

    await expect(request('/admin/companies/1', { method: 'PUT', body: {} })).rejects.toEqual(
      new ApiError(422, { message: 'Error de validación.', errors: {} })
    )
  })

  it('wraps non JSON failures as a message', async () => {
    installFakeServer({ 'GET /admin/me': { status: 500, body: 'Server Error' } })

    await expect(request('/admin/me')).rejects.toMatchObject({
      status: 500,
      message: 'Server Error',
    })
  })

  it('accepts empty non JSON successes', async () => {
    installFakeServer({ 'POST /admin/logout': { status: 204 } })

    await expect(request('/admin/logout', { method: 'POST' })).resolves.toEqual({})
  })

  it('prefixes the configured base URL', async () => {
    ;(globalThis as Record<string, unknown>).__API_BASE_URL__ = 'http://api.test'
    const server = installFakeServer({ 'GET /admin/me': { body: {} } })

    await request('/admin/me')

    expect(server.mock.calls[0][0]).toBe('http://api.test/admin/me')
    delete (globalThis as Record<string, unknown>).__API_BASE_URL__
  })
})

describe('responses without content type', () => {
  const bare = (status: number, text: string): Response =>
    ({
      ok: status < 400,
      status,
      headers: { get: () => null },
      text: async () => text,
      blob: async () => new Blob([text]),
    }) as unknown as Response

  it('reads them as text', async () => {
    globalThis.fetch = jest.fn().mockResolvedValue(bare(200, 'hola'))

    await expect(request('/x')).resolves.toEqual({ message: 'hola' })
  })

  it('downloads them as files', async () => {
    globalThis.fetch = jest.fn().mockResolvedValue(bare(200, 'pdf'))

    await expect(requestFile('/x')).resolves.toMatchObject({ filename: 'archivo' })
  })
})

describe('requestFile', () => {
  it('downloads a file with the name announced by the server', async () => {
    const content = new Blob(['<xml/>'], { type: 'application/xml' })
    installFakeServer({
      'GET /api/receivedfile/900123456/doc.xml': {
        body: content,
        headers: { 'Content-Disposition': 'attachment; filename="doc.xml"' },
      },
    })

    const file = await requestFile('/api/receivedfile/900123456/doc.xml')

    expect(file.filename).toBe('doc.xml')
    expect(file.contentType).toBe('application/xml')
    expect(file.blob).toBe(content)
  })

  it('names the file generically when the server does not', async () => {
    installFakeServer({ 'GET /file': { body: new Blob(['x'], { type: 'application/pdf' }) } })

    expect((await requestFile('/file')).filename).toBe('archivo')
  })

  it('rejects JSON answers, which carry a reason instead of a file', async () => {
    installFakeServer({ 'GET /file': { body: { message: 'El archivo no fue encontrado.' } } })

    await expect(requestFile('/file')).rejects.toMatchObject({
      message: 'El archivo no fue encontrado.',
    })
  })

  it('rejects missing files', async () => {
    installFakeServer({ 'GET /file': { status: 404, body: '' } })

    await expect(requestFile('/file')).rejects.toMatchObject({ status: 404 })
  })
})

describe('resolveUrl', () => {
  it('builds the absolute address of an API resource', () => {
    expect(resolveUrl('/api/view/900123456/FES-1.pdf', { page: 1 })).toBe(
      '/api/view/900123456/FES-1.pdf?page=1'
    )
  })
})
