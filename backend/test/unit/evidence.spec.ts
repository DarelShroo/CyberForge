import { describe, expect, test } from '@jest/globals';
import type { ActivityEvidence } from '../../src/catalog/evidence-spec.js';
import {
  assessEvidence,
  evidenceCode,
  isExternalSession,
  newExternalSession,
} from '../../src/laboratories/evidence.js';

const IP = '192\\.168\\.56\\.\\d{1,3}';
const SPEC: ActivityEvidence = {
  fields: [
    {
      id: 'nmap',
      label: 'Salida de Nmap',
      code: true,
      rules: [
        { kind: 'identify', patterns: ['^Starting Nmap \\d'], feedback: 'No reconozco una salida de Nmap.' },
        {
          kind: 'expect',
          patterns: [`^Nmap scan report for (?:\\S+ \\()?(?<diana>${IP})`],
          feedback: 'Falta el equipo.',
        },
        { kind: 'expect', patterns: ['^\\d+/tcp\\s+open\\s'], min: 2, feedback: 'Faltan puertos abiertos.' },
        { kind: 'forbid', patterns: ['192\\.168\\.56\\.0/24'], feedback: 'Se escaneó todo el segmento.' },
      ],
    },
  ],
  questions: [{ id: 'p1', type: 'choice', prompt: '¿?', options: ['a', 'b'], answer: 1 }],
};
const CODE = 'CF-12AB34CD';
const NMAP = `${CODE} 2026-12-21T20:00:00+00:00
Starting Nmap 7.95 ( https://nmap.org )
Nmap scan report for diana.lab.local (192.168.56.103)
22/tcp open  ssh     OpenSSH 6.0p1
80/tcp open  http    Apache httpd 2.2.22`;
const assess = (nmap: unknown, answers: Record<string, unknown> = { p1: 1 }, facts: Record<string, string> = {}) =>
  assessEvidence(SPEC, { fields: { nmap }, answers }, { code: CODE, facts });

describe('evaluación de evidencias', () => {
  test('salida propia, coherente y entendida: correcta, y guarda la IP para las fases siguientes', () => {
    expect(assess(NMAP)).toMatchObject({
      outcome: 'correct',
      passed: true,
      details: [],
      facts: { diana: '192.168.56.103' },
    });
  });

  test('admite colores de terminal y finales de línea de Windows', () => {
    const colored = NMAP.replace('22/tcp', '\u001b[1;32m22/tcp').replaceAll('\n', '\r\n');
    expect(assess(colored).outcome).toBe('correct');
  });

  test('afirmar no basta: un texto que no es la salida pedida no se puede verificar', () => {
    expect(assess('He encontrado los puertos 22 y 80 en 192.168.56.103').outcome).toBe('unverifiable');
  });

  test('una captura ajena, sin el código personal, no se puede verificar', () => {
    const other = assess(NMAP.replace(CODE, 'CF-00000000'));
    expect(other).toMatchObject({ outcome: 'unverifiable', passed: false });
    expect(other.details[0]).toContain(CODE);
  });

  test('sin evidencia, o a medias: incompleta', () => {
    for (const empty of ['', '  \n', undefined, 42, ['x']]) expect(assess(empty).outcome).toBe('incomplete');
    expect(assess(NMAP.replace(/^80.*$/m, '')).details).toEqual(['**Salida de Nmap**: Faltan puertos abiertos.']);
  });

  test('una acción fuera de alcance pesa más que lo demás', () => {
    expect(assess(`${NMAP}\n# nmap -sn 192.168.56.0/24`)).toMatchObject({ outcome: 'incorrect', passed: false });
  });

  test('otra IP que en la fase anterior: incorrecta', () => {
    const r = assess(NMAP, { p1: 1 }, { diana: '192.168.56.110' });
    expect(r.outcome).toBe('incorrect');
    expect(r.details[0]).toContain('192.168.56.110');
  });

  test('evidencia válida sin entenderla: no pasa, y no se dice cuál era la respuesta', () => {
    const r = assess(NMAP, { p1: 0 });
    expect(r).toMatchObject({ outcome: 'incomplete', passed: false, questions: [{ id: 'p1', correct: false }] });
    expect(assess(NMAP, {}).outcome).toBe('incomplete');
  });

  test('claves y tokens se rechazan sin repetirlos', () => {
    const r = assess(`${NMAP}\n-----BEGIN OPENSSH PRIVATE KEY-----\nabc`);
    expect(r.outcome).toBe('unverifiable');
    expect(JSON.stringify(r)).not.toContain('abc');
  });

  test('un dato de otra fase se busca literal, y sin él la regla no se cumple', () => {
    const spec: ActivityEvidence = {
      fields: [
        {
          id: 'web',
          label: 'Cabeceras',
          rules: [
            { kind: 'identify', patterns: ['^HTTP/'], feedback: 'x' },
            { kind: 'expect', patterns: ['http://{{diana}}/'], feedback: 'No es tu diana.' },
          ],
        },
      ],
    };
    const run = (url: string, facts: Record<string, string>) =>
      assessEvidence(spec, { fields: { web: `curl -I ${url}\nHTTP/1.1 200 OK` }, answers: {} }, { code: CODE, facts })
        .outcome;
    expect(run('http://192.168.56.103/', { diana: '192.168.56.103' })).toBe('correct');
    expect(run('http://192x168x56x103/', { diana: '192.168.56.103' })).toBe('incomplete');
    expect(run('http://192.168.56.103/', {})).toBe('incomplete');
  });

  test('una línea enorme no bloquea el servidor', () => {
    const start = performance.now();
    assess(`${NMAP}\n${'a'.repeat(15_000)}`);
    expect(performance.now() - start).toBeLessThan(200);
  });

  test('el código cambia con cada sesión y no la revela', () => {
    const [a, b] = [newExternalSession(), newExternalSession()];
    expect(evidenceCode(a)).toMatch(/^CF-[0-9A-F]{8}$/);
    expect(evidenceCode(a)).toBe(evidenceCode(a));
    expect(evidenceCode(a)).not.toBe(evidenceCode(b));
    expect(isExternalSession(a)).toBe(true);
    expect(isExternalSession('0123abcd/sesion')).toBe(false);
  });
});
