import { describe, expect, jest, test } from '@jest/globals';
import { UsersService } from '../../src/users/users.service.js';

// Capa 2 sin el pipe: aunque el servicio reciba el id en mayúsculas, decide con el id de la fila.
const ME = 'a1b2c3d4-0000-4000-8000-00000000000a';
const OTHER = 'a1b2c3d4-0000-4000-8000-00000000000b';

function setup(rows: { id: string; role: string }[]) {
  const row = (id: string) => ({ ...rows.find((r) => r.id === id.toLowerCase())!, status: 'ACTIVE', deletedAt: null });
  const tx = {
    $queryRaw: () => Promise.resolve(rows.map((r) => ({ id: r.id, admin: r.role === 'ADMIN' }))),
    user: { findUnique: ({ where }: { where: { id: string } }) => Promise.resolve(row(where.id)), update: jest.fn() },
  };
  const prisma = {
    $transaction: (fn: (t: typeof tx) => unknown) => fn(tx),
    user: {
      findUnique: ({ where }: { where: { id: string } }) => Promise.resolve({ ...row(where.id), profile: null }),
    },
  };
  const audit = { recordIn: jest.fn() };
  const sessions = { revoke: jest.fn() };
  const service = new UsersService(prisma as never, audit as never, sessions as never, {} as never, {} as never);
  return { service, tx, audit };
}

describe('UsersService con el id en mayúsculas', () => {
  const actor = { userId: ME };

  test.each([
    ['update de rol', (s: UsersService) => s.update(actor, ME.toUpperCase(), { role: 'STUDENT' })],
    ['update de estado', (s: UsersService) => s.update(actor, ME.toUpperCase(), { status: 'DISABLED' })],
    ['remove', (s: UsersService) => s.remove(actor, ME.toUpperCase())],
  ])('%s sobre la propia cuenta: 400 y no se escribe nada', async (_n, act) => {
    const { service, tx, audit } = setup([{ id: ME, role: 'ADMIN' }]);
    await expect(act(service)).rejects.toMatchObject({ status: 400 });
    expect(tx.user.update).not.toHaveBeenCalled();
    expect(audit.recordIn).not.toHaveBeenCalled();
  });

  test('el último administrador no cuenta como "otro" por escribirse distinto', async () => {
    const { service, tx } = setup([
      { id: ME, role: 'ADMIN' },
      { id: OTHER, role: 'STUDENT' },
    ]);
    // Quien actúa es otro (cli) y el objetivo, el único administrador, va en mayúsculas.
    await expect(service.update({ userId: null }, ME.toUpperCase(), { role: 'STUDENT' })).rejects.toMatchObject({
      status: 409,
    });
    expect(tx.user.update).not.toHaveBeenCalled();
  });

  test('se audita el id de la fila, en minúsculas', async () => {
    const { service, audit } = setup([
      { id: ME, role: 'ADMIN' },
      { id: OTHER, role: 'STUDENT' },
    ]);
    await service.update(actor, OTHER.toUpperCase(), { role: 'TEACHER' });
    expect(audit.recordIn).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ target: { type: 'user', id: OTHER } }),
    );
  });
});
