import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { useNavigate } from "@tanstack/react-router";
import {
  CheckCircle,
  ChevronDown,
  ClipboardList,
  Clock,
  FileText,
  Package,
  PackageCheck,
  Pill,
  ShoppingBag,
  Truck,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { EmptyState } from "../components/EmptyState";
import { ErrorState } from "../components/ErrorState";
import { useAuth } from "../hooks/useAuth";
import { useMyOrders } from "../hooks/useOrders";
import { OrderStatus } from "../types";
import type { Order } from "../types";

const statusConfig: Record<
  OrderStatus,
  { label: string; className: string; icon: typeof CheckCircle }
> = {
  [OrderStatus.pending]: {
    label: "Pending",
    className:
      "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400 dark:border-amber-800",
    icon: Clock,
  },
  [OrderStatus.processing]: {
    label: "Processing",
    className:
      "bg-primary/8 text-primary border-primary/20 dark:bg-primary/15 dark:text-primary dark:border-primary/30",
    icon: Package,
  },
  [OrderStatus.ready]: {
    label: "Ready for Pickup",
    className:
      "bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950/30 dark:text-teal-400 dark:border-teal-800",
    icon: PackageCheck,
  },
  [OrderStatus.completed]: {
    label: "Completed",
    className:
      "bg-secondary/10 text-secondary border-secondary/25 dark:bg-secondary/15 dark:text-secondary dark:border-secondary/30",
    icon: CheckCircle,
  },
};

function LineItemsTable({ order }: { order: Order }) {
  return (
    <div className="mt-4 rounded-lg border border-border overflow-hidden">
      <div className="grid grid-cols-12 text-xs font-semibold text-muted-foreground bg-muted/50 px-4 py-2">
        <span className="col-span-5">Medicine</span>
        <span className="col-span-3 text-right">Unit Price</span>
        <span className="col-span-2 text-right">Qty</span>
        <span className="col-span-2 text-right">Subtotal</span>
      </div>
      {order.items.map((item, idx) => {
        const unitPrice = (Number(item.unitPrice) / 100).toFixed(2);
        const qty = Number(item.quantity);
        const subtotal = ((Number(item.unitPrice) * qty) / 100).toFixed(2);
        const itemKey = `${item.productId.toString()}-${idx}`;
        return (
          <div
            key={itemKey}
            className="grid grid-cols-12 items-center px-4 py-2.5 border-t border-border text-sm"
            data-ocid={`order.line_item.${idx + 1}`}
          >
            <div className="col-span-5 flex items-center gap-2 min-w-0">
              <div className="w-7 h-7 rounded-md bg-primary/8 flex items-center justify-center shrink-0">
                <Pill className="h-3.5 w-3.5 text-primary" />
              </div>
              <span className="truncate text-foreground font-medium text-xs">
                Product #{item.productId.toString()}
              </span>
            </div>
            <span className="col-span-3 text-right text-muted-foreground text-xs">
              ${unitPrice}
            </span>
            <span className="col-span-2 text-right text-muted-foreground text-xs">
              ×{qty}
            </span>
            <span className="col-span-2 text-right font-semibold text-foreground text-xs">
              ${subtotal}
            </span>
          </div>
        );
      })}
      <div className="flex items-center justify-between px-4 py-2.5 bg-muted/30 border-t border-border">
        <span className="text-xs text-muted-foreground font-medium">Total</span>
        <span className="font-display font-bold text-foreground">
          ${(Number(order.totalAmount) / 100).toFixed(2)}
        </span>
      </div>
    </div>
  );
}

function OrderCard({ order, index }: { order: Order; index: number }) {
  const [isOpen, setIsOpen] = useState(false);
  const config = statusConfig[order.status];
  const StatusIcon = config.icon;
  const date = new Date(Number(order.createdAt) / 1_000_000).toLocaleDateString(
    "en-US",
    { year: "numeric", month: "short", day: "numeric" },
  );
  const orderId = order.id.toString().slice(-8).toUpperCase();

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        delay: index * 0.07,
        type: "spring",
        stiffness: 260,
        damping: 26,
      }}
    >
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <Card
          className="border-border hover:shadow-md transition-all duration-200"
          data-ocid={`order.item.${index + 1}`}
        >
          <CardContent className="p-5">
            {/* Header row */}
            <div className="flex items-start justify-between gap-3 mb-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                  <ShoppingBag className="h-5 w-5 text-primary" />
                </div>
                <div className="min-w-0">
                  <p className="font-display font-semibold text-sm text-foreground">
                    Order #{orderId}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">{date}</p>
                </div>
              </div>
              <Badge
                variant="outline"
                className={`text-xs flex items-center gap-1 shrink-0 font-medium ${config.className}`}
              >
                <StatusIcon className="h-3 w-3" />
                {config.label}
              </Badge>
            </div>

            {/* Summary row */}
            <div className="flex items-center justify-between border-t border-border pt-3">
              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <ClipboardList className="h-3 w-3" />
                  {order.items.length} item{order.items.length !== 1 ? "s" : ""}
                </span>
                {order.prescriptionId != null && (
                  <span
                    className="flex items-center gap-1 text-teal-600 dark:text-teal-400"
                    data-ocid={`order.prescription_indicator.${index + 1}`}
                  >
                    <FileText className="h-3 w-3" />
                    Prescription attached
                  </span>
                )}
              </div>
              <div className="flex items-center gap-3">
                <span className="font-display font-bold text-foreground text-base">
                  ${(Number(order.totalAmount) / 100).toFixed(2)}
                </span>
                <CollapsibleTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 w-7 p-0 rounded-lg text-muted-foreground hover:text-foreground"
                    data-ocid={`order.expand_button.${index + 1}`}
                  >
                    <motion.div
                      animate={{ rotate: isOpen ? 180 : 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <ChevronDown className="h-4 w-4" />
                    </motion.div>
                    <span className="sr-only">
                      {isOpen ? "Collapse" : "Expand"} order details
                    </span>
                  </Button>
                </CollapsibleTrigger>
              </div>
            </div>

            {/* Ready for pickup notice */}
            {order.status === OrderStatus.ready && (
              <div className="mt-3 flex items-center gap-2 text-xs text-teal-700 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/30 rounded-lg px-3 py-2 border border-teal-100 dark:border-teal-900">
                <Truck className="h-3.5 w-3.5 shrink-0" />
                Your order is ready for pickup or delivery!
              </div>
            )}

            {/* Expandable line items */}
            <CollapsibleContent>
              <AnimatePresence>
                {isOpen && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Separator className="mt-4" />
                    <div
                      className="pt-1"
                      data-ocid={`order.line_items_panel.${index + 1}`}
                    >
                      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mt-3 mb-1">
                        Line Items
                      </p>
                      <LineItemsTable order={order} />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </CollapsibleContent>
          </CardContent>
        </Card>
      </Collapsible>
    </motion.div>
  );
}

function OrdersSkeleton() {
  return (
    <div className="space-y-3" data-ocid="orders.loading_state">
      {[0, 1, 2].map((i) => (
        <Card key={i} className="border-border">
          <CardContent className="p-5">
            <div className="flex items-start justify-between gap-3 mb-4">
              <div className="flex items-center gap-3">
                <Skeleton className="w-10 h-10 rounded-xl" />
                <div className="space-y-1.5">
                  <Skeleton className="h-3.5 w-28" />
                  <Skeleton className="h-3 w-20" />
                </div>
              </div>
              <Skeleton className="h-6 w-24 rounded-full" />
            </div>
            <div className="flex items-center justify-between border-t border-border pt-3">
              <Skeleton className="h-3 w-16" />
              <Skeleton className="h-5 w-14" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export function OrdersPage() {
  const navigate = useNavigate();
  const { isAuthenticated, isInitializing, login } = useAuth();
  const { data: orders, isLoading, isError, refetch } = useMyOrders();

  return (
    <div
      className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10"
      data-ocid="orders.page"
    >
      {/* Page header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="mb-8"
      >
        <h1 className="font-display font-bold text-2xl sm:text-3xl text-foreground">
          My Orders
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Track and manage your medication orders in one place.
        </p>
      </motion.div>

      {/* Unauthenticated */}
      {!isInitializing && !isAuthenticated ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
        >
          <Card className="border-border" data-ocid="orders.auth_prompt">
            <CardContent className="py-16 flex flex-col items-center gap-5 text-center">
              <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
                <ShoppingBag className="h-10 w-10 text-primary" />
              </div>
              <div>
                <h3 className="font-display font-semibold text-xl text-foreground">
                  Sign in to view your orders
                </h3>
                <p className="text-sm text-muted-foreground mt-2 max-w-xs mx-auto">
                  Your order history is securely linked to your account. Sign in
                  to track prescriptions and delivery status.
                </p>
              </div>
              <Button
                size="lg"
                onClick={() => login()}
                className="gap-2 mt-1"
                data-ocid="orders.login_button"
              >
                <ShoppingBag className="h-4 w-4" />
                Sign in with Internet Identity
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      ) : isLoading || isInitializing ? (
        <OrdersSkeleton />
      ) : isError ? (
        <ErrorState
          title="Could not load orders"
          message="We had trouble fetching your orders. Please try again."
          onRetry={() => refetch()}
        />
      ) : !orders || orders.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title="No orders yet"
          description="Browse our medicine catalog and place your first order. Prescriptions can be uploaded at checkout."
          actionLabel="Browse Medicines"
          onAction={() => navigate({ to: "/" })}
        />
      ) : (
        <div className="space-y-4" data-ocid="orders.list">
          {orders.map((order, i) => (
            <OrderCard key={order.id.toString()} order={order} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}
