import { Injectable } from '@nestjs/common';
import { CatalogService } from '../catalog/catalog.service.js';
import { PrismaService } from '../database/prisma.service.js';
import { buildOverview } from '../progress/overview.js';
import { ProgressRepository } from '../progress/progress.repository.js';
import { rank } from './ranking.js';

/**
 * Ranking de todas las cuentas (sin las dadas de baja) por su progreso. Las
 * cifras salen de `buildOverview`, igual que la página de progreso de cada
 * persona, así que coinciden con lo que ella ve.
 */
@Injectable()
export class RankingService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly catalog: CatalogService,
    private readonly repository: ProgressRepository,
  ) {}

  async ranking() {
    const [catalog, users] = await Promise.all([
      this.catalog.current(),
      this.prisma.user.findMany({
        where: { deletedAt: null },
        select: {
          id: true,
          username: true,
          role: true,
          status: true,
          createdAt: true,
          profile: { select: { displayName: true } },
          lastActivity: { select: { at: true } },
        },
      }),
    ]);
    const rows = [];
    // De una en una: cada lectura ya lanza varias consultas en paralelo y el
    // pool es pequeño; así no deja sin conexiones al resto de peticiones.
    for (const u of users) {
      const name = u.profile?.displayName ?? u.username;
      const { totals, subjects } = buildOverview(await this.repository.read(u.id), catalog, {
        name,
        username: u.username,
        createdAt: u.createdAt,
      });
      const topics = subjects.flatMap((s) => s.topics.map((t) => t.progress));
      rows.push({
        id: u.id,
        username: u.username,
        name,
        role: u.role,
        status: u.status,
        createdAt: u.createdAt,
        lastActivityAt: u.lastActivity?.at ?? null,
        percent: totals.percent,
        publishedPercent: totals.publishedPercent,
        topicsCompleted: totals.topicsCompleted,
        topicsTotal: totals.topicsTotal,
        exercisesSolved: totals.exercisesSolved,
        exercisesTotal: totals.exercisesTotal,
        labsCompleted: totals.labsCompleted,
        labsTotal: totals.labsTotal,
        sectionsRead: topics.reduce((acc, t) => acc + t.sectionsRead, 0),
        sectionsTotal: topics.reduce((acc, t) => acc + t.sectionsTotal, 0),
      });
    }
    return { generatedAt: new Date().toISOString(), items: rank(rows) };
  }
}
