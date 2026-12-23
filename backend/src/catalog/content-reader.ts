import { access, readdir, readFile } from 'node:fs/promises';
import { join, resolve, sep } from 'node:path';
import {
  type ContentBundle,
  ID_RE,
  type RawActivity,
  type RawCategory,
  type RawConcept,
  type RawCurriculumModule,
  type RawLab,
  type RawLibrary,
  type RawSubject,
  type RawTopic,
  type RawUnit,
} from './content-bundle.js';
import type { RawMove } from './content-moves.js';

export class ContentReadError extends Error {}

type Json = Record<string, unknown>;

async function readJson<T = Json>(root: string, ...path: string[]): Promise<T> {
  const file = join(root, ...path);
  let text: string;
  try {
    text = await readFile(file, 'utf8');
  } catch (err) {
    throw new ContentReadError(`${path.join('/')}: no se puede leer (${(err as NodeJS.ErrnoException).code})`);
  }
  try {
    return JSON.parse(text) as T;
  } catch (err) {
    throw new ContentReadError(`${path.join('/')}: JSON inválido (${(err as Error).message})`);
  }
}

async function listDirs(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true });
  return entries
    .filter((e) => e.isDirectory() && ID_RE.test(e.name))
    .map((e) => e.name)
    .sort();
}

/** Lee un Markdown citado por el contenido, sin salir de la carpeta que lo cita. */
async function readMarkdown(dir: string, file: string, where: string): Promise<string> {
  const path = resolve(dir, file);
  if (!path.startsWith(resolve(dir) + sep)) throw new ContentReadError(`${where}: «${file}» sale de su carpeta`);
  try {
    return await readFile(path, 'utf8');
  } catch {
    throw new ContentReadError(`${where}: falta el fichero ${file}`);
  }
}

async function readTopics(root: string, subjectId: string): Promise<RawTopic[]> {
  const base = join(root, 'subjects', subjectId, 'topics');
  const ids = await listDirs(base).catch(() => []);
  return Promise.all(
    ids.map(async (id) => {
      const t = await readJson<
        Partial<Omit<RawTopic, 'sections'>> & { sections?: { id: string; title: string; file: string }[] }
      >(base, id, 'topic.json');
      const where = `${subjectId}/${id}`;
      return {
        id,
        subjectId,
        order: t.order ?? 999,
        title: t.title ?? '',
        level: t.level ?? '',
        estimatedMinutes: t.estimatedMinutes ?? 0,
        summary: t.summary ?? '',
        unit: t.unit,
        objectives: t.objectives ?? [],
        sections: await Promise.all(
          (t.sections ?? []).map(async (s) => ({
            id: s.id,
            title: s.title,
            markdown: await readMarkdown(join(base, id), s.file, `${where}#${s.id}`),
          })),
        ),
        exercises: t.exercises ?? [],
        assessment: t.assessment ?? null,
        labs: t.labs ?? [],
        ce: t.ce ?? [],
      };
    }),
  );
}

async function readLab(root: string, id: string): Promise<RawLab> {
  const dir = join(root, 'labs', id);
  const l = await readJson<
    Partial<RawLab> & { scenarioFile: string; conclusionFile?: string; activities?: Partial<RawActivity>[] }
  >(dir, 'lab.json');
  return {
    id,
    title: l.title ?? '',
    summary: l.summary ?? '',
    level: l.level ?? '',
    estimatedMinutes: l.estimatedMinutes ?? 0,
    subjectId: l.subjectId ?? '',
    topicId: l.topicId ?? '',
    scenario: await readMarkdown(dir, l.scenarioFile, `laboratorio ${id}`),
    conclusion: l.conclusionFile ? await readMarkdown(dir, l.conclusionFile, `laboratorio ${id}`) : null,
    environment: l.environment ?? {},
    suggestedCommands: l.suggestedCommands ?? [],
    ce: l.ce ?? [],
    activities: (l.activities ?? []).map((a) => ({
      id: a.id ?? '',
      check: a.check ?? null,
      evidence: a.evidence ?? null,
      title: a.title ?? '',
      description: a.description ?? '',
      hints: a.hints ?? [],
      suggestedCommands: a.suggestedCommands ?? [],
      ce: a.ce ?? [],
    })),
  };
}

async function readLibrary(root: string): Promise<{ library: RawLibrary; categories: RawCategory[] }> {
  const dir = join(root, 'concepts');
  const meta = await readJson<Omit<RawLibrary, 'sources'> & { sources: Json }>(dir, 'library.json');
  const library: RawLibrary = {
    title: meta.title,
    description: meta.description,
    levels: meta.levels ?? [],
    initialRelease: meta.initialRelease,
    defaultSource: meta.defaultSource,
    sources: Object.keys(meta.sources ?? {}),
  };
  const files = (await readdir(dir))
    .filter((f) => f.endsWith('.json') && f !== 'library.json' && ID_RE.test(f.slice(0, -5)))
    .sort();
  const categories = await Promise.all(
    files.map(async (file) => {
      const c = await readJson<Partial<RawCategory> & { concepts?: Partial<RawConcept>[] }>(dir, file);
      return {
        id: file.slice(0, -5),
        order: c.order ?? 999,
        title: c.title ?? '',
        description: c.description ?? '',
        icon: c.icon ?? '',
        concepts: (c.concepts ?? []).map((x) => ({
          id: x.id ?? '',
          name: x.name ?? '',
          acronym: x.acronym || null,
          aliases: x.aliases ?? [],
          level: x.level ?? '',
          definition: x.definition ?? '',
          explanation: x.explanation || null,
          importance: x.importance || null,
          howItWorks: x.howItWorks || null,
          risks: x.risks || null,
          examples: x.examples ?? [],
          advantages: x.advantages ?? [],
          limitations: x.limitations ?? [],
          tools: x.tools ?? [],
          related: x.related ?? [],
          tags: x.tags ?? [],
          topics: x.topics ?? [],
          added: x.added ?? library.initialRelease,
          featured: Boolean(x.featured),
          source: x.source ?? library.defaultSource,
          origin: x.origin ?? [],
        })),
      };
    }),
  );
  return { library, categories };
}

/** Lee todo ./content. Falla con un mensaje claro si algo no se puede leer; no interpreta referencias (eso es del validador). */
export async function readContent(root: string): Promise<ContentBundle> {
  const subjectIds = await listDirs(join(root, 'subjects')).catch(() => {
    throw new ContentReadError(`No se encuentra el contenido en ${root}`);
  });
  const subjects = await Promise.all(
    subjectIds.map(async (id): Promise<RawSubject> => {
      const s = await readJson<Partial<RawSubject>>(root, 'subjects', id, 'subject.json');
      return {
        id,
        order: s.order ?? 999,
        code: s.code,
        title: s.title ?? '',
        icon: s.icon ?? '',
        description: s.description ?? '',
        objectives: s.objectives ?? [],
        competencies: s.competencies ?? [],
        // Las fuentes de cada unidad son trazabilidad interna: no se publican.
        units: (s.units ?? []).map(({ id: unitId, code, number, title, ra }: RawUnit) => ({
          id: unitId,
          code,
          number,
          title,
          ra: ra ?? [],
        })),
      };
    }),
  );
  const [topics, labIds, curriculum, concepts, moves] = await Promise.all([
    Promise.all(subjectIds.map((id) => readTopics(root, id))),
    listDirs(join(root, 'labs')),
    readJson<{ modulos: RawCurriculumModule[] }>(root, 'curriculo.json'),
    readLibrary(root),
    readMoves(root),
  ]);
  return {
    curriculum: curriculum.modulos.map(({ codigo, nombre, horas, ects, ra }) => ({ codigo, nombre, horas, ects, ra })),
    subjects,
    topics: topics.flat(),
    labs: await Promise.all(labIds.map((id) => readLab(root, id))),
    ...concepts,
    moves,
  };
}

/** content/moves.json es opcional: sin traslados, lista vacía. */
async function readMoves(root: string): Promise<RawMove[]> {
  try {
    await access(join(root, 'moves.json'));
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === 'ENOENT') return [];
    throw new ContentReadError(`moves.json: no se puede leer (${(err as NodeJS.ErrnoException).code})`);
  }
  const m = await readJson<{ moves?: Partial<RawMove>[] }>(root, 'moves.json');
  return (m.moves ?? []).map((x) => ({ from: x.from ?? '', to: x.to ?? '', ...(x.split ? { split: x.split } : {}) }));
}
