# syntax=docker/dockerfile:1.7

# Pinned by digest so a re-tagged or compromised upstream tag cannot silently
# change what gets built. Dependabot (docker ecosystem) keeps these current.
# node 26 (Active LTS) matches `engines.node`, `.nvmrc` and the CI workflows.
FROM node:26-alpine3.24@sha256:dd6f241b9c59c6b93629e3b597f4581a834bce342b9834a68cd6cb264abe113f AS base
WORKDIR /app

# Build-stage npm defaults: no update notices, funding spam or audit requests.
ENV NPM_CONFIG_UPDATE_NOTIFIER=false \
    NPM_CONFIG_FUND=false \
    NPM_CONFIG_AUDIT=false

FROM base AS deps
# Copy only the manifests first. Source edits then reuse this layer instead of
# reinstalling the whole tree.
COPY package.json package-lock.json ./
# `npm ci` installs exactly what the lockfile pins and fails if the two drift;
# `npm install` would resolve fresh ranges and rewrite the tree.
# The cache mount keeps downloaded tarballs between builds, so a lockfile
# change still reuses everything that did not move.
RUN --mount=type=cache,id=npm-cache,target=/root/.npm \
    npm ci --prefer-offline

FROM base AS build
# `--link` keeps this layer independent of the source layers below it, so a
# source-only change does not invalidate the copy of node_modules.
COPY --link --from=deps /app/node_modules ./node_modules

# Copy only the inputs `astro build` reads. In particular, keep `nginx/`,
# docs and CI config out of this layer: changing them must not trigger a full
# site rebuild. Least-volatile inputs come first so an edit only invalidates
# the layers below it.
COPY package.json astro.config.ts tsconfig.json ./
COPY vendor ./vendor
COPY public ./public
COPY src ./src

# Vite's dependency cache is content-addressed; reusing it makes rebuilds
# cheaper without risking a stale bundle.
RUN --mount=type=cache,id=vite-cache,target=/app/node_modules/.vite \
    npm run build

# Unprivileged nginx: listens on 8080 and runs as uid 101 (see `USER` below),
# so a container escape does not start from root.
FROM nginxinc/nginx-unprivileged:1.31-alpine@sha256:b5047b9b76845eac124358373c6852377c52e4b05834a47647e955dd91cb8f1e AS deploy

# `--link` lets BuildKit reuse each layer independently: editing the nginx
# config does not invalidate the built site, and changing the site does not
# re-create the config layer.
COPY --link --from=build /app/dist /usr/share/nginx/html
COPY --link ./nginx/nginx.conf /etc/nginx/nginx.conf

# The config above sets pid and every temp path under /tmp, the only place a
# non-root process is guaranteed to be able to write.
USER 101

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget --quiet --spider http://127.0.0.1:8080/ || exit 1
