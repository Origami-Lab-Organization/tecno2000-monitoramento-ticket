import { MappedOrder } from '../types/mapped-order';

function mapOrder(raw: Record<string, unknown>): MappedOrder {
  const driver = (raw.Driver ?? {}) as Record<string, unknown>;
  const documents = (raw.Documents as Record<string, unknown>[] | undefined) ?? [];
  const occurrences = (raw.Occurrences as Record<string, unknown>[] | undefined) ?? [];
  const firstDoc = documents[0] ?? {};

  return {
    driverName: (driver.Name as string | null) ?? null,
    driverPhone: (driver.PhoneNumber as string | null) ?? null,
    driverTags: (driver.Tags as string | null) ?? null,
    documentNumber: (firstDoc.DocumentNumber as string | null) ?? null,
    occurrences: occurrences.map((occ) => ({
      ID: (occ.ID as number | null) ?? null,
      OccurrenceDescription: (occ.OccurrenceDescription as string | null) ?? null,
      Observation: (occ.Observation as string | null) ?? null,
    })),
  };
}

export async function fetchOrdersFromApi(): Promise<MappedOrder[]> {
  const baseUrl      = process.env.TUDO_ENTREGUE_BASE_URL;
  const appKey       = process.env.TUDO_ENTREGUE_APP_KEY;
  const requesterKey = process.env.TUDO_ENTREGUE_REQUESTER_KEY;

  if (!baseUrl || !appKey) {
    throw new Error('Variáveis de ambiente do TudoEntregue não configuradas.');
  }

  const headers: Record<string, string> = {
    AppKey: appKey,
    'Content-Type': 'application/json',
  };
  if (requesterKey) headers.RequesterKey = requesterKey;

  const res = await fetch(`${baseUrl}/orders/finish`, { headers, cache: 'no-store' });
  if (!res.ok) {
    throw new Error(`Erro ao buscar pedidos: ${res.status}`);
  }

  const raw: Record<string, unknown>[] = await res.json();
  return raw.map(mapOrder);
}
