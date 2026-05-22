import { PoolConfig } from 'pg';

export function buildPoolConfig(): PoolConfig {
  return {
    host:     process.env.PG_HOST     ?? 'localhost',
    port:     Number(process.env.PG_PORT ?? 5432),
    database: process.env.PG_DATABASE ?? 'TECNO2000-MONITORAMENTO-TICKER',
    user:     process.env.PG_USER     ?? 'postgres',
    password: process.env.PG_PASSWORD ?? 'postgres',
  };
}
