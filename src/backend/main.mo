import Map "mo:core/Map";
import Set "mo:core/Set";
import Common "types/common";
import ProductTypes "types/products";
import PrescriptionTypes "types/prescriptions";
import OrderTypes "types/orders";
import ProductsLib "lib/products";
import AdminApi "mixins/admin-api";
import ProductsApi "mixins/products-api";
import PrescriptionsApi "mixins/prescriptions-api";
import OrdersApi "mixins/orders-api";

actor {
  let admins = Set.empty<Principal>();
  let products = Map.empty<Common.ProductId, ProductTypes.Product>();
  let nextProductId : { var value : Common.ProductId } = { var value = 1 };
  let prescriptions = Map.empty<Common.PrescriptionId, PrescriptionTypes.Prescription>();
  let nextPrescriptionId : { var value : Common.PrescriptionId } = { var value = 1 };
  let orders = Map.empty<Common.OrderId, OrderTypes.Order>();
  let nextOrderId : { var value : Common.OrderId } = { var value = 1 };
  var initialized : Bool = false;

  func seedProducts() {
    ignore ProductsLib.addProduct(products, nextProductId, "Vitamin C 1000mg", #vitamin, "High-dose Vitamin C supplement for immune support. 60 tablets per bottle.", 1200, 100, "", false);
    ignore ProductsLib.addProduct(products, nextProductId, "Ibuprofen 400mg", #medication, "Pain reliever and anti-inflammatory. 24 tablets per pack. Use as directed.", 850, 200, "", false);
    ignore ProductsLib.addProduct(products, nextProductId, "Blood Pressure Monitor", #medicalSupply, "Digital upper arm blood pressure monitor with large display and memory storage.", 15000, 25, "", false);
    ignore ProductsLib.addProduct(products, nextProductId, "Amoxicillin 500mg", #medication, "Antibiotic for bacterial infections. 21 capsules. Prescription required.", 2200, 50, "", true);
    ignore ProductsLib.addProduct(products, nextProductId, "Vitamin D3 2000IU", #vitamin, "Vitamin D3 supplement for bone health and immunity. 90 softgels.", 1500, 80, "", false);
    ignore ProductsLib.addProduct(products, nextProductId, "Paracetamol 500mg", #medication, "Fast-acting pain and fever relief. 16 tablets per pack.", 450, 300, "", false);
    ignore ProductsLib.addProduct(products, nextProductId, "Digital Thermometer", #medicalSupply, "Fast and accurate digital thermometer. Fever alert with memory recall.", 2500, 60, "", false);
    ignore ProductsLib.addProduct(products, nextProductId, "Omega-3 Fish Oil", #vitamin, "Pure omega-3 fatty acids for heart and brain health. 60 softgels.", 1800, 90, "", false);
    ignore ProductsLib.addProduct(products, nextProductId, "Metformin 500mg", #medication, "Oral diabetes medicine for type 2 diabetes. Prescription required.", 1800, 40, "", true);
    ignore ProductsLib.addProduct(products, nextProductId, "First Aid Kit", #medicalSupply, "Complete first aid kit with bandages, antiseptic, and essential supplies.", 3500, 30, "", false);
  };

  /// Called once after deployment to register the deployer as admin and seed sample data.
  public shared ({ caller }) func initialize() : async () {
    if (initialized) return;
    initialized := true;
    admins.add(caller);
    seedProducts();
  };

  /// Admin dashboard statistics.
  public query func getAdminStats() : async { totalProducts : Nat; pendingPrescriptions : Nat; totalOrders : Nat } {
    let totalProducts = products.size();
    let totalOrders = orders.size();
    let pendingCount = prescriptions.values().filter(func(p : PrescriptionTypes.Prescription) : Bool {
      switch (p.status) { case (#pending) true; case _ false }
    }).size();
    { totalProducts; pendingPrescriptions = pendingCount; totalOrders };
  };

  include AdminApi(admins);
  include ProductsApi(products, nextProductId, admins);
  include PrescriptionsApi(prescriptions, nextPrescriptionId, admins);
  include OrdersApi(orders, products, nextOrderId, admins);
};
