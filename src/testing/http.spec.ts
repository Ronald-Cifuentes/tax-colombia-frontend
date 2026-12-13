import { fakeResponse, installFakeServer, lastRequestBody } from './http'

describe('fakeResponse', () => {
  it('encodes JSON bodies with their content type', async () => {
    const response = fakeResponse({ body: { ok: true } })

    expect(response.ok).toBe(true)
    expect(response.headers.get('Content-Type')).toBe('application/json')
    await expect(response.json()).resolves.toEqual({ ok: true })
  })

  it('passes text, blobs and empty bodies through', async () => {
    const blob = new Blob(['x'], { type: 'application/pdf' })

    await expect(fakeResponse({ body: 'plano' }).text()).resolves.toBe('plano')
    expect(fakeResponse({ body: 'plano' }).headers.get('content-type')).toBe('text/plain')
    await expect(fakeResponse({ body: blob }).blob()).resolves.toBe(blob)
    expect(fakeResponse({ body: blob }).headers.get('content-type')).toBe('application/pdf')
    expect(await fakeResponse().text()).toBe('')
    expect(await fakeResponse({ body: 'x', contentType: 'text/xml' }).blob()).toBeInstanceOf(Blob)
    expect(fakeResponse({ status: 500, headers: { 'X-Test': 'si' } }).headers.get('x-test')).toBe(
      'si'
    )
    expect(fakeResponse({ status: 500 }).ok).toBe(false)
    expect(fakeResponse({ status: 500 }).headers.get('missing')).toBeNull()
  })
})

describe('installFakeServer', () => {
  it('routes by method and path, answering 404 otherwise', async () => {
    const server = installFakeServer({
      'GET /a': { body: [1] },
      'POST /b': request => ({ body: { echo: request.body, query: request.query.get('q') } }),
    })

    await expect((await fetch('/a')).json()).resolves.toEqual([1])
    const posted = await fetch('/b?q=1', { method: 'POST', body: JSON.stringify({ n: 1 }) })
    await expect(posted.json()).resolves.toEqual({ echo: { n: 1 }, query: '1' })
    expect((await fetch('/c')).status).toBe(404)
    expect(lastRequestBody(server)).toBeUndefined()
  })

  it('keeps non JSON bodies untouched', async () => {
    const server = installFakeServer({ 'POST /form': { status: 204 } })
    const form = new FormData()

    await fetch('/form', { method: 'POST', body: 'texto' })
    expect(lastRequestBody(server)).toBe('texto')
    await fetch('/form', { method: 'POST', body: form })
    expect(lastRequestBody(server)).toBe(form)
  })

  it('reports no body before any request', () => {
    expect(lastRequestBody(installFakeServer({}))).toBeUndefined()
  })
})
