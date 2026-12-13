/**
 * Arranca PostgreSQL y Redis en contenedores propios y prepara una base de
 * datos plantilla con las migraciones, los permisos y el contenido real. Cada
 * fichero de pruebas la clona: nunca comparten datos ni tocan los de nadie.
 */
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PostgreSqlContainer } from '@testcontainers/postgresql';
import { RedisContainer } from '@testcontainers/redis';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
export const IMAGES = { postgres: 'postgres:18.7-alpine', redis: 'redis:8.12.2-alpine' };

export default async function setup() {
  const [postgres, redis] = await Promise.all([
    new PostgreSqlContainer(IMAGES.postgres)
      .withDatabase('cf_template')
      .withUsername('owner')
      .withPassword('owner-test')
      // Datos desechables: sin esperar al disco.
      .withCommand(['postgres', '-c', 'fsync=off', '-c', 'synchronous_commit=off', '-c', 'full_page_writes=off'])
      .start(),
    new RedisContainer(IMAGES.redis).withPassword('redis-test').start(),
  ]);
  globalThis.__containers = [postgres, redis];

  const address = `${postgres.getHost()}:${postgres.getPort()}`;
  const owner = `postgresql://owner:owner-test@${address}`;
  Object.assign(process.env, {
    TEST_OWNER_URL: owner,
    TEST_APP_URL: `postgresql://cyberforge_app:app-test@${address}`,
    TEST_REDIS_URL: `redis://:redis-test@${redis.getHost()}:${redis.getPort()}`,
  });
  const env = {
    ...process.env,
    NODE_OPTIONS: '',
    OWNER_DATABASE_URL: `${owner}/cf_template`,
    DATABASE_URL: `${process.env.TEST_APP_URL}/cf_template`,
    REDIS_URL: process.env.TEST_REDIS_URL,
    APP_SECRET: 'x'.repeat(32),
    METRICS_TOKEN: 'x'.repeat(32),
    CONTENT_DIR: join(ROOT, '../content'),
  };
  const run = (cmd, ...args) => execFileSync(cmd, args, { cwd: ROOT, env, stdio: ['ignore', 'ignore', 'inherit'] });
  run(join(ROOT, 'node_modules/.bin/prisma'), 'migrate', 'deploy');
  run(process.execPath, 'dist/cli.js', 'db:grant');
  run(process.execPath, 'dist/cli.js', 'content:sync');
}
