import { isDeepStrictEqual } from 'node:util';
import { Injectable } from '@nestjs/common';
import type { Db } from '../database/prisma.service.js';
import type { Issue, KnownIds, ProgressRows } from './legacy-document.js';

const ids = (rows: { id: string }[]) => new Set(rows.map((r) => r.id));
const id = { select: { id: true } } as const;

/** Escribe el progreso heredado de un usuario y comprueba lo escrito. Siempre dentro de la transacción de quien llama. */
@Injectable()
export class LegacyWriterService {
  async knownIds(db: Db): Promise<KnownIds> {
    return {
      subjects: ids(await db.subject.findMany(id)),
      units: ids(await db.unit.findMany(id)),
      topics: ids(await db.topic.findMany(id)),
      sections: ids(await db.topicSection.findMany(id)),
      exercises: ids(await db.exercise.findMany(id)),
      questions: ids(await db.assessmentQuestion.findMany(id)),
      labs: ids(await db.laboratory.findMany(id)),
      activities: ids(await db.labActivity.findMany(id)),
      concepts: ids(await db.concept.findMany(id)),
    };
  }

  /** El usuario no debe tener progreso (recién creado). */
  async write(db: Db, userId: string, rows: ProgressRows): Promise<void> {
    await db.subjectVisit.createMany({ data: rows.subjectVisits.map((r) => ({ userId, ...r })) });
    await db.topicProgress.createMany({ data: rows.topicProgress.map((r) => ({ userId, ...r })) });
    await db.sectionRead.createMany({ data: rows.sectionReads.map((r) => ({ userId, ...r })) });
    await db.exerciseProgress.createMany({ data: rows.exercises.map((r) => ({ userId, ...r })) });
    await db.conceptFavorite.createMany({ data: rows.favorites.map((r) => ({ userId, ...r })) });
    for (const { attempts, ...evaluation } of rows.evaluations) {
      const { id: evaluationId } = await db.evaluation.create({
        data: { userId, ...evaluation },
        select: { id: true },
      });
      // De uno en uno: el orden de los intentos lo da su número de secuencia.
      for (const { questions, ...attempt } of attempts) {
        await db.evaluationAttempt.create({
          data: { evaluationId, ...attempt, questions: { createMany: { data: questions } } },
        });
      }
    }
    for (const { checks, attempts, ...lab } of rows.labs) {
      await db.labProgress.create({ data: { userId, ...lab } });
      await db.labCheck.createMany({ data: checks.map((c) => ({ userId, labId: lab.labId, ...c })) });
      for (const { results, ...attempt } of attempts) {
        await db.labAttempt.create({
          data: { userId, labId: lab.labId, ...attempt, results: { createMany: { data: results } } },
        });
      }
    }
    if (rows.lastActivity) await db.lastActivity.create({ data: { userId, ...rows.lastActivity } });
  }

  async writeIssues(db: Db, source: string, issues: Issue[]): Promise<void> {
    await db.importIssue.createMany({ data: issues.map((i) => ({ source, ...i })), skipDuplicates: true });
  }

  /** Vuelve a leer de las tablas todo lo del usuario y lo compara, campo a campo, con lo que debería haber. */
  async differences(db: Db, userId: string, expected: ProgressRows): Promise<string[]> {
    const actual = await this.read(db, userId);
    return (Object.keys(expected) as (keyof ProgressRows)[]).filter(
      (k) => !isDeepStrictEqual(sorted(actual[k]), sorted(expected[k])),
    );
  }

  private async read(db: Db, userId: string): Promise<ProgressRows> {
    const where = { userId };
    const questions = {
      orderBy: { position: 'asc' },
      select: { questionId: true, position: true, optionOrder: true, correct: true },
    } as const;
    const bySeq = { orderBy: { seq: 'asc' } } as const;
    return {
      subjectVisits: await db.subjectVisit.findMany({ where, omit: { userId: true } }),
      topicProgress: await db.topicProgress.findMany({ where, omit: { userId: true } }),
      sectionReads: await db.sectionRead.findMany({ where, orderBy: { seq: 'asc' }, select: { sectionId: true } }),
      exercises: await db.exerciseProgress.findMany({ where, omit: { userId: true } }),
      evaluations: await db.evaluation.findMany({
        where,
        omit: { id: true, userId: true },
        include: { attempts: { ...bySeq, omit: { id: true, evaluationId: true, seq: true }, include: { questions } } },
      }),
      labs: await db.labProgress.findMany({
        where,
        omit: { userId: true },
        include: {
          // El origen no conoce las evidencias (resultado y datos de las prácticas externas).
          checks: { orderBy: { activityId: 'asc' }, omit: { userId: true, labId: true, outcome: true, facts: true } },
          attempts: {
            ...bySeq,
            omit: { id: true, userId: true, labId: true, seq: true },
            include: { results: { orderBy: { position: 'asc' }, omit: { attemptId: true } } },
          },
        },
      }),
      favorites: await db.conceptFavorite.findMany({ where, omit: { userId: true } }),
      lastActivity: await db.lastActivity.findUnique({ where, omit: { userId: true } }),
    };
  }
}

/** Orden estable para comparar listas cuyo orden no significa nada (los intentos conservan el suyo). */
function sorted(value: unknown): unknown {
  if (!Array.isArray(value)) return value;
  const keys = [
    'scopeKey',
    'topicId',
    'subjectId',
    'exerciseId',
    'labId',
    'conceptId',
    'sectionId',
    'activityId',
  ] as const;
  const keyOf = (row: Record<string, unknown>) => keys.map((k) => row[k]).find((v) => typeof v === 'string') as string;
  return (value as Record<string, unknown>[])
    .map((row) => (Array.isArray(row.checks) ? { ...row, checks: sorted(row.checks) } : row))
    .sort((a, b) => (keyOf(a) < keyOf(b) ? -1 : 1));
}
