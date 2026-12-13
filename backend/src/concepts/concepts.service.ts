import { Injectable } from '@nestjs/common';
import type { Catalog, ConceptContent } from '../catalog/catalog.js';
import { CatalogService } from '../catalog/catalog.service.js';
import { notFound } from '../common/errors.js';
import { ProgressRepository } from '../progress/progress.repository.js';

const brief = (c: ConceptContent | undefined) =>
  c
    ? {
        id: c.summary.id,
        name: c.summary.name,
        acronym: c.summary.acronym,
        definition: c.summary.definition,
        category: c.summary.category,
      }
    : null;

@Injectable()
export class ConceptsService {
  constructor(
    private readonly catalog: CatalogService,
    private readonly progress: ProgressRepository,
  ) {}

  /**
   * Índice completo en una respuesta (unos cientos de fichas cortas): el
   * navegador busca y filtra en local mientras se escribe.
   */
  async library(userId: string) {
    const { library } = await this.catalog.current();
    return {
      title: library.title,
      description: library.description,
      levels: library.levels,
      categories: library.categories.map(({ concepts, ...c }) => ({ ...c, count: concepts.length })),
      concepts: library.concepts.map((c) => c.summary),
      favorites: await this.favoriteIds(userId),
    };
  }

  async detail(userId: string, conceptId: string) {
    const catalog = await this.catalog.current();
    const concept = find(catalog, conceptId);
    const { library } = catalog;
    const { summary, topics: _topics, related, ...card } = concept;
    const category = library.categories.find((c) => c.id === summary.category)!;
    const i = category.concepts.indexOf(concept);
    const favorite = (await this.progress.favorites(userId)).find((f) => f.conceptId === summary.id);
    return {
      ...summary,
      ...card,
      category: { id: category.id, title: category.title, icon: category.icon },
      related: related.map((id) => brief(library.byId.get(id))).filter((c) => c !== null),
      // Los que apuntan aquí sin estar ya en la lista anterior.
      referencedBy: library.concepts
        .filter((c) => c.related.includes(summary.id) && !related.includes(c.summary.id))
        .map(brief),
      topics: topicRefs(catalog, concept),
      labs: labsOf(catalog, concept),
      favorite: Boolean(favorite),
      favoritedAt: favorite?.favoritedAt ?? null,
      prev: brief(category.concepts[i - 1]),
      next: brief(category.concepts[i + 1]),
    };
  }

  async setFavorite(userId: string, conceptId: string, favorite: boolean) {
    find(await this.catalog.current(), conceptId);
    await this.progress.setFavorite(userId, conceptId, favorite);
    return { id: conceptId, favorite, favorites: await this.favoriteIds(userId) };
  }

  private async favoriteIds(userId: string): Promise<string[]> {
    return (await this.progress.favorites(userId)).map((f) => f.conceptId);
  }
}

function find({ library }: Catalog, id: string): ConceptContent {
  const concept = library.byId.get(id);
  if (!concept) throw notFound('Concepto no encontrado.');
  return concept;
}

/** Dónde se estudia, con los títulos que muestra la página. */
function topicRefs({ subjectById }: Catalog, concept: ConceptContent) {
  return concept.topics.flatMap((ref) => {
    const subject = subjectById.get(ref.subjectId);
    const topic = subject?.topics.find((t) => t.id === ref.topicId);
    if (!subject || !topic) return [];
    const section = topic.sections.find((s) => s.id === ref.sectionId);
    return [
      {
        subjectId: subject.id,
        subjectTitle: subject.title,
        unitCode: subject.units.find((u) => u.id === topic.unit)?.code ?? null,
        topicId: topic.id,
        topicTitle: topic.title,
        sectionId: section?.id ?? null,
        sectionTitle: section?.title ?? null,
      },
    ];
  });
}

/** Laboratorios de los temas donde se estudia: donde se practica. */
function labsOf({ topicByKey, labs }: Catalog, concept: ConceptContent) {
  const ids = new Set(concept.topics.flatMap((r) => topicByKey.get(`${r.subjectId}/${r.topicId}`)?.summary.labs ?? []));
  return labs.filter((l) => ids.has(l.id)).map((l) => ({ id: l.id, title: l.title, level: l.level }));
}
