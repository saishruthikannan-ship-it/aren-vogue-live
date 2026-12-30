import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema.ts';

export const pool = new Pool({
  host: process.env.SQL_HOST || 'localhost',
  port: Number(process.env.SQL_PORT || 5432),
  user: process.env.SQL_USER,
  password: process.env.SQL_PASSWORD,
  database: process.env.SQL_DB_NAME,
  ssl: { rejectUnauthorized: false },
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 20000,
  keepAlive: true,
});

pool.on('error', (err) => {
  console.warn('[DB] Idle database connection dropped, pool will reconnect:', err.message);
});

const TRANSIENT_PG_CODES = new Set(['ENOENT', 'ECONNREFUSED', 'ECONNRESET', 'ETIMEDOUT', 'EPIPE', '57P01', '57P03', '08001', '08006']);

function isTransientDbError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const record = err as { code?: unknown; message?: unknown; cause?: unknown };
  if (typeof record.code === 'string' && TRANSIENT_PG_CODES.has(record.code)) return true;
  if (typeof record.message === 'string') {
    const msg = record.message.toLowerCase();
    if (
      msg.includes('connection terminated') ||
      msg.includes('connection timeout') ||
      msg.includes('enoent') ||
      msg.includes('socket') ||
      msg.includes('starting up')
    ) {
      return true;
    }
  }
  if (record.cause && record.cause !== err) {
    return isTransientDbError(record.cause);
  }
  return false;
}

export async function withDbRetry<T>(operation: () => Promise<T>, maxRetries = 2): Promise<T> {
  let attempt = 0;
  while (true) {
    try {
      return await operation();
    } catch (err) {
      if (attempt >= maxRetries || !isTransientDbError(err)) {
        throw err;
      }
      attempt += 1;
      await new Promise((resolve) => setTimeout(resolve, attempt * 900));
    }
  }
}

export const db = drizzle(pool, { schema });
