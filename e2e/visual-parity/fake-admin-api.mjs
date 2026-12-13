import { randomUUID } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const FIXTURES = JSON.parse(
  readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'fixtures.json'), 'utf8')
)

function withApiToken(user) {
  return { ...user, api_token: randomUUID() }
}

const SESSION = { ...FIXTURES.session, user: withApiToken(FIXTURES.session.user) }

const COMPANIES = {
  ...FIXTURES.companies,
  companies: FIXTURES.companies.companies.map(company => ({
    ...company,
    user: withApiToken(company.user),
  })),
}

const PROFILE = {
  ...FIXTURES.profile,
  api_token: randomUUID(),
  environments: {
    ...FIXTURES.profile.environments,
    invoice: {
      ...FIXTURES.profile.environments.invoice,
      software: { identifier: randomUUID(), pin: randomUUID() },
    },
  },
}

const UNAUTHENTICATED = { status: 401, body: { message: 'Unauthenticated.' } }

const BROKEN = { status: 500, body: { message: 'Server Error' } }

function resolutionsFor(ids) {
  if (ids === '4') return FIXTURES.resolutions.credit
  if (ids === '1')
    return {
      ...FIXTURES.resolutions.page,
      data: FIXTURES.resolutions.page.data.filter(row => row.type_document_id === 1),
    }
  if (ids === '11,13') return FIXTURES.resolutions.support
  if (ids) return FIXTURES.resolutions.invoice
  return FIXTURES.resolutions.page
}

export function answer(method, url, session) {
  const path = url.pathname
  const query = url.searchParams
  const routes = [
    [
      'GET',
      /^\/admin-api\/session$/,
      () => (session === 'admin' ? { body: SESSION } : UNAUTHENTICATED),
    ],
    ['GET', /^\/admin-api\/companies$/, () => ({ body: COMPANIES })],
    ['GET', /^\/admin-api\/companies\/records$/, () => BROKEN],
    ['GET', /^\/admin-api\/documents\/records$/, () => BROKEN],
    ['GET', /^\/admin-api\/taxes$/, () => ({ body: FIXTURES.taxes })],
    [
      'GET',
      /^\/admin-api\/catalogs$/,
      () => ({
        body: Object.fromEntries(
          query
            .get('names')
            .split(',')
            .map(name => [name, FIXTURES.catalogs[name]])
        ),
      }),
    ],
    [
      'GET',
      /^\/admin-api\/companies\/\d+\/mail-settings$/,
      () => ({ body: FIXTURES.mail_settings }),
    ],
    [
      'GET',
      /^\/admin-api\/companies\/\d+\/documents$/,
      () => ({ body: FIXTURES.documents[query.get('scope')] }),
    ],
    [
      'GET',
      /^\/admin-api\/companies\/\d+\/received-documents$/,
      () => ({ body: FIXTURES.received_documents }),
    ],
    [
      'GET',
      /^\/admin-api\/companies\/\d+\/resolutions$/,
      () => ({ body: resolutionsFor(query.get('type_document_ids')) }),
    ],
    ['GET', /^\/admin-api\/companies\/\d+$/, () => ({ body: PROFILE })],
    ['GET', /^\/admin-api\/logs$/, () => ({ body: FIXTURES.logs })],
    ['GET', /^\/admin-api\/portals\/owner\/documents$/, () => ({ body: FIXTURES.owner_documents })],
    ['GET', /^\/admin-api\/portals\/sellers\/\d+$/, () => ({ status: 204 })],
    ['GET', /^\/admin-api\/portals\/customers\/\d+\/\d+$/, () => ({ status: 204 })],
    [
      'GET',
      /^\/admin-api\/portals\/sellers\/\d+\/received-documents$/,
      () => ({ body: FIXTURES.received_documents }),
    ],
    [
      'POST',
      /^\/admin-api\/portals\/(sellers|customers)\/\d+\/password-recovery$/,
      () => ({ status: 500, body: FIXTURES.recovery_failure }),
    ],
  ]
  const route = routes.find(([verb, pattern]) => verb === method && pattern.test(path))
  return route ? route[2]() : { status: 404, body: { message: `${method} ${path}` } }
}

export async function routeAdminApi(page, session) {
  await page.route('**/admin-api/**', route => {
    const reply = answer(route.request().method(), new URL(route.request().url()), session)
    return route.fulfill({
      status: reply.status ?? 200,
      contentType: 'application/json',
      body: reply.body === undefined ? '' : JSON.stringify(reply.body),
    })
  })
}
