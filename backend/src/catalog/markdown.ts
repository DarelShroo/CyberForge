import { marked } from 'marked';

/**
 * Markdown del repositorio → HTML. Es contenido propio revisado en git (nunca
 * texto de usuarios), y la CSP de la aplicación impide además ejecutar
 * cualquier script incrustado.
 */
export const renderMarkdown = (text: string | null | undefined): string =>
  text ? marked.parse(text, { async: false }) : '';
