# @scaffold/ui-app — React+Vite+Tailwind SPA, served by nginx with SPA fallback.
# Build context is the repo root (pnpm workspace).
FROM node:22.24.0-alpine AS build
WORKDIR /app
RUN corepack enable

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
COPY frontend/ui-app/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/frontend/ui-app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
