// Tipos del buscador compartido con los tests de Node (concept-search.mjs).
export interface SearchableConcept {
  id: string;
  name: string;
  acronym?: string | null;
  aliases?: string[];
  tags?: string[];
  definition?: string;
}
export interface SearchIndexEntry<T extends SearchableConcept = SearchableConcept> { concept: T }
export interface SearchMatch<T extends SearchableConcept = SearchableConcept> {
  concept: T;
  score: number;
  field: string | null;
  detail: string | null;
}
export function normalize(value: string | null | undefined): string;
export function buildIndex<T extends SearchableConcept>(concepts: T[]): SearchIndexEntry<T>[];
export function search<T extends SearchableConcept>(index: SearchIndexEntry<T>[], query: string, limit?: number): SearchMatch<T>[];
export function highlight(text: string, query: string, esc: (s: string) => string): string;
