/** Procedencia de una actividad: material docente de CETI o complemento de CyberForge. */
export const ORIGIN: Record<string, { label: string; title: string; tone: 'neutral' | 'info' | 'outline' }> = {
  autoevaluacion: { label: 'Autoevaluación del material', title: 'Pregunta de autoevaluación de los contenidos de la unidad (CETI)', tone: 'neutral' },
  examen: { label: 'Modelo de examen', title: 'Pregunta de un modelo de examen de la unidad (CETI)', tone: 'neutral' },
  tarea: { label: 'Tarea oficial', title: 'Adaptación de la tarea oficial de la unidad (CETI)', tone: 'neutral' },
  caso: { label: 'Caso del material', title: 'Caso práctico de los contenidos de la unidad (CETI)', tone: 'neutral' },
  cyberforge: { label: 'Complementaria', title: 'Actividad complementaria creada para CyberForge: no procede del material docente', tone: 'outline' },
};
