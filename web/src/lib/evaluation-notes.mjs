// Textos de la evaluación que dependen de los números del servidor. Se escriben
// en .mjs para poder probarlos con `node --test` (ver evaluation-notes.d.mts).

/** Preguntas del intento que ya no existen en el contenido: cuentan en `total` pero no vienen en `results`. */
export function withdrawnCount({ total, results }) {
  return Math.max(0, total - results.length);
}

export function withdrawnNote(n) {
  if (n <= 0) return '';
  return n === 1
    ? '1 pregunta de este intento se retiró o cambió mientras lo hacías: cuenta en el total, pero puedes empezar otro intento.'
    : `${n} preguntas de este intento se retiraron o cambiaron mientras lo hacías: cuentan en el total, pero puedes empezar otro intento.`;
}
