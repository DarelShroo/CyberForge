import { Injectable } from '@nestjs/common';
import { CatalogService } from '../catalog/catalog.service.js';
import { notFound } from '../common/errors.js';
import { pageArgs, type PageQuery, toPage } from '../common/pagination.js';
import { PrismaService } from '../database/prisma.service.js';
import { buildOverview } from '../progress/overview.js';
import { ProgressRepository } from '../progress/progress.repository.js';

/** Solo cuentas de alumno en activo: el profesorado no ve a administradores ni a otros profesores. */
const STUDENT = { role: 'STUDENT', status: 'ACTIVE', deletedAt: null } as const;

@Injectable()
export class TeachingService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly catalog: CatalogService,
    private readonly repository: ProgressRepository,
  ) {}

  async students(q: PageQuery) {
    const [rows, total] = await this.prisma.$transaction([
      this.prisma.user.findMany({
        where: STUDENT,
        orderBy: { username: 'asc' },
        select: {
          id: true,
          username: true,
          createdAt: true,
          profile: { select: { displayName: true } },
          lastActivity: { select: { at: true } },
        },
        ...pageArgs(q),
      }),
      this.prisma.user.count({ where: STUDENT }),
    ]);
    const items = rows.map((u) => ({
      id: u.id,
      username: u.username,
      name: u.profile?.displayName ?? u.username,
      createdAt: u.createdAt,
      lastActivityAt: u.lastActivity?.at ?? null,
    }));
    return toPage(items, total, q);
  }

  async progress(id: string) {
    const user = await this.prisma.user.findFirst({ where: { id, ...STUDENT }, include: { profile: true } });
    if (!user) throw notFound('Alumno no encontrado.');
    const [catalog, doc] = await Promise.all([this.catalog.current(), this.repository.read(id)]);
    return buildOverview(doc, catalog, {
      name: user.profile?.displayName ?? user.username,
      username: user.username,
      createdAt: user.createdAt,
    });
  }
}
