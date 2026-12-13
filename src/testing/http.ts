export interface FakeReply {
  status?: number
  body?: unknown
  contentType?: string
  headers?: Readonly<Record<string, string>>
}

export interface FakeRequest {
  method: string
  path: string
  query: URLSearchParams
  body: unknown
  headers: Readonly<Record<string, string>>
}

export type FakeRoute = FakeReply | ((request: FakeRequest) => FakeReply | Promise<FakeReply>)

export type FakeServer = jest.Mock<Promise<Response>, [string, RequestInit?]>

const JSON_TYPE = 'application/json'

function encodeBody(reply: FakeReply): { text: string; type: string } {
  if (reply.body instanceof Blob) return { text: '', type: reply.contentType ?? reply.body.type }
  if (typeof reply.body === 'string')
    return { text: reply.body, type: reply.contentType ?? 'text/plain' }
  if (reply.body === undefined) return { text: '', type: reply.contentType ?? '' }
  return { text: JSON.stringify(reply.body), type: reply.contentType ?? JSON_TYPE }
}

export function fakeResponse(reply: FakeReply = {}): Response {
  const status = reply.status ?? 200
  const { text, type } = encodeBody(reply)
  const headers = new Map<string, string>(
    Object.entries({ 'content-type': type, ...reply.headers }).map(([name, value]) => [
      name.toLowerCase(),
      value,
    ])
  )
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: { get: (name: string) => headers.get(name.toLowerCase()) ?? null },
    json: async () => JSON.parse(text),
    text: async () => text,
    blob: async () => (reply.body instanceof Blob ? reply.body : new Blob([text], { type })),
  } as unknown as Response
}

function decodeBody(body: RequestInit['body']): unknown {
  if (typeof body !== 'string') return body
  try {
    return JSON.parse(body)
  } catch {
    return body
  }
}

export function installFakeServer(routes: Readonly<Record<string, FakeRoute>>): FakeServer {
  const server: FakeServer = jest.fn(async (input: string, init: RequestInit = {}) => {
    const url = new URL(input, 'http://app.test')
    const method = init.method ?? 'GET'
    const route = routes[`${method} ${url.pathname}`]
    if (!route) return fakeResponse({ status: 404, body: { message: `${method} ${url.pathname}` } })
    const request: FakeRequest = {
      method,
      path: url.pathname,
      query: url.searchParams,
      body: decodeBody(init.body),
      headers: (init.headers ?? {}) as Record<string, string>,
    }
    return fakeResponse(typeof route === 'function' ? await route(request) : route)
  })
  globalThis.fetch = server as unknown as typeof fetch
  return server
}

export function lastRequestBody(server: FakeServer): unknown {
  const init = server.mock.calls[server.mock.calls.length - 1]?.[1]
  return decodeBody(init?.body)
}
