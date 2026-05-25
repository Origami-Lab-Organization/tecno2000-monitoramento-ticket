import { withConnection } from '@/lib/postgres/db';
import { syncOrders } from '@/lib/orders/sync';

export interface OccurrenceRow {
  id: number;
  occurrence_description: string | null;
  observation: string | null;
  driver_name: string | null;
  driver_phone: string | null;
  driver_tags: string | null;
  document_number: string | null;
  nro_pedido: number | null;
  lote: string | null;
  dt_emissao: string | null;
  dt_ult_finaliza: string | null;
  razao_social: string | null;
  cgc: string | null;
  cidade: string | null;
  sigla_estado: string | null;
  created_at: string;
}

export async function GET() {
  try {
    const { rows } = await withConnection((client) =>
      client.query<OccurrenceRow>(`
        SELECT
          o.id,
          o.occurrence_description,
          o.observation,
          ord.driver_name,
          ord.driver_phone,
          ord.driver_tags,
          ord.document_number,
          ord.nro_pedido,
          ord.lote,
          ord.dt_emissao,
          ord.dt_ult_finaliza,
          ord.razao_social,
          ord.cgc,
          ord.cidade,
          ord.sigla_estado,
          o.created_at
        FROM occurrences o
        JOIN orders ord ON o.order_id = ord.id
        ORDER BY o.created_at DESC
      `),
    );
    return Response.json(rows);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Erro ao buscar ocorrências';
    return Response.json({ error: message }, { status: 500 });
  }
}

export async function POST() {
  try {
    const result = await syncOrders();
    return Response.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Erro interno';
    return Response.json({ error: message }, { status: 500 });
  }
}
