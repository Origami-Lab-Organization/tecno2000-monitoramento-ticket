import { withConnection } from '@/lib/postgres/db';
import { EnrichedOrder } from '../../orders/types/enriched-order';

let tableReady = false;

export async function getExistingDocumentNumbers(): Promise<Set<string>> {
  try {
    const { rows } = await withConnection((client) =>
      client.query<{ document_number: string | null }>(
        'SELECT DISTINCT document_number FROM orders WHERE document_number IS NOT NULL',
      ),
    );
    return new Set(rows.map((r) => r.document_number).filter((d) => d !== null) as string[]);
  } catch {
    return new Set();
  }
}

export async function ensureTable(): Promise<void> {
  if (tableReady) return;
  await withConnection((client) =>
    client.query(`
      CREATE TABLE IF NOT EXISTS orders (
        id                     SERIAL PRIMARY KEY,
        document_number        VARCHAR(100),
        driver_name            VARCHAR(255),
        driver_phone           VARCHAR(50),
        driver_tags            TEXT,
        nro_pedido             INTEGER,
        lote                   VARCHAR(10),
        dt_emissao             DATE,
        dt_ult_finaliza        DATE,
        razao_social           VARCHAR(70),
        cgc                    VARCHAR(18),
        cidade                 VARCHAR(60),
        sigla_estado           VARCHAR(5),
        created_at             TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS occurrences (
        id                     SERIAL PRIMARY KEY,
        order_id               INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
        occurrence_description TEXT,
        observation            TEXT,
        created_at             TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `),
  );
  tableReady = true;
}

export async function saveOccurrences(orders: EnrichedOrder[]): Promise<number> {
  let totalSaved = 0;

  for (const order of orders) {
    // 1. Insert ou get order
    const { rows: orderRows } = await withConnection((client) =>
      client.query<{ id: number }>(
        `INSERT INTO orders (
          document_number, driver_name, driver_phone, driver_tags,
          nro_pedido, lote, dt_emissao, dt_ult_finaliza,
          razao_social, cgc, cidade, sigla_estado
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
        RETURNING id`,
        [
          order.documentNumber,
          order.driverName,
          order.driverPhone,
          order.driverTags,
          order.nroPedido,
          order.lote,
          order.dtEmissao,
          order.dtUltFinaliza,
          order.razaoSocial,
          order.cgc,
          order.cidade,
          order.siglaEstado,
        ],
      ),
    );
    const orderId = orderRows[0].id;

    // 2. Insert occurrences para este pedido
    for (const occ of order.occurrences) {
      await withConnection((client) =>
        client.query(
          `INSERT INTO occurrences (
            order_id, occurrence_description, observation
          ) VALUES ($1, $2, $3)`,
          [orderId, occ.OccurrenceDescription, occ.Observation],
        ),
      );
      totalSaved++;
    }
  }

  return totalSaved;
}
