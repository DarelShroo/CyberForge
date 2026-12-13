import { isDeepStrictEqual } from 'node:util';
import { Injectable, Logger } from '@nestjs/common';
import { sha256 } from '../common/crypto.js';
import type { Db } from '../database/prisma.service.js';
import { PrismaService } from '../database/prisma.service.js';
import type { Prisma } from '../generated/prisma/client.js';
import { claimCodeHash, newClaimCode } from './legacy-claim.service.js';
import { countRows, type Issue, type KnownIds, mapLegacyDocument } from './legacy-document.js';
import { hashFiles, type LegacyShared, type LegacySource, type LegacyUser, readLegacySource } from './legacy-source.js';
import { LegacyWriterService } from './legacy-writer.service.js';

const NAME_MAX = 60;

export interface UserReport {
  id: string;
  username: string;
  from: 'sqlite' | 'json';
  result: 'importado' | 'ya importado' | 'error';
  rows?: Record<string, number>;
  sourceItems?: number;
  issues?: number;
  note?: string;
}
export interface ImportReport {
  mode: 'dry-run' | 'real';
  startedAt: string;
  finishedAt: string;
  source: string;
  files: LegacySource['files'];
  originalsUntouched: boolean;
  users: UserReport[];
  sharedProgress: { contentSha256: string; result: string; newClaimCode?: string }[];
  sessionsNotMigrated: number;
  issues: (Issue & { source: string })[];
  totals: { source: { users: number; profiles: number }; target: Record<string, number> };
  ok: boolean;
}

/** Deshace la transacción del simulacro sin que cuente como error. */
class DryRun extends Error {}

const canonical = (v: unknown): string =>
  JSON.stringify(v, (_k, x: unknown) =>
    x && typeof x === 'object' && !Array.isArray(x)
      ? Object.fromEntries(Object.entries(x).sort(([a], [b]) => (a < b ? -1 : 1)))
      : x,
  );

/**
 * Migración de la versión anterior (SQLite y JSON) a PostgreSQL.
 *
 * Un usuario por transacción: cuenta, progreso, incidencias y marca de
 * importado se guardan juntos, y solo si lo releído coincide con el origen.
 * Repetirla no duplica ni pisa nada: lo ya marcado se salta aunque el alumno
 * haya seguido avanzando. El simulacro recorre exactamente el mismo camino y
 * deshace cada transacción.
 */
@Injectable()
export class LegacyImporterService {
  private readonly logger = new Logger(LegacyImporterService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly writer: LegacyWriterService,
  ) {}

  async run(dir: string, { dryRun }: { dryRun: boolean }): Promise<ImportReport> {
    const startedAt = new Date().toISOString();
    if (!(await this.prisma.contentRevision.count()))
      throw new Error('Publica antes el contenido del curso (content:sync): el progreso se enlaza con él.');
    const source = await readLegacySource(dir);
    const known = await this.writer.knownIds(this.prisma);
    const report: ImportReport = {
      mode: dryRun ? 'dry-run' : 'real',
      startedAt,
      finishedAt: '',
      source: dir,
      files: source.files,
      originalsUntouched: false,
      users: [],
      sharedProgress: [],
      sessionsNotMigrated: source.sessions,
      issues: [],
      totals: { source: { users: source.users.length, profiles: source.users.length }, target: {} },
      ok: false,
    };

    const problems = source.problems.map((p) => ({
      path: p.path,
      reason: p.reason,
      payload: JSON.parse(JSON.stringify(p.payload ?? null)) as Prisma.InputJsonValue,
    }));
    report.issues.push(...problems.map((p) => ({ source: 'origen', ...p })));
    await this.transaction(dryRun, (tx) => this.writer.writeIssues(tx, 'origen', problems));

    for (const user of source.users) report.users.push(await this.importUser(user, known, dryRun, report));
    for (const shared of source.shared) report.sharedProgress.push(await this.importShared(shared, dryRun));

    const ids = source.users.map((u) => u.id);
    report.totals.target = {
      users: await this.prisma.user.count({ where: { id: { in: ids } } }),
      profiles: await this.prisma.profile.count({ where: { userId: { in: ids } } }),
    };
    report.originalsUntouched = isDeepStrictEqual(await hashFiles(dir), source.files);
    report.finishedAt = new Date().toISOString();
    const complete =
      dryRun || (report.totals.target.users === ids.length && report.totals.target.profiles === ids.length);
    report.ok =
      complete &&
      report.originalsUntouched &&
      report.users.every((u) => u.result !== 'error') &&
      report.sharedProgress.every((s) => !s.result.startsWith('error'));
    return report;
  }

  private async transaction(dryRun: boolean, fn: (tx: Db) => Promise<void>): Promise<void> {
    try {
      await this.prisma.$transaction(
        async (tx) => {
          await fn(tx);
          if (dryRun) throw new DryRun();
        },
        { timeout: 120_000, maxWait: 30_000 },
      );
    } catch (err) {
      if (!(err instanceof DryRun)) throw err;
    }
  }

  private async importUser(
    user: LegacyUser,
    known: KnownIds,
    dryRun: boolean,
    report: ImportReport,
  ): Promise<UserReport> {
    const base = { id: user.id, username: user.username, from: user.from };
    const source = `user:${user.id}`;
    const digest = sha256(canonical(user.document));
    const done = await this.prisma.importRecord.findUnique({ where: { source } });
    if (done) {
      return {
        ...base,
        result: 'ya importado',
        note:
          done.sha256 === digest
            ? undefined
            : 'El origen ha cambiado desde que se importó; no se vuelve a importar para no pisar el progreso actual.',
      };
    }
    const { rows, issues, sourceItems } = mapLegacyDocument(user.document, known);
    const name = user.name.trim() || user.username;
    if (name.length > NAME_MAX)
      issues.push({ path: 'profile.name', reason: `Nombre recortado a ${NAME_MAX} caracteres`, payload: name });
    const counts = countRows(rows);
    try {
      await this.transaction(dryRun, async (tx) => {
        await tx.user.create({
          data: {
            id: user.id,
            username: user.username,
            passwordHash: user.passwordHash,
            passwordChangedAt: new Date(user.createdAt),
            status: user.active ? 'ACTIVE' : 'DISABLED',
            createdAt: new Date(user.createdAt),
            lastLoginAt: user.lastLoginAt ? new Date(user.lastLoginAt) : null,
            profile: {
              create: {
                displayName: name.slice(0, NAME_MAX),
                createdAt: new Date(user.createdAt),
                adoptedLegacyAt: user.adoptedLegacyAt ? new Date(user.adoptedLegacyAt) : null,
              },
            },
          },
        });
        await this.writer.write(tx, user.id, rows);
        await this.writer.writeIssues(tx, source, issues);
        await tx.importRecord.create({
          data: { source, sha256: digest, summary: { ...counts, incidencias: issues.length } },
        });
        const differences = await this.writer.differences(tx, user.id, rows);
        if (differences.length) throw new Error(`Lo guardado no coincide con el origen en: ${differences.join(', ')}`);
      });
    } catch (err) {
      const duplicate = (err as { code?: string }).code === 'P2002';
      const note = duplicate
        ? 'Ya existe otra cuenta con ese identificador o nombre de usuario.'
        : (err as Error).message;
      this.logger.error(`No se ha importado a ${user.id}: ${note}`);
      return { ...base, result: 'error', note };
    }
    report.issues.push(...issues.map((i) => ({ source, ...i })));
    return { ...base, result: 'importado', rows: counts, sourceItems, issues: issues.length };
  }

  private async importShared(shared: LegacyShared, dryRun: boolean): Promise<ImportReport['sharedProgress'][number]> {
    const { contentSha256 } = shared;
    if (await this.prisma.legacyProgress.findUnique({ where: { contentSha256 } }))
      return { contentSha256, result: 'ya importado' };
    const code = shared.claimCode ?? newClaimCode();
    try {
      await this.transaction(dryRun, async (tx) => {
        const claimedBy = shared.claimed?.userId
          ? await tx.user.findUnique({ where: { id: shared.claimed.userId }, select: { id: true } })
          : null;
        await tx.legacyProgress.create({
          data: {
            contentSha256,
            document: shared.document as Prisma.InputJsonObject,
            claimCodeHash: claimCodeHash(code),
            claimedAt: shared.claimed ? new Date(shared.claimed.at) : null,
            claimedById: claimedBy?.id,
          },
        });
      });
    } catch (err) {
      return { contentSha256, result: `error: ${(err as Error).message}` };
    }
    const result = shared.claimed ? 'importado (ya reclamado)' : 'importado, pendiente de reclamar con su código';
    return { contentSha256, result, ...(!shared.claimCode && !shared.claimed ? { newClaimCode: code } : {}) };
  }

  /**
   * Compara otra vez el origen con PostgreSQL sin escribir nada. Tiene sentido
   * justo después de importar: cuando alguien avanza, deja de coincidir.
   */
  async verify(dir: string): Promise<{ ok: boolean; users: { id: string; username: string; result: string }[] }> {
    const source = await readLegacySource(dir);
    const known = await this.writer.knownIds(this.prisma);
    const users = [];
    for (const user of source.users) {
      const stored = await this.prisma.user.findUnique({
        where: { id: user.id },
        select: { username: true, profile: { select: { userId: true } } },
      });
      const differences = stored
        ? await this.writer.differences(this.prisma, user.id, mapLegacyDocument(user.document, known).rows)
        : [];
      const result = !stored
        ? 'falta la cuenta'
        : !stored.profile || stored.username !== user.username
          ? 'la cuenta no coincide'
          : differences.length
            ? `difiere en: ${differences.join(', ')}`
            : 'coincide';
      users.push({ id: user.id, username: user.username, result });
    }
    return { ok: users.every((u) => u.result === 'coincide'), users };
  }
}
