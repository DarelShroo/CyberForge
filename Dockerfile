# CyberForge. Dos imágenes a partir del mismo código:
#   runtime  API y worker (cambia la orden). Sin compiladores, Prisma CLI ni SQLite.
#   tools    Migraciones, administración e importación de datos anteriores.

FROM node:24-bookworm-slim AS base
# Parches de seguridad publicados después de la imagen base.
RUN apt-get update && apt-get upgrade -y && rm -rf /var/lib/apt/lists/*
ENV NODE_ENV=production
WORKDIR /app

# --- Interfaz (Vue + Vite) → web/dist
FROM base AS web
COPY package.json package-lock.json ./
RUN npm ci --include=dev --ignore-scripts
COPY vite.config.mts tsconfig.json ./
COPY web ./web
RUN npm run build

# --- Backend (NestJS) → dist
FROM base AS build
COPY backend/package.json backend/package-lock.json ./
RUN npm ci --include=dev --ignore-scripts
COPY backend/prisma ./prisma
COPY backend/src ./src
COPY backend/tsconfig.json backend/tsconfig.build.json backend/prisma.config.ts ./
RUN npm run build

# --- Solo dependencias de ejecución
FROM base AS deps
COPY backend/package.json backend/package-lock.json ./
# Sin scripts de instalación: argon2 trae su binario dentro del paquete, y se comprueba que carga.
RUN npm ci --omit=dev --omit=optional --ignore-scripts && npm cache clean --force \
    && node -e "require('argon2').hash('x').then(()=>0)"

FROM base AS tools
RUN apt-get update && apt-get install -y --no-install-recommends openssl && apt-get clean
COPY backend/package.json backend/package-lock.json ./
# El motor de migraciones se descarga al construir: en ejecución no hay salida a Internet.
RUN npm ci --omit=dev --ignore-scripts && npm rebuild @prisma/engines && npm cache clean --force \
    && node -e "new (require('better-sqlite3'))(':memory:').close()" \
    && ./node_modules/.bin/prisma version \
    && rm -rf /usr/local/lib/node_modules /usr/local/bin/npm /usr/local/bin/npx /usr/local/bin/corepack /opt/yarn-*
COPY backend/prisma ./prisma
COPY backend/prisma.config.ts ./
COPY --from=build /app/dist ./dist
COPY content ./content
ENV CONTENT_DIR=/app/content WEB_DIST=/app/web/dist
USER node
# Esquema, permisos del rol de la aplicación y contenido. Repetirlo no cambia nada.
CMD ["sh", "-ec", "./node_modules/.bin/prisma migrate deploy; node dist/cli.js db:grant; node dist/cli.js content:sync"]

FROM base AS runtime
# En ejecución no se instala nada: sin npm ni yarn hay menos que atacar y que parchear.
RUN rm -rf /usr/local/lib/node_modules /usr/local/bin/npm /usr/local/bin/npx /usr/local/bin/corepack /opt/yarn-*
COPY --from=deps /app/node_modules ./node_modules
COPY backend/package.json ./
COPY --from=build /app/dist ./dist
COPY --from=web /app/web/dist ./web/dist
COPY content ./content
ENV CONTENT_DIR=/app/content WEB_DIST=/app/web/dist
USER node
EXPOSE 3000
CMD ["node", "dist/main.js"]
