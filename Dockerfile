# Pinned by digest so a re-tagged or compromised upstream tag cannot silently
# change what gets built. Dependabot (docker ecosystem) keeps these current.
# node 22 matches `engines.node`, `.nvmrc` and the CI workflows.
FROM node:22-alpine3.24@sha256:1314fb30ec37592d5845e5a160d522c0e680972aa534549940b8d73bde88481a AS base
WORKDIR /app

FROM base AS deps
COPY package.json package-lock.json ./
# `npm ci` installs exactly what the lockfile pins and fails if the two drift;
# `npm install` would resolve fresh ranges and rewrite the tree.
RUN npm ci

FROM base AS build
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# Unprivileged nginx: listens on 8080 and runs as uid 101 (see `user` below),
# so a container escape does not start from root.
FROM nginxinc/nginx-unprivileged:1.31-alpine@sha256:b5047b9b76845eac124358373c6852377c52e4b05834a47647e955dd91cb8f1e AS deploy

COPY --from=build /app/dist /usr/share/nginx/html
COPY ./nginx/nginx.conf /etc/nginx/nginx.conf

# The config above sets pid and every temp path under /tmp, the only place a
# non-root process is guaranteed to be able to write.
USER 101

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget --quiet --spider http://127.0.0.1:8080/ || exit 1
