import { displayOrder } from '../../src/catalog/grading.js';
import type { SimpleQuestion } from '../../src/catalog/questions.js';

/** La respuesta correcta tal y como la enviaría la interfaz (órdenes barajados). */
export function correctAnswer(q: SimpleQuestion): unknown {
  switch (q.type) {
    case 'choice':
    case 'multi':
      return q.answer;
    case 'order': {
      const perm = displayOrder(q.id, q.items.length);
      return q.items.map((_, i) => perm.indexOf(i));
    }
    case 'match': {
      const perm = displayOrder(`${q.id}:match`, q.pairs.length + (q.distractors?.length ?? 0));
      return q.pairs.map((_, i) => perm.indexOf(i));
    }
    case 'input':
      throw new Error(`${q.id}: las preguntas abiertas necesitan una respuesta en la fixture`);
  }
}
