import pg from 'pg';

/**
 * Crea (o actualiza) el rol con el que trabajan la API y el worker: puede leer
 * y escribir filas, pero no cambiar el esquema ni reescribir la auditoría. Se
 * ejecuta con el rol propietario tras cada migración; es idempotente.
 */
export async function applyGrants(ownerUrl: string, appUrl: string): Promise<string> {
  const target = new URL(appUrl);
  const role = decodeURIComponent(target.username);
  const password = decodeURIComponent(target.password);
  if (!/^[a-z_][a-z0-9_]{0,62}$/.test(role) || !password)
    throw new Error('DATABASE_URL debe llevar usuario y contraseña.');

  const client = new pg.Client({ connectionString: ownerUrl });
  await client.connect();
  try {
    const me = (await client.query<{ u: string; d: string }>('SELECT current_user AS u, current_database() AS d'))
      .rows[0]!;
    if (me.u === role) throw new Error('El rol de la aplicación no puede ser el propietario del esquema.');
    const exists = (await client.query('SELECT 1 FROM pg_roles WHERE rolname = $1', [role])).rowCount;
    // CREATE/ALTER ROLE no admite parámetros: format() con %I/%L escapa en el propio servidor.
    const { rows } = await client.query<{ sql: string }>(
      `SELECT format('%s ROLE %I LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION PASSWORD %L', $1::text, $2::text, $3::text) AS sql`,
      [exists ? 'ALTER' : 'CREATE', role, password],
    );
    const { rows: names } = await client.query<{ r: string; d: string }>(
      'SELECT quote_ident($1) AS r, quote_ident($2) AS d',
      [role, me.d],
    );
    const { r, d } = names[0]!;
    await client.query('BEGIN');
    await client.query(rows[0]!.sql);
    await client.query(`
      REVOKE ALL ON DATABASE ${d} FROM PUBLIC;
      GRANT CONNECT ON DATABASE ${d} TO ${r};
      REVOKE ALL ON SCHEMA public FROM PUBLIC;
      GRANT USAGE ON SCHEMA public TO ${r};
      GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO ${r};
      GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO ${r};
      REVOKE UPDATE, DELETE ON audit_events FROM ${r};
      REVOKE ALL ON _prisma_migrations FROM ${r};
    `);
    await client.query('COMMIT');
    return role;
  } finally {
    await client.end();
  }
}

/** Retención de la auditoría: solo puede hacerlo el propietario (la aplicación no tiene permiso para borrarla). */
export async function pruneAudit(ownerUrl: string, days: number): Promise<number> {
  const client = new pg.Client({ connectionString: ownerUrl });
  await client.connect();
  try {
    const { rowCount } = await client.query(`DELETE FROM audit_events WHERE at < now() - make_interval(days => $1)`, [
      days,
    ]);
    return rowCount ?? 0;
  } finally {
    await client.end();
  }
}
