import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, test } from '@jest/globals';
import type { ActivityEvidence } from '../../src/catalog/evidence-spec.js';
import { assessEvidence, CODE_PLACEHOLDER, evidenceCode } from '../../src/laboratories/evidence.js';
import { correctAnswer } from '../support/answers.js';
import { bundle, REPO } from '../support/content.js';

/**
 * Cada laboratorio en el equipo del alumnado tiene salidas auténticas de las
 * herramientas (test/fixtures/evidence/<lab>.json): las buenas tienen que
 * superar cada fase, en orden, y las malas recibir el resultado previsto.
 */
type Fields = Record<string, string>;
interface Rejected {
  outcome: string;
  why: string;
  fields: Fields;
  answers?: Record<string, unknown>;
}
interface Fixture {
  activities: Record<string, { ok: Fields; alsoOk?: Fields[]; rejected?: Rejected[] }>;
}

const CODE = evidenceCode('external/fixture');

const withCode = (fields: Fields): Fields =>
  Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, v.replaceAll(CODE_PLACEHOLDER, CODE)]));

const externalLabs = bundle.labs.filter((lab) => lab.activities.some((a) => a.evidence));

describe('evidencias de los laboratorios en el equipo del alumnado', () => {
  test('hay al menos un laboratorio de este tipo', () => {
    expect(externalLabs.length).toBeGreaterThan(0);
  });

  for (const lab of externalLabs) {
    describe(lab.id, () => {
      const file = `${REPO}backend/test/fixtures/evidence/${lab.id}.json`;
      test('tiene salidas de referencia para cada actividad', () => {
        expect(existsSync(file)).toBe(true);
        const fixture = JSON.parse(readFileSync(file, 'utf8')) as Fixture;
        expect(Object.keys(fixture.activities).sort()).toEqual(lab.activities.map((a) => a.id).sort());
      });
      if (!existsSync(file)) return;
      const fixture = JSON.parse(readFileSync(file, 'utf8')) as Fixture;

      test('las salidas buenas superan las fases en orden y las malas no', () => {
        let facts: Record<string, string> = {};
        for (const activity of lab.activities) {
          const spec = activity.evidence as ActivityEvidence;
          const cases = fixture.activities[activity.id]!;
          const answers = Object.fromEntries((spec.questions ?? []).map((q) => [q.id, correctAnswer(q)]));
          const run = (fields: Fields, given = answers) =>
            assessEvidence(spec, { fields: withCode(fields), answers: given }, { code: CODE, facts });

          for (const bad of cases.rejected ?? []) {
            const result = run(bad.fields, bad.answers ?? answers);
            expect({ activity: activity.id, why: bad.why, outcome: result.outcome }).toEqual({
              activity: activity.id,
              why: bad.why,
              outcome: bad.outcome,
            });
          }
          for (const good of cases.alsoOk ?? []) {
            expect({ activity: activity.id, ...run(good) }).toMatchObject({
              activity: activity.id,
              outcome: 'correct',
            });
          }
          const result = run(cases.ok);
          expect({ activity: activity.id, outcome: result.outcome, details: result.details }).toMatchObject({
            activity: activity.id,
            outcome: 'correct',
          });
          facts = { ...facts, ...result.facts };
        }
      });
    });
  }
});
