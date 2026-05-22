import { syncOrders } from '@/lib/orders/sync';

export async function GET() {
  try {
    const result = await syncOrders();
    return Response.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Erro interno';
    return Response.json({ error: message }, { status: 500 });
  }
}
