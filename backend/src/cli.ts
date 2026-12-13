#!/usr/bin/env node
import 'reflect-metadata';
import { writeFile } from 'node:fs/promises';
import { createInterface } from 'node:readline/promises';
import { Writable } from 'node:stream';
import { parseArgs } from 'node:util';
import { type INestApplicationContext, Module } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { Logger } from 'nestjs-pino';
import { USERNAME_MESSAGE, USERNAME_RE } from './auth/dto.js';
import { readContent } from './catalog/content-reader.js';
import { ContentInvalidError, ContentPublisherService } from './catalog/content-publisher.service.js';
import { validateContent } from './catalog/content-validator.js';
import { AppConfig, ConfigError } from './config/app-config.js';
import { CoreModule } from './core.module.js';
import { applyGrants, pruneAudit } from './database/owner-tasks.js';
import { Role } from './generated/prisma/client.js';
import { LegacyClaimService } from './legacy-import/legacy-claim.service.js';
import { type ImportReport, LegacyImporterService } from './legacy-import/legacy-importer.service.js';
import { LegacyModule } from './legacy-import/legacy.module.js';
import { UsersModule } from './users/users.module.js';
import { type Actor, UsersService } from './users/users.service.js';

const HELP = `Uso: cli <orden> [opciones]

Cuentas
  admin:create <usuario> [--name N] [--password-stdin | --link]
                              crea un administrador. Pide la contraseña por la terminal;
                              con --password-stdin la lee de la entrada estándar y con
                              --link devuelve un enlace de un solo uso para elegirla
  admin:grant <usuario> [--role ADMIN|TEACHER|STUDENT]
                              cambia el rol de una cuenta que ya existe (por defecto ADMIN)
  user:reset-link <usuario>   enlace de un solo uso para elegir contraseña

Contenido
  content:validate            revisa ./content sin tocar la base de datos
  content:sync [--force]      publica ./content en PostgreSQL

Migración desde la versión anterior (SQLite y JSON)
  legacy:import --source DIR [--dry-run] [--report FICHERO]
  legacy:verify --source DIR  compara de nuevo el origen con PostgreSQL
  legacy:claim-code           emite un código nuevo para el progreso sin reclamar

Base de datos (con el rol propietario, en OWNER_DATABASE_URL)
  db:grant                    crea o actualiza el rol de la aplicación (el de DATABASE_URL)
  audit:prune                 borra la auditoría más antigua que AUDIT_RETENTION_DAYS
`;

@Module({ imports: [CoreModule, UsersModule, LegacyModule] })
class CliModule {}

const CLI: Actor = { userId: null };
const out = (text: string) => void process.stdout.write(`${text}\n`);
class UsageError extends Error {}

async function withApp<T>(fn: (app: INestApplicationContext) => Promise<T>): Promise<T> {
  const app = await NestFactory.createApplicationContext(CliModule, { bufferLogs: true });
  app.useLogger(app.get(Logger));
  try {
    return await fn(app);
  } finally {
    await app.close();
  }
}

async function readStdin(): Promise<string> {
  const chunks: Buffer[] = [];
  for await (const chunk of process.stdin) chunks.push(chunk as Buffer);
  return Buffer.concat(chunks)
    .toString('utf8')
    .replace(/\r?\n$/, '');
}

/** Pide la contraseña dos veces sin mostrarla. Nunca se acepta como argumento: quedaría en el historial y en `ps`. */
async function askPassword(): Promise<string> {
  if (!process.stdin.isTTY)
    throw new UsageError('No hay terminal para pedir la contraseña: usa --password-stdin o --link.');
  let muted = false;
  const output = new Writable({
    write(chunk: Buffer, _enc, done) {
      if (!muted) process.stderr.write(chunk);
      done();
    },
  });
  const rl = createInterface({ input: process.stdin, output, terminal: true });
  const ask = async (question: string) => {
    process.stderr.write(question);
    muted = true;
    const answer = await rl.question('');
    muted = false;
    process.stderr.write('\n');
    return answer;
  };
  try {
    const password = await ask('Contraseña: ');
    if ((await ask('Repítela: ')) !== password) throw new UsageError('Las contraseñas no coinciden.');
    return password;
  } finally {
    rl.close();
  }
}

function ownerUrl(): string {
  const url = process.env.OWNER_DATABASE_URL;
  if (!url) throw new ConfigError('Falta OWNER_DATABASE_URL (rol propietario de la base de datos).');
  return url;
}

function printReport(r: ImportReport): void {
  out(`Migración (${r.mode === 'dry-run' ? 'simulacro: no se ha guardado nada' : 'real'}) desde ${r.source}`);
  for (const f of r.files) out(`  ${f.sha256.slice(0, 12)}  ${String(f.bytes).padStart(9)} B  ${f.path}`);
  out(`Originales sin modificar: ${r.originalsUntouched ? 'sí' : 'NO'}`);
  for (const u of r.users) {
    out(`- ${u.username} (${u.id}, ${u.from}): ${u.result}${u.note ? ` — ${u.note}` : ''}`);
    if (u.rows)
      out(
        `    ${Object.entries(u.rows)
          .map(([k, n]) => `${k}=${n}`)
          .join(' ')} (elementos en origen: ${u.sourceItems}, incidencias: ${u.issues})`,
      );
  }
  for (const s of r.sharedProgress) {
    out(`- progreso anterior a las cuentas (${s.contentSha256.slice(0, 12)}): ${s.result}`);
    if (s.newClaimCode && r.mode === 'real')
      out(`    código para reclamarlo: ${s.newClaimCode} (no se volverá a mostrar)`);
  }
  if (r.sessionsNotMigrated)
    out(
      `Sesiones abiertas en origen que no se migran: ${r.sessionsNotMigrated} (cada persona entra de nuevo con su contraseña)`,
    );
  for (const i of r.issues) out(`! ${i.source} ${i.path}: ${i.reason}`);
  out(
    `Cuentas en origen: ${r.totals.source.users}; en PostgreSQL: ${r.mode === 'dry-run' ? '(simulacro)' : r.totals.target.users}`,
  );
  out(r.ok ? 'Resultado: correcto' : 'Resultado: CON ERRORES');
}

async function main(argv: string[]): Promise<number> {
  const { values: opt, positionals } = parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      name: { type: 'string' },
      role: { type: 'string' },
      link: { type: 'boolean' },
      'password-stdin': { type: 'boolean' },
      force: { type: 'boolean' },
      source: { type: 'string' },
      'dry-run': { type: 'boolean' },
      report: { type: 'string' },
      help: { type: 'boolean', short: 'h' },
    },
  });
  const [command, argument] = positionals;
  const username = () => {
    const value = argument?.trim().toLowerCase() ?? '';
    if (!USERNAME_RE.test(value)) throw new UsageError(argument ? USERNAME_MESSAGE : 'Falta el nombre de usuario.');
    return value;
  };
  const source = () => {
    if (!opt.source) throw new UsageError('Indica el directorio de datos anterior con --source.');
    return opt.source;
  };
  if (opt.help || !command) {
    out(HELP);
    return command || opt.help ? 0 : 2;
  }

  switch (command) {
    case 'admin:create': {
      const name = username();
      const password = opt.link ? undefined : opt['password-stdin'] ? await readStdin() : await askPassword();
      if (password === '') throw new UsageError('La contraseña está vacía.');
      return withApp(async (app) => {
        const { user, resetLink } = await app
          .get(UsersService)
          .create(CLI, { username: name, name: opt.name, role: 'ADMIN', password });
        out(`Administrador creado: ${user.username} (${user.id})`);
        if (resetLink)
          out(
            `Enlace para elegir la contraseña (un solo uso, caduca ${resetLink.expiresAt.toISOString()}):\n${resetLink.url}`,
          );
        return 0;
      });
    }
    case 'admin:grant': {
      const name = username();
      const role = (opt.role ?? 'ADMIN') as Role;
      if (!Object.values(Role).includes(role))
        throw new UsageError(`--role debe ser uno de: ${Object.values(Role).join(', ')}.`);
      return withApp(async (app) => {
        const users = app.get(UsersService);
        const user = await users.update(CLI, (await users.findByUsername(name)).id, { role });
        out(`${user.username} es ahora ${user.role}. Se han cerrado sus sesiones.`);
        return 0;
      });
    }
    case 'user:reset-link': {
      const name = username();
      return withApp(async (app) => {
        const users = app.get(UsersService);
        const { url, expiresAt } = await users.resetLink(CLI, (await users.findByUsername(name)).id);
        out(`Enlace de un solo uso (caduca ${expiresAt.toISOString()}):\n${url}`);
        return 0;
      });
    }
    case 'content:validate': {
      const problems = validateContent(await readContent(process.env.CONTENT_DIR ?? '../content'));
      for (const p of problems) out(`- ${p}`);
      out(problems.length ? `${problems.length} problema(s).` : 'El contenido es válido.');
      return problems.length ? 1 : 0;
    }
    case 'content:sync':
      return withApp(async (app) => {
        const r = await app.get(ContentPublisherService).sync({ force: opt.force });
        out(
          r.published
            ? `Revisión ${r.revisionId} publicada: ${r.created} altas, ${r.updated} cambios, ${r.archived} archivados.`
            : `Sin cambios (revisión ${r.revisionId}).`,
        );
        return 0;
      });
    case 'legacy:import': {
      const dir = source();
      return withApp(async (app) => {
        const report = await app.get(LegacyImporterService).run(dir, { dryRun: opt['dry-run'] ?? false });
        printReport(report);
        // El informe lleva nombres de usuario y progreso: solo para quien lo ejecuta.
        if (opt.report)
          await writeFile(opt.report, `${JSON.stringify(report, null, 2)}\n`, { mode: 0o600, flag: 'wx' });
        return report.ok ? 0 : 1;
      });
    }
    case 'legacy:verify': {
      const dir = source();
      return withApp(async (app) => {
        const { ok, users } = await app.get(LegacyImporterService).verify(dir);
        for (const u of users) out(`- ${u.username} (${u.id}): ${u.result}`);
        out(ok ? 'Todo coincide con el origen.' : 'Hay diferencias con el origen.');
        return ok ? 0 : 1;
      });
    }
    case 'legacy:claim-code':
      return withApp(async (app) => {
        const code = await app.get(LegacyClaimService).reissue();
        out(
          code ? `Código nuevo (el anterior ya no vale): ${code}` : 'No hay progreso anterior pendiente de reclamar.',
        );
        return code ? 0 : 1;
      });
    case 'db:grant': {
      const role = await applyGrants(ownerUrl(), new AppConfig().databaseUrl);
      out(`Rol «${role}» preparado: lee y escribe filas, sin cambiar el esquema ni reescribir la auditoría.`);
      return 0;
    }
    case 'audit:prune': {
      const { auditRetentionDays: days } = new AppConfig();
      out(`Eventos de auditoría eliminados (más de ${days} días): ${await pruneAudit(ownerUrl(), days)}`);
      return 0;
    }
    default:
      throw new UsageError(`Orden desconocida: ${command}`);
  }
}

// La salida es para una persona (o un guion): del registro interesan los avisos.
process.env.LOG_LEVEL ??= 'warn';

main(process.argv.slice(2)).then(
  (code) => process.exit(code),
  (err: Error) => {
    const expected =
      err instanceof UsageError ||
      err instanceof ConfigError ||
      err instanceof ContentInvalidError ||
      err.name === 'AppError' ||
      'getStatus' in err;
    process.stderr.write(`${expected ? err.message : (err.stack ?? err.message)}\n`);
    if (err instanceof ContentInvalidError) process.stderr.write(`${err.problems.map((p) => `- ${p}`).join('\n')}\n`);
    process.exit(err instanceof UsageError ? 2 : 1);
  },
);
