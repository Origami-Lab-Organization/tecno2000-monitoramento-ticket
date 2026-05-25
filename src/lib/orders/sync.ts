import { fetchOrdersFromApi } from './client/tudo-entregue';
import { fetchDB2ByNfs } from '../ibmdb2/db/db2';
import { ensureTable, saveOccurrences } from '../postgres/db/postgres';
import { EnrichedOrder } from './types/enriched-order';

export interface SyncResult {
  saved: number;
  message?: string;
}

export async function syncOrders(): Promise<SyncResult> {
  await ensureTable();

  // 1. Busca pedidos com ocorrências na API
  const mapped = await fetchOrdersFromApi();

  if (mapped.length === 0) {
    return { saved: 0, message: 'Nenhuma ocorrência encontrada.' };
  }

  // 2. Consulta DB2 — uma única query com todos os NRO_NFS únicos
  const nroNfsList = [
    ...new Set(
      mapped
        .map((o) => parseInt(o.documentNumber ?? '', 10))
        .filter((n) => !isNaN(n)),
    ),
  ];

  const db2Map = await fetchDB2ByNfs(nroNfsList);

  // 3. Merge API + DB2
  const enriched: EnrichedOrder[] = mapped.map((order) => {
    const nroNfs = parseInt(order.documentNumber ?? '', 10);
    const db2    = (!isNaN(nroNfs) ? db2Map.get(nroNfs) : undefined) ?? null;

    return {
      driverName:    order.driverName,
      driverPhone:   order.driverPhone,
      driverTags:    order.driverTags,
      documentNumber: order.documentNumber,
      occurrences:   order.occurrences,
      nroPedido:     db2?.NRO_PEDIDO              ?? null,
      lote:          db2?.LOTE?.trim()            ?? null,
      dtEmissao:     db2?.DT_EMISSAO              ?? null,
      dtUltFinaliza: db2?.DT_ULT_FINALIZA         ?? null,
      razaoSocial:   db2?.RAZAO_SOCIAL?.trim()    ?? null,
      fantasia:      db2?.FANTASIA?.trim()        ?? null,
      cgc:           db2?.CGC?.trim()             ?? null,
      cidade:        db2?.CIDADE?.trim()          ?? null,
      siglaEstado:   db2?.SIGLA_ESTADO?.trim()    ?? null,
    };
  });

  // 4. Salva ocorrências no PostgreSQL
  const saved = await saveOccurrences(enriched);
  return { saved };
}
