import { randomInt } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { sha256 } from '../common/crypto.js';
import { forbidden } from '../common/errors.js';
import type { Db } from '../database/prisma.service.js';
import { PrismaService } from '../database/prisma.service.js';
import { mapLegacyDocument } from './legacy-document.js';
import { LegacyWriterService } from './legacy-writer.service.js';

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const normalizeClaimCode = (code: string): string => code.trim().toUpperCase();
export const claimCodeHash = (code: string): string => sha256(`claim:${normalizeClaimCode(code)}`);

/** 'XXXX-XXXX-XXXX', sin caracteres que se confundan al copiarlos. */
export const newClaimCode = (): string =>
  Array.from({ length: 3 }, () => Array.from({ length: 4 }, () => ALPHABET[randomInt(ALPHABET.length)]).join('')).join(
    '-',
  );

/**
 * Progreso de la primera versión de la plataforma, anterior a las cuentas: un
 * único documento compartido. Se entrega, una sola vez, a quien se registre
 * con su código. De él solo se guarda el hash.
 */
@Injectable()
export class LegacyClaimService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly writer: LegacyWriterService,
  ) {}

  async isOpen(): Promise<boolean> {
    return (await this.prisma.legacyProgress.findFirst({ where: { claimedAt: null }, select: { id: true } })) !== null;
  }

  private invalid = () => forbidden('El código de recuperación no es válido.');

  /** Rechazo barato, antes de gastar una derivación de contraseña. */
  async assertValid(code: string): Promise<void> {
    if (
      !(await this.prisma.legacyProgress.findFirst({
        where: { claimedAt: null, claimCodeHash: claimCodeHash(code) },
        select: { id: true },
      }))
    )
      throw this.invalid();
  }

  /** Entrega el progreso al usuario recién creado, en su misma transacción. */
  async claim(tx: Db, userId: string, code: string): Promise<void> {
    const now = new Date();
    const where = { claimedAt: null, claimCodeHash: claimCodeHash(code) };
    const open = await tx.legacyProgress.findFirst({ where });
    // La condición se repite al marcarlo: dos registros a la vez no se lo llevan los dos.
    const { count } = open
      ? await tx.legacyProgress.updateMany({
          where: { id: open.id, ...where },
          data: { claimedAt: now, claimedById: userId },
        })
      : { count: 0 };
    if (!open || count !== 1) throw this.invalid();
    const { rows, issues } = mapLegacyDocument(open.document, await this.writer.knownIds(tx));
    await this.writer.write(tx, userId, rows);
    await this.writer.writeIssues(tx, `legacy:${open.contentSha256.slice(0, 16)}`, issues);
  }

  /** Emite un código nuevo (el anterior deja de valer). Null si no hay nada que reclamar. */
  async reissue(): Promise<string | null> {
    const code = newClaimCode();
    const { count } = await this.prisma.legacyProgress.updateMany({
      where: { claimedAt: null },
      data: { claimCodeHash: claimCodeHash(code) },
    });
    return count ? code : null;
  }
}
