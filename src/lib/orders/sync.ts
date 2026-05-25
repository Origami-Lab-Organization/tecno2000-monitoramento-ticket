import { fetchOrdersFromApi } from './client/tudo-entregue';
import { fetchDB2ByNfs } from '../ibmdb2/db/db2';
import { ensureTable, getExistingDocumentNumbers, saveOccurrences } from '../postgres/db/postgres';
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

  // 2. Verifica quais notas (document_number) já existem no banco
  const existingDocuments = await getExistingDocumentNumbers();

  // 3. Filtra apenas pedidos com notas novas
  const newOrders = mapped.filter((order) => !existingDocuments.has(order.documentNumber ?? ''));

  if (newOrders.length === 0) {
    return { saved: 0, message: 'Todas as notas já foram sincronizadas.' };
  }

  // 4. Consulta DB2 — uma única query com todos os NRO_NFS únicos
  const nroNfsList = [
    ...new Set(
      newOrders
        .map((o) => parseInt(o.documentNumber ?? '', 10))
        .filter((n) => !isNaN(n)),
    ),
  ];

  const db2Map = await fetchDB2ByNfs(nroNfsList);

  // 5. Merge API + DB2
  const enriched: EnrichedOrder[] = newOrders.map((order) => {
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
      cgc:           db2?.CGC?.trim()             ?? null,
      cidade:        db2?.CIDADE?.trim()          ?? null,
      siglaEstado:   db2?.SIGLA_ESTADO?.trim()    ?? null,
    };
  });

  // 6. Salva ocorrências no PostgreSQL
  const saved = await saveOccurrences(enriched);
  return { saved };
}
