import { Injectable } from '@nestjs/common';
import { conflict } from '../common/errors.js';
import type { Db } from '../database/prisma.service.js';
import { PrismaService } from '../database/prisma.service.js';
import type { EvaluationKind } from '../generated/prisma/client.js';
import type { EvaluationRecord, ExerciseRecord, LabRecord, ProgressDocument } from './progress-document.js';
import { emptyDocument } from './progress-document.js';

const iso = (d: Date | null | undefined): string | undefined => d?.toISOString();
const live = { archivedAt: null };
/** '<asig>/<tema>#<sección>' o '<asig>/<tema>:<ejercicio>' → [tema, último tramo]. */
const splitAt = (id: string, mark: string): [string, string] => {
  const i = id.indexOf(mark);
  return [id.slice(0, i), id.slice(i + 1)];
};

export interface EvaluationScopeRef {
  kind: EvaluationKind;
  key: string;
  subjectId: string;
  unitId: string | null;
  topicId: string | null;
}
export interface PendingAttempt {
  id: string;
  createdAt: string;
  questions: { questionId: string; optionOrder: number[] }[];
}
export interface AttemptOutcome {
  score: number;
  passed: boolean;
  total: number;
  correctCount: number;
  results: { questionId: string; correct: boolean }[];
}

/**
 * Acceso al progreso. Todos los métodos reciben el usuario y filtran por él:
 * ninguno puede tocar datos de otra persona. Cada acción del alumno es una
 * sentencia atómica o una transacción, así que dos pestañas a la vez no
 * pierden intentos ni duplican filas.
 */
@Injectable()
export class ProgressRepository {
  constructor(private readonly prisma: PrismaService) {}

  /** Foto completa del progreso, con un número fijo de consultas. Ignora el contenido archivado. */
  async read(userId: string): Promise<ProgressDocument> {
    const where = { userId };
    const [subjects, topics, sections, exercises, evaluations, labs, last] = await Promise.all([
      this.prisma.subjectVisit.findMany({ where }),
      this.prisma.topicProgress.findMany({ where }),
      this.prisma.sectionRead.findMany({
        where: { userId, section: live },
        orderBy: { seq: 'asc' },
        select: { sectionId: true },
      }),
      this.prisma.exerciseProgress.findMany({ where: { userId, exercise: live } }),
      this.prisma.evaluation.findMany({
        where,
        include: {
          attempts: {
            orderBy: { seq: 'asc' },
            select: { status: true, submittedAt: true, score: true, passed: true, total: true, correctCount: true },
          },
        },
      }),
      this.prisma.labProgress.findMany({
        where,
        include: {
          checks: { where: { activity: live } },
          attempts: { orderBy: { seq: 'asc' }, include: { results: { orderBy: { position: 'asc' } } } },
        },
      }),
      this.prisma.lastActivity.findUnique({
        where,
        include: { topic: { select: { title: true, subjectId: true, slug: true } }, lab: { select: { title: true } } },
      }),
    ]);

    const doc = emptyDocument();
    for (const s of subjects)
      doc.subjects[s.subjectId] = { firstVisit: iso(s.firstVisitAt), lastVisit: iso(s.lastVisitAt) };
    for (const t of topics)
      doc.topics[t.topicId] = { firstVisit: iso(t.firstVisitAt), lastVisit: iso(t.lastVisitAt), sectionsRead: [] };
    for (const { sectionId } of sections) {
      const [topic, section] = splitAt(sectionId, '#');
      (doc.topics[topic] ??= { sectionsRead: [] }).sectionsRead.push(section);
    }
    for (const e of exercises) {
      const [topic, exercise] = splitAt(e.exerciseId, ':');
      (doc.exercises[topic] ??= {})[exercise] = {
        attempts: e.attempts,
        correct: e.solved,
        lastResult: e.lastResult ?? undefined,
        lastAttempt: iso(e.lastAttemptAt),
        solvedAt: iso(e.solvedAt),
        solutionViewedAt: iso(e.solutionViewedAt),
        solutionBeforeSolve: e.solutionBeforeSolve || undefined,
      };
    }
    for (const e of evaluations) {
      const record: EvaluationRecord = {
        attempts: e.attempts
          .filter((a) => a.status === 'SUBMITTED')
          .map((a) => ({
            at: iso(a.submittedAt),
            score: a.score!,
            passed: a.passed!,
            total: a.total ?? undefined,
            correctCount: a.correctCount ?? undefined,
          })),
        best: e.bestScore,
        first: e.firstScore ?? undefined,
        passedAt: iso(e.passedAt),
        hasPending: e.attempts.some((a) => a.status === 'PENDING'),
      };
      (e.kind === 'TOPIC' ? doc.assessments : doc.exams)[e.scopeKey] = record;
    }
    for (const l of labs) {
      const record: LabRecord = {
        startedAt: iso(l.startedAt) ?? null,
        session: l.machineSession,
        resets: l.resets,
        checks: Object.fromEntries(
          l.checks.map((c) => [
            splitAt(c.activityId, ':')[1],
            {
              passed: c.passed,
              message: c.message ?? undefined,
              at: iso(c.checkedAt),
              ...(c.outcome && { outcome: c.outcome, facts: c.facts as Record<string, string> }),
            },
          ]),
        ),
        attempts: l.attempts.map((a) => ({
          score: a.score,
          passed: a.passed,
          passedCount: a.passedCount,
          total: a.total,
          results: a.results.map((r) => ({
            activityId: splitAt(r.activityId, ':')[1],
            title: r.title,
            passed: r.passed,
            message: r.message ?? undefined,
          })),
          finishedAt: iso(a.finishedAt),
        })),
        bestScore: l.bestScore,
        completedAt: iso(l.completedAt) ?? null,
        lastActivity: iso(l.lastActivityAt),
      };
      doc.labs[l.labId] = record;
    }
    if (last?.topic)
      doc.lastActivity = {
        type: 'topic',
        subjectId: last.topic.subjectId,
        topicId: last.topic.slug,
        title: last.topic.title,
        at: last.at.toISOString(),
      };
    else if (last?.lab)
      doc.lastActivity = { type: 'lab', labId: last.labId!, title: last.lab.title, at: last.at.toISOString() };
    return doc;
  }

  // ------------------------------------------------------------- contenido

  async visitSubject(userId: string, subjectId: string, db: Db = this.prisma): Promise<void> {
    const at = new Date();
    await db.subjectVisit.upsert({
      where: { userId_subjectId: { userId, subjectId } },
      create: { userId, subjectId, firstVisitAt: at, lastVisitAt: at },
      update: { lastVisitAt: at },
    });
  }

  private async touchTopic(db: Db, userId: string, topicId: string, at: Date): Promise<void> {
    await db.topicProgress.upsert({
      where: { userId_topicId: { userId, topicId } },
      create: { userId, topicId, firstVisitAt: at, lastVisitAt: at },
      update: { lastVisitAt: at },
    });
  }

  private async setLastActivity(
    db: Db,
    userId: string,
    target: { topicId: string } | { labId: string },
    at: Date,
  ): Promise<void> {
    const data = { topicId: null, labId: null, ...target, at };
    await db.lastActivity.upsert({ where: { userId }, create: { userId, ...data }, update: data });
  }

  async visitTopic(userId: string, subjectId: string, topicId: string): Promise<void> {
    const at = new Date();
    await this.prisma.$transaction(async (tx) => {
      await this.touchTopic(tx, userId, topicId, at);
      await this.visitSubject(userId, subjectId, tx);
      await this.setLastActivity(tx, userId, { topicId }, at);
    });
  }

  async markSectionRead(userId: string, topicId: string, sectionId: string): Promise<void> {
    const at = new Date();
    await this.prisma.$transaction(async (tx) => {
      await this.touchTopic(tx, userId, topicId, at);
      await tx.sectionRead.createMany({ data: [{ userId, sectionId, readAt: at }], skipDuplicates: true });
    });
  }

  /** Suma un intento. Un acierto no se pierde por fallar después. */
  async recordExercise(
    userId: string,
    exerciseId: string,
    correct: boolean,
  ): Promise<Pick<ExerciseRecord, 'attempts' | 'correct'>> {
    const at = new Date();
    const [row] = await this.prisma.$queryRaw<{ attempts: number; correct: boolean }[]>`
      INSERT INTO exercise_progress (user_id, exercise_id, attempts, solved, last_result, last_attempt_at, solved_at)
      VALUES (${userId}::uuid, ${exerciseId}, 1, ${correct}, ${correct}, ${at}, ${correct ? at : null})
      ON CONFLICT (user_id, exercise_id) DO UPDATE SET
        attempts = exercise_progress.attempts + 1,
        last_result = EXCLUDED.last_result,
        last_attempt_at = EXCLUDED.last_attempt_at,
        solved = exercise_progress.solved OR EXCLUDED.solved,
        solved_at = COALESCE(exercise_progress.solved_at, EXCLUDED.solved_at)
      RETURNING attempts, solved AS correct`;
    return row!;
  }

  exercise(userId: string, exerciseId: string) {
    return this.prisma.exerciseProgress.findUnique({
      where: { userId_exerciseId: { userId, exerciseId } },
      select: { attempts: true, solved: true },
    });
  }

  /** Abrir la solución antes de resolver queda anotado (el ejercicio contará la mitad). */
  async recordSolutionView(userId: string, exerciseId: string): Promise<void> {
    const at = new Date();
    await this.prisma.$executeRaw`
      UPDATE exercise_progress SET
        solution_viewed_at = COALESCE(solution_viewed_at, ${at}),
        solution_before_solve = solution_before_solve OR NOT solved
      WHERE user_id = ${userId}::uuid AND exercise_id = ${exerciseId}`;
  }

  // ----------------------------------------------------------- evaluaciones

  async evaluation(userId: string, scopeKey: string): Promise<EvaluationRecord | null> {
    const e = await this.prisma.evaluation.findUnique({
      where: { userId_scopeKey: { userId, scopeKey } },
      include: { attempts: { orderBy: { seq: 'asc' } } },
    });
    if (!e) return null;
    return {
      attempts: e.attempts
        .filter((a) => a.status === 'SUBMITTED')
        .map((a) => ({
          at: iso(a.submittedAt),
          score: a.score!,
          passed: a.passed!,
          total: a.total ?? undefined,
          correctCount: a.correctCount ?? undefined,
        })),
      best: e.bestScore,
      first: e.firstScore ?? undefined,
      passedAt: iso(e.passedAt),
      hasPending: e.attempts.some((a) => a.status === 'PENDING'),
    };
  }

  async pendingAttempt(userId: string, scopeKey: string): Promise<PendingAttempt | null> {
    const attempt = await this.prisma.evaluationAttempt.findFirst({
      where: { status: 'PENDING', evaluation: { userId, scopeKey } },
      include: { questions: { orderBy: { position: 'asc' }, select: { questionId: true, optionOrder: true } } },
    });
    return (
      attempt && {
        id: attempt.id,
        createdAt: (attempt.createdAt ?? new Date()).toISOString(),
        questions: attempt.questions,
      }
    );
  }

  /**
   * Guarda un intento nuevo, o devuelve el que ya estaba en curso: con dos
   * peticiones a la vez, el cerrojo sobre la evaluación deja pasar solo a una.
   */
  async openAttempt(
    userId: string,
    scope: EvaluationScopeRef,
    create: () => PendingAttempt['questions'],
  ): Promise<PendingAttempt> {
    await this.prisma.$transaction(async (tx) => {
      const { kind, key: scopeKey, subjectId, unitId, topicId } = scope;
      await tx.evaluation.createMany({
        data: [{ userId, kind, scopeKey, subjectId, unitId, topicId }],
        skipDuplicates: true,
      });
      const [row] = await tx.$queryRaw<{ id: string }[]>`
        SELECT id FROM evaluations WHERE user_id = ${userId}::uuid AND scope_key = ${scopeKey} FOR UPDATE`;
      const evaluationId = row!.id;
      if (await tx.evaluationAttempt.findFirst({ where: { evaluationId, status: 'PENDING' }, select: { id: true } }))
        return;
      await tx.evaluationAttempt.create({
        data: {
          evaluationId,
          status: 'PENDING',
          createdAt: new Date(),
          questions: { create: create().map((q, position) => ({ ...q, position })) },
        },
      });
    });
    return (await this.pendingAttempt(userId, scope.key))!;
  }

  /** Cierra el intento en curso. Entregarlo dos veces a la vez solo cuenta una. */
  async submitAttempt(
    userId: string,
    scopeKey: string,
    attemptId: string,
    outcome: AttemptOutcome,
  ): Promise<EvaluationRecord> {
    const at = new Date();
    await this.prisma.$transaction(async (tx) => {
      const { count } = await tx.evaluationAttempt.updateMany({
        where: { id: attemptId, status: 'PENDING', evaluation: { userId, scopeKey } },
        data: {
          status: 'SUBMITTED',
          submittedAt: at,
          score: outcome.score,
          passed: outcome.passed,
          total: outcome.total,
          correctCount: outcome.correctCount,
        },
      });
      if (count !== 1) throw conflict('Ese intento ya se ha entregado.');
      for (const correct of [true, false]) {
        const ids = outcome.results.filter((r) => r.correct === correct).map((r) => r.questionId);
        if (ids.length)
          await tx.attemptQuestion.updateMany({ where: { attemptId, questionId: { in: ids } }, data: { correct } });
      }
      await tx.$executeRaw`
        UPDATE evaluations SET
          best_score = GREATEST(COALESCE(best_score, 0), ${outcome.score}::int),
          first_score = COALESCE(first_score, ${outcome.score}::int),
          passed_at = COALESCE(passed_at, ${outcome.passed ? at : null}::timestamptz)
        WHERE user_id = ${userId}::uuid AND scope_key = ${scopeKey}`;
    });
    return (await this.evaluation(userId, scopeKey))!;
  }

  // ----------------------------------------------------------- laboratorios

  /** Máquina (re)creada: sesión nueva, sin comprobaciones. */
  async startLab(userId: string, labId: string, machineSession: string | null, isReset: boolean): Promise<void> {
    const at = new Date();
    await this.prisma.$transaction(async (tx) => {
      await tx.$executeRaw`
        INSERT INTO lab_progress (user_id, lab_id, started_at, resets, machine_session, last_activity_at)
        VALUES (${userId}::uuid, ${labId}, ${at}, ${isReset ? 1 : 0}, ${machineSession}, ${at})
        ON CONFLICT (user_id, lab_id) DO UPDATE SET
          started_at = COALESCE(lab_progress.started_at, EXCLUDED.started_at),
          resets = lab_progress.resets + EXCLUDED.resets,
          machine_session = EXCLUDED.machine_session,
          last_activity_at = EXCLUDED.last_activity_at`;
      await tx.labCheck.deleteMany({ where: { userId, labId } });
      await this.setLastActivity(tx, userId, { labId }, at);
    });
  }

  /** Guarda una comprobación de la sesión vigente; una de otra máquina o código anterior se rechaza (409). */
  async recordCheck(
    userId: string,
    labId: string,
    activityId: string,
    result: { passed: boolean; message?: string; outcome?: string; facts?: Record<string, string> },
    machineSession: string,
    /** Actividades cuya comprobación deja de valer porque dependía de esta. */
    invalidated: string[] = [],
  ): Promise<void> {
    const at = new Date();
    const data = {
      passed: result.passed,
      message: result.message ?? null,
      outcome: result.outcome ?? null,
      facts: result.facts ?? {},
      checkedAt: at,
    };
    await this.prisma.$transaction(async (tx) => {
      await tx.labProgress.createMany({ data: [{ userId, labId }], skipDuplicates: true });
      const [lab] = await tx.$queryRaw<{ machine_session: string | null }[]>`
        SELECT machine_session FROM lab_progress WHERE user_id = ${userId}::uuid AND lab_id = ${labId} FOR UPDATE`;
      if (lab!.machine_session !== machineSession) {
        // Resultado de una máquina (o un código) anterior a un reinicio: no puede pisar la sesión nueva.
        if (lab!.machine_session !== null)
          throw conflict('El laboratorio se ha reiniciado mientras se comprobaba. Vuelve a intentarlo.');
        await tx.labCheck.deleteMany({ where: { userId, labId } });
      }
      if (invalidated.length) await tx.labCheck.deleteMany({ where: { userId, activityId: { in: invalidated } } });
      await tx.labCheck.upsert({
        where: { userId_activityId: { userId, activityId } },
        create: { userId, labId, activityId, ...data },
        update: data,
      });
      await tx.labProgress.update({
        where: { userId_labId: { userId, labId } },
        data: { machineSession, lastActivityAt: at },
      });
    });
  }

  async recordLabAttempt(
    userId: string,
    labId: string,
    attempt: {
      score: number;
      passed: boolean;
      passedCount: number;
      total: number;
      results: { activityId: string; title: string; passed: boolean; message?: string }[];
    },
  ): Promise<void> {
    const at = new Date();
    const { results, ...totals } = attempt;
    await this.prisma.$transaction(async (tx) => {
      await tx.labAttempt.create({
        data: {
          userId,
          labId,
          finishedAt: at,
          ...totals,
          results: { create: results.map((r, position) => ({ ...r, position })) },
        },
      });
      await tx.$executeRaw`
        UPDATE lab_progress SET
          best_score = GREATEST(COALESCE(best_score, 0), ${attempt.score}::int),
          completed_at = COALESCE(completed_at, ${attempt.passed ? at : null}::timestamptz),
          last_activity_at = ${at}
        WHERE user_id = ${userId}::uuid AND lab_id = ${labId}`;
    });
  }

  /** Descarta las comprobaciones de máquinas que ya no existen. */
  async expireSessions(userId: string, isLive: (labId: string, session: string) => boolean): Promise<void> {
    const rows = await this.prisma.labProgress.findMany({
      where: { userId, machineSession: { not: null } },
      select: { labId: true, machineSession: true },
    });
    for (const { labId, machineSession } of rows.filter((r) => !isLive(r.labId, r.machineSession!))) {
      await this.prisma.$transaction(async (tx) => {
        // Si mientras tanto se ha iniciado otra máquina, la sesión ya no es esta y no se toca nada.
        const { count } = await tx.labProgress.updateMany({
          where: { userId, labId, machineSession },
          data: { machineSession: null },
        });
        if (count) await tx.labCheck.deleteMany({ where: { userId, labId } });
      });
    }
  }

  // -------------------------------------------------------------- reinicios

  async resetLab(db: Db, userId: string, labId: string): Promise<void> {
    await db.labProgress.deleteMany({ where: { userId, labId } });
    await db.lastActivity.deleteMany({ where: { userId, labId } });
  }

  /** Todo lo registrado de una asignatura, incluidos sus laboratorios (`labIds`). */
  async resetSubject(db: Db, userId: string, subjectId: string, labIds: string[]): Promise<void> {
    await db.subjectVisit.deleteMany({ where: { userId, subjectId } });
    await db.sectionRead.deleteMany({ where: { userId, section: { topic: { subjectId } } } });
    await db.topicProgress.deleteMany({ where: { userId, topic: { subjectId } } });
    await db.exerciseProgress.deleteMany({ where: { userId, exercise: { topic: { subjectId } } } });
    await db.evaluation.deleteMany({ where: { userId, subjectId } });
    await db.labProgress.deleteMany({ where: { userId, labId: { in: labIds } } });
    await db.lastActivity.deleteMany({ where: { userId, OR: [{ topic: { subjectId } }, { labId: { in: labIds } }] } });
  }

  /** Todo el progreso. Los conceptos favoritos (marcadores, no progreso) se conservan. */
  async resetAll(db: Db, userId: string): Promise<void> {
    const where = { userId };
    await db.subjectVisit.deleteMany({ where });
    await db.sectionRead.deleteMany({ where });
    await db.topicProgress.deleteMany({ where });
    await db.exerciseProgress.deleteMany({ where });
    await db.evaluation.deleteMany({ where });
    await db.labProgress.deleteMany({ where });
    await db.lastActivity.deleteMany({ where });
  }

  // -------------------------------------------------------------- favoritos

  /** Conceptos favoritos que siguen en la biblioteca, el más reciente primero. */
  favorites(userId: string) {
    return this.prisma.conceptFavorite.findMany({
      where: { userId, concept: live },
      orderBy: [{ favoritedAt: 'desc' }, { conceptId: 'asc' }],
      select: { conceptId: true, favoritedAt: true },
    });
  }

  async setFavorite(userId: string, conceptId: string, favorite: boolean): Promise<void> {
    if (favorite) await this.prisma.conceptFavorite.createMany({ data: [{ userId, conceptId }], skipDuplicates: true });
    else await this.prisma.conceptFavorite.deleteMany({ where: { userId, conceptId } });
  }
}
