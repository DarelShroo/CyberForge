import fs from 'node:fs';
import { test, expect, IDS, settled, resetAll } from './fixtures';

const TOPIC_URL = `/#/asignaturas/${IDS.subject}/temas/${IDS.topic}`;
const topicJson = JSON.parse(fs.readFileSync(`content/subjects/${IDS.subject}/topics/${IDS.topic}/topic.json`, 'utf8'));

/** Una respuesta válida para una pregunta abierta: texto literal o el patrón sin sus partes opcionales. */
function sampleAnswer(answer: string | string[] | { patterns: string[] }): string {
  if (typeof answer === 'string') return answer;
  if (Array.isArray(answer)) return answer[0];
  return answer.patterns[0].replace(/\([^)]*\)\?/g, '').replace(/\\/g, '').replace(/^\^|\$$/g, '').trim();
}

test.describe.configure({ mode: 'serial' });
test.beforeAll(async ({ browser }) => {
  const page = await browser.newPage();
  await resetAll(page);
  await page.close();
});

test('usuario nuevo: el panel y el tema muestran 0 % y «No iniciado»', async ({ page }) => {
  await page.goto('/#/');
  await settled(page);
  await expect(page.getByTestId('global-percent')).toContainText(/^\s*0\s*%/);
  await page.goto(TOPIC_URL);
  const card = page.getByTestId('topic-progress');
  await expect(card).toContainText('No iniciado');
  await expect(card).toContainText(/0\s*%/);
});

test('asignatura: unidades con RA; las que tienen temas abiertas y el resto en preparación', async ({ page }) => {
  await page.goto(`/#/asignaturas/${IDS.subject}`);
  await settled(page);
  const units = page.locator('[id^="unidad-"]');
  await expect(units).toHaveCount(9);
  await expect(page.locator('#unidad-brs09')).toHaveAttribute('data-state', 'open');
  await expect(page.locator('#unidad-brs06')).toHaveAttribute('data-state', 'open');
  await expect(page.locator('#unidad-brs09')).toContainText('RA7');
  // Una unidad aún sin temas (en otra asignatura mientras se completa el
  // curso) aparece cerrada, «en preparación», y se abre con el teclado.
  await page.goto('/#/asignaturas/ethical-hacking');
  await settled(page);
  await expect(page.locator('#unidad-he01')).toHaveAttribute('data-state', 'open');
  const closed = page.locator('[id^="unidad-"][data-state="closed"]');
  test.skip(await closed.count() === 0, 'todas las unidades tienen ya temas');
  // Fijado por id: al abrirla deja de estar «cerrada».
  const pending = page.locator(`#${await closed.first().getAttribute('id')}`);
  await expect(pending).toContainText('En preparación');
  const trigger = pending.getByRole('button').first();
  await trigger.focus();
  await page.keyboard.press('Enter');
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');
});

test('tema: pestañas sincronizadas con la URL, sin fuentes y teoría por secciones', async ({ page }) => {
  await page.goto(TOPIC_URL);
  await settled(page);
  const tabs = page.getByRole('tablist');
  await expect(tabs.getByRole('tab', { name: /Teoría/ })).toHaveAttribute('aria-selected', 'true');
  // Las fuentes del curso son trazabilidad interna: no se muestran.
  await expect(page.getByTestId('section-title')).toBeVisible();
  await expect(page.locator('main')).not.toContainText(/Fuentes y trazabilidad|Fuentes:/);
  await expect(page.getByTestId('section-title')).toHaveText('Introducción');
  const toc = page.getByRole('navigation', { name: /Secciones/ });
  await expect(toc.locator('[aria-current="step"]')).toContainText('Introducción');
  await tabs.getByRole('tab', { name: /Ejercicios/ }).click();
  await expect(page).toHaveURL(/tab=ejercicios/);
  // La pestaña vive en la URL: recargar la conserva.
  await page.reload();
  await expect(page.getByRole('tablist').getByRole('tab', { name: /Ejercicios/ })).toHaveAttribute('aria-selected', 'true');
});

test('marcar una sección como leída pasa el tema a «En progreso» y avanza a la siguiente', async ({ page }) => {
  await page.goto(TOPIC_URL);
  await settled(page);
  await page.getByTestId('read-next').click();
  const card = page.getByTestId('topic-progress');
  await expect(card).toContainText('En progreso');
  await expect(card).toContainText(/Teoría\s*1\/5/);
  await expect(page.getByTestId('section-title')).toHaveText('Fundamentos teóricos');
  await expect(page).toHaveURL(/seccion=/);
});

test('ejercicios: respuesta incorrecta con aviso, pista y respuesta correcta que suma progreso', async ({ page }) => {
  await page.goto(`${TOPIC_URL}?tab=ejercicios`);
  await settled(page);
  const ex = topicJson.exercises[0];
  const item = page.locator(`[data-q="${ex.id}"]`);
  const wrong = ex.answer === 0 ? 1 : 0;
  await item.getByRole('radio').nth(wrong).check();
  await item.getByRole('button', { name: 'Comprobar' }).click();
  await expect(item.getByRole('status')).toContainText(/incorrect|No es correcta|Revisa/i);
  await item.getByRole('button', { name: 'Pista' }).click();
  await expect(item).toContainText(ex.hint.replace(/`/g, '').slice(0, 20));
  await item.getByRole('radio').nth(ex.answer).check();
  await item.getByRole('button', { name: 'Comprobar' }).click();
  await expect(item.getByRole('status')).toContainText(/Correct/i);
  await expect(page.getByRole('tab', { name: /Ejercicios/ })).toContainText('1/5');
});

test('evaluación: intento del banco; sin responder pide confirmación; todas bien la supera', async ({ page }) => {
  await page.goto(`${TOPIC_URL}?tab=evaluacion`);
  await settled(page);
  // El servidor genera el intento: preguntas y opciones barajadas.
  const attemptResponse = page.waitForResponse((r) => r.url().includes('/assessment/attempt'));
  await page.getByTestId('evaluation-start').click();
  const { attempt } = await (await attemptResponse).json() as { attempt: { questions: { id: string; options?: string[] }[] } };
  expect(attempt.questions.length).toBe(topicJson.assessment.questions.length);

  await page.getByRole('button', { name: 'Entregar evaluación' }).click();
  const dialog = page.getByRole('alertdialog');
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: 'Cancelar' }).click();
  await expect(dialog).toBeHidden();
  for (const shown of attempt.questions) {
    const q = topicJson.assessment.questions.find((x: { id: string }) => shown.id.endsWith(`:${x.id}`));
    const fs = page.locator(`fieldset[data-q="${shown.id}"]`);
    if (q.type === 'input') await fs.getByRole('textbox').fill(sampleAnswer(q.answer));
    else if (q.type === 'multi') for (const i of q.answer) await fs.getByRole('checkbox').nth(shown.options!.indexOf(q.options[i])).check();
    else await fs.getByRole('radio').nth(shown.options!.indexOf(q.options[q.answer])).check();
  }
  await page.getByRole('button', { name: 'Entregar evaluación' }).click();
  const result = page.getByTestId('assessment-result');
  await expect(result).toContainText('100');
  await expect(result).toContainText(/superada/i);
  await expect(page.getByRole('tab', { name: /Evaluación/ })).toContainText('✓');
  await expect(page.getByTestId('evaluation-history')).toContainText('100 %');
});

test('examen de unidad y prueba integradora desde la asignatura', async ({ page }) => {
  await page.goto(`/#/asignaturas/${IDS.subject}`);
  await settled(page);
  await page.getByTestId('subject-exam').click();
  await expect(page).toHaveURL(/\/evaluacion$/);
  await settled(page);
  const attemptResponse = page.waitForResponse((r) => r.url().includes('/exam/attempt'));
  await page.getByTestId('evaluation-start').click();
  const { attempt } = await (await attemptResponse).json() as { attempt: { questions: unknown[] } };
  expect(attempt.questions.length).toBe(30);
  await expect(page.locator('fieldset[data-q]')).toHaveCount(30);
  // Entregar en blanco: suspenso, sin revelar las respuestas, con puntos débiles.
  await page.getByTestId('evaluation-submit').click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Entregar igualmente' }).click();
  await expect(page.getByTestId('assessment-result')).toContainText(/no superada/i);
  await expect(page.getByTestId('weak-points')).toBeVisible();
  await expect(page.getByText('Respuesta correcta:')).toHaveCount(0);
});

test('ejercicios de ordenar y relacionar, con la procedencia de cada actividad', async ({ page }) => {
  const topicId = 'monitorizacion-soc';
  const t = JSON.parse(fs.readFileSync(`content/subjects/${IDS.subject}/topics/${topicId}/topic.json`, 'utf8'));
  await page.goto(`/#/asignaturas/${IDS.subject}/temas/${topicId}?tab=ejercicios`);
  await settled(page);

  // Procedencia: material del curso o complemento propio, siempre visible.
  await expect(page.locator('[data-q="sae-correo-dns"] [data-origin]')).toHaveText('Autoevaluación del material');
  await expect(page.locator('[data-q="pipeline-logs"] [data-origin]')).toHaveText('Complementaria');

  // Ordenar: el orden inicial nunca es el correcto; se coloca con las flechas.
  const ord = t.exercises.find((e: { id: string }) => e.id === 'pipeline-logs');
  const item = page.locator('[data-q="pipeline-logs"]');
  const rows = item.locator('ol[data-order] > li');
  const current = async () => (await rows.allInnerTexts()).map((s) => s.replace(/^\d+\s*/, '').trim());
  expect(await current()).not.toEqual(ord.items);
  for (let k = 0; k < ord.items.length; k++) {
    let pos = (await current()).indexOf(ord.items[k]);
    while (pos > k) {
      await item.getByRole('button', { name: `Subir «${ord.items[k]}» a la posición ${pos}` }).click();
      pos -= 1;
    }
  }
  expect(await current()).toEqual(ord.items);
  await item.getByRole('button', { name: 'Comprobar' }).click();
  await expect(item.getByRole('status')).toContainText(/Correct/i);

  // Relacionar: una relación equivocada se rechaza; la correcta se acepta.
  const m = t.exercises.find((e: { id: string }) => e.id === 'puertos-correo');
  const mi = page.locator('[data-q="puertos-correo"]');
  const pairs: [string, string][] = m.pairs;
  for (const [l, r] of pairs) await mi.getByLabel(l, { exact: true }).selectOption({ label: r });
  await mi.getByLabel(pairs[0][0], { exact: true }).selectOption({ label: m.distractors[0] });
  await mi.getByRole('button', { name: 'Comprobar' }).click();
  await expect(mi.getByRole('status')).toContainText(/incorrect|No es correcta|Revisa/i);
  await mi.getByLabel(pairs[0][0], { exact: true }).selectOption({ label: pairs[0][1] });
  await mi.getByRole('button', { name: 'Comprobar' }).click();
  await expect(mi.getByRole('status')).toContainText(/Correct/i);
});
