import { isDeepStrictEqual } from 'node:util';
import { Injectable, Logger } from '@nestjs/common';
import { sha256 } from '../common/crypto.js';
import { AppConfig } from '../config/app-config.js';
import type { Db } from '../database/prisma.service.js';
import { PrismaService } from '../database/prisma.service.js';
import { Prisma } from '../generated/prisma/client.js';
import { activityKey, type ContentBundle, questionKey, sectionKey, topicKey, unitKey } from './content-bundle.js';
import { applyMoves } from './content-moves.js';
import { readContent } from './content-reader.js';
import { parseTopicRef, validateContent } from './content-validator.js';
import type { Question } from './questions.js';

/** Se incrementa cuando cambia CÓMO se publica, para volver a publicar el mismo contenido. */
const PUBLISHER_VERSION = 1;
/** Cerrojo de PostgreSQL: solo una publicación a la vez, sea cual sea el proceso. */
const LOCK_ID = 7_201_001;

export class ContentInvalidError extends Error {
  constructor(readonly problems: string[]) {
    super(`El contenido tiene ${problems.length} problema(s): ${problems.slice(0, 5).join(' | ')}`);
  }
}

export interface PublishResult {
  published: boolean;
  revisionId: number | null;
  checksum: string;
  created: number;
  updated: number;
  archived: number;
}

interface Stats {
  created: number;
  updated: number;
  archived: number;
}

type Row = { id: string };

/**
 * Lleva una tabla del catálogo al estado deseado tocando solo lo que cambia:
 * inserta lo nuevo, actualiza lo distinto y archiva lo que ya no existe.
 */
async function reconcile<T extends Row>(
  stats: Stats,
  desired: T[],
  table: {
    existing: () => Promise<(Row & { archivedAt: Date | null })[]>;
    create: (rows: T[]) => Promise<unknown>;
    update: (id: string, row: T & { archivedAt: null }) => Promise<unknown>;
    archive: (ids: string[]) => Promise<unknown>;
  },
): Promise<void> {
  const existing = new Map((await table.existing()).map((r) => [r.id, r as Record<string, unknown>]));
  const wanted = new Set(desired.map((r) => r.id));
  const fresh = desired.filter((r) => !existing.has(r.id));
  if (fresh.length) await table.create(fresh);
  stats.created += fresh.length;
  for (const row of desired) {
    const current = existing.get(row.id);
    if (!current) continue;
    const same =
      current.archivedAt === null &&
      Object.entries(row).every(([k, v]) => isDeepStrictEqual(current[k] ?? null, v ?? null));
    if (same) continue;
    await table.update(row.id, { ...row, archivedAt: null });
    stats.updated += 1;
  }
  const gone = [...existing.values()]
    .filter((r) => r.archivedAt === null && !wanted.has(r.id as string))
    .map((r) => r.id as string);
  if (gone.length) await table.archive(gone);
  stats.archived += gone.length;
}

/** La definición se guarda sin lo que ya son columnas o relaciones; JSON puro (sin undefined). */
function definitionOf(q: Question): Prisma.InputJsonObject {
  const { id: _id, type: _type, ce: _ce, ...definition } = q;
  return JSON.parse(JSON.stringify(definition)) as Prisma.InputJsonObject;
}
/** Prisma distingue el nulo de la columna del `null` de JSON. */
const withJsonNull = <T extends { evidence: Prisma.InputJsonObject | null }>(row: T) => ({
  ...row,
  evidence: row.evidence ?? Prisma.DbNull,
});
const criteriaRows = (ce: string[] | undefined) =>
  (ce ?? []).map((criterionId, position) => ({ criterionId, position }));

/**
 * Publica ./content en PostgreSQL: leer → validar → aplicar en una sola
 * transacción. O entra la revisión completa o sigue la anterior.
 */
@Injectable()
export class ContentPublisherService {
  private readonly logger = new Logger(ContentPublisherService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: AppConfig,
  ) {}

  async sync({ force = false } = {}): Promise<PublishResult> {
    const bundle = await readContent(this.config.contentDir);
    const checksum = sha256(`${PUBLISHER_VERSION}:${JSON.stringify(bundle)}`);
    const current = await this.prisma.contentRevision.findFirst({
      orderBy: { id: 'desc' },
      select: { id: true, checksum: true },
    });
    if (!force && current?.checksum === checksum) {
      return { published: false, revisionId: current.id, checksum, created: 0, updated: 0, archived: 0 };
    }
    const problems = validateContent(bundle);
    if (problems.length) throw new ContentInvalidError(problems);
    const result = await this.publish(bundle, checksum, force);
    if (result.published) {
      this.logger.log(
        `Contenido publicado (revisión ${result.revisionId}): ${result.created} altas, ${result.updated} cambios, ${result.archived} archivados`,
      );
    }
    return result;
  }

  publish(bundle: ContentBundle, checksum: string, force = false): Promise<PublishResult> {
    return this.prisma.$transaction(
      async (tx) => {
        await tx.$executeRaw`SELECT pg_advisory_xact_lock(${LOCK_ID})`;
        // Otro proceso ha podido publicar lo mismo mientras se esperaba el cerrojo.
        const last = await tx.contentRevision.findFirst({
          orderBy: { id: 'desc' },
          select: { id: true, checksum: true },
        });
        if (!force && last?.checksum === checksum)
          return { published: false, revisionId: last.id, checksum, created: 0, updated: 0, archived: 0 };

        const stats: Stats = { created: 0, updated: 0, archived: 0 };
        await this.applyCurriculum(tx, bundle);
        await this.applySubjects(tx, bundle, stats);
        await this.applyTopics(tx, bundle, stats);
        await this.applyLabs(tx, bundle, stats);
        await this.applyLibrary(tx, bundle, stats);
        // Con el contenido nuevo ya en su sitio, el progreso de los temas
        // trasladados pasa a sus claves nuevas (idempotente).
        const moved = await applyMoves(tx, bundle);
        if (Object.values(moved).some(Boolean)) this.logger.log(`Progreso trasladado: ${JSON.stringify(moved)}`);
        const revision = await tx.contentRevision.create({
          data: {
            checksum,
            subjects: bundle.subjects.length,
            units: bundle.subjects.reduce((n, s) => n + s.units.length, 0),
            topics: bundle.topics.length,
            sections: bundle.topics.reduce((n, t) => n + t.sections.length, 0),
            exercises: bundle.topics.reduce((n, t) => n + t.exercises.length, 0),
            questions: bundle.topics.reduce((n, t) => n + (t.assessment?.questions.length ?? 0), 0),
            laboratories: bundle.labs.length,
            concepts: bundle.categories.reduce((n, c) => n + c.concepts.length, 0),
            libraryTitle: bundle.library.title,
            libraryDescription: bundle.library.description,
            libraryLevels: bundle.library.levels,
          },
        });
        return { published: true, revisionId: revision.id, checksum, ...stats };
      },
      { timeout: 120_000, maxWait: 30_000 },
    );
  }

  /** Currículo oficial: cambia muy rara vez; se aplica por upsert. */
  private async applyCurriculum(tx: Db, { curriculum }: ContentBundle) {
    const existing = new Set((await tx.assessmentCriterion.findMany({ select: { id: true } })).map((c) => c.id));
    for (const m of curriculum) {
      const module = { name: m.nombre, hours: m.horas, ects: m.ects };
      await tx.curriculumModule.upsert({
        where: { code: m.codigo },
        create: { code: m.codigo, ...module },
        update: module,
      });
      for (const [position, ra] of m.ra.entries()) {
        const id = `${m.codigo}-${ra.id}`;
        const outcome = { moduleCode: m.codigo, code: ra.id, position, text: ra.texto };
        await tx.learningOutcome.upsert({ where: { id }, create: { id, ...outcome }, update: outcome });
        const rows = ra.ce.map((ce, i) => ({
          id: `${id}-${ce.id}`,
          outcomeId: id,
          letter: ce.id,
          position: i,
          text: ce.texto,
        }));
        await tx.assessmentCriterion.createMany({ data: rows.filter((r) => !existing.has(r.id)) });
        for (const row of rows.filter((r) => existing.has(r.id))) {
          await tx.assessmentCriterion.updateMany({
            where: { id: row.id, OR: [{ text: { not: row.text } }, { position: { not: row.position } }] },
            data: row,
          });
        }
      }
    }
    const criteria = curriculum.flatMap((m) => m.ra.flatMap((r) => r.ce.map((c) => `${m.codigo}-${r.id}-${c.id}`)));
    await tx.assessmentCriterion.deleteMany({ where: { id: { notIn: criteria } } });
  }

  private async applySubjects(tx: Db, { subjects }: ContentBundle, stats: Stats) {
    const now = new Date();
    await reconcile(
      stats,
      subjects.map((s) => ({
        id: s.id,
        moduleCode: s.code ?? null,
        position: s.order,
        title: s.title,
        icon: s.icon,
        description: s.description,
        objectives: s.objectives,
        competencies: s.competencies,
      })),
      {
        existing: () => tx.subject.findMany(),
        create: (data) => tx.subject.createMany({ data }),
        update: (id, data) => tx.subject.update({ where: { id }, data }),
        archive: (ids) => tx.subject.updateMany({ where: { id: { in: ids } }, data: { archivedAt: now } }),
      },
    );
    const units = subjects.flatMap((s) =>
      s.units.map((u, position) => ({ u, position, subjectId: s.id, id: unitKey(s.id, u.id) })),
    );
    await reconcile(
      stats,
      units.map(({ u, position, subjectId, id }) => ({
        id,
        subjectId,
        slug: u.id,
        code: u.code,
        number: u.number,
        position,
        title: u.title,
      })),
      {
        existing: () => tx.unit.findMany(),
        create: (data) => tx.unit.createMany({ data }),
        update: (id, data) => tx.unit.update({ where: { id }, data }),
        archive: (ids) => tx.unit.updateMany({ where: { id: { in: ids } }, data: { archivedAt: now } }),
      },
    );
    await tx.unitOutcome.deleteMany();
    await tx.unitOutcome.createMany({
      data: units.flatMap(({ u, id }) =>
        u.ra.map((ra, position) => ({
          unitId: id,
          position,
          code: ra.id,
          text: ra.text ?? null,
          note: ra.note ?? null,
          criteria: ra.criteria ?? [],
        })),
      ),
    });
  }

  private async applyTopics(tx: Db, { topics }: ContentBundle, stats: Stats) {
    const now = new Date();
    const keyed = topics.map((t) => ({ t, id: topicKey(t.subjectId, t.id) }));
    await reconcile(
      stats,
      keyed.map(({ t, id }) => ({
        id,
        subjectId: t.subjectId,
        unitId: t.unit ? unitKey(t.subjectId, t.unit) : null,
        slug: t.id,
        position: t.order,
        title: t.title,
        level: t.level,
        estimatedMinutes: t.estimatedMinutes,
        summary: t.summary,
        objectives: t.objectives,
        passScore: t.assessment?.passScore ?? null,
        assessmentSize: t.assessment?.size ?? null,
      })),
      {
        existing: () => tx.topic.findMany(),
        create: (data) => tx.topic.createMany({ data }),
        update: (id, data) => tx.topic.update({ where: { id }, data }),
        archive: (ids) => tx.topic.updateMany({ where: { id: { in: ids } }, data: { archivedAt: now } }),
      },
    );
    await reconcile(
      stats,
      keyed.flatMap(({ t, id }) =>
        t.sections.map((s, position) => ({
          id: sectionKey(id, s.id),
          topicId: id,
          slug: s.id,
          position,
          title: s.title,
          markdown: s.markdown,
        })),
      ),
      {
        existing: () => tx.topicSection.findMany(),
        create: (data) => tx.topicSection.createMany({ data }),
        update: (id, data) => tx.topicSection.update({ where: { id }, data }),
        archive: (ids) => tx.topicSection.updateMany({ where: { id: { in: ids } }, data: { archivedAt: now } }),
      },
    );
    const toRow = (topicId: string) => (q: Question, position: number) => ({
      id: questionKey(topicId, q.id),
      topicId,
      slug: q.id,
      position,
      type: q.type as string,
      definition: definitionOf(q),
    });
    await reconcile(
      stats,
      keyed.flatMap(({ t, id }) => t.exercises.map(toRow(id))),
      {
        existing: () => tx.exercise.findMany(),
        create: (data) => tx.exercise.createMany({ data }),
        update: (id, data) => tx.exercise.update({ where: { id }, data }),
        archive: (ids) => tx.exercise.updateMany({ where: { id: { in: ids } }, data: { archivedAt: now } }),
      },
    );
    await reconcile(
      stats,
      keyed.flatMap(({ t, id }) => (t.assessment?.questions ?? []).map(toRow(id))),
      {
        existing: () => tx.assessmentQuestion.findMany(),
        create: (data) => tx.assessmentQuestion.createMany({ data }),
        update: (id, data) => tx.assessmentQuestion.update({ where: { id }, data }),
        archive: (ids) => tx.assessmentQuestion.updateMany({ where: { id: { in: ids } }, data: { archivedAt: now } }),
      },
    );

    // Relaciones con los criterios de evaluación: nadie apunta a ellas, se rehacen enteras.
    await tx.topicCriterion.deleteMany();
    await tx.topicCriterion.createMany({
      data: keyed.flatMap(({ t, id }) => criteriaRows(t.ce).map((c) => ({ topicId: id, ...c }))),
    });
    await tx.exerciseCriterion.deleteMany();
    await tx.exerciseCriterion.createMany({
      data: keyed.flatMap(({ t, id }) =>
        t.exercises.flatMap((q) => criteriaRows(q.ce).map((c) => ({ exerciseId: questionKey(id, q.id), ...c }))),
      ),
    });
    await tx.questionCriterion.deleteMany();
    await tx.questionCriterion.createMany({
      data: keyed.flatMap(({ t, id }) =>
        (t.assessment?.questions ?? []).flatMap((q) =>
          criteriaRows(q.ce).map((c) => ({ questionId: questionKey(id, q.id), ...c })),
        ),
      ),
    });
  }

  private async applyLabs(tx: Db, { labs, topics }: ContentBundle, stats: Stats) {
    const now = new Date();
    await reconcile(
      stats,
      labs.map((l) => ({
        id: l.id,
        topicId: topicKey(l.subjectId, l.topicId),
        title: l.title,
        summary: l.summary,
        level: l.level,
        estimatedMinutes: l.estimatedMinutes,
        scenario: l.scenario,
        conclusion: l.conclusion,
        environment: l.environment as Prisma.InputJsonObject,
        suggestedCommands: l.suggestedCommands,
      })),
      {
        existing: () => tx.laboratory.findMany(),
        create: (data) => tx.laboratory.createMany({ data }),
        update: (id, data) => tx.laboratory.update({ where: { id }, data }),
        archive: (ids) => tx.laboratory.updateMany({ where: { id: { in: ids } }, data: { archivedAt: now } }),
      },
    );
    await reconcile(
      stats,
      labs.flatMap((l) =>
        l.activities.map((a, position) => ({
          id: activityKey(l.id, a.id),
          labId: l.id,
          slug: a.id,
          position,
          checkScript: a.check,
          evidence: a.evidence as unknown as Prisma.InputJsonObject | null,
          title: a.title,
          description: a.description,
          hints: a.hints,
          suggestedCommands: a.suggestedCommands,
        })),
      ),
      {
        existing: () => tx.labActivity.findMany(),
        create: (rows) => tx.labActivity.createMany({ data: rows.map(withJsonNull) }),
        update: (id, row) => tx.labActivity.update({ where: { id }, data: withJsonNull(row) }),
        archive: (ids) => tx.labActivity.updateMany({ where: { id: { in: ids } }, data: { archivedAt: now } }),
      },
    );
    await tx.topicLaboratory.deleteMany();
    await tx.topicLaboratory.createMany({
      data: topics.flatMap((t) =>
        t.labs.map((labId, position) => ({ topicId: topicKey(t.subjectId, t.id), labId, position })),
      ),
    });
    await tx.laboratoryCriterion.deleteMany();
    await tx.laboratoryCriterion.createMany({
      data: labs.flatMap((l) => criteriaRows(l.ce).map((c) => ({ labId: l.id, ...c }))),
    });
    await tx.labActivityCriterion.deleteMany();
    await tx.labActivityCriterion.createMany({
      data: labs.flatMap((l) =>
        l.activities.flatMap((a) => criteriaRows(a.ce).map((c) => ({ activityId: activityKey(l.id, a.id), ...c }))),
      ),
    });
  }

  private async applyLibrary(tx: Db, { categories }: ContentBundle, stats: Stats) {
    const now = new Date();
    await reconcile(
      stats,
      categories.map((c) => ({
        id: c.id,
        position: c.order,
        title: c.title,
        description: c.description,
        icon: c.icon,
      })),
      {
        existing: () => tx.conceptCategory.findMany(),
        create: (data) => tx.conceptCategory.createMany({ data }),
        update: (id, data) => tx.conceptCategory.update({ where: { id }, data }),
        archive: (ids) => tx.conceptCategory.updateMany({ where: { id: { in: ids } }, data: { archivedAt: now } }),
      },
    );
    const concepts = categories.flatMap((cat) =>
      cat.concepts.map((c, position) => ({ c, position, categoryId: cat.id })),
    );
    await reconcile(
      stats,
      concepts.map(({ c, position, categoryId }) => ({
        id: c.id,
        categoryId,
        position,
        name: c.name,
        acronym: c.acronym,
        aliases: c.aliases,
        level: c.level,
        definition: c.definition,
        explanation: c.explanation,
        importance: c.importance,
        howItWorks: c.howItWorks,
        risks: c.risks,
        examples: c.examples,
        advantages: c.advantages,
        limitations: c.limitations,
        tools: c.tools,
        tags: c.tags,
        featured: c.featured,
        addedOn: c.added,
      })),
      {
        existing: () => tx.concept.findMany(),
        create: (data) => tx.concept.createMany({ data }),
        update: (id, data) => tx.concept.update({ where: { id }, data }),
        archive: (ids) => tx.concept.updateMany({ where: { id: { in: ids } }, data: { archivedAt: now } }),
      },
    );
    await tx.conceptRelation.deleteMany();
    await tx.conceptRelation.createMany({
      data: concepts.flatMap(({ c }) =>
        c.related.map((relatedId, position) => ({ conceptId: c.id, relatedId, position })),
      ),
    });
    await tx.conceptTopic.deleteMany();
    await tx.conceptTopic.createMany({
      data: concepts.flatMap(({ c }) =>
        c.topics.map((ref, position) => {
          const { subjectId, topicId, sectionId } = parseTopicRef(ref)!; // ya validada
          const key = topicKey(subjectId, topicId);
          return { conceptId: c.id, position, topicId: key, sectionId: sectionId ? sectionKey(key, sectionId) : null };
        }),
      ),
    });
  }
}
