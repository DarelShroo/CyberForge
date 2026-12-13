import { Injectable, Logger } from '@nestjs/common';
import { notFound, unavailable } from '../common/errors.js';
import { PrismaService } from '../database/prisma.service.js';
import type { Catalog, LabContent, SubjectView, TopicContent } from './catalog.js';
import { loadCatalog } from './catalog-loader.js';

/** Cada cuánto se mira como mucho si hay una revisión nueva. */
const CHECK_EVERY_MS = 5_000;

/**
 * Catálogo del curso, leído de PostgreSQL y mantenido en memoria por revisión:
 * es pequeño, igual para todos y cambia muy poco. Una revisión nueva se carga
 * aparte y sustituye a la anterior de golpe.
 */
@Injectable()
export class CatalogService {
  private readonly logger = new Logger(CatalogService.name);
  private catalog: Catalog | null = null;
  private checkedAt = 0;
  private pending: Promise<void> | null = null;

  constructor(private readonly prisma: PrismaService) {}

  async current(): Promise<Catalog> {
    if (Date.now() - this.checkedAt > CHECK_EVERY_MS) {
      this.pending ??= this.refresh().finally(() => (this.pending = null));
      // Con un catálogo ya cargado no se hace esperar a nadie por la comprobación.
      if (this.catalog)
        this.pending.catch((err: unknown) =>
          this.logger.error({ err }, 'No se pudo comprobar la revisión del contenido'),
        );
      else await this.pending;
    }
    if (!this.catalog) throw unavailable('El contenido del curso aún no se ha publicado.');
    return this.catalog;
  }

  /** Comprueba ahora si hay una revisión nueva y la carga. */
  async refresh(): Promise<void> {
    const last = await this.prisma.contentRevision.findFirst({ orderBy: { id: 'desc' }, select: { id: true } });
    if (last && last.id !== this.catalog?.revisionId) {
      this.catalog = await loadCatalog(this.prisma);
      this.logger.log(`Catálogo cargado (revisión ${this.catalog?.revisionId})`);
    }
    this.checkedAt = Date.now();
  }

  async subject(subjectId: string): Promise<SubjectView> {
    const s = (await this.current()).subjectById.get(subjectId);
    if (!s) throw notFound('Asignatura no encontrada.');
    return s;
  }

  async topic(subjectId: string, topicId: string): Promise<{ subject: SubjectView; topic: TopicContent }> {
    const subject = await this.subject(subjectId);
    const topic = (await this.current()).topicByKey.get(`${subjectId}/${topicId}`);
    if (!topic) throw notFound('Tema no encontrado.');
    return { subject, topic };
  }

  async lab(labId: string): Promise<LabContent> {
    const lab = (await this.current()).labById.get(labId);
    if (!lab) throw notFound('Laboratorio no encontrado.');
    return lab;
  }
}
