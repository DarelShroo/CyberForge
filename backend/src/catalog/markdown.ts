import { Marked, type Tokens } from 'marked';

/**
 * Niveles de profundidad del contenido. Un bloque
 *
 *     :::ampliacion Título opcional
 *     Markdown…
 *     :::
 *
 * se publica como un recuadro con su etiqueta. Lo que no va en un bloque es
 * contenido fundamental. Los bloques no se anidan.
 */
export const LEVELS = {
  fundamental: 'Fundamental',
  ampliacion: 'Ampliación',
  avanzado: 'Avanzado',
  referencia: 'Referencia',
  laboratorio: 'Laboratorio',
  precision: 'Precisión técnica',
} as const;
type Level = keyof typeof LEVELS;

interface LevelToken extends Tokens.Generic {
  type: 'level';
  kind: Level;
  title: string;
  tokens: Tokens.Generic[];
}

const LEVEL_RE = /^:::([a-z]+)(?:[ \t]+([^\n]+))?\n([\s\S]*?)\n:::[ \t]*(?:\n|$)/;
const escapeHtml = (s: string) =>
  s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

const markdown = new Marked({
  extensions: [
    {
      name: 'level',
      level: 'block',
      start: (src: string) => /^:::[a-z]/m.exec(src)?.index,
      tokenizer(src: string) {
        const m = LEVEL_RE.exec(src);
        if (!m || !(m[1]! in LEVELS)) return undefined;
        const token: LevelToken = {
          type: 'level',
          raw: m[0],
          kind: m[1] as Level,
          title: (m[2] ?? '').trim(),
          tokens: [],
        };
        this.lexer.blockTokens(m[3]!, token.tokens);
        return token;
      },
      renderer(token) {
        const t = token as LevelToken;
        const label = escapeHtml(LEVELS[t.kind]) + (t.title ? ` · ${escapeHtml(t.title)}` : '');
        return (
          `<aside class="level" data-level="${t.kind}"><p class="level-label">${label}</p>\n` +
          `${this.parser.parse(t.tokens)}</aside>\n`
        );
      },
    },
  ],
});

/**
 * Markdown del repositorio → HTML. Es contenido propio revisado en git (nunca
 * texto de usuarios), y la CSP de la aplicación impide además ejecutar
 * cualquier script incrustado.
 */
export const renderMarkdown = (text: string | null | undefined): string =>
  text ? markdown.parse(text, { async: false }) : '';
