import { OrderOccurrence } from './order-occurrence';

export interface EnrichedOrder {
  // API
  driverName: string | null;
  driverPhone: string | null;
  driverTags: string | null;
  documentNumber: string | null;
  occurrences: OrderOccurrence[];
  // DB2
  nroPedido: number | null;
  lote: string | null;
  dtEmissao: Date | null;
  dtUltFinaliza: Date | null;
  razaoSocial: string | null;
  fantasia: string | null;
  cgc: string | null;
  cidade: string | null;
  siglaEstado: string | null;
}
