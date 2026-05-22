export interface DB2Row {
  NRO_NFS: number;
  NRO_PEDIDO: number | null;
  LOTE: string | null;
  DT_EMISSAO: Date | null;
  DT_ULT_FINALIZA: Date | null;
  RAZAO_SOCIAL: string | null;
  FANTASIA: string | null;
  CGC: string | null;
  CIDADE: string | null;
  SIGLA_ESTADO: string | null;
}
