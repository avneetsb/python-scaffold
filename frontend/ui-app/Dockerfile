# @scaffold/ui-app — React+Vite+Tailwind SPA, served by nginx with SPA fallback.
# Build context is the repo root (pnpm workspace).
FROM node:26.13.1-alpine AS build
WORKDIR /app
RUN npm install -g pnpm@11.17.0

# Workspace manifests + shared tsconfig first for layer caching.
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml tsconfig.base.json ./
COPY frontend/design-system/package.json frontend/design-system/
COPY frontend/ui-app/package.json frontend/ui-app/
RUN pnpm install --frozen-lockfile --filter @scaffold/ui-app...

# design-system builds first — ui-app consumes its dist (exports map).
COPY frontend/design-system frontend/design-system
COPY frontend/ui-app frontend/ui-app
RUN pnpm --filter @scaffold/design-system build
RUN CI=true pnpm --filter @scaffold/ui-app build

FROM nginx:1.31.11-alpine
# Non-root runtime: the master process runs as the image's nginx user, so the
# stock main config's root-only pid path and user directive are relocated and
# disabled; the site listens on unprivileged 8080 (traefik routes to 8080).
RUN sed -i 's|^[[:space:]]*pid .*|pid /tmp/nginx.pid;|; s|^[[:space:]]*user .*|# user directive disabled (non-root master)|' /etc/nginx/nginx.conf \
    && chown -R nginx:nginx /var/cache/nginx /var/log/nginx
COPY frontend/ui-app/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/frontend/ui-app/dist /usr/share/nginx/html
USER nginx
EXPOSE 8080
CMD ["nginx", "-g", "daemon off;"]
