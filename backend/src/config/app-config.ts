import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { isIP } from 'node:net';

/**
 * Configuración del proceso, leída una sola vez del entorno y validada al
 * arrancar: un valor ausente o peligroso detiene el proceso con un mensaje
 * claro en lugar de funcionar a medias.
 *
 * Cualquier variable admite la forma NOMBRE_FILE (secretos de Docker).
 */
export class ConfigError extends Error {}

type Env = Record<string, string | undefined>;

const LOOPBACK = new Set(['localhost', '127.0.0.1', '[::1]']);
/** Nombres que entiende `trust proxy` de Express, además de IP y CIDR. */
const PROXY_NAMES = new Set(['loopback', 'linklocal', 'uniquelocal']);

export class AppConfig {
  readonly env: 'production' | 'development' | 'test';
  readonly port: number;
  readonly logLevel: string;

  /** Dirección pública de la aplicación: decide cookies, CORS, CSRF, HSTS y enlaces de correo. */
  readonly publicUrl: URL;
  readonly secure: boolean;
  readonly allowedOrigins: Set<string>;
  readonly trustProxy: string[];

  readonly databaseUrl: string;
  readonly redisUrl: string;
  readonly appSecret: string;

  readonly sessionIdleMs: number;
  readonly sessionAbsoluteMs: number;
  readonly registration: 'open' | 'closed';
  readonly authRateLimit: number;
  readonly apiRateLimit: number;
  readonly ipRateLimit: number;
  readonly labStartRateLimit: number;

  readonly labManagerUrl: string;
  readonly labManagerToken: string;
  readonly labPool: string;

  readonly metricsPort: number;
  readonly metricsToken: string;
  readonly swagger: boolean;
  readonly webDist: string;

  readonly contentDir: string;
  readonly contentSyncSeconds: number;
  readonly auditRetentionDays: number;
  readonly deletedUserGraceDays: number;

  readonly mail: { transport: 'smtp' | 'log' | 'disabled'; url: string; from: string };

  constructor(env: Env = process.env) {
    const read = (name: string): string | undefined => {
      const file = env[`${name}_FILE`];
      const value = file ? readFileSync(file, 'utf8').trim() : env[name]?.trim();
      return value === '' ? undefined : value;
    };
    const required = (name: string): string => {
      const v = read(name);
      if (!v) throw new ConfigError(`Falta la variable de entorno ${name}.`);
      return v;
    };
    const int = (name: string, fallback: number, min = 0): number => {
      const v = read(name);
      if (v === undefined) return fallback;
      const n = Number(v);
      if (!Number.isInteger(n) || n < min)
        throw new ConfigError(`${name} debe ser un entero mayor o igual que ${min}.`);
      return n;
    };
    const oneOf = <T extends string>(name: string, values: readonly T[], fallback: T): T => {
      const v = read(name) ?? fallback;
      if (!values.includes(v as T)) throw new ConfigError(`${name} debe ser uno de: ${values.join(', ')}.`);
      return v as T;
    };
    const secret = (name: string): string => {
      const v = required(name);
      if (v.length < 32) throw new ConfigError(`${name} debe tener al menos 32 caracteres aleatorios.`);
      return v;
    };

    this.env = oneOf('NODE_ENV', ['production', 'development', 'test'], 'development');
    this.port = int('PORT', 3000);
    this.logLevel = oneOf('LOG_LEVEL', ['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent'], 'info');

    this.publicUrl = parseUrl('PUBLIC_URL', read('PUBLIC_URL') ?? `http://127.0.0.1:${this.port}`);
    this.secure = this.publicUrl.protocol === 'https:';
    if (this.env === 'production' && !this.secure && !LOOPBACK.has(this.publicUrl.hostname)) {
      throw new ConfigError(
        'PUBLIC_URL debe usar https:// en producción (http:// solo se admite en 127.0.0.1 o localhost).',
      );
    }
    const extra = (read('CORS_ORIGINS') ?? '')
      .split(',')
      .map((o) => o.trim())
      .filter(Boolean);
    this.allowedOrigins = new Set([this.publicUrl.origin, ...extra.map((o) => parseUrl('CORS_ORIGINS', o).origin)]);
    // En el propio equipo, localhost y 127.0.0.1 son la misma dirección.
    if (LOOPBACK.has(this.publicUrl.hostname)) {
      const { protocol, port } = this.publicUrl;
      for (const host of LOOPBACK) this.allowedOrigins.add(new URL(`${protocol}//${host}:${port}`).origin);
    }
    this.trustProxy = parseTrustProxy(read('TRUST_PROXY'));

    this.databaseUrl = required('DATABASE_URL');
    this.redisUrl = required('REDIS_URL');
    this.appSecret = secret('APP_SECRET');

    this.sessionIdleMs = int('SESSION_IDLE_DAYS', 14, 1) * 86_400_000;
    this.sessionAbsoluteMs = int('SESSION_ABSOLUTE_DAYS', 30, 1) * 86_400_000;
    this.registration = oneOf('REGISTRATION', ['open', 'closed'], 'open');
    this.authRateLimit = int('AUTH_RATE_LIMIT', 60, 1);
    this.apiRateLimit = int('API_RATE_LIMIT', 600, 1);
    this.ipRateLimit = int('IP_RATE_LIMIT', 6000, 1);
    this.labStartRateLimit = int('LAB_START_RATE_LIMIT', 30, 1);

    this.labManagerUrl = read('LAB_MANAGER_URL') ?? 'unix:/run/cyberforge/runner.sock';
    if (!/^(unix:\/|https?:\/\/)/.test(this.labManagerUrl))
      throw new ConfigError('LAB_MANAGER_URL debe ser «unix:/ruta» o una dirección http(s).');
    this.labManagerToken = read('LAB_MANAGER_TOKEN') ?? '';
    this.labPool = read('LAB_POOL') ?? '10.213';
    if (!/^\d{1,3}\.\d{1,3}$/.test(this.labPool)) throw new ConfigError('LAB_POOL debe tener la forma «10.213».');

    this.metricsPort = int('METRICS_PORT', 9464);
    this.metricsToken = secret('METRICS_TOKEN');
    this.swagger = oneOf('SWAGGER_ENABLED', ['true', 'false'], this.env === 'production' ? 'false' : 'true') === 'true';
    this.webDist = resolve(read('WEB_DIST') ?? '../web/dist');

    this.contentDir = resolve(read('CONTENT_DIR') ?? '../content');
    this.contentSyncSeconds = int('CONTENT_SYNC_SECONDS', 30);
    this.auditRetentionDays = int('AUDIT_RETENTION_DAYS', 365, 30);
    this.deletedUserGraceDays = int('DELETED_USER_GRACE_DAYS', 30, 1);

    const transport = oneOf('MAIL_TRANSPORT', ['smtp', 'log', 'disabled'], 'disabled');
    // «log» escribe enlaces de un solo uso en el registro: solo para desarrollo.
    if (transport === 'log' && this.env === 'production')
      throw new ConfigError('MAIL_TRANSPORT=log no se admite en producción.');
    this.mail = {
      transport,
      url: transport === 'smtp' ? required('SMTP_URL') : '',
      from: read('MAIL_FROM') ?? 'CyberForge <no-reply@localhost>',
    };
  }

  get mailEnabled(): boolean {
    return this.mail.transport !== 'disabled';
  }
}

function parseUrl(name: string, value: string): URL {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new ConfigError(`${name}: «${value}» no es una URL válida.`);
  }
  if (!['http:', 'https:'].includes(url.protocol))
    throw new ConfigError(`${name} debe empezar por http:// o https://.`);
  return url;
}

/**
 * Solo direcciones o redes concretas. No se admite `true` ni un número de
 * saltos: si el puerto fuese accesible sin pasar por el proxy, cualquiera
 * podría inventarse su IP con X-Forwarded-For.
 */
export function parseTrustProxy(value: string | undefined): string[] {
  if (!value) return [];
  return value.split(',').map((raw) => {
    const item = raw.trim();
    const [ip = '', bits, rest] = item.split('/');
    const version = isIP(ip);
    const bitsOk =
      bits === undefined || (/^\d+$/.test(bits) && Number(bits) >= 8 && Number(bits) <= (version === 6 ? 128 : 32));
    if (PROXY_NAMES.has(item) || (version && bitsOk && rest === undefined)) return item;
    throw new ConfigError(
      `TRUST_PROXY: «${item}» no es válido. Indica la IP o la red del proxy inverso (p. ej. 192.168.1.5 o 192.168.1.0/24).`,
    );
  });
}
