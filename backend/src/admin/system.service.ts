import { Injectable } from '@nestjs/common';
import { AuditService } from '../audit/audit.service.js';
import { pageArgs, type PageQuery, toPage } from '../common/pagination.js';
import { PrismaService } from '../database/prisma.service.js';
import type { Prisma } from '../generated/prisma/client.js';
import { JobsService } from '../queues/jobs.service.js';
import type { QueueName } from '../queues/queues.js';
import type { Actor } from '../users/users.service.js';
import type { AuditQuery } from './dto.js';

/** Los identificadores BIGINT salen como texto: JSON no los admite. */
const withTextId = <T extends { id: bigint }>(row: T) => ({ ...row, id: row.id.toString() });

@Injectable()
export class SystemService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
    private readonly jobs: JobsService,
  ) {}

  async auditEvents(q: AuditQuery) {
    const where: Prisma.AuditEventWhereInput = {
      action: q.action ? { startsWith: q.action } : undefined,
      outcome: q.outcome,
      actorId: q.actorId,
      at:
        q.from || q.to
          ? { gte: q.from ? new Date(q.from) : undefined, lte: q.to ? new Date(q.to) : undefined }
          : undefined,
    };
    const [rows, total] = await this.prisma.$transaction([
      this.prisma.auditEvent.findMany({ where, orderBy: [{ at: 'desc' }, { id: 'desc' }], ...pageArgs(q) }),
      this.prisma.auditEvent.count({ where }),
    ]);
    return toPage(rows.map(withTextId), total, q);
  }

  async revisions(q: PageQuery) {
    const [rows, total] = await this.prisma.$transaction([
      this.prisma.contentRevision.findMany({
        omit: { libraryDescription: true, libraryLevels: true, libraryTitle: true },
        orderBy: { id: 'desc' },
        ...pageArgs(q),
      }),
      this.prisma.contentRevision.count(),
    ]);
    return toPage(rows, total, q);
  }

  async jobFailures(q: PageQuery) {
    const [rows, total] = await this.prisma.$transaction([
      this.prisma.jobFailure.findMany({ orderBy: { id: 'desc' }, ...pageArgs(q) }),
      this.prisma.jobFailure.count(),
    ]);
    return toPage(rows.map(withTextId), total, q);
  }

  async requestSync(actor: Actor, force: boolean) {
    const job = await this.jobs.requestContentSync(force);
    await this.audit.record({
      action: 'content.sync_request',
      actorId: actor.userId,
      meta: actor.meta,
      metadata: { force },
    });
    return job;
  }

  queues() {
    return this.jobs.counts();
  }

  failedJobs(queue: QueueName) {
    return this.jobs.failed(queue);
  }

  async retry(actor: Actor, queue: QueueName, jobId: string): Promise<void> {
    await this.jobs.retry(queue, jobId);
    await this.audit.record({
      action: 'jobs.retry',
      actorId: actor.userId,
      target: { type: 'job', id: `${queue}:${jobId}` },
      meta: actor.meta,
    });
  }
}
