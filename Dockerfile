FROM node:26.15.0-trixie-slim@sha256:d1bc497dd8ceb2b022365a924f667bca16d1cfe64079911ede70f426a8346818 AS node-runtime

FROM node-runtime AS dependencies
ENV CI=true COREPACK_HOME=/opt/corepack COREPACK_ENABLE_DOWNLOAD_PROMPT=0
WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN npm install --global corepack@0.37.0 && corepack enable && pnpm install --frozen-lockfile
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

FROM nginxinc/nginx-unprivileged:1.31.7-alpine@sha256:b5047b9b76845eac124358373c6852377c52e4b05834a47647e955dd91cb8f1e AS web
ENV NGINX_ENVSUBST_FILTER=^API_ORIGIN$
COPY nginx/security-headers.conf /etc/nginx/snippets/security-headers.conf
COPY nginx/default.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist /srv/frontend
