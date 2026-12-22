import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, test } from '@jest/globals';
import type { ActivityEvidence } from '../../src/catalog/evidence-spec.js';
import { assessEvidence, CODE_PLACEHOLDER, evidenceCode } from '../../src/laboratories/evidence.js';
import { correctAnswer } from '../support/answers.js';
import { bundle, REPO } from '../support/content.js';

/**
 * Casos adversariales y variantes legítimas de las evidencias (test/fixtures/evidence-adversarial/<lab>.json):
 * salidas de otra herramienta, exposiciones en otras interfaces, copiado con espacios finales, otras versiones
 * de nmap… Cada una falló con una versión anterior de las reglas. Parten de la salida buena de
 * test/fixtures/evidence/<lab>.json, que da el contexto (código personal y datos de fases anteriores).
 */
type Fields = Record<string, string>;
interface Case {
  why: string;
  fields: Fields;
  outcome?: string;
}
interface Activities<T> {
  activities: Record<string, T>;
}

const CODE = evidenceCode('external/fixture');
const withCode = (fields: Fields): Fields =>
  Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, v.replaceAll(CODE_PLACEHOLDER, CODE)]));

describe('evidencias: casos adversariales y variantes legítimas', () => {
  for (const lab of bundle.labs.filter((l) => l.activities.some((a) => a.evidence))) {
    const extra = `${REPO}backend/test/fixtures/evidence-adversarial/${lab.id}.json`;
    const base = `${REPO}backend/test/fixtures/evidence/${lab.id}.json`;
    if (!existsSync(extra) || !existsSync(base)) continue;
    const good = JSON.parse(readFileSync(base, 'utf8')) as Activities<{ ok: Fields }>;
    const more = JSON.parse(readFileSync(extra, 'utf8')) as Activities<{ alsoOk: Case[]; rejected: Case[] }>;

    test(lab.id, () => {
      let facts: Record<string, string> = {};
      for (const activity of lab.activities) {
        const spec = activity.evidence as ActivityEvidence;
        const answers = Object.fromEntries((spec.questions ?? []).map((q) => [q.id, correctAnswer(q)]));
        const run = (fields: Fields) =>
          assessEvidence(spec, { fields: withCode(fields), answers }, { code: CODE, facts });
        const cases = more.activities[activity.id];
        for (const bad of cases?.rejected ?? [])
          expect({ activity: activity.id, why: bad.why, outcome: run(bad.fields).outcome }).toEqual({
            activity: activity.id,
            why: bad.why,
            outcome: bad.outcome,
          });
        for (const fine of cases?.alsoOk ?? []) {
          const r = run(fine.fields);
          expect({ activity: activity.id, why: fine.why, outcome: r.outcome, details: r.details }).toEqual({
            activity: activity.id,
            why: fine.why,
            outcome: 'correct',
            details: [],
          });
        }
        facts = { ...facts, ...run(good.activities[activity.id]!.ok).facts };
      }
    });
  }
});
