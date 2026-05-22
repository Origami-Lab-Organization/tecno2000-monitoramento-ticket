import { withConnection, DB2_SCHEMA } from '@/lib/ibmdb2/db';
import { DB2Row } from '../../orders/types/db2-row';

export async function fetchDB2ByNfs(nroNfsList: number[]): Promise<Map<number, DB2Row>> {
  if (nroNfsList.length === 0) return new Map();

  const placeholders = nroNfsList.map(() => '?').join(',');
  const sql = `
    SELECT
      n.NRO_NFS,
      p.NRO_PEDIDO,
      n.LOTE,
      p.DT_EMISSAO,
      p.DT_ULT_FINALIZA,
      c.RAZAO_SOCIAL,
      c.FANTASIA,
      c.CGC,
      c.CIDADE,
      c.SIGLA_ESTADO
    FROM ${DB2_SCHEMA}.NFS n
    JOIN ${DB2_SCHEMA}.PEDIDO p ON n.NRO_PEDIDO = p.NRO_PEDIDO
    JOIN ${DB2_SCHEMA}.CLIENTE c ON n.CODIGO_CLIENTE = c.CODIGO_CLIENTE
    WHERE n.NRO_NFS IN (${placeholders})
  `;

  const rows = (await withConnection((conn) =>
    conn.query(sql, nroNfsList),
  )) as unknown as DB2Row[];

  const map = new Map<number, DB2Row>();
  for (const row of rows) map.set(row.NRO_NFS, row);
  return map;
}
