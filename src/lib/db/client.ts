import * as ibmdb from 'ibm_db';
import { buildConnectionString } from './config';

type Conn = ibmdb.Database;

// Singleton para evitar múltiplos pools no hot-reload do Next.js
const globalForDb = globalThis as unknown as { db2Pool: ibmdb.Pool | undefined };

export const db2Pool: ibmdb.Pool =
  globalForDb.db2Pool ?? (globalForDb.db2Pool = new ibmdb.Pool());

export async function withConnection<T>(
  fn: (conn: Conn) => Promise<T>
): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    db2Pool.open(buildConnectionString(), (err, conn) => {
      if (err) return reject(err);
      fn(conn)
        .then((result) => conn.close(() => resolve(result)))
        .catch((fnErr) => conn.close(() => reject(fnErr)));
    });
  });
}
