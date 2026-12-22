import { Injectable } from '@nestjs/common';
import type { Catalog, SubjectView, TopicContent, TopicSummary } from '../catalog/catalog.js';
import { CatalogService } from '../catalog/catalog.service.js';
import { questionKey, sectionKey } from '../catalog/content-bundle.js';
import { gradeCase, isCorrect } from '../catalog/grading.js';
import { exerciseSolution } from '../catalog/question-view.js';
import type { Question } from '../catalog/questions.js';
import { AppError, badRequest, notFound } from '../common/errors.js';
import { assessmentSize } from '../evaluations/exam.js';
import { LabEnvironmentService } from '../laboratories/lab-environment.service.js';
import { subjectCoverage } from '../progress/coverage.js';
import { ProgressRepository } from '../progress/progress.repository.js';
import { labStatus, subjectStatus, topicProgressDetail, topicStatus, unitStatus } from '../progress/summary.js';

/** Intentos fallidos necesarios para poder abrir la solución de un ejercicio sin resolver. */
export const SOLUTION_AFTER_ATTEMPTS = 2;

@Injectable()
export class SubjectsService {
  constructor(
    private readonly catalog: CatalogService,
    private readonly progress: ProgressRepository,
    private readonly environment: LabEnvironmentService,
  ) {}

  async list(userId: string) {
    await this.environment.sync(userId);
    const [catalog, doc] = await Promise.all([this.catalog.current(), this.progress.read(userId)]);
    return catalog.subjects.map((s) => ({
      id: s.id,
      order: s.order,
      title: s.title,
      icon: s.icon,
      description: s.description,
      topicCount: s.topics.length,
      unitCount: s.units.length,
      unitsAvailable: s.units.filter((u) => u.topics.length).length,
      progress: subjectStatus(doc, s, catalog.labById),
    }));
  }

  async detail(userId: string, subjectId: string) {
    const subject = await this.catalog.subject(subjectId);
    await this.environment.sync(userId);
    await this.progress.visitSubject(userId, subject.id);
    const [catalog, doc] = await Promise.all([this.catalog.current(), this.progress.read(userId)]);
    const withProgress = (t: TopicSummary) => ({ ...t, progress: topicStatus(doc, t, catalog.labById) });
    return {
      ...subject,
      progress: subjectStatus(doc, subject, catalog.labById),
      units: subject.units.map((u) => ({
        ...u,
        topics: u.topics.map(withProgress),
        progress: unitStatus(doc, u, catalog.labById),
      })),
      topics: subject.topics.map(withProgress),
      otherTopics: subject.otherTopics.map(withProgress),
    };
  }

  async coverage(userId: string, subjectId: string) {
    const subject = await this.catalog.subject(subjectId);
    await this.environment.sync(userId);
    const [catalog, doc] = await Promise.all([this.catalog.current(), this.progress.read(userId)]);
    const result = subjectCoverage(doc, catalog, subject);
    if (!result) throw notFound('Esta asignatura no tiene currículo asociado.');
    return result;
  }

  async topic(userId: string, subjectId: string, topicId: string) {
    const { subject, topic } = await this.catalog.topic(subjectId, topicId);
    await this.environment.sync(userId);
    await this.progress.visitTopic(userId, subject.id, topic.key);
    const [catalog, doc] = await Promise.all([this.catalog.current(), this.progress.read(userId)]);
    const { summary } = topic;
    const unit = subject.units.find((u) => u.id === summary.unit);
    return {
      id: summary.id,
      subjectId: subject.id,
      title: summary.title,
      level: summary.level,
      estimatedMinutes: summary.estimatedMinutes,
      summary: summary.summary,
      unit: unit ? { id: unit.id, code: unit.code, title: unit.title, ra: unit.ra } : null,
      objectives: topic.objectives,
      sections: topic.sections.map((s) => ({ id: s.id, title: s.title, html: s.html })),
      exercises: topic.publicExercises,
      assessment: topic.assessment && {
        passScore: topic.assessment.passScore,
        bankSize: topic.assessment.questions.length,
        size: assessmentSize(topic.assessment),
      },
      labs: summary.labs
        .map((id) => catalog.labById.get(id)?.summary)
        .filter((l) => l !== undefined)
        .map((l) => ({ ...l, progress: labStatus(doc, l.id, l.activityCount) })),
      subject: { id: subject.id, title: subject.title },
      progress: topicProgressDetail(doc, summary, catalog.labById),
      // Glosario del tema, tomado de la biblioteca de conceptos (única fuente).
      concepts: topicConcepts(catalog, subject, topic),
    };
  }

  async markSectionRead(userId: string, subjectId: string, topicId: string, sectionId: string) {
    const { topic } = await this.catalog.topic(subjectId, topicId);
    if (!topic.summary.sections.some((s) => s.id === sectionId)) throw notFound('Sección no encontrada.');
    await this.progress.markSectionRead(userId, topic.key, sectionKey(topic.key, sectionId));
    return { progress: await this.topicProgress(userId, topic) };
  }

  async answer(userId: string, subjectId: string, topicId: string, exerciseId: string, answer: unknown) {
    const { topic, exercise, key } = await this.exercise(subjectId, topicId, exerciseId);
    // Sin respuesta no hay intento: si contase, dos envíos vacíos abrirían la solución.
    if (isBlank(answer)) throw badRequest('Escribe o elige una respuesta antes de comprobarla.');
    const graded =
      exercise.type === 'case' ? gradeCase(exercise, answer) : { correct: isCorrect(exercise, answer), results: null };
    const record = await this.progress.recordExercise(userId, key, graded.correct);
    return {
      correct: graded.correct,
      attempts: record.attempts,
      // Casos prácticos: qué subpreguntas están bien (nunca la respuesta esperada).
      results: graded.results,
      // La explicación solo aparece al resolverlo: un fallo no estropea el ejercicio.
      explanation: graded.correct ? exercise.explanation || null : null,
      solutionAvailable: record.correct || record.attempts >= SOLUTION_AFTER_ATTEMPTS,
      progress: await this.topicProgress(userId, topic),
    };
  }

  /** Solución modelo: solo tras resolver el ejercicio o tras varios intentos. Abrirla antes queda anotado. */
  async solution(userId: string, subjectId: string, topicId: string, exerciseId: string) {
    const { topic, exercise, key } = await this.exercise(subjectId, topicId, exerciseId);
    const record = await this.progress.exercise(userId, key);
    if (!record || !(record.solved || record.attempts >= SOLUTION_AFTER_ATTEMPTS)) {
      throw new AppError(
        403,
        'SOLUTION_LOCKED',
        `La solución se puede consultar cuando resuelvas el ejercicio o tras ${SOLUTION_AFTER_ATTEMPTS} intentos.`,
      );
    }
    await this.progress.recordSolutionView(userId, key);
    return { ...exerciseSolution(exercise), progress: await this.topicProgress(userId, topic) };
  }

  async topicProgress(userId: string, topic: TopicContent) {
    const [catalog, doc] = await Promise.all([this.catalog.current(), this.progress.read(userId)]);
    return topicProgressDetail(doc, topic.summary, catalog.labById);
  }

  private async exercise(
    subjectId: string,
    topicId: string,
    exerciseId: string,
  ): Promise<{ topic: TopicContent; exercise: Question; key: string }> {
    const { topic } = await this.catalog.topic(subjectId, topicId);
    const exercise = topic.exercises.find((e) => e.id === exerciseId);
    if (!exercise) throw notFound('Ejercicio no encontrado.');
    return { topic, exercise, key: questionKey(topic.key, exercise.id) };
  }
}

/**
 * Respuesta vacía: ausente, nula, texto en blanco, lista vacía u objeto (caso
 * práctico) sin ninguna subrespuesta. Lo mal formado pero no vacío es un fallo.
 */
function isBlank(answer: unknown, nested = false): boolean {
  if (answer === undefined || answer === null) return true;
  if (typeof answer === 'string') return answer.trim() === '';
  if (Array.isArray(answer)) return answer.length === 0;
  if (typeof answer === 'object' && !nested) return Object.values(answer).every((v) => isBlank(v, true));
  return false;
}

/** Conceptos que se enseñan en un tema, con las secciones donde aparece cada uno. */
function topicConcepts(catalog: Catalog, subject: SubjectView, topic: TopicContent) {
  return catalog.library.concepts.flatMap(({ summary: c, topics }) => {
    const refs = topics.filter((t) => t.subjectId === subject.id && t.topicId === topic.summary.id);
    if (!refs.length) return [];
    return [
      {
        id: c.id,
        name: c.name,
        acronym: c.acronym,
        definition: c.definition,
        sections: refs.map((r) => r.sectionId).filter((s) => s !== null),
      },
    ];
  });
}
