# @scaffold/design-system — Storybook documentation site (static).
# Build context is the repo root (pnpm workspace).
FROM node:26.13.1-alpine AS build
WORKDIR /app
RUN npm install -g pnpm@11.17.0

# Workspace manifests first for layer caching.
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml tsconfig.base.json ./
COPY frontend/design-system/package.json frontend/design-system/
RUN pnpm install --frozen-lockfile --filter @scaffold/design-system...

# Then the package source; build the static Storybook site.
COPY frontend/design-system frontend/design-system
RUN CI=true pnpm --filter @scaffold/design-system storybook:build

FROM nginx:1.31.11-alpine
# Non-root runtime (same recipe as ui-app): pid relocated, user directive
# disabled, site on unprivileged 8080. No compose routing — docs-site image.
RUN sed -i 's|^[[:space:]]*pid .*|pid /tmp/nginx.pid;|; s|^[[:space:]]*user .*|# user directive disabled (non-root master)|' /etc/nginx/nginx.conf \
    && chown -R nginx:nginx /var/cache/nginx /var/log/nginx
COPY frontend/design-system/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/frontend/design-system/storybook-static /usr/share/nginx/html
USER nginx
EXPOSE 8080
CMD ["nginx", "-g", "daemon off;"]
