import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  BarChart3,
  CheckCircle,
  Clock,
  Package,
  Pencil,
  Plus,
  ShoppingBag,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { EmptyState } from "../components/EmptyState";
import { useAuth } from "../hooks/useAuth";
import { useAllOrders, useUpdateOrderStatus } from "../hooks/useOrders";
import {
  useAllPrescriptions,
  useUpdatePrescriptionStatus,
} from "../hooks/usePrescriptions";
import {
  useAddProduct,
  useDeleteProduct,
  useProducts,
  useUpdateProduct,
} from "../hooks/useProducts";
import { OrderStatus, PrescriptionStatus, ProductCategory } from "../types";
import type { Order, Prescription, Product } from "../types";

// ─── Helpers ─────────────────────────────────────────────────────────────────

const fmtDate = (ts: bigint) =>
  new Date(Number(ts) / 1_000_000).toLocaleDateString();
const fmtCurrency = (n: bigint) => `$${(Number(n) / 100).toFixed(2)}`;

const rxStatusBadge: Record<PrescriptionStatus, string> = {
  [PrescriptionStatus.pending]:
    "bg-warning/10 text-warning-foreground border-warning/30",
  [PrescriptionStatus.approved]:
    "bg-secondary/10 text-secondary-foreground border-secondary/30",
  [PrescriptionStatus.rejected]:
    "bg-destructive/10 text-destructive border-destructive/30",
};

const orderStatusBadge: Record<OrderStatus, string> = {
  [OrderStatus.pending]:
    "bg-warning/10 text-warning-foreground border-warning/30",
  [OrderStatus.processing]:
    "bg-accent/10 text-accent-foreground border-accent/30",
  [OrderStatus.ready]: "bg-primary/10 text-primary border-primary/20",
  [OrderStatus.completed]:
    "bg-secondary/10 text-secondary-foreground border-secondary/30",
};

// ─── Stats Row ────────────────────────────────────────────────────────────────

function StatsRow() {
  const { data: prescriptions, isLoading: rxLoading } = useAllPrescriptions();
  const { data: orders, isLoading: ordersLoading } = useAllOrders();
  const { data: products, isLoading: productsLoading } = useProducts();

  const isLoading = rxLoading || ordersLoading || productsLoading;
  const pending =
    prescriptions?.filter((p) => p.status === PrescriptionStatus.pending)
      .length ?? 0;

  const stats = [
    {
      label: "Total Products",
      value: products?.length ?? 0,
      icon: Package,
      color: "text-primary",
      bg: "bg-primary/10",
    },
    {
      label: "Pending Prescriptions",
      value: pending,
      icon: Clock,
      color: "text-warning-foreground",
      bg: "bg-warning/10",
    },
    {
      label: "Total Orders",
      value: orders?.length ?? 0,
      icon: ShoppingBag,
      color: "text-secondary-foreground",
      bg: "bg-secondary/10",
    },
    {
      label: "Prescriptions Reviewed",
      value:
        prescriptions?.filter((p) => p.status !== PrescriptionStatus.pending)
          .length ?? 0,
      icon: BarChart3,
      color: "text-accent-foreground",
      bg: "bg-accent/10",
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {stats.map(({ label, value, icon: Icon, color, bg }, i) => (
        <motion.div
          key={label}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.06 }}
        >
          <Card
            className="border-border"
            data-ocid={`admin.stat.${i + 1}.card`}
          >
            <CardContent className="p-4">
              <div
                className={`w-9 h-9 rounded-lg ${bg} flex items-center justify-center mb-3`}
              >
                <Icon className={`h-4 w-4 ${color}`} />
              </div>
              {isLoading ? (
                <Skeleton className="h-7 w-14 mb-1" />
              ) : (
                <p className="font-display font-bold text-2xl text-foreground">
                  {value}
                </p>
              )}
              <p className="text-xs text-muted-foreground">{label}</p>
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </div>
  );
}

// ─── Prescriptions Tab ────────────────────────────────────────────────────────

function PrescriptionsTab() {
  const { data: prescriptions, isLoading } = useAllPrescriptions();
  const { mutateAsync: updateStatus, isPending } =
    useUpdatePrescriptionStatus();

  const approve = async (rx: Prescription) => {
    try {
      await updateStatus({ id: rx.id, status: PrescriptionStatus.approved });
      toast.success("Prescription approved");
    } catch {
      toast.error("Failed to update");
    }
  };
  const reject = async (rx: Prescription) => {
    try {
      await updateStatus({ id: rx.id, status: PrescriptionStatus.rejected });
      toast.warning("Prescription rejected");
    } catch {
      toast.error("Failed to update");
    }
  };

  if (isLoading)
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((k) => (
          <Skeleton key={k} className="h-16 w-full rounded-lg" />
        ))}
      </div>
    );
  if (!prescriptions?.length)
    return (
      <EmptyState
        title="No prescriptions yet"
        description="Submitted prescriptions will appear here."
      />
    );

  return (
    <div className="space-y-3" data-ocid="admin.prescriptions.list">
      {prescriptions.map((rx, i) => (
        <div
          key={rx.id.toString()}
          className="flex items-center gap-4 p-4 rounded-lg border border-border bg-card hover:bg-muted/20 transition-colors"
          data-ocid={`admin.rx.item.${i + 1}`}
        >
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
            <Users className="h-5 w-5 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-foreground truncate">
              Prescription #{rx.id.toString().slice(0, 8)}
            </p>
            <p className="text-xs text-muted-foreground">
              {fmtDate(rx.submittedAt)}
            </p>
            {rx.notes && (
              <p className="text-xs text-muted-foreground truncate mt-0.5">
                {rx.notes}
              </p>
            )}
          </div>
          <Badge
            variant="outline"
            className={`text-xs shrink-0 ${rxStatusBadge[rx.status]}`}
          >
            {rx.status}
          </Badge>
          {rx.status === PrescriptionStatus.pending && (
            <div className="flex gap-2 shrink-0">
              <Button
                size="sm"
                variant="outline"
                disabled={isPending}
                className="h-7 text-xs gap-1 text-secondary-foreground border-secondary/30 hover:bg-secondary/10"
                onClick={() => approve(rx)}
                data-ocid={`admin.rx.approve.${i + 1}`}
              >
                <CheckCircle className="h-3 w-3" /> Approve
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={isPending}
                className="h-7 text-xs gap-1 text-destructive border-destructive/30 hover:bg-destructive/10"
                onClick={() => reject(rx)}
                data-ocid={`admin.rx.reject.${i + 1}`}
              >
                <X className="h-3 w-3" /> Reject
              </Button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

// ─── Product Form Modal ───────────────────────────────────────────────────────

type ProductFormValues = {
  name: string;
  description: string;
  category: ProductCategory;
  price: string;
  stock: string;
  imageUrl: string;
  requiresPrescription: boolean;
};

const emptyForm = (): ProductFormValues => ({
  name: "",
  description: "",
  category: ProductCategory.medication,
  price: "",
  stock: "",
  imageUrl: "",
  requiresPrescription: false,
});

function ProductModal({
  open,
  onClose,
  existing,
}: {
  open: boolean;
  onClose: () => void;
  existing: Product | null;
}) {
  const [form, setForm] = useState<ProductFormValues>(
    existing
      ? {
          name: existing.name,
          description: existing.description,
          category: existing.category,
          price: (Number(existing.price) / 100).toFixed(2),
          stock: existing.stock.toString(),
          imageUrl: existing.imageUrl,
          requiresPrescription: existing.requiresPrescription,
        }
      : emptyForm(),
  );
  const { mutateAsync: addProduct, isPending: adding } = useAddProduct();
  const { mutateAsync: updateProduct, isPending: updating } =
    useUpdateProduct();
  const isPending = adding || updating;

  const set = (k: keyof ProductFormValues, v: string | boolean) =>
    setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = async () => {
    if (!form.name || !form.price || !form.stock) {
      toast.error("Fill all required fields");
      return;
    }
    const payload = {
      name: form.name,
      description: form.description,
      category: form.category,
      price: BigInt(Math.round(Number.parseFloat(form.price) * 100)),
      stock: BigInt(Number.parseInt(form.stock)),
      imageUrl: form.imageUrl,
      requiresPrescription: form.requiresPrescription,
    };
    try {
      if (existing) {
        await updateProduct({ id: existing.id, ...payload });
        toast.success("Product updated");
      } else {
        await addProduct(payload);
        toast.success("Product added");
      }
      onClose();
    } catch {
      toast.error("Failed to save product");
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-md" data-ocid="admin.product.dialog">
        <DialogHeader>
          <DialogTitle className="font-display">
            {existing ? "Edit Product" : "Add Product"}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 pt-2">
          <div className="space-y-1.5">
            <Label>Name *</Label>
            <Input
              value={form.name}
              onChange={(e) => set("name", e.target.value)}
              placeholder="Product name"
              data-ocid="admin.product.name.input"
            />
          </div>
          <div className="space-y-1.5">
            <Label>Description</Label>
            <Textarea
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
              rows={2}
              placeholder="Short description"
              data-ocid="admin.product.description.textarea"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Price (USD) *</Label>
              <Input
                type="number"
                min="0"
                step="0.01"
                value={form.price}
                onChange={(e) => set("price", e.target.value)}
                placeholder="0.00"
                data-ocid="admin.product.price.input"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Stock *</Label>
              <Input
                type="number"
                min="0"
                value={form.stock}
                onChange={(e) => set("stock", e.target.value)}
                placeholder="0"
                data-ocid="admin.product.stock.input"
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Category</Label>
            <Select
              value={form.category}
              onValueChange={(v) => set("category", v as ProductCategory)}
            >
              <SelectTrigger data-ocid="admin.product.category.select">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ProductCategory.medication}>
                  Medication
                </SelectItem>
                <SelectItem value={ProductCategory.vitamin}>Vitamin</SelectItem>
                <SelectItem value={ProductCategory.medicalSupply}>
                  Medical Supply
                </SelectItem>
                <SelectItem value={ProductCategory.other}>Other</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Image URL</Label>
            <Input
              value={form.imageUrl}
              onChange={(e) => set("imageUrl", e.target.value)}
              placeholder="https://..."
              data-ocid="admin.product.image.input"
            />
          </div>
          <div className="flex items-center gap-3">
            <Switch
              checked={form.requiresPrescription}
              onCheckedChange={(v) => set("requiresPrescription", v)}
              id="rx-required"
              data-ocid="admin.product.rx_required.switch"
            />
            <Label htmlFor="rx-required" className="cursor-pointer">
              Requires Prescription
            </Label>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="outline"
              onClick={onClose}
              data-ocid="admin.product.cancel.button"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={isPending}
              data-ocid="admin.product.submit.button"
            >
              {isPending
                ? "Saving…"
                : existing
                  ? "Save Changes"
                  : "Add Product"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ─── Inventory Tab ────────────────────────────────────────────────────────────

function InventoryTab() {
  const { data: products, isLoading } = useProducts();
  const { mutateAsync: deleteProduct } = useDeleteProduct();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);

  const openAdd = () => {
    setEditing(null);
    setModalOpen(true);
  };
  const openEdit = (p: Product) => {
    setEditing(p);
    setModalOpen(true);
  };
  const closeModal = () => {
    setModalOpen(false);
    setEditing(null);
  };

  const handleDelete = async (p: Product) => {
    if (!confirm(`Delete "${p.name}"?`)) return;
    try {
      await deleteProduct(p.id);
      toast.success("Product deleted");
    } catch {
      toast.error("Failed to delete");
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm text-muted-foreground">
          {products?.length ?? 0} products
        </p>
        <Button
          size="sm"
          onClick={openAdd}
          className="gap-1.5"
          data-ocid="admin.inventory.add.button"
        >
          <Plus className="h-3.5 w-3.5" /> Add Product
        </Button>
      </div>
      {isLoading ? (
        <div className="space-y-2">
          {[1, 2, 3, 4].map((k) => (
            <Skeleton key={k} className="h-12 w-full" />
          ))}
        </div>
      ) : !products?.length ? (
        <EmptyState
          title="No products yet"
          description="Add your first product to get started."
          data-ocid="admin.inventory.empty_state"
        />
      ) : (
        <div className="rounded-lg border border-border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/40">
                <TableHead>Product</TableHead>
                <TableHead>Category</TableHead>
                <TableHead className="text-right">Price</TableHead>
                <TableHead className="text-right">Stock</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map((p, i) => (
                <TableRow
                  key={p.id.toString()}
                  data-ocid={`admin.inventory.item.${i + 1}`}
                >
                  <TableCell>
                    <p className="font-medium text-sm">{p.name}</p>
                    {p.requiresPrescription && (
                      <span className="text-xs text-primary">Rx required</span>
                    )}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground capitalize">
                    {p.category}
                  </TableCell>
                  <TableCell className="text-right text-sm font-mono">
                    {fmtCurrency(p.price)}
                  </TableCell>
                  <TableCell className="text-right text-sm font-mono">
                    {p.stock.toString()}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={`text-xs ${Number(p.stock) > 0 ? "bg-secondary/10 text-secondary-foreground border-secondary/30" : "bg-destructive/10 text-destructive border-destructive/30"}`}
                    >
                      {Number(p.stock) > 0 ? "In Stock" : "Out of Stock"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-7 w-7"
                        onClick={() => openEdit(p)}
                        aria-label={`Edit ${p.name}`}
                        data-ocid={`admin.inventory.edit.${i + 1}`}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-7 w-7 text-destructive hover:text-destructive hover:bg-destructive/10"
                        onClick={() => handleDelete(p)}
                        aria-label={`Delete ${p.name}`}
                        data-ocid={`admin.inventory.delete.${i + 1}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
      <ProductModal open={modalOpen} onClose={closeModal} existing={editing} />
    </div>
  );
}

// ─── Orders Tab ───────────────────────────────────────────────────────────────

function OrdersTab() {
  const { data: orders, isLoading } = useAllOrders();
  const { mutateAsync: updateStatus } = useUpdateOrderStatus();

  const handleStatus = async (order: Order, status: OrderStatus) => {
    try {
      await updateStatus({ id: order.id, status });
      toast.success("Order updated");
    } catch {
      toast.error("Failed to update order");
    }
  };

  if (isLoading)
    return (
      <div className="space-y-2">
        {[1, 2, 3, 4].map((k) => (
          <Skeleton key={k} className="h-12 w-full" />
        ))}
      </div>
    );
  if (!orders?.length)
    return (
      <EmptyState
        title="No orders yet"
        description="Customer orders will appear here."
      />
    );

  return (
    <div
      className="rounded-lg border border-border overflow-hidden"
      data-ocid="admin.orders.table"
    >
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/40">
            <TableHead>Order ID</TableHead>
            <TableHead>Date</TableHead>
            <TableHead className="text-right">Items</TableHead>
            <TableHead className="text-right">Total</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Update Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {orders.map((order, i) => (
            <TableRow
              key={order.id.toString()}
              data-ocid={`admin.order.item.${i + 1}`}
            >
              <TableCell className="font-mono text-xs">
                #{order.id.toString().slice(0, 8)}
              </TableCell>
              <TableCell className="text-sm text-muted-foreground">
                {fmtDate(order.createdAt)}
              </TableCell>
              <TableCell className="text-right text-sm">
                {order.items.length}
              </TableCell>
              <TableCell className="text-right text-sm font-mono">
                {fmtCurrency(order.totalAmount)}
              </TableCell>
              <TableCell>
                <Badge
                  variant="outline"
                  className={`text-xs ${orderStatusBadge[order.status]}`}
                >
                  {order.status}
                </Badge>
              </TableCell>
              <TableCell>
                <Select
                  value={order.status}
                  onValueChange={(v) => handleStatus(order, v as OrderStatus)}
                >
                  <SelectTrigger
                    className="h-7 text-xs w-32"
                    data-ocid={`admin.order.status.${i + 1}`}
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={OrderStatus.pending}>Pending</SelectItem>
                    <SelectItem value={OrderStatus.processing}>
                      Processing
                    </SelectItem>
                    <SelectItem value={OrderStatus.ready}>Ready</SelectItem>
                    <SelectItem value={OrderStatus.completed}>
                      Completed
                    </SelectItem>
                  </SelectContent>
                </Select>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export function AdminPage() {
  const { isAdmin, isAuthenticated, login } = useAuth();

  if (!isAuthenticated) {
    return (
      <div
        className="flex-1 flex items-center justify-center p-8"
        data-ocid="admin.auth.page"
      >
        <Card className="w-full max-w-sm border-border">
          <CardContent className="py-10 flex flex-col items-center gap-4 text-center">
            <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center">
              <Users className="h-7 w-7 text-primary" />
            </div>
            <div>
              <h3 className="font-display font-semibold text-lg">
                Admin Access Required
              </h3>
              <p className="text-sm text-muted-foreground mt-1">
                Sign in with your admin account to continue.
              </p>
            </div>
            <Button onClick={() => login()} data-ocid="admin.login.button">
              Sign in with Internet Identity
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div
        className="flex-1 flex items-center justify-center p-8"
        data-ocid="admin.unauthorized.page"
      >
        <Card className="w-full max-w-sm border-border">
          <CardContent className="py-10 flex flex-col items-center gap-4 text-center">
            <div className="w-14 h-14 rounded-full bg-destructive/10 flex items-center justify-center">
              <X className="h-7 w-7 text-destructive" />
            </div>
            <div>
              <h3 className="font-display font-semibold text-lg">
                Access Denied
              </h3>
              <p className="text-sm text-muted-foreground mt-1">
                You don't have admin privileges.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div
      className="p-6 space-y-6 max-w-7xl mx-auto"
      data-ocid="admin.dashboard.page"
    >
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-bold text-2xl text-foreground">
            Admin Dashboard
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            MediShop pharmacy operations
          </p>
        </div>
        <Badge className="bg-secondary/15 text-secondary-foreground border-0 gap-1.5 py-1 px-3">
          <span className="w-1.5 h-1.5 rounded-full bg-secondary inline-block" />{" "}
          Admin
        </Badge>
      </div>

      <StatsRow />

      <Tabs defaultValue="dashboard" className="w-full" data-ocid="admin.tabs">
        <TabsList className="mb-4 bg-muted/60 border border-border">
          <TabsTrigger value="dashboard" data-ocid="admin.tab.dashboard">
            Dashboard
          </TabsTrigger>
          <TabsTrigger
            value="prescriptions"
            data-ocid="admin.tab.prescriptions"
          >
            Prescriptions
          </TabsTrigger>
          <TabsTrigger value="inventory" data-ocid="admin.tab.inventory">
            Inventory
          </TabsTrigger>
          <TabsTrigger value="orders" data-ocid="admin.tab.orders">
            Orders
          </TabsTrigger>
        </TabsList>

        <TabsContent value="dashboard">
          <Card className="border-border">
            <CardHeader>
              <CardTitle className="font-display text-base">
                Quick Overview
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Select a tab above to manage prescriptions, inventory, or
                orders.
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="prescriptions">
          <Card className="border-border">
            <CardHeader>
              <CardTitle className="font-display text-base">
                All Prescriptions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <PrescriptionsTab />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="inventory">
          <Card className="border-border">
            <CardHeader>
              <CardTitle className="font-display text-base">
                Inventory Management
              </CardTitle>
            </CardHeader>
            <CardContent>
              <InventoryTab />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="orders">
          <Card className="border-border">
            <CardHeader>
              <CardTitle className="font-display text-base">
                All Orders
              </CardTitle>
            </CardHeader>
            <CardContent>
              <OrdersTab />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
