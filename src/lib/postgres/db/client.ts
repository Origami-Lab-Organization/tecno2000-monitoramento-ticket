import { Pool, PoolClient } from 'pg';
import { buildPoolConfig } from './config';

// Singleton para evitar múltiplos pools no hot-reload do Next.js
const globalForPg = globalThis as unknown as { pgPool: Pool | undefined };

export const pgPool: Pool =
  globalForPg.pgPool ?? (globalForPg.pgPool = new Pool(buildPoolConfig()));

export async function withConnection<T>(
  fn: (client: PoolClient) => Promise<T>
): Promise<T> {
  const client = await pgPool.connect();
  try {
    return await fn(client);
  } finally {
    client.release();
  }
}
