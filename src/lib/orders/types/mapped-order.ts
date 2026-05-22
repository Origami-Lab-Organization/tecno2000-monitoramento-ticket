import { OrderOccurrence } from './order-occurrence';

export interface MappedOrder {
  driverName: string | null;
  driverPhone: string | null;
  driverTags: string | null;
  documentNumber: string | null;
  occurrences: OrderOccurrence[];
}
