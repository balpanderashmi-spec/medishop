import type { backendInterface } from "../backend";
import { OrderStatus, PrescriptionStatus, ProductCategory } from "../backend";
import type { Principal } from "@icp-sdk/core/principal";

const samplePrincipal = { toText: () => "aaaaa-aa" } as Principal;

export const mockBackend: backendInterface = {
  addAdmin: async (_newAdmin: Principal): Promise<void> => undefined,

  addProduct: async (name, category, description, price, stock, imageUrl, requiresPrescription) => ({
    id: BigInt(11),
    name,
    category,
    description,
    price,
    stock,
    imageUrl,
    requiresPrescription,
  }),

  createOrder: async (items, prescriptionId) => ({
    id: BigInt(1),
    status: OrderStatus.pending,
    prescriptionId: prescriptionId ?? undefined,
    patientId: samplePrincipal,
    createdAt: BigInt(Date.now()),
    totalAmount: BigInt(2050),
    items: items.map((i) => ({ productId: i.productId, quantity: i.quantity, unitPrice: BigInt(1000) })),
  }),

  deleteProduct: async () => true,

  getAdminStats: async () => ({
    totalProducts: BigInt(10),
    totalOrders: BigInt(24),
    pendingPrescriptions: BigInt(3),
  }),

  getMyOrders: async () => [
    {
      id: BigInt(1),
      status: OrderStatus.processing,
      prescriptionId: undefined,
      patientId: samplePrincipal,
      createdAt: BigInt(Date.now() - 86400000),
      totalAmount: BigInt(2050),
      items: [{ productId: BigInt(2), quantity: BigInt(1), unitPrice: BigInt(850) }, { productId: BigInt(1), quantity: BigInt(1), unitPrice: BigInt(1200) }],
    },
    {
      id: BigInt(2),
      status: OrderStatus.completed,
      prescriptionId: BigInt(1),
      patientId: samplePrincipal,
      createdAt: BigInt(Date.now() - 172800000),
      totalAmount: BigInt(3700),
      items: [{ productId: BigInt(4), quantity: BigInt(1), unitPrice: BigInt(2200) }, { productId: BigInt(6), quantity: BigInt(2), unitPrice: BigInt(900) }],
    },
  ],

  getMyPrescriptions: async () => [
    {
      id: BigInt(1),
      status: PrescriptionStatus.approved,
      imageData: new Uint8Array([]),
      patientId: samplePrincipal,
      submittedAt: BigInt(Date.now() - 172800000),
      reviewedAt: BigInt(Date.now() - 86400000),
      reviewedBy: samplePrincipal,
      notes: "Approved for Amoxicillin 500mg, 7-day course.",
    },
    {
      id: BigInt(2),
      status: PrescriptionStatus.pending,
      imageData: new Uint8Array([]),
      patientId: samplePrincipal,
      submittedAt: BigInt(Date.now() - 3600000),
      reviewedAt: undefined,
      reviewedBy: undefined,
      notes: "Awaiting pharmacist review.",
    },
  ],

  getOrder: async (id) => ({
    id,
    status: OrderStatus.ready,
    prescriptionId: undefined,
    patientId: samplePrincipal,
    createdAt: BigInt(Date.now()),
    totalAmount: BigInt(1200),
    items: [{ productId: BigInt(1), quantity: BigInt(1), unitPrice: BigInt(1200) }],
  }),

  getPrescription: async (id) => ({
    id,
    status: PrescriptionStatus.pending,
    imageData: new Uint8Array([]),
    patientId: samplePrincipal,
    submittedAt: BigInt(Date.now()),
    reviewedAt: undefined,
    reviewedBy: undefined,
    notes: "",
  }),

  getProduct: async (id) => ({
    id,
    name: "Vitamin C 1000mg",
    description: "High-dose Vitamin C supplement for immune support. 60 tablets per bottle.",
    stock: BigInt(100),
    imageUrl: "",
    category: ProductCategory.vitamin,
    requiresPrescription: false,
    price: BigInt(1200),
  }),

  initialize: async () => undefined,

  isAdmin: async () => false,

  listAdmins: async () => [samplePrincipal],

  listAllOrders: async () => [
    {
      id: BigInt(1),
      status: OrderStatus.pending,
      prescriptionId: undefined,
      patientId: samplePrincipal,
      createdAt: BigInt(Date.now() - 3600000),
      totalAmount: BigInt(2050),
      items: [{ productId: BigInt(2), quantity: BigInt(1), unitPrice: BigInt(850) }],
    },
    {
      id: BigInt(2),
      status: OrderStatus.processing,
      prescriptionId: BigInt(1),
      patientId: samplePrincipal,
      createdAt: BigInt(Date.now() - 7200000),
      totalAmount: BigInt(4000),
      items: [{ productId: BigInt(4), quantity: BigInt(1), unitPrice: BigInt(2200) }],
    },
  ],

  listAllPrescriptions: async () => [
    {
      id: BigInt(1),
      status: PrescriptionStatus.pending,
      imageData: new Uint8Array([]),
      patientId: samplePrincipal,
      submittedAt: BigInt(Date.now() - 3600000),
      reviewedAt: undefined,
      reviewedBy: undefined,
      notes: "Patient requests Amoxicillin refill.",
    },
    {
      id: BigInt(2),
      status: PrescriptionStatus.approved,
      imageData: new Uint8Array([]),
      patientId: samplePrincipal,
      submittedAt: BigInt(Date.now() - 86400000),
      reviewedAt: BigInt(Date.now() - 43200000),
      reviewedBy: samplePrincipal,
      notes: "Metformin 500mg approved.",
    },
    {
      id: BigInt(3),
      status: PrescriptionStatus.pending,
      imageData: new Uint8Array([]),
      patientId: samplePrincipal,
      submittedAt: BigInt(Date.now() - 1800000),
      reviewedAt: undefined,
      reviewedBy: undefined,
      notes: "Blood pressure medication refill.",
    },
  ],

  listProducts: async () => [
    {
      id: BigInt(1),
      name: "Vitamin C 1000mg",
      description: "High-dose Vitamin C supplement for immune support. 60 tablets per bottle.",
      stock: BigInt(100),
      imageUrl: "",
      category: ProductCategory.vitamin,
      requiresPrescription: false,
      price: BigInt(1200),
    },
    {
      id: BigInt(2),
      name: "Ibuprofen 400mg",
      description: "Pain reliever and anti-inflammatory. 24 tablets per pack. Use as directed.",
      stock: BigInt(200),
      imageUrl: "",
      category: ProductCategory.medication,
      requiresPrescription: false,
      price: BigInt(850),
    },
    {
      id: BigInt(3),
      name: "Blood Pressure Monitor",
      description: "Digital upper arm blood pressure monitor with large display and memory storage.",
      stock: BigInt(25),
      imageUrl: "",
      category: ProductCategory.medicalSupply,
      requiresPrescription: false,
      price: BigInt(15000),
    },
    {
      id: BigInt(4),
      name: "Amoxicillin 500mg",
      description: "Antibiotic for bacterial infections. 21 capsules. Prescription required.",
      stock: BigInt(50),
      imageUrl: "",
      category: ProductCategory.medication,
      requiresPrescription: true,
      price: BigInt(2200),
    },
    {
      id: BigInt(5),
      name: "Vitamin D3 2000IU",
      description: "Vitamin D3 supplement for bone health and immunity. 90 softgels.",
      stock: BigInt(80),
      imageUrl: "",
      category: ProductCategory.vitamin,
      requiresPrescription: false,
      price: BigInt(1500),
    },
    {
      id: BigInt(6),
      name: "Paracetamol 500mg",
      description: "Fast-acting pain and fever relief. 16 tablets per pack.",
      stock: BigInt(300),
      imageUrl: "",
      category: ProductCategory.medication,
      requiresPrescription: false,
      price: BigInt(450),
    },
    {
      id: BigInt(7),
      name: "Digital Thermometer",
      description: "Fast and accurate digital thermometer. Fever alert with memory recall.",
      stock: BigInt(60),
      imageUrl: "",
      category: ProductCategory.medicalSupply,
      requiresPrescription: false,
      price: BigInt(2500),
    },
    {
      id: BigInt(8),
      name: "Omega-3 Fish Oil",
      description: "Pure omega-3 fatty acids for heart and brain health. 60 softgels.",
      stock: BigInt(90),
      imageUrl: "",
      category: ProductCategory.vitamin,
      requiresPrescription: false,
      price: BigInt(1800),
    },
  ],

  removeAdmin: async () => undefined,

  submitPrescription: async (_imageData, notes) => ({
    id: BigInt(3),
    status: PrescriptionStatus.pending,
    imageData: _imageData,
    patientId: samplePrincipal,
    submittedAt: BigInt(Date.now()),
    reviewedAt: undefined,
    reviewedBy: undefined,
    notes,
  }),

  updateOrderStatus: async (id, status) => ({
    id,
    status,
    prescriptionId: undefined,
    patientId: samplePrincipal,
    createdAt: BigInt(Date.now()),
    totalAmount: BigInt(1200),
    items: [],
  }),

  updatePrescriptionStatus: async (id, status) => ({
    id,
    status,
    imageData: new Uint8Array([]),
    patientId: samplePrincipal,
    submittedAt: BigInt(Date.now()),
    reviewedAt: BigInt(Date.now()),
    reviewedBy: samplePrincipal,
    notes: "Status updated.",
  }),

  updateProduct: async (id, name, category, description, price, stock, imageUrl, requiresPrescription) => ({
    id,
    name,
    category,
    description,
    price,
    stock,
    imageUrl,
    requiresPrescription,
  }),
};
