import type { Db } from '../database/prisma.service.js';
import { type ContentBundle, questionKey, sectionKey, topicKey } from './content-bundle.js';

/**
 * Traslados de contenido (`content/moves.json`): cuando un tema cambia de
 * asignatura, sus claves de progreso cambian (`asig/tema`, `asig/tema#sección`,
 * `asig/tema:ejercicio`). Esta tabla dice a dónde fue cada cosa para que el
 * progreso del alumno la acompañe. Se aplica en la misma transacción que la
 * publicación y es idempotente.
 */
export interface RawMove {
  /** 'asignatura/tema' que ya no existe en el contenido. */
  from: string;
  /** 'asignatura/tema' de destino. */
  to: string;
  /** Piezas (secciones, ejercicios o preguntas) que van a otro tema: { 'asig/tema': ['id', …] }. */
  split?: Record<string, string[]>;
}

export interface MoveStats {
  topics: number;
  sections: number;
  exercises: number;
  evaluations: number;
  attemptQuestions: number;
  lastActivities: number;
}

/** Problemas de la tabla de traslados frente al contenido que se va a publicar. */
export function validateMoves(bundle: ContentBundle): string[] {
  const problems: string[] = [];
  const topics = new Map(bundle.topics.map((t) => [topicKey(t.subjectId, t.id), t]));
  const froms = new Set<string>();
  for (const [i, m] of bundle.moves.entries()) {
    const where = `moves.json[${i}]`;
    if (!m.from || !m.to) {
      problems.push(`${where}: faltan from o to`);
      continue;
    }
    if (froms.has(m.from)) problems.push(`${where}: «${m.from}» aparece dos veces`);
    froms.add(m.from);
    if (topics.has(m.from)) problems.push(`${where}: «${m.from}» sigue existiendo: no es un traslado`);
    if (!topics.has(m.to)) problems.push(`${where}: el destino «${m.to}» no existe`);
    for (const [target, ids] of Object.entries(m.split ?? {})) {
      const t = topics.get(target);
      if (!t) {
        problems.push(`${where}: el destino parcial «${target}» no existe`);
        continue;
      }
      const known = new Set([
        ...t.sections.map((s) => s.id),
        ...t.exercises.map((q) => q.id),
        ...(t.assessment?.questions ?? []).map((q) => q.id),
      ]);
      for (const id of ids) if (!known.has(id)) problems.push(`${where}: «${id}» no existe en «${target}»`);
    }
  }
  return problems;
}

type RawTopicLike = ContentBundle['topics'][number];

interface Pairs {
  old: string[];
  new: string[];
}
const pairs = (): Pairs => ({ old: [], new: [] });
const push = (p: Pairs, from: string, to: string) => {
  p.old.push(from);
  p.new.push(to);
};

/**
 * Traslada el progreso de las claves antiguas a las nuevas. Solo mueve una
 * fila si el alumno no tiene ya otra en el destino: nunca se pisa ni se borra
 * nada (si existieran las dos, la antigua queda donde estaba, en un tema
 * archivado).
 */
export async function applyMoves(tx: Db, bundle: ContentBundle): Promise<MoveStats> {
  const stats: MoveStats = {
    topics: 0,
    sections: 0,
    exercises: 0,
    evaluations: 0,
    attemptQuestions: 0,
    lastActivities: 0,
  };
  if (!bundle.moves.length) return stats;
  const byKey = new Map(bundle.topics.map((t) => [topicKey(t.subjectId, t.id), t]));
  const topics = pairs();
  const sections = pairs();
  const items = pairs();
  const evalSubject: string[] = [];

  for (const m of bundle.moves) {
    const dest = byKey.get(m.to)!;
    push(topics, m.from, m.to);
    evalSubject.push(dest.subjectId);
    // Cada pieza del tema antiguo va a un único destino: al tema parcial que
    // la lista o, si no, al tema principal. Se mapean los identificadores que
    // existen en el destino; si una clave antigua no tenía progreso (porque la
    // pieza es nueva), la consulta simplemente no encuentra nada.
    const splitOf = new Map<string, string>();
    for (const [t, ids] of Object.entries(m.split ?? {})) for (const id of ids) splitOf.set(id, t);
    const sectionIds = (t: RawTopicLike) => new Set(t.sections.map((s) => s.id));
    const itemIds = (t: RawTopicLike) =>
      new Set([...t.exercises.map((q) => q.id), ...(t.assessment?.questions ?? []).map((q) => q.id)]);
    const main = byKey.get(m.to)!;
    for (const id of sectionIds(main))
      if (!splitOf.has(id)) push(sections, sectionKey(m.from, id), sectionKey(m.to, id));
    for (const id of itemIds(main)) if (!splitOf.has(id)) push(items, questionKey(m.from, id), questionKey(m.to, id));
    for (const [id, to] of splitOf) {
      const t = byKey.get(to)!;
      if (sectionIds(t).has(id)) push(sections, sectionKey(m.from, id), sectionKey(to, id));
      if (itemIds(t).has(id)) push(items, questionKey(m.from, id), questionKey(to, id));
    }
  }

  stats.topics = await tx.$executeRaw`
    UPDATE topic_progress tp SET topic_id = m.new
    FROM unnest(${topics.old}::text[], ${topics.new}::text[]) AS m(old, new)
    WHERE tp.topic_id = m.old
      AND NOT EXISTS (SELECT 1 FROM topic_progress x WHERE x.user_id = tp.user_id AND x.topic_id = m.new)`;
  stats.sections = await tx.$executeRaw`
    UPDATE section_reads sr SET section_id = m.new
    FROM unnest(${sections.old}::text[], ${sections.new}::text[]) AS m(old, new)
    WHERE sr.section_id = m.old
      AND NOT EXISTS (SELECT 1 FROM section_reads x WHERE x.user_id = sr.user_id AND x.section_id = m.new)`;
  stats.exercises = await tx.$executeRaw`
    UPDATE exercise_progress ep SET exercise_id = m.new
    FROM unnest(${items.old}::text[], ${items.new}::text[]) AS m(old, new)
    WHERE ep.exercise_id = m.old
      AND NOT EXISTS (SELECT 1 FROM exercise_progress x WHERE x.user_id = ep.user_id AND x.exercise_id = m.new)`;
  // Las preguntas servidas en los intentos del tema trasladado pasan a sus
  // claves nuevas. Los exámenes de unidad y de asignatura antiguos no se
  // tocan: son historia de su asignatura y sus preguntas siguen archivadas.
  stats.attemptQuestions = await tx.$executeRaw`
    UPDATE attempt_questions aq SET question_id = m.new
    FROM unnest(${items.old}::text[], ${items.new}::text[]) AS m(old, new),
         evaluation_attempts a, evaluations e, unnest(${topics.old}::text[], ${topics.new}::text[]) AS t(old, new)
    WHERE aq.question_id = m.old AND aq.attempt_id = a.id AND a.evaluation_id = e.id
      AND e.kind = 'TOPIC' AND e.scope_key = t.old AND starts_with(m.old, t.old || ':')
      AND NOT EXISTS (SELECT 1 FROM evaluations x WHERE x.user_id = e.user_id AND x.scope_key = t.new)`;
  // Una evaluación de tema no tiene unidad (restricción evaluations_scope).
  stats.evaluations = await tx.$executeRaw`
    UPDATE evaluations e SET scope_key = m.new, topic_id = m.new, subject_id = m.subject
    FROM unnest(${topics.old}::text[], ${topics.new}::text[], ${evalSubject}::text[]) AS m(old, new, subject)
    WHERE e.kind = 'TOPIC' AND e.scope_key = m.old
      AND NOT EXISTS (SELECT 1 FROM evaluations x WHERE x.user_id = e.user_id AND x.scope_key = m.new)`;
  stats.lastActivities = await tx.$executeRaw`
    UPDATE last_activity la SET topic_id = m.new
    FROM unnest(${topics.old}::text[], ${topics.new}::text[]) AS m(old, new)
    WHERE la.topic_id = m.old`;
  return stats;
}
