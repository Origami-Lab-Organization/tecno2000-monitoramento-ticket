import { withConnection } from '@/lib/postgres/db';
import { EnrichedOrder } from '../../orders/types/enriched-order';
import { OrderOccurrence } from '../../orders/types/order-occurrence';

let tableReady = false;

export async function ensureTable(): Promise<void> {
  if (tableReady) return;
  await withConnection((client) =>
    client.query(`
      CREATE TABLE IF NOT EXISTS occurrences (
        id                     SERIAL PRIMARY KEY,
        occurrence_id          INTEGER NOT NULL UNIQUE,
        occurrence_description TEXT,
        observation            TEXT,
        driver_name            VARCHAR(255),
        driver_phone           VARCHAR(50),
        driver_tags            TEXT,
        document_number        VARCHAR(100),
        nro_pedido             INTEGER,
        lote                   VARCHAR(10),
        dt_emissao             DATE,
        dt_ult_finaliza        DATE,
        razao_social           VARCHAR(70),
        fantasia               VARCHAR(70),
        cgc                    VARCHAR(18),
        cidade                 VARCHAR(60),
        sigla_estado           VARCHAR(5),
        created_at             TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `),
  );
  tableReady = true;
}

export async function fetchExistingIds(ids: number[]): Promise<Set<number>> {
  if (ids.length === 0) return new Set();
  const { rows } = await withConnection((client) =>
    client.query<{ occurrence_id: number }>(
      'SELECT occurrence_id FROM occurrences WHERE occurrence_id = ANY($1)',
      [ids],
    ),
  );
  return new Set(rows.map((r) => r.occurrence_id));
}

export async function saveOccurrences(orders: EnrichedOrder[]): Promise<number> {
  const flat: { order: EnrichedOrder; occ: OrderOccurrence }[] = [];
  for (const order of orders) {
    for (const occ of order.occurrences) {
      if (occ.ID !== null) flat.push({ order, occ });
    }
  }
  if (flat.length === 0) return 0;

  const COLS = 16;
  const values: unknown[] = [];
  const rowPlaceholders = flat.map((_, i) => {
    const o = i * COLS;
    return `($${o+1},$${o+2},$${o+3},$${o+4},$${o+5},$${o+6},$${o+7},$${o+8},$${o+9},$${o+10},$${o+11},$${o+12},$${o+13},$${o+14},$${o+15},$${o+16})`;
  });

  for (const { order, occ } of flat) {
    values.push(
      occ.ID,               occ.OccurrenceDescription, occ.Observation,
      order.driverName,     order.driverPhone,          order.driverTags,
      order.documentNumber,
      order.nroPedido,      order.lote,                 order.dtEmissao,   order.dtUltFinaliza,
      order.razaoSocial,    order.fantasia,             order.cgc,         order.cidade,  order.siglaEstado,
    );
  }

  await withConnection((client) =>
    client.query(
      `INSERT INTO occurrences (
        occurrence_id, occurrence_description, observation,
        driver_name, driver_phone, driver_tags,
        document_number,
        nro_pedido, lote, dt_emissao, dt_ult_finaliza,
        razao_social, fantasia, cgc, cidade, sigla_estado
      ) VALUES ${rowPlaceholders.join(',')}
      ON CONFLICT (occurrence_id) DO NOTHING`,
      values,
    ),
  );

  return flat.length;
}
