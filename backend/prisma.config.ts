import { defineConfig } from 'prisma/config';

/**
 * Solo la usan `prisma generate` y `prisma migrate`, que trabajan con el rol
 * propietario del esquema (OWNER_DATABASE_URL). La API y el worker entran con
 * otro rol, sin permisos de DDL (DATABASE_URL; ver src/database/owner-tasks.ts).
 */
export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  datasource: { url: process.env.OWNER_DATABASE_URL ?? '' },
});
