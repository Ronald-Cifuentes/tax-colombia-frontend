import assert from 'node:assert/strict'

const ORIGIN = process.env.NGINX_ORIGIN ?? 'http://127.0.0.1:8081'

const IMMUTABLE = 'public, max-age=31536000, immutable'

const SECURITY_HEADERS = [
  ['content-security-policy', /default-src 'none'.*script-src 'self'.*frame-ancestors 'none'/],
  ['x-content-type-options', /^nosniff$/],
  ['referrer-policy', /^no-referrer$/],
  ['permissions-policy', /camera=\(\)/],
]

const PROXIED_PATHS = ['/api/companies', '/admin-api/session', '/health', '/metrics']

function request(path, init) {
  return fetch(new URL(path, ORIGIN), { redirect: 'manual', ...init })
}

async function appShell(path) {
  const response = await request(path)
  assert.equal(response.status, 200, path)
  assert.match(response.headers.get('content-type'), /^text\/html/, path)
  assert.equal(response.headers.get('cache-control'), 'no-cache', path)
  for (const [name, pattern] of SECURITY_HEADERS) {
    assert.match(response.headers.get(name) ?? '', pattern, `${path} ${name}`)
  }
  return response.text()
}

const CHECKS = [
  [
    'serves the app shell without caching and with the security headers',
    async () => {
      assert.match(await appShell('/'), /<div id="root"><\/div>/)
    },
  ],
  [
    'falls back to the app shell for client routes',
    async () => {
      assert.equal(await appShell('/companies/900123456/production'), await appShell('/'))
    },
  ],
  [
    'caches hashed assets for a year and compresses them',
    async () => {
      const [asset] = (await appShell('/')).match(/\/assets\/[\w-]+\.js/)
      const response = await request(asset, { headers: { 'accept-encoding': 'gzip' } })
      assert.equal(response.status, 200)
      assert.equal(response.headers.get('cache-control'), IMMUTABLE)
      assert.equal(response.headers.get('content-encoding'), 'gzip')
    },
  ],
  [
    'answers missing assets with 404 instead of the app shell',
    async () => {
      assert.equal((await request('/assets/missing.js')).status, 404)
    },
  ],
  [
    'proxies every backend prefix to API_ORIGIN',
    async () => {
      for (const path of PROXIED_PATHS) {
        const response = await request(path)
        assert.ok(response.headers.get('x-demo-api'), path)
        assert.match(response.headers.get('content-type'), /^application\/json/, path)
      }
    },
  ],
  [
    'keeps the demo API read-only',
    async () => {
      const response = await request('/admin-api/companies', { method: 'POST', body: '{}' })
      assert.equal(response.status, 403)
    },
  ],
  [
    'hides the nginx version',
    async () => {
      assert.equal((await request('/')).headers.get('server'), 'nginx')
    },
  ],
]

for (const [name, check] of CHECKS) {
  await check()
  console.info(`✓ ${name}`)
}
