import { withConnection } from '@/lib/postgres/db';

export interface OccurrenceRow {
  id: number;
  occurrence_id: number;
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
  fantasia: string | null;
  cgc: string | null;
  cidade: string | null;
  sigla_estado: string | null;
  created_at: string;
}

export async function GET() {
  try {
    const { rows } = await withConnection((client) =>
      client.query<OccurrenceRow>('SELECT * FROM occurrences ORDER BY created_at DESC'),
    );
    return Response.json(rows);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Erro ao buscar ocorrências';
    return Response.json({ error: message }, { status: 500 });
  }
}
