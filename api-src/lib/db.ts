import { randomUUID } from "node:crypto";
import postgres from "postgres";
import { findEnv } from "./env";
import { MIGRATIONS, MIGRATION_LOCK_KEY, MIGRATIONS_TABLE_SQL } from "./schema";

export class DatabaseNotConfiguredError extends Error {
  constructor() {
    super(
      "The Website Manager database is not configured. Set DATABASE_URL to a Postgres " +
        "connection string (a pooled endpoint is recommended). If the database was attached " +
        "through a Vercel integration under a prefix, the prefixed name is also accepted — " +
        "the value simply has to begin with postgres:// or postgresql://.",
    );
    this.name = "DatabaseNotConfiguredError";
  }
}

export class UniqueViolationError extends Error {
  constructor(
    message: string,
    readonly constraint: string,
  ) {
    super(message);
    this.name = "UniqueViolationError";
  }
}

export function isUniqueViolation(error: unknown): boolean {
  return Boolean(error) && (error as { code?: string }).code === "23505";
}

export function isInvalidInputSyntax(error: unknown): boolean {
  return Boolean(error) && (error as { code?: string }).code === "22P02";
}

export function violatedConstraint(error: unknown): string {
  return (error as { constraint_name?: string }).constraint_name ?? "";
}

export type Sql = postgres.Sql<Record<string, never>>;

let client: Sql | null = null;

const POSTGRES_URL = /^postgres(ql)?:\/\/[^\s]/i;

function isPostgresUrl(value: string): boolean {
  return POSTGRES_URL.test(value);
}

const URL_VARIABLES = [
  "DATABASE_URL",
  "POSTGRES_URL",
  "POSTGRES_PRISMA_URL",
  "DATABASE_URL_UNPOOLED",
  "POSTGRES_URL_NON_POOLING",
] as const;

export function resolveDatabaseUrl(env: NodeJS.ProcessEnv = process.env): {
  url: string;
  variable: string;
} | null {
  const match = findEnv(URL_VARIABLES, isPostgresUrl, env);
  return match === null ? null : { url: match.value, variable: match.name };
}

export function databaseUrl(): string | undefined {
  return resolveDatabaseUrl()?.url;
}

export function isDatabaseConfigured(): boolean {
  return resolveDatabaseUrl() !== null;
}

function sslOptions(url: string): Pick<postgres.Options<Record<string, never>>, "ssl"> {
  if (/[?&]sslmode=/i.test(url)) return {};
  try {
    const { hostname } = new URL(url);
    if (hostname === "localhost" || hostname === "127.0.0.1" || hostname === "::1") {
      return { ssl: false };
    }
  } catch {}
  return { ssl: "require" };
}

export function db(): Sql {
  if (client) return client;

  const resolved = resolveDatabaseUrl();
  if (resolved === null) throw new DatabaseNotConfiguredError();
  const { url, variable } = resolved;

  console.log(`[db] connecting using ${variable}`);

  client = postgres(url, {
    max: 1,
    idle_timeout: 20,
    connect_timeout: 15,
    prepare: false,
    ...sslOptions(url),
    onnotice: () => {},
    transform: { undefined: null },
  });

  return client;
}

export function newId(): string {
  return randomUUID();
}

let migrationPromise: Promise<void> | null = null;

export async function ensureMigrated(): Promise<void> {
  if (!isDatabaseConfigured()) throw new DatabaseNotConfiguredError();
  if (migrationPromise) return migrationPromise;

  migrationPromise = runMigrations().catch((error: unknown) => {
    migrationPromise = null;
    throw error;
  });

  return migrationPromise;
}

async function runMigrations(): Promise<void> {
  const sql = db();

  await sql.unsafe(MIGRATIONS_TABLE_SQL).simple();

  const applied = await sql<{ id: number }[]>`SELECT id FROM cms_migrations`;
  const appliedIds = new Set(applied.map((row) => row.id));
  const pending = MIGRATIONS.filter((migration) => !appliedIds.has(migration.id));
  if (pending.length === 0) return;

  await sql`SELECT pg_advisory_lock(${MIGRATION_LOCK_KEY}::bigint)`;
  try {
    const nowApplied = await sql<{ id: number }[]>`SELECT id FROM cms_migrations`;
    const nowAppliedIds = new Set(nowApplied.map((row) => row.id));

    for (const migration of MIGRATIONS) {
      if (nowAppliedIds.has(migration.id)) continue;
      await sql.unsafe(migration.sql).simple();
      await sql`
        INSERT INTO cms_migrations (id, name)
        VALUES (${migration.id}, ${migration.name})
        ON CONFLICT (id) DO NOTHING
      `;
      console.log(`[cms] applied migration ${migration.id}: ${migration.name}`);
    }
  } finally {
    await sql`SELECT pg_advisory_unlock(${MIGRATION_LOCK_KEY}::bigint)`;
  }
}

export async function consumeRateLimit(
  key: string,
  max: number,
  windowMs: number,
): Promise<{ limited: boolean; remaining: number; resetAt: Date }> {
  const sql = db();
  const rows = await sql<{ count: number; reset_at: Date }[]>`
    INSERT INTO cms_rate_limits (key, count, reset_at)
    VALUES (${key}, 1, now() + ${`${windowMs} milliseconds`}::interval)
    ON CONFLICT (key) DO UPDATE SET
      count = CASE
        WHEN cms_rate_limits.reset_at < now() THEN 1
        ELSE cms_rate_limits.count + 1
      END,
      reset_at = CASE
        WHEN cms_rate_limits.reset_at < now()
          THEN now() + ${`${windowMs} milliseconds`}::interval
        ELSE cms_rate_limits.reset_at
      END
    RETURNING count, reset_at
  `;

  const row = rows[0];
  const count = row?.count ?? 1;
  return {
    limited: count > max,
    remaining: Math.max(0, max - count),
    resetAt: row?.reset_at ?? new Date(Date.now() + windowMs),
  };
}

export async function clearRateLimit(key: string): Promise<void> {
  await db()`DELETE FROM cms_rate_limits WHERE key = ${key}`;
}

export async function pruneExpired(): Promise<void> {
  const sql = db();
  try {
    await sql`DELETE FROM admin_sessions WHERE expires_at < now() - interval '7 days'`;
    await sql`DELETE FROM cms_rate_limits WHERE reset_at < now() - interval '1 day'`;
  } catch (error) {
    console.warn("[cms] pruning expired rows failed:", error);
  }
}

export function json(value: unknown) {
  return db().json((value ?? null) as Parameters<Sql["json"]>[0]);
}

export function isoOrNull(value: Date | string | null | undefined): string | null {
  if (!value) return null;
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

export function iso(value: Date | string | null | undefined): string {
  return isoOrNull(value) ?? new Date().toISOString();
}

export function parseDate(value: unknown): Date | null {
  if (typeof value !== "string" || !value.trim()) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}
