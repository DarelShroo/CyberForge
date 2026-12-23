import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, test } from '@jest/globals';
import type { ContentBundle } from '../../src/catalog/content-bundle.js';
import { validateContent } from '../../src/catalog/content-validator.js';
import { bundle, REPO } from '../support/content.js';

const CONTENT = join(REPO, 'content');
const COURSE_UNITS: Record<string, number> = {
  // Módulo introductorio (encargo del 2026-12-15): sin módulo del RD 479/2020.
  foundations: 4,
  'network-system-hardening': 9,
  'secure-deployment': 5,
  'ethical-hacking': 5,
  'digital-forensics': 5,
  'cybersecurity-incidents': 7,
  'cybersecurity-regulations': 5,
  // Módulo de IA (encargo del 2026-12-21): tampoco corresponde a un módulo del RD 479/2020.
  'ai-security': 4,
};
const SOURCE_KINDS = ['material', 'complementario', 'correccion', 'ampliacion', 'clase'];

interface Source {
  kind?: string;
  type?: string;
  file?: string;
  pages?: string;
  covers?: string;
}
const json = <T>(...path: string[]) => JSON.parse(readFileSync(join(CONTENT, ...path), 'utf8')) as T;

describe('el contenido del curso', () => {
  test('es publicable: sin un solo problema', () => {
    expect(validateContent(bundle)).toEqual([]);
  });

  test('tiene los seis módulos del RD 479/2020 (más los de fundamentos e IA), 400 horas y 178 criterios', () => {
    expect(Object.fromEntries(bundle.subjects.map((s) => [s.id, s.units.length]))).toEqual(COURSE_UNITS);
    expect(bundle.subjects.filter((s) => !s.code).map((s) => s.id)).toEqual(['ai-security', 'foundations']);
    expect(bundle.curriculum.reduce((a, m) => a + m.horas, 0)).toBe(400);
    expect(bundle.curriculum.flatMap((m) => m.ra.flatMap((r) => r.ce))).toHaveLength(178);
    for (const s of bundle.subjects) {
      expect(s.objectives.length).toBeGreaterThan(0);
      expect(s.competencies.length).toBeGreaterThan(0);
      expect(s.units.map((u) => u.number)).toEqual(s.units.map((_, i) => i + 1));
      for (const u of s.units) expect([u.id, u.ra.length > 0]).toEqual([u.id, true]);
    }
  });

  test('cada tema está en una unidad y declara los criterios que trabaja', () => {
    expect(bundle.topics.filter((t) => !t.unit || !t.ce.length).map((t) => t.id)).toEqual([]);
  });

  test('la trazabilidad interna es válida, y no se publica', () => {
    expect(JSON.stringify([bundle.subjects, bundle.topics])).not.toMatch(/"sources":/);
    for (const t of bundle.topics) {
      const units = json<{ units: { id: string; sources: Source[] }[] }>('subjects', t.subjectId, 'subject.json').units;
      const unit = units.find((u) => u.id === t.unit)!;
      expect(unit.sources.some((s) => s.type === 'contenidos')).toBe(true);
      const { sources = [] } = json<{ sources?: Source[] }>('subjects', t.subjectId, 'topics', t.id, 'topic.json');
      expect([t.id, sources.length > 0]).toEqual([t.id, true]);
      for (const s of sources) {
        const where = `${t.id}: ${JSON.stringify(s)}`;
        expect([where, SOURCE_KINDS.includes(s.kind!) && Boolean(s.covers)]).toEqual([where, true]);
        const found =
          s.kind === 'ampliacion' && !s.file
            ? true
            : s.kind === 'clase'
              ? s.file!.startsWith('docs/curso/classes/') && existsSync(join(REPO, s.file!))
              : s.kind === 'complementario' || unit.sources.some((x) => x.file === s.file);
        expect([where, found]).toEqual([where, true]);
      }
    }
  });

  test('los laboratorios en el equipo del alumnado no arrastran una máquina emulada', () => {
    for (const lab of bundle.labs.filter((l) => l.activities.some((a) => a.evidence))) {
      expect([lab.id, existsSync(join(CONTENT, 'labs', lab.id, 'runtime'))]).toEqual([lab.id, false]);
    }
  });

  test('cada actividad de laboratorio tiene su script de comprobación ejecutable', () => {
    // Los laboratorios en el equipo del alumnado se evalúan con evidencias: no tienen máquina.
    for (const lab of bundle.labs.filter((l) => l.activities.every((a) => a.check))) {
      const runtime = join(CONTENT, 'labs', lab.id, 'runtime');
      for (const script of ['setup.sh', ...lab.activities.map((a) => `checks/${a.check}.sh`)]) {
        const file = join(runtime, script);
        expect([file, existsSync(file) && (statSync(file).mode & 0o111) !== 0]).toEqual([file, true]);
      }
    }
  });

  test('los enlaces internos apuntan a contenido que existe', () => {
    const known: [RegExp, Set<string>][] = [
      [
        /#\/asignaturas\/([a-z0-9-]+\/temas\/[a-z0-9-]+)/g,
        new Set(bundle.topics.map((t) => `${t.subjectId}/temas/${t.id}`)),
      ],
      [/#\/laboratorios\/([a-z0-9-]+)/g, new Set(bundle.labs.map((l) => l.id))],
      [
        /#\/biblioteca\/conceptos\/([a-z0-9-]+)/g,
        new Set(bundle.categories.flatMap((c) => c.concepts.map((x) => x.id))),
      ],
      [/#\/biblioteca\/categorias\/([a-z0-9-]+)/g, new Set(bundle.categories.map((c) => c.id))],
    ];
    const broken: string[] = [];
    for (const entry of readdirSync(CONTENT, { recursive: true, withFileTypes: true })) {
      if (!entry.isFile() || !/\.(md|json)$/.test(entry.name)) continue;
      const file = join(entry.parentPath, entry.name);
      const text = readFileSync(file, 'utf8');
      for (const [pattern, ids] of known)
        for (const [link, id] of text.matchAll(pattern))
          if (!ids.has(id!)) broken.push(`${relative(REPO, file)}: ${link}`);
    }
    expect(broken).toEqual([]);
  });
});

describe('el validador detecta', () => {
  const broken = (change: (b: ContentBundle) => void) => {
    const copy = structuredClone(bundle);
    change(copy);
    return validateContent(copy).join('\n');
  };
  test.each<[string, RegExp, (b: ContentBundle) => void]>([
    [
      'una respuesta fuera de rango',
      /answer fuera de rango/,
      (b) => {
        const q = b.topics.flatMap((t) => t.exercises).find((x) => x.type === 'choice')!;
        Object.assign(q, { answer: 99 });
      },
    ],
    [
      'un patrón mal escrito',
      /patrón inválido/,
      (b) => {
        const q = b.topics.flatMap((t) => t.exercises).find((x) => x.type === 'input')!;
        Object.assign(q, { answer: { patterns: ['('] } });
      },
    ],
    [
      'un tipo de pregunta desconocido',
      /tipo de pregunta desconocido/,
      (b) => Object.assign(b.topics[0]!.exercises[0]!, { type: 'magia' }),
    ],
    [
      'identificadores repetidos',
      /identificador repetido/,
      (b) => b.topics[0]!.exercises.push(b.topics[0]!.exercises[0]!),
    ],
    ['un criterio inexistente', /criterio de evaluación inexistente/, (b) => b.topics[0]!.ce.push('5022-RA99-z')],
    ['un laboratorio inexistente', /laboratorio inexistente/, (b) => b.topics[0]!.labs.push('no-existe')],
    [
      'una relación rota entre conceptos',
      /relacionado inexistente/,
      (b) => b.categories[0]!.concepts[0]!.related.push('no-existe'),
    ],
    [
      'una comprobación que se sale de su directorio',
      /comprobación inválido/,
      (b) => Object.assign(b.labs[0]!.activities[0]!, { check: '../x' }),
    ],
  ])('%s', (_, expected, change) => expect(broken(change)).toMatch(expected));
});
