import { createServer } from 'node:http'
import { answer } from '../e2e/visual-parity/fake-admin-api.mjs'

const PORT = 8080

const ORIGIN = `http://127.0.0.1:${PORT}`

const READ_METHODS = new Set(['GET', 'HEAD'])

const HEADERS = {
  'cache-control': 'no-store',
  'content-type': 'application/json; charset=utf-8',
  'x-demo-api': 'fictitious data, read-only',
}

const READ_ONLY = {
  status: 403,
  body: { message: 'API de demostración: datos ficticios de solo lectura; no se guarda nada.' },
}

const DEMO_USER = { name: 'Usuario demo', email: 'demo@example.com' }

const UNSUPPORTED = {
  status: 400,
  body: { message: 'API de demostración: solicitud no soportada.' },
}

function withDemoUser(path, answered) {
  return path === '/admin-api/session'
    ? { ...answered, body: { ...answered.body, user: { ...answered.body.user, ...DEMO_USER } } }
    : answered
}

function reply(request) {
  if (!READ_METHODS.has(request.method)) return READ_ONLY
  try {
    const url = new URL(request.url, ORIGIN)
    return withDemoUser(url.pathname, answer('GET', url, 'admin'))
  } catch {
    return UNSUPPORTED
  }
}

createServer((request, response) => {
  const { status = 200, body } = reply(request)
  response.writeHead(status, HEADERS)
  response.end(body === undefined ? undefined : JSON.stringify(body))
}).listen(PORT, () => {
  console.info(`Demo API on port ${PORT}: fictitious data, read-only, nothing is stored.`)
})
