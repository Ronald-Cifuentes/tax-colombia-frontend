FROM node:26.14.0-trixie-slim@sha256:0266f6c9d930c7e62881a56f737231ea23fc02b0e96703da0784a09032f71389 AS node-runtime

FROM node-runtime AS dependencies
ENV CI=true COREPACK_HOME=/opt/corepack COREPACK_ENABLE_DOWNLOAD_PROMPT=0
WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN corepack enable && pnpm install --frozen-lockfile
COPY . .

FROM dependencies AS build
RUN pnpm build

FROM dependencies AS test
USER node
CMD ["pnpm", "run", "gates"]

FROM node-runtime AS demo-api
WORKDIR /app
COPY e2e/visual-parity/fake-admin-api.mjs e2e/visual-parity/fixtures.json e2e/visual-parity/
COPY demo-api/server.mjs demo-api/
USER node
EXPOSE 8080
CMD ["node", "demo-api/server.mjs"]

FROM nginxinc/nginx-unprivileged:1.30.6-alpine@sha256:f5116ed4606f3eb015dd4a8e28cb9b351476dc0ad4bc6e9f93b19cec130cdf03 AS web
ENV NGINX_ENVSUBST_FILTER=^API_ORIGIN$
COPY nginx/security-headers.conf /etc/nginx/snippets/security-headers.conf
COPY nginx/default.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist /srv/frontend
