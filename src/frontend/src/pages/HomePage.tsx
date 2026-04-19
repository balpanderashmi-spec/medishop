import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useNavigate } from "@tanstack/react-router";
import {
  Activity,
  ArrowRight,
  Camera,
  CheckCircle,
  FileText,
  Heart,
  Package,
  Search,
  ShieldCheck,
  ShoppingCart,
  Stethoscope,
  Truck,
} from "lucide-react";
import { motion } from "motion/react";
import { useMemo, useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { useProducts } from "../hooks/useProducts";
import { ProductCategory } from "../types";
import type { Product } from "../types";

// ─── Constants ──────────────────────────────────────────────────────────────

const CATEGORY_LABEL: Record<ProductCategory, string> = {
  [ProductCategory.medication]: "Medication",
  [ProductCategory.vitamin]: "Vitamin",
  [ProductCategory.medicalSupply]: "Medical Supply",
  [ProductCategory.other]: "Other",
};

const CATEGORY_COLOR: Record<ProductCategory, string> = {
  [ProductCategory.medication]: "bg-primary/10 text-primary border-primary/20",
  [ProductCategory.vitamin]:
    "bg-secondary/10 text-secondary-foreground border-secondary/20",
  [ProductCategory.medicalSupply]:
    "bg-accent/10 text-accent-foreground border-accent/20",
  [ProductCategory.other]: "bg-muted text-muted-foreground border-border",
};

const FILTER_TABS = [
  { label: "All", value: "all" as const },
  { label: "Medications", value: ProductCategory.medication },
  { label: "Vitamins", value: ProductCategory.vitamin },
  { label: "Medical Supplies", value: ProductCategory.medicalSupply },
];

const FEATURE_PILLS = [
  {
    icon: Camera,
    label: "Instant Scan",
    desc: "Upload prescriptions in seconds",
  },
  {
    icon: ShieldCheck,
    label: "Verified Meds",
    desc: "FDA-approved medications only",
  },
  { icon: Truck, label: "Fast Delivery", desc: "Same-day dispatch available" },
  { icon: CheckCircle, label: "HIPAA Secure", desc: "Your data stays private" },
];

const SAMPLE_PRODUCTS: Product[] = [
  {
    id: 1n,
    name: "Atorvastatin 40mg",
    description:
      "Cholesterol-lowering statin medication for cardiovascular health.",
    price: 2999n,
    stock: 350n,
    imageUrl: "",
    category: ProductCategory.medication,
    requiresPrescription: true,
  },
  {
    id: 2n,
    name: "Ibuprofen 200mg",
    description:
      "Fast-acting anti-inflammatory pain relief for headaches and fever.",
    price: 899n,
    stock: 1200n,
    imageUrl: "",
    category: ProductCategory.medication,
    requiresPrescription: false,
  },
  {
    id: 3n,
    name: "Vitamin D3 2000IU",
    description:
      "High-potency supplement supporting bone health, immunity and mood.",
    price: 1299n,
    stock: 800n,
    imageUrl: "",
    category: ProductCategory.vitamin,
    requiresPrescription: false,
  },
  {
    id: 4n,
    name: "Amoxicillin 500mg",
    description: "Broad-spectrum antibiotic for treating bacterial infections.",
    price: 1599n,
    stock: 600n,
    imageUrl: "",
    category: ProductCategory.medication,
    requiresPrescription: true,
  },
  {
    id: 5n,
    name: "Blood Pressure Monitor",
    description:
      "Digital arm cuff with Bluetooth sync and irregular heartbeat detection.",
    price: 4999n,
    stock: 120n,
    imageUrl: "",
    category: ProductCategory.medicalSupply,
    requiresPrescription: false,
  },
  {
    id: 6n,
    name: "Omega-3 Fish Oil 1000mg",
    description:
      "Pharmaceutical-grade omega-3 for cardiovascular and brain health.",
    price: 1499n,
    stock: 950n,
    imageUrl: "",
    category: ProductCategory.vitamin,
    requiresPrescription: false,
  },
  {
    id: 7n,
    name: "Sterile Gauze Pads",
    description:
      "Individually wrapped sterile pads for wound dressing and first aid.",
    price: 450n,
    stock: 500n,
    imageUrl: "",
    category: ProductCategory.medicalSupply,
    requiresPrescription: false,
  },
  {
    id: 8n,
    name: "Metformin 500mg",
    description:
      "First-line type 2 diabetes medication for blood glucose management.",
    price: 680n,
    stock: 95n,
    imageUrl: "",
    category: ProductCategory.medication,
    requiresPrescription: true,
  },
];

// ─── Skeleton card ───────────────────────────────────────────────────────────
function ProductSkeleton() {
  return (
    <Card className="overflow-hidden border-border bg-card">
      <div className="aspect-[4/3] bg-muted animate-pulse" />
      <CardContent className="p-4 space-y-3">
        <div className="h-4 bg-muted rounded animate-pulse w-3/4" />
        <div className="h-3 bg-muted rounded animate-pulse w-1/3" />
        <div className="h-3 bg-muted rounded animate-pulse w-full" />
        <div className="h-3 bg-muted rounded animate-pulse w-2/3" />
        <div className="flex justify-between items-center pt-1">
          <div className="h-5 bg-muted rounded animate-pulse w-16" />
          <div className="h-8 bg-muted rounded animate-pulse w-24" />
        </div>
      </CardContent>
    </Card>
  );
}

// ─── Product card ────────────────────────────────────────────────────────────
function ProductCard({ product, index }: { product: Product; index: number }) {
  const navigate = useNavigate();
  const price = (Number(product.price) / 100).toFixed(2);
  const inStock = product.stock > 0n;

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.35 }}
      data-ocid={`product.item.${index + 1}`}
    >
      <Card className="group h-full flex flex-col overflow-hidden card-hover border-border bg-card">
        {/* Image */}
        <div className="relative aspect-[4/3] overflow-hidden bg-gradient-to-br from-primary/5 via-muted/40 to-secondary/5 flex items-center justify-center">
          {product.imageUrl ? (
            <img
              src={product.imageUrl}
              alt={product.name}
              className="object-cover w-full h-full group-hover:scale-105 transition-smooth"
              onError={(e) => {
                (e.target as HTMLImageElement).src =
                  "/assets/images/placeholder.svg";
              }}
            />
          ) : (
            <Package className="h-14 w-14 text-primary/20" strokeWidth={1} />
          )}
          {/* Stock indicator */}
          <span
            className={`absolute top-2 right-2 text-[10px] font-semibold px-2 py-0.5 rounded-full ${inStock ? "bg-secondary/10 text-secondary-foreground" : "bg-destructive/10 text-destructive"}`}
          >
            {inStock ? "In stock" : "Out of stock"}
          </span>
          {product.requiresPrescription && (
            <span className="absolute top-2 left-2 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-primary/90 text-primary-foreground">
              Rx Required
            </span>
          )}
        </div>

        <CardContent className="flex flex-col flex-1 gap-2.5 p-4">
          <div className="space-y-1">
            <h3 className="font-display font-semibold text-sm text-foreground leading-snug line-clamp-1">
              {product.name}
            </h3>
            <Badge
              variant="outline"
              className={`text-[10px] px-1.5 py-0 ${CATEGORY_COLOR[product.category]}`}
            >
              {CATEGORY_LABEL[product.category]}
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed flex-1">
            {product.description}
          </p>
          <div className="flex items-center justify-between gap-2 pt-1 border-t border-border/50">
            <span className="font-display font-bold text-base text-foreground">
              ${price}
            </span>
            {product.requiresPrescription ? (
              <Button
                size="sm"
                variant="outline"
                className="h-8 text-xs gap-1.5 border-primary/30 text-primary hover:bg-primary/5"
                onClick={() => navigate({ to: "/scan" })}
                data-ocid={`product.prescription_button.${index + 1}`}
              >
                <FileText className="h-3 w-3" />
                Scan Rx
              </Button>
            ) : (
              <Button
                size="sm"
                className="h-8 text-xs gap-1.5"
                disabled={!inStock}
                onClick={() => {}}
                data-ocid={`product.add_to_cart_button.${index + 1}`}
              >
                <ShoppingCart className="h-3 w-3" />
                Add to Cart
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

// ─── HomePage ────────────────────────────────────────────────────────────────
export function HomePage() {
  const navigate = useNavigate();
  const { isAuthenticated, login } = useAuth();
  const { data: backendProducts, isLoading, isError, refetch } = useProducts();
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<ProductCategory | "all">(
    "all",
  );

  const allProducts =
    backendProducts && backendProducts.length > 0
      ? backendProducts
      : SAMPLE_PRODUCTS;

  const filtered = useMemo(() => {
    return allProducts.filter((p) => {
      const q = search.toLowerCase();
      const matchSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q);
      const matchCat =
        activeCategory === "all" || p.category === activeCategory;
      return matchSearch && matchCat;
    });
  }, [allProducts, search, activeCategory]);

  return (
    <div data-ocid="home.page">
      {/* ── Hero ─────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary/8 via-card to-secondary/6 border-b border-border">
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -top-28 -left-28 h-96 w-96 rounded-full bg-primary/8 blur-3xl" />
          <div className="absolute -top-10 right-0 h-72 w-72 rounded-full bg-secondary/12 blur-3xl" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <div className="grid lg:grid-cols-2 gap-10 items-center">
            {/* Left copy */}
            <motion.div
              initial={{ opacity: 0, x: -24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.45 }}
            >
              <div className="flex items-center gap-2 mb-4">
                <Badge className="bg-secondary/15 text-secondary-foreground border border-secondary/25 gap-1.5 font-medium text-xs">
                  <Heart className="h-3 w-3 fill-current" />
                  Trusted by 50,000+ patients
                </Badge>
              </div>
              <h1 className="font-display font-bold text-4xl lg:text-5xl text-foreground leading-tight tracking-tight mb-4">
                Your Prescriptions,{" "}
                <span className="text-primary">Simplified.</span>
              </h1>
              <p className="text-lg text-muted-foreground leading-relaxed mb-8 max-w-lg">
                Scan your prescription, order medications, and get them
                delivered to your door. Fast, secure, and always FDA-approved.
              </p>
              <div className="flex flex-col sm:flex-row gap-3">
                <Button
                  size="lg"
                  className="gap-2 shadow-sm"
                  onClick={() =>
                    document
                      .getElementById("catalog")
                      ?.scrollIntoView({ behavior: "smooth" })
                  }
                  data-ocid="hero.browse_medicines_button"
                >
                  Browse Medicines
                  <ArrowRight className="h-4 w-4" />
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="gap-2 border-primary/30 text-primary hover:bg-primary/5"
                  onClick={() => navigate({ to: "/scan" })}
                  data-ocid="hero.scan_prescription_button"
                >
                  <Camera className="h-5 w-5" />
                  Scan Prescription
                </Button>
              </div>
            </motion.div>

            {/* Right: Prescription card */}
            <motion.div
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.45, delay: 0.15 }}
            >
              <Card className="border-border shadow-elevated overflow-hidden">
                <CardContent className="p-6">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="relative w-20 h-20 flex items-center justify-center shrink-0">
                      <div className="absolute inset-0 rounded-xl border-2 border-primary/40" />
                      <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-primary rounded-tl" />
                      <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-primary rounded-tr" />
                      <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-primary rounded-bl" />
                      <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-primary rounded-br" />
                      <Camera className="h-8 w-8 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-display font-semibold text-lg text-foreground">
                        Upload Prescription
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        Quick verification · Secure storage
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <Button
                      className="flex-1 gap-2"
                      onClick={() => navigate({ to: "/scan" })}
                      data-ocid="hero.upload_prescription_button"
                    >
                      <Camera className="h-4 w-4" />
                      Scan Prescription
                    </Button>
                    <Button
                      variant="outline"
                      className="flex-1 gap-2"
                      onClick={() => navigate({ to: "/orders" })}
                      data-ocid="hero.track_order_button"
                    >
                      Track Order
                    </Button>
                  </div>
                  {!isAuthenticated && (
                    <p className="text-xs text-muted-foreground text-center mt-3">
                      <button
                        type="button"
                        onClick={() => login()}
                        className="text-primary underline hover:no-underline"
                        data-ocid="hero.sign_in_link"
                      >
                        Sign in
                      </button>{" "}
                      to access your prescriptions
                    </p>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          </div>

          {/* Feature pills */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.3 }}
            className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-8"
          >
            {FEATURE_PILLS.map(({ icon: Icon, label, desc }) => (
              <div
                key={label}
                className="flex items-center gap-3 bg-card rounded-xl px-4 py-3 border border-border shadow-subtle"
              >
                <div className="shrink-0 w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Icon className="h-4 w-4 text-primary" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-foreground">
                    {label}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    {desc}
                  </p>
                </div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── Catalog ──────────────────────────────────────────────── */}
      <section
        id="catalog"
        className="py-12 bg-background"
        data-ocid="catalog.section"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-foreground">
                Browse Medications & Essentials
              </h2>
              <p className="text-sm text-muted-foreground mt-1">
                {isLoading
                  ? "Loading products…"
                  : `${filtered.length} product${filtered.length !== 1 ? "s" : ""} available`}
              </p>
            </div>
            {/* Search */}
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
              <Input
                placeholder="Search medications..."
                className="pl-9 bg-card"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                data-ocid="catalog.search_input"
              />
            </div>
          </div>

          {/* Category tabs */}
          <div
            className="flex flex-wrap gap-2 mb-8"
            data-ocid="catalog.category.tab"
          >
            {FILTER_TABS.map(({ label, value }) => (
              <button
                key={String(value)}
                type="button"
                onClick={() => setActiveCategory(value)}
                className={`px-4 py-1.5 rounded-full text-xs font-medium border transition-fast ${
                  activeCategory === value
                    ? "bg-primary text-primary-foreground border-primary shadow-subtle"
                    : "bg-card text-muted-foreground border-border hover:border-primary/40 hover:text-foreground"
                }`}
                data-ocid={`catalog.filter.${String(value)}`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Error */}
          {isError && (
            <ErrorState
              title="Couldn't load products"
              message="We had trouble fetching the catalogue. Please try again."
              onRetry={refetch}
            />
          )}

          {/* Loading skeleton */}
          {isLoading && !isError && (
            <div
              className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4"
              data-ocid="catalog.loading_state"
            >
              {Array.from({ length: 10 }, (_, i) => `skeleton-${i}`).map(
                (key) => (
                  <ProductSkeleton key={key} />
                ),
              )}
            </div>
          )}

          {/* Empty */}
          {!isLoading && !isError && filtered.length === 0 && (
            <EmptyState
              icon={Package}
              title="No products found"
              description={
                search
                  ? `No medicines match "${search}". Try a different term.`
                  : "No products available in this category."
              }
              actionLabel={
                search || activeCategory !== "all" ? "Clear filters" : undefined
              }
              onAction={() => {
                setSearch("");
                setActiveCategory("all");
              }}
            />
          )}

          {/* Grid */}
          {!isLoading && !isError && filtered.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {filtered.map((product, index) => (
                <ProductCard
                  key={product.id.toString()}
                  product={product}
                  index={index}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── Trust strip ─────────────────────────────────────────── */}
      <section className="bg-muted/40 border-t border-border py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
            {[
              { icon: ShieldCheck, value: "50K+", label: "Happy Patients" },
              {
                icon: Stethoscope,
                value: "10K+",
                label: "Prescriptions Filled",
              },
              { icon: Activity, value: "24/7", label: "Pharmacist Support" },
              { icon: Truck, value: "99.9%", label: "On-Time Delivery" },
            ].map(({ icon: Icon, value, label }, i) => (
              <motion.div
                key={label}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: i * 0.07 }}
                className="flex flex-col items-center gap-2"
              >
                <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Icon className="h-5 w-5 text-primary" />
                </div>
                <p className="font-display font-bold text-2xl text-primary">
                  {value}
                </p>
                <p className="text-sm text-muted-foreground">{label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
