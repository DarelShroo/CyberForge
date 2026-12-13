/**
 * Local search over the concept library. No dependencies and no DOM access,
 * so the same code runs in the browser and in the Node test suite.
 *
 * Matching ignores case, accents and punctuation: «sha256» finds SHA-256,
 * «32110» finds 3-2-1-1-0 and «autenticacion» finds Autenticación.
 * Ranking: acronym > full name > alias > tag > definition; exact matches
 * before prefixes, prefixes before word starts. Matches in the middle of a
 * word («nist» inside «suministro») only count for queries of 5+ characters.
 */

export function normalize(value) {
  return String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

/** Minimum query length for matches that start in the middle of a word. */
const MID_WORD = 5;

const compact = (value) => normalize(value).replace(/[^a-z0-9]+/g, '');

/** True if `needle` appears at the start of a word of `hay` (both normalized). */
function atWordStart(hay, needle) {
  for (let i = hay.indexOf(needle); i !== -1; i = hay.indexOf(needle, i + 1)) {
    if (i === 0 || !/[a-z0-9]/.test(hay[i - 1])) return true;
  }
  return false;
}

export function buildIndex(concepts) {
  const entry = (text) => ({ n: normalize(text), k: compact(text) });
  return concepts.map((c) => ({
    concept: c,
    acronym: c.acronym ? entry(c.acronym) : null,
    name: entry(c.name),
    aliases: (c.aliases || []).map(entry),
    tags: (c.tags || []).map(normalize),
    definition: normalize(c.definition),
  }));
}

/** Best score of one query term against one entry, and the field that produced it. */
function scoreTerm(e, q, qk) {
  let score = 0;
  let field = null;
  let detail = null;
  const take = (s, f, d = null) => {
    if (s > score) { score = s; field = f; detail = d; }
  };
  if (!qk) return { score, field, detail };
  // «tokens» also finds «token»: a plural query counts as exact, but below any real exact match.
  const singular = qk.length > 3 && qk.endsWith('s') ? qk.slice(0, -1) : null;
  const exact = (k, s) => {
    if (k === qk) return s;
    return singular && k === singular ? s - 10 : 0;
  };

  if (e.acronym) {
    if (exact(e.acronym.k, 100)) take(exact(e.acronym.k, 100), 'acronym');
    else if (e.acronym.k.startsWith(qk)) take(75, 'acronym');
  }
  if (exact(e.name.k, 95)) take(exact(e.name.k, 95), 'name');
  else if (e.name.k.startsWith(qk)) take(70, 'name');
  else if (atWordStart(e.name.n, q)) take(60, 'name');
  else if (q.length >= MID_WORD && e.name.n.includes(q)) take(30, 'name');

  e.aliases.forEach((a, i) => {
    const original = e.concept.aliases[i];
    if (exact(a.k, 90)) take(exact(a.k, 90), 'alias', original);
    else if (a.k.startsWith(qk)) take(62, 'alias', original);
    else if (atWordStart(a.n, q)) take(55, 'alias', original);
    else if (q.length >= MID_WORD && a.n.includes(q)) take(28, 'alias', original);
  });
  e.tags.forEach((t, i) => {
    const original = e.concept.tags[i];
    if (t === q) take(35, 'tag', original);
    else if (atWordStart(t, q)) take(25, 'tag', original);
  });
  if (q.length >= 2 && atWordStart(e.definition, q)) take(18, 'definition');
  else if (q.length >= MID_WORD && e.definition.includes(q)) take(10, 'definition');
  return { score, field, detail };
}

/**
 * Returns [{ concept, score, field, detail }] best first. A query of several
 * words that does not match as a whole matches when every word matches some
 * field (ranked below whole-phrase matches).
 */
export function search(index, query, limit = 60) {
  const q = normalize(query).trim().replace(/\s+/g, ' ');
  const qk = compact(q);
  if (!qk) return [];
  const words = q.split(' ').filter((w) => compact(w));
  const results = [];

  for (const e of index) {
    let r = scoreTerm(e, q, qk);
    if (!r.score && words.length > 1) {
      let total = 0;
      let all = true;
      for (const w of words) {
        const wr = scoreTerm(e, w, compact(w));
        if (!wr.score) { all = false; break; }
        total += wr.score;
      }
      if (all) r = { score: Math.min(40, (total / words.length) * 0.5), field: 'words', detail: null };
    }
    if (r.score) results.push({ concept: e.concept, ...r });
  }

  const label = (c) => c.acronym || c.name;
  results.sort((a, b) => b.score - a.score || label(a.concept).localeCompare(label(b.concept), 'es'));
  return results.slice(0, limit);
}

/**
 * Escapes `text` with `esc` and wraps the first match of `query` in <mark>.
 * Works on the original text, so accents and capitals are preserved.
 */
export function highlight(text, query, esc) {
  const source = String(text ?? '');
  const q = normalize(query).trim();
  if (!q) return esc(source);
  let flat = '';
  const map = [];
  for (let i = 0; i < source.length; i++) {
    for (const ch of normalize(source[i])) {
      flat += ch;
      map.push(i);
    }
  }
  const at = flat.indexOf(q);
  if (at === -1) return esc(source);
  const start = map[at];
  const end = map[at + q.length - 1] + 1;
  return `${esc(source.slice(0, start))}<mark>${esc(source.slice(start, end))}</mark>${esc(source.slice(end))}`;
}
