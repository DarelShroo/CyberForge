import fs from 'node:fs';
import type { Locator, Page } from '@playwright/test';
import { test, expect, IDS, settled, resetAll } from './fixtures';

/**
 * Integridad de las respuestas: lo que se envía es lo que el alumno ve
 * seleccionado y lo que se muestra es lo que dice el servidor.
 */
const readTopic = (id: string) => JSON.parse(fs.readFileSync(`content/subjects/${IDS.subject}/topics/${id}/topic.json`, 'utf8'));
const topicJson = readTopic(IDS.topic);
const TOPIC_URL = `/#/asignaturas/${IDS.subject}/temas/${IDS.topic}`;
const byId = (id: string) => topicJson.exercises.find((e: { id: string }) => e.id === id);

const isExerciseCall = (id: string) => (r: { method(): string; url(): string }) => r.method() === 'POST' && r.url().endsWith(`/exercises/${id}`);

/** Pulsa «Comprobar» y devuelve el cuerpo enviado y la respuesta del servidor. */
async function check(page: Page, item: Locator, id: string) {
  const req = page.waitForRequest(isExerciseCall(id));
  const res = page.waitForResponse((r) => isExerciseCall(id)(r.request()));
  await item.getByRole('button', { name: 'Comprobar' }).click();
  return { body: (await req).postDataJSON() as { answer: unknown }, server: await (await res).json() as { correct: boolean } };
}

test.describe.configure({ mode: 'serial' });
test.beforeAll(async ({ browser }) => {
  const page = await browser.newPage();
  await resetAll(page);
  await page.close();
});

test('choice: la opción marcada es la que se envía; fallo y acierto coinciden con el servidor', async ({ page }) => {
  await page.goto(`${TOPIC_URL}?tab=ejercicios`);
  await settled(page);
  const ex = byId('uid-zero');
  const item = page.locator(`[data-q="${ex.id}"]`);
  // Sin elegir nada no hay petición.
  let calls = 0;
  page.on('request', (r) => { if (isExerciseCall(ex.id)(r)) calls++; });
  await item.getByRole('button', { name: 'Comprobar' }).click();
  await expect(page.getByText('Responde antes de comprobar.')).toBeVisible();
  expect(calls).toBe(0);

  const wrong = ex.answer === 0 ? 1 : 0;
  await item.getByRole('radio').nth(wrong).check();
  const first = await check(page, item, ex.id);
  expect(first.body.answer).toBe(wrong);
  expect(first.server.correct).toBe(false);
  await expect(item.getByRole('status')).toContainText('No es correcto');

  // Cambiar la selección retira el veredicto anterior.
  await item.getByRole('radio').nth(ex.answer).check();
  await expect(item.getByRole('status')).toHaveCount(0);
  const second = await check(page, item, ex.id);
  expect(second.body.answer).toBe(ex.answer);
  expect(second.server.correct).toBe(true);
  await expect(item.getByRole('status')).toContainText('Correcto');
});

test('multi: selección parcial incorrecta, exacta correcta y el cambio actualiza el resultado', async ({ page }) => {
  await page.goto(`${TOPIC_URL}?tab=ejercicios`);
  await settled(page);
  const ex = byId('risky-items');
  const item = page.locator(`[data-q="${ex.id}"]`);
  const box = (i: number) => item.getByRole('checkbox').nth(i);
  const [a, b, c, d] = ex.answer as number[];
  const other = ex.options.map((_: string, i: number) => i).find((i: number) => !ex.answer.includes(i));

  await box(a).check();
  await box(b).check();
  const partial = await check(page, item, ex.id);
  expect(partial.body.answer).toEqual([a, b].sort((x, y) => x - y));
  expect(partial.server.correct).toBe(false);
  await expect(item.getByRole('status')).toContainText('No es correcto');

  await box(c).check();
  if (d !== undefined) await box(d).check();
  const exact = await check(page, item, ex.id);
  expect(exact.body.answer).toEqual([...ex.answer].sort((x: number, y: number) => x - y));
  expect(exact.server.correct).toBe(true);
  await expect(item.getByRole('status')).toContainText('Correcto');

  // Cambia una selección: se envía exactamente lo que se ve, sin arrastrar la anterior.
  await box(c).uncheck();
  await box(other).check();
  const swapped = await check(page, item, ex.id);
  const shown = [a, b, ...(d !== undefined ? [d] : []), other].sort((x, y) => x - y);
  expect(swapped.body.answer).toEqual(shown);
  expect(swapped.server.correct).toBe(false);
  await expect(item.getByRole('status')).toContainText('No es correcto');
});

test('input: vacío no se envía; la respuesta correcta se acepta con el texto escrito', async ({ page }) => {
  await page.goto(`${TOPIC_URL}?tab=ejercicios`);
  await settled(page);
  const item = page.locator('[data-q="shadow-mode"]');
  let calls = 0;
  page.on('request', (r) => { if (isExerciseCall('shadow-mode')(r)) calls++; });
  await item.getByRole('textbox').fill('   ');
  await item.getByRole('button', { name: 'Comprobar' }).click();
  await expect(page.getByText('Responde antes de comprobar.')).toBeVisible();
  expect(calls).toBe(0);

  await item.getByRole('textbox').fill('777');
  const bad = await check(page, item, 'shadow-mode');
  expect(bad.body.answer).toBe('777');
  expect(bad.server.correct).toBe(false);

  await item.getByRole('textbox').fill('  640 ');
  const good = await check(page, item, 'shadow-mode');
  expect(good.body.answer).toBe('  640 ');
  expect(good.server.correct).toBe(true);
  await expect(item.getByRole('status')).toContainText('Correcto');
});

test('order y match: se envían los índices de la posición mostrada', async ({ page }) => {
  const id = 'monitorizacion-soc';
  const t = readTopic(id);
  await page.goto(`/#/asignaturas/${IDS.subject}/temas/${id}?tab=ejercicios`);
  await settled(page);

  const ord = t.exercises.find((e: { id: string }) => e.id === 'pipeline-logs');
  const item = page.locator('[data-q="pipeline-logs"]');
  const rows = item.locator('ol[data-order] > li');
  const shownItems = async () => (await rows.allInnerTexts()).map((s) => s.replace(/^\d+\s*/, '').trim());
  const initial = await shownItems();
  const first = await check(page, item, 'pipeline-logs');
  // Sin tocar nada se envía el orden mostrado (0..n-1) y el servidor lo da por malo.
  expect(first.body.answer).toEqual(initial.map((_, i) => i));
  expect(first.server.correct).toBe(false);
  for (let k = 0; k < ord.items.length; k++) {
    let pos = (await shownItems()).indexOf(ord.items[k]);
    while (pos > k) {
      await item.getByRole('button', { name: `Subir «${ord.items[k]}» a la posición ${pos}` }).click();
      pos -= 1;
    }
  }
  const sorted = await check(page, item, 'pipeline-logs');
  expect(sorted.body.answer).toEqual(ord.items.map((s: string) => initial.indexOf(s)));
  expect(sorted.server.correct).toBe(true);

  const m = t.exercises.find((e: { id: string }) => e.id === 'puertos-correo');
  const mi = page.locator('[data-q="puertos-correo"]');
  const labels = (await mi.getByLabel(m.pairs[0][0], { exact: true }).locator('option').allTextContents()).slice(1);
  for (const [l, r] of m.pairs as [string, string][]) await mi.getByLabel(l, { exact: true }).selectOption({ label: r });
  const ok = await check(page, mi, 'puertos-correo');
  expect(ok.body.answer).toEqual((m.pairs as [string, string][]).map(([, r]) => labels.indexOf(r)));
  expect(ok.server.correct).toBe(true);
  await mi.getByLabel(m.pairs[1][0], { exact: true }).selectOption({ label: m.distractors[0] });
  await expect(mi.getByRole('status')).toHaveCount(0);
  const bad = await check(page, mi, 'puertos-correo');
  expect((bad.body.answer as number[])[1]).toBe(labels.indexOf(m.distractors[0]));
  expect(bad.server.correct).toBe(false);
});

test('evaluación de tema: lo enviado es lo marcado (opciones barajadas) y la nota mostrada es la del servidor', async ({ page }) => {
  await page.goto(`${TOPIC_URL}?tab=evaluacion`);
  await settled(page);
  const attemptRes = page.waitForResponse((r) => r.url().includes('/assessment/attempt'));
  await page.getByTestId('evaluation-start').click();
  const { attempt } = await (await attemptRes).json() as { attempt: { id: string; questions: { id: string; type: string; options?: string[] }[] } };

  const expected: Record<string, unknown> = {};
  let sabotaged = false;
  for (const shown of attempt.questions) {
    const q = topicJson.assessment.questions.find((x: { id: string }) => shown.id.endsWith(`:${x.id}`));
    const fs = page.locator(`fieldset[data-q="${shown.id}"]`);
    if (q.type === 'input') {
      const text = q.answer.patterns[0].replace(/\([^)]*\)\?/g, '').replace(/\\/g, '').replace(/^\^|\$$/g, '').trim();
      await fs.getByRole('textbox').fill(text);
      expected[shown.id] = text;
    } else if (q.type === 'multi') {
      const idx = q.answer.map((i: number) => shown.options!.indexOf(q.options[i])).sort((a: number, b: number) => a - b);
      for (const i of idx) await fs.getByRole('checkbox').nth(i).check();
      expected[shown.id] = idx;
    } else if (q.type === 'choice') {
      let i = shown.options!.indexOf(q.options[q.answer]);
      if (!sabotaged) { i = (i + 1) % shown.options!.length; sabotaged = true; } // una a propósito mal
      await fs.getByRole('radio').nth(i).check();
      expected[shown.id] = i;
    }
  }
  expect(sabotaged, 'el banco tiene alguna pregunta choice').toBe(true);

  const submitReq = page.waitForRequest((r) => r.method() === 'POST' && /\/assessment$/.test(r.url()));
  const submitRes = page.waitForResponse((r) => r.request().method() === 'POST' && /\/assessment$/.test(r.url()));
  await page.getByTestId('evaluation-submit').click();
  const body = (await submitReq).postDataJSON() as { attemptId: string; answers: Record<string, unknown> };
  expect(body.attemptId).toBe(attempt.id);
  expect(body.answers).toEqual(expected);

  const server = await (await submitRes).json() as { score: number; passed: boolean; correctCount: number; total: number; results: { id: string; correct: boolean }[] };
  expect(server.results.filter((r) => !r.correct)).toHaveLength(server.total - server.correctCount);
  expect(server.correctCount).toBe(server.total - 1);
  const result = page.getByTestId('assessment-result');
  await expect(result.getByRole('img', { name: `Puntuación ${server.score} %` })).toBeVisible();
  await expect(result).toContainText(`${server.correctCount} de ${server.total} respuestas correctas`);
  await expect(result).toContainText(server.passed ? 'Evaluación superada' : 'Todavía no superada');
  // La insignia por pregunta coincide con el veredicto del servidor.
  for (const r of server.results) {
    await expect(page.locator(`fieldset[data-q="${r.id}"]`).getByText(r.correct ? 'Correcta' : 'Incorrecta', { exact: true })).toBeVisible();
  }
  await expect(page.getByTestId('evaluation-history')).toContainText(`${server.score} %`);
});

test('evaluación: un intento nuevo no arrastra las respuestas del anterior', async ({ page }) => {
  await page.goto(`${TOPIC_URL}?tab=evaluacion`);
  await settled(page);
  await page.getByTestId('evaluation-start').click();
  await expect(page.locator('fieldset[data-q]').first()).toBeVisible();
  await expect(page.locator('fieldset[data-q] input:checked')).toHaveCount(0);
  await expect(page.locator('fieldset[data-q] input[type="text"]:not([value=""])')).toHaveCount(0);
});

/** Abre la evaluación. Si otra prueba dejó un intento en curso, la página lo reanuda sola y no hay botón para empezar. */
async function openAttempt(page: Page) {
  await page.goto(`${TOPIC_URL}?tab=evaluacion`);
  await settled(page);
  const start = page.getByTestId('evaluation-start');
  const submit = page.getByTestId('evaluation-submit');
  await expect(start.or(submit)).toBeVisible();
  if (await start.isVisible()) await start.click();
  await expect(submit).toBeVisible();
}

const fakeResult = (total: number, shown: number) => ({
  score: 0, correctCount: 0, total, passScore: 70, passed: false, revealed: false,
  results: Array.from({ length: shown }, (_, i) => ({ id: `fake:${i}`, correct: false, topicId: IDS.topic, topic: 'Tema' })),
  weakPoints: [], best: 0, first: 0, attemptsCount: 1, revealAfter: 3,
});

test('evaluación: con preguntas retiradas se avisa con la concordancia correcta y sin ellas no', async ({ page }) => {
  // Cada entrega devuelve el siguiente resultado simulado: 1 retirada, 3 retiradas, ninguna.
  const replies = [fakeResult(5, 4), fakeResult(5, 2), fakeResult(5, 5)];
  await page.route(/\/assessment$/, (route) => (route.request().method() === 'POST' ? route.fulfill({ json: replies.shift() }) : route.continue()));
  await openAttempt(page);
  const note = page.getByTestId('withdrawn-note');

  await page.getByTestId('evaluation-submit').click();
  const confirm = page.getByRole('button', { name: 'Entregar igualmente' });
  await confirm.click();
  await expect(note).toHaveText('1 pregunta de este intento se retiró o cambió mientras lo hacías: cuenta en el total, pero puedes empezar otro intento.');

  await page.getByTestId('evaluation-again').click();
  await page.getByTestId('evaluation-submit').click();
  await confirm.click();
  await expect(note).toHaveText('3 preguntas de este intento se retiraron o cambiaron mientras lo hacías: cuentan en el total, pero puedes empezar otro intento.');

  await page.getByTestId('evaluation-again').click();
  await page.getByTestId('evaluation-submit').click();
  await confirm.click();
  await expect(page.getByTestId('assessment-result')).toContainText('0 de 5 respuestas correctas');
  await expect(note).toHaveCount(0);
});

test('evaluación: un intento reanudado sin preguntas se puede entregar y se puede empezar otro', async ({ page }) => {
  let emptied = false;
  await page.route((url) => url.pathname.endsWith('/assessment/attempt'), async (route) => {
    if (emptied || route.request().method() !== 'POST') return route.continue();
    emptied = true;
    const res = await route.fetch();
    const json = await res.json();
    await route.fulfill({ response: res, json: { ...json, attempt: { ...json.attempt, questions: [] } } });
  });
  await page.route(/\/assessment$/, (route) => (route.request().method() === 'POST' ? route.fulfill({ json: fakeResult(5, 0) }) : route.continue()));
  await openAttempt(page);
  await expect(page.getByTestId('evaluation-empty')).toBeVisible();

  await page.getByRole('button', { name: 'Entregar evaluación' }).click();
  await expect(page.getByTestId('assessment-result')).toBeVisible();
  await expect(page.getByTestId('withdrawn-note')).toContainText('5 preguntas de este intento se retiraron');
  await expect(page.getByTestId('evaluation-empty')).toHaveCount(0);

  await page.getByTestId('evaluation-again').click();
  await expect(page.locator('fieldset[data-q]').first()).toBeVisible();
  await expect(page.getByTestId('evaluation-empty')).toHaveCount(0);
});
