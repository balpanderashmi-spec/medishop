// Re-export interfaces and type aliases as types
export type {
  Order,
  OrderId,
  OrderItem,
  CreateOrderItem,
  Prescription,
  PrescriptionId,
  Product,
  ProductId,
  Timestamp,
} from "../backend";

// Re-export enums as values (not 'export type')
export { OrderStatus, PrescriptionStatus, ProductCategory } from "../backend";

export interface CartItem {
  product: import("../backend").Product;
  quantity: number;
}

export interface AdminStats {
  totalOrders: number;
  pendingPrescriptions: number;
  totalProducts: number;
  totalRevenue: bigint;
}
