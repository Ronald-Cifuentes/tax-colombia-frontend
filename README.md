# tax-colombia-frontend

React administration UI of Tax Colombia, a port of the apidian (MIT, Facturalatam) screens for
Colombian DIAN electronic invoicing: companies, electronic documents, RADIAN events, resolutions,
habilitation to production, company registration with RUT extraction, mail settings, taxes, logs,
API documentation and the owner, company and acquirer portals.

The UI is served by its own nginx container, which also proxies the backend paths, so the browser
talks to one origin. The administration endpoints are specified in the
[admin API contract](https://github.com/Ronald-Cifuentes/tax-colombia-docs/blob/main/content/admin-api.md);
apidian's own `/api` endpoints are called unchanged. Architecture decisions, development standards
and performance budgets live in the
[documentation repository](https://github.com/Ronald-Cifuentes/tax-colombia-docs/tree/main/content/frontend).

## Run

Docker Compose is the only requirement.

```bash
docker compose up
```

Open <http://127.0.0.1:8081>. The UI runs against the `demo-api` service of the same compose file:
fictitious data, read-only, nothing is stored. Everyone is signed in as `Usuario demo`, every demo
answer carries the `X-Demo-Api: fictitious data, read-only` header and every write is refused with a
message that says so.

To use a real backend, point `API_ORIGIN` at it. Only the UI starts, and it proxies to that backend:

```bash
API_ORIGIN=http://host.docker.internal:8080 docker compose up
```

Compose rebuilds the images on every run (`pull_policy: build`), so the UI and the tests always use
the current sources.

## Test

```bash
docker compose run --rm test
```

The `test` service runs every gate in containers against the demo API and exits non-zero on the
first failure: Prettier, ESLint, TypeScript, knip, empty CSS rules, Jest with 100% coverage
thresholds and the architecture fitness functions, the production build, the bundle budgets,
`pnpm audit` and the nginx checks of `scripts/check-nginx.mjs` (SPA fallback, cache headers,
security headers, compression and proxying). CI runs exactly this command and a gitleaks scan of the
full history with `.gitleaks.toml`.

## Configure

| Variable     | Default                | Meaning                                                                                               |
| ------------ | ---------------------- | ----------------------------------------------------------------------------------------------------- |
| `API_ORIGIN` | `http://demo-api:8080` | Origin (`scheme://host:port`, no path) that receives `/api/`, `/admin-api/`, `/health` and `/metrics` |

The UI needs no secrets; every credential lives in the backend. `.env` only selects the compose
profile: the `demo` profile is active unless `API_ORIGIN` is set.

nginx (`nginx/`) serves the build with an index.html fallback for client routes,
`Cache-Control: public, max-age=31536000, immutable` for the hashed files under `/assets/` and
`no-cache` for everything else, gzip, and a strict Content-Security-Policy
(`frame-ancestors 'none'`), `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` and
`Cross-Origin-Opener-Policy`. The proxy accepts request bodies up to 16 MiB and waits 180 s, the
backend limits.

Every container runs as a non-root user with a read-only root filesystem, `cap_drop: [ALL]`,
`no-new-privileges`, CPU and memory limits and a healthcheck. Images are pinned by tag and sha256
digest, and the only published port binds to 127.0.0.1.

## Development without Docker

Node.js 26 and pnpm (`packageManager` in `package.json`). Copy `.env.example` to `.env.local` and
set `VITE_API_BASE_URL` to a backend that allows the dev server origin.

| Command             | Description                                                               |
| ------------------- | ------------------------------------------------------------------------- |
| `pnpm dev`          | Development server (localhost:5173)                                       |
| `pnpm build`        | Type check and production build                                           |
| `pnpm preview`      | Preview the production build (localhost:4173)                             |
| `pnpm test`         | Jest with 100% coverage thresholds and the architecture fitness functions |
| `pnpm lint`         | ESLint                                                                    |
| `pnpm ts-check`     | TypeScript without emitting                                               |
| `pnpm format:check` | Prettier check                                                            |
| `pnpm knip`         | Unused files, exports, types and dependencies (knip)                      |
| `pnpm check:css`    | Empty CSS rule check                                                      |
| `pnpm budgets`      | Bundle budgets (run after `pnpm build`)                                   |
| `pnpm check:nginx`  | nginx checks against `NGINX_ORIGIN` (default `http://127.0.0.1:8081`)     |
| `pnpm gates`        | Every gate above, as the `test` service runs them                         |

## Demo API

`demo-api/server.mjs` serves `e2e/visual-parity/fake-admin-api.mjs`, the same module the visual
parity harness uses, over HTTP. Its data is the fictitious `e2e/visual-parity/fixtures.json`; API
tokens and software credentials are random values generated at start. It never reads request bodies,
refuses every write with HTTP 403, keeps nothing in memory between requests and runs in a read-only
container without volumes or published ports. Never connect it to real systems.

## Visual parity

Optional tooling, not part of `test`: it needs a running apidian oracle. `e2e/visual-parity`
captures every apidian screen and its port at 1280×720 and 375×812 and reports the pixel difference
ratio per screen. The references of the apidian oracle live in `e2e/visual-parity/reference`.

```bash
pnpm -C e2e install
ORACLE_ADMIN_EMAIL=… ORACLE_ADMIN_PASSWORD=… ORACLE_OWNER_PASSWORD=… pnpm -C e2e parity:oracle
PORT_URL=http://localhost:4173 pnpm -C e2e parity:port
pnpm -C e2e parity:report
```

Port captures run against `pnpm preview` with the administration API answered by
`e2e/visual-parity/fake-admin-api.mjs`, whose data mirrors the oracle database without its
credentials. Fields that show credentials or a real e-mail address are listed as `masks` in
`screens.mjs`, and both the oracle and the port captures cover them with a solid box before the
comparison.

## Project structure

Every top-level directory under `src/` is a business capability, a supporting boundary or the
composition root, and exposes one `index.ts`. `src/architecture/*.spec.ts` enforces the tree, the
barrels, the acyclic dependency graph, the component file layout, the zero-comment policy and the
design tokens on every test run.

```
src/
  app/                    composition root: routes, admin area, error boundary
  authentication/         administrator login and session
  companies/              company list, edition, records, environment badges
  company-registration/   new company wizard with RUT extraction
  catalogs/               DIAN catalogues
  electronic-documents/   issued documents, DIAN dialogs, credit notes, bulk upload
  radian-events/          received documents and RADIAN events
  resolutions/            numbering resolutions
  production-enablement/  habilitation to production per document family
  email-settings/         company SMTP settings
  taxes/                  tax list
  api-documentation/      documentation and Swagger pages
  logs/                   log viewer
  portals/                owner, company and acquirer portals, accept or reject documents
  i18n/                   typed translator factory and the shared common texts
  api-client/             HTTP requests, errors, remote data and wire format
  layouts/                admin, portal and public page layouts
  local-state/            the single writer for component signals
  notifications/          toast notifications
  design-system/          primitives and ITCSS styles
  accessibility/          focus management
  browser/                clipboard, files, form fields, scroll lock, escape key
  storage/                guarded localStorage access
  architecture/           fitness functions
  testing/                test support (fake HTTP server, routing, fixtures, live regions)
nginx/                    server template and security headers
demo-api/                 HTTP server of the demo API
scripts/                  budgets, CSS, nginx and Sonar report checks
e2e/                      visual parity harness (optional)
```

## Security

See [SECURITY.md](SECURITY.md).

## License

MIT for the port. apidian is MIT licensed by Facturalatam; see `public/APIDIAN-LICENSE.txt`.
