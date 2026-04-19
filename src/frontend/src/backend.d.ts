import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type PrescriptionId = bigint;
export type Timestamp = bigint;
export interface Order {
    id: OrderId;
    status: OrderStatus;
    prescriptionId?: PrescriptionId;
    patientId: Principal;
    createdAt: Timestamp;
    totalAmount: bigint;
    items: Array<OrderItem>;
}
export interface CreateOrderItem {
    productId: ProductId;
    quantity: bigint;
}
export interface OrderItem {
    productId: ProductId;
    quantity: bigint;
    unitPrice: bigint;
}
export type ProductId = bigint;
export interface Prescription {
    id: PrescriptionId;
    status: PrescriptionStatus;
    imageData: Uint8Array;
    patientId: Principal;
    submittedAt: Timestamp;
    reviewedAt?: Timestamp;
    reviewedBy?: Principal;
    notes: string;
}
export interface Product {
    id: ProductId;
    name: string;
    description: string;
    stock: bigint;
    imageUrl: string;
    category: ProductCategory;
    requiresPrescription: boolean;
    price: bigint;
}
export type OrderId = bigint;
export enum OrderStatus {
    pending = "pending",
    completed = "completed",
    processing = "processing",
    ready = "ready"
}
export enum PrescriptionStatus {
    pending = "pending",
    approved = "approved",
    rejected = "rejected"
}
export enum ProductCategory {
    vitamin = "vitamin",
    other = "other",
    medication = "medication",
    medicalSupply = "medicalSupply"
}
export interface backendInterface {
    addAdmin(newAdmin: Principal): Promise<void>;
    addProduct(name: string, category: ProductCategory, description: string, price: bigint, stock: bigint, imageUrl: string, requiresPrescription: boolean): Promise<Product>;
    createOrder(items: Array<CreateOrderItem>, prescriptionId: PrescriptionId | null): Promise<Order>;
    deleteProduct(id: ProductId): Promise<boolean>;
    /**
     * / Admin dashboard statistics.
     */
    getAdminStats(): Promise<{
        totalProducts: bigint;
        totalOrders: bigint;
        pendingPrescriptions: bigint;
    }>;
    getMyOrders(): Promise<Array<Order>>;
    getMyPrescriptions(): Promise<Array<Prescription>>;
    getOrder(id: OrderId): Promise<Order | null>;
    getPrescription(id: PrescriptionId): Promise<Prescription | null>;
    getProduct(id: ProductId): Promise<Product | null>;
    /**
     * / Called once after deployment to register the deployer as admin and seed sample data.
     */
    initialize(): Promise<void>;
    isAdmin(): Promise<boolean>;
    listAdmins(): Promise<Array<Principal>>;
    listAllOrders(): Promise<Array<Order>>;
    listAllPrescriptions(): Promise<Array<Prescription>>;
    listProducts(): Promise<Array<Product>>;
    removeAdmin(adminToRemove: Principal): Promise<void>;
    submitPrescription(imageData: Uint8Array, notes: string): Promise<Prescription>;
    updateOrderStatus(id: OrderId, status: OrderStatus): Promise<Order | null>;
    updatePrescriptionStatus(id: PrescriptionId, status: PrescriptionStatus): Promise<Prescription | null>;
    /**
     * / Called once after deployment to register the deployer as admin and seed sample data.
     */
    updateProduct(id: ProductId, name: string, category: ProductCategory, description: string, price: bigint, stock: bigint, imageUrl: string, requiresPrescription: boolean): Promise<Product | null>;
}
