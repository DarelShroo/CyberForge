import { Injectable } from '@nestjs/common';
import type { TopicContent } from '../catalog/catalog.js';
import { CatalogService } from '../catalog/catalog.service.js';
import { conflict, notFound } from '../common/errors.js';
import { type EvaluationScopeRef, ProgressRepository } from '../progress/progress.repository.js';
import { topicProgressDetail } from '../progress/summary.js';
import {
  assessmentSize,
  buildBank,
  drawAttempt,
  EXAM_PASS,
  gradeAttempt,
  gradedResults,
  publicAttemptQuestions,
  REVEAL_AFTER,
  SUBJECT_SIZE,
  UNIT_SIZE,
} from './exam.js';

/** Ámbito de una evaluación. `kind` es el nombre público. */
export interface Scope extends EvaluationScopeRef {
  label: 'topic' | 'unit' | 'subject';
  topics: TopicContent[];
  title: string;
  size: number;
  passScore: number;
}
export type ScopeParams = { subjectId: string; topicId?: string; unitId?: string };

@Injectable()
export class EvaluationsService {
  constructor(
    private readonly catalog: CatalogService,
    private readonly progress: ProgressRepository,
  ) {}

  async scope({ subjectId, topicId, unitId }: ScopeParams): Promise<Scope> {
    if (topicId !== undefined) {
      const { topic } = await this.catalog.topic(subjectId, topicId);
      if (!topic.assessment) throw notFound('Este tema no tiene evaluación.');
      return {
        kind: 'TOPIC',
        label: 'topic',
        key: topic.key,
        subjectId,
        unitId: null,
        topicId: topic.key,
        topics: [topic],
        title: topic.summary.title,
        size: assessmentSize(topic.assessment),
        passScore: topic.assessment.passScore,
      };
    }
    const subject = await this.catalog.subject(subjectId);
    const { topicByKey } = await this.catalog.current();
    const withAssessment = (topics: { id: string }[]) =>
      topics.map((t) => topicByKey.get(`${subjectId}/${t.id}`)!).filter((t) => t.assessment);
    if (unitId !== undefined) {
      const unit = subject.units.find((u) => u.id === unitId);
      if (!unit) throw notFound('Unidad no encontrada.');
      const topics = withAssessment(unit.topics);
      if (!topics.length) throw notFound('Esta unidad todavía no tiene preguntas de evaluación.');
      const key = `${subjectId}/${unit.id}`;
      return {
        kind: 'UNIT',
        label: 'unit',
        key: `unit:${key}`,
        subjectId,
        unitId: key,
        topicId: null,
        topics,
        title: `${unit.code} · ${unit.title}`,
        size: UNIT_SIZE,
        passScore: EXAM_PASS,
      };
    }
    const topics = withAssessment(subject.topics);
    if (!topics.length) throw notFound('Esta asignatura todavía no tiene preguntas de evaluación.');
    return {
      kind: 'SUBJECT',
      label: 'subject',
      key: `subject:${subjectId}`,
      subjectId,
      unitId: null,
      topicId: null,
      topics,
      title: subject.title,
      size: SUBJECT_SIZE,
      passScore: EXAM_PASS,
    };
  }

  async status(userId: string, params: ScopeParams) {
    return this.statusOf(userId, await this.scope(params));
  }

  private async statusOf(userId: string, scope: Scope) {
    const record = await this.progress.evaluation(userId, scope.key);
    return {
      kind: scope.label,
      title: scope.title,
      passScore: scope.passScore,
      size: scope.size,
      revealAfter: REVEAL_AFTER,
      attempts: record?.attempts ?? [],
      best: record?.best ?? null,
      first: record?.first ?? record?.attempts[0]?.score ?? null,
      passedAt: record?.passedAt ?? null,
      hasPending: record?.hasPending ?? false,
    };
  }

  /** Empieza un intento o reanuda el que esté en curso. */
  async start(userId: string, params: ScopeParams) {
    const scope = await this.scope(params);
    const bank = buildBank(scope.topics);
    const pending = await this.progress.pendingAttempt(userId, scope.key);
    // Un intento en curso se reanuda aunque el banco haya cambiado; uno nuevo sin preguntas no tendría nada que evaluar.
    if (!pending && bank.every((group) => group.length === 0))
      throw conflict('Esta evaluación no tiene preguntas disponibles por ahora. Inténtalo más tarde.');
    const attempt = pending ?? (await this.progress.openAttempt(userId, scope, () => drawAttempt(bank, scope.size)));
    return {
      ...(await this.statusOf(userId, scope)),
      attempt: {
        id: attempt.id,
        createdAt: attempt.createdAt,
        questions: publicAttemptQuestions(bank, attempt.questions),
      },
    };
  }

  async submit(userId: string, params: ScopeParams, attemptId: string | undefined, answers: Record<string, unknown>) {
    const scope = await this.scope(params);
    const attempt = await this.progress.pendingAttempt(userId, scope.key);
    if (!attempt) throw conflict('Empieza un intento antes de entregar.');
    if (attempt.id !== attemptId) throw conflict('Ese intento ya no es el vigente: recarga la evaluación.');

    const { checked, weakPoints, ...graded } = gradeAttempt(
      buildBank(scope.topics),
      attempt.questions,
      answers,
      scope.passScore,
    );
    const record = await this.progress.submitAttempt(userId, scope.key, attempt.id, {
      ...graded,
      results: checked.map((c) => ({ questionId: c.entry.id, correct: c.correct })),
    });
    const revealed = graded.passed || record.attempts.length >= REVEAL_AFTER;
    const result = {
      ...graded,
      passScore: scope.passScore,
      revealed,
      results: gradedResults(checked, revealed),
      weakPoints,
      best: record.best,
      first: record.first,
      attemptsCount: record.attempts.length,
      revealAfter: REVEAL_AFTER,
    };
    if (scope.kind !== 'TOPIC') return result;
    const [catalog, doc] = await Promise.all([this.catalog.current(), this.progress.read(userId)]);
    return { ...result, progress: topicProgressDetail(doc, scope.topics[0]!.summary, catalog.labById) };
  }
}
