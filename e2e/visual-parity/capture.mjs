import { randomUUID } from 'node:crypto'
import { mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from '@playwright/test'
import { BLOCKED_HOSTS, SCREENS, VIEWPORTS } from './screens.mjs'

const ROOT = dirname(fileURLToPath(import.meta.url))
const TARGET = process.argv[2]
const ONLY = process.argv.slice(3)
const SETTLE_MILLISECONDS = 1500

function required(name) {
  const value = process.env[name]
  if (!value) throw new Error(`Set ${name} before capturing the ${TARGET}`)
  return value
}

function ownerPasswordHash(password) {
  return [...password]
    .reverse()
    .map(character => `${character.charCodeAt(0)}-`)
    .join('')
}

const TARGETS = {
  oracle: {
    baseUrl: process.env.ORACLE_URL ?? 'http://localhost:8088',
    folder: 'reference',
    async signIn(page, baseUrl) {
      await page.goto(`${baseUrl}/login`)
      await page.fill('input[name=email]', required('ORACLE_ADMIN_EMAIL'))
      await page.fill('input[name=password]', required('ORACLE_ADMIN_PASSWORD'))
      await Promise.all([page.waitForURL(/\/home$/), page.click('button[type=submit]')])
    },
    resolvePath: path =>
      path.replace('OWNER_PASSWORD', () => ownerPasswordHash(required('ORACLE_OWNER_PASSWORD'))),
    async prepare() {},
  },
  port: {
    baseUrl: process.env.PORT_URL ?? 'http://localhost:4173',
    folder: 'actual',
    async signIn() {},
    resolvePath: path => path.replace('OWNER_PASSWORD', () => ownerPasswordHash(randomUUID())),
    async prepare(page, session) {
      const { routeAdminApi } = await import('./fake-admin-api.mjs')
      await routeAdminApi(page, session)
    },
  },
}

async function capture(browser, target, screen, viewport) {
  await target.reset?.()
  const context = await browser.newContext({
    viewport: { width: viewport.width, height: viewport.height },
  })
  const page = await context.newPage()
  await page.route(
    url => BLOCKED_HOSTS.includes(url.hostname),
    route => route.abort()
  )
  await target.prepare(page, screen.session)
  if (screen.session === 'admin') await target.signIn(page, target.baseUrl)
  await page.goto(`${target.baseUrl}${target.resolvePath(screen.path)}`, {
    waitUntil: 'networkidle',
  })
  for (const selectors of screen.clicks ?? []) {
    await page.click(selectors[TARGET])
    await page.waitForLoadState('networkidle')
  }
  await page.waitForTimeout(SETTLE_MILLISECONDS)
  const file = join(ROOT, target.folder, `${screen.name}-${viewport.name}.png`)
  await page.screenshot({
    path: file,
    fullPage: true,
    animations: 'disabled',
    caret: 'hide',
    mask: (screen.masks?.[TARGET] ?? []).map(selector => page.locator(selector)),
  })
  await context.close()
  return file
}

const target = TARGETS[TARGET]
if (!target) throw new Error('Usage: node capture.mjs <oracle|port> [screen...]')
mkdirSync(join(ROOT, target.folder), { recursive: true })
const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL ?? 'chrome' })
for (const screen of SCREENS.filter(
  candidate => ONLY.length === 0 || ONLY.includes(candidate.name)
)) {
  for (const viewport of VIEWPORTS) {
    console.log(await capture(browser, target, screen, viewport))
  }
}
await browser.close()
