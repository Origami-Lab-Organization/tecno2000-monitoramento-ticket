import { getOccurrences } from '@/lib/postgres/db/postgres';
import { syncOrders } from '@/lib/orders/sync';

export async function GET() {
  try {
    const rows = await getOccurrences();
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
