import Map "mo:core/Map";
import Set "mo:core/Set";
import Runtime "mo:core/Runtime";
import Common "../types/common";
import OrderTypes "../types/orders";
import ProductTypes "../types/products";
import AdminLib "../lib/admin";
import OrdersLib "../lib/orders";

mixin (
  orders : Map.Map<Common.OrderId, OrderTypes.Order>,
  products : Map.Map<Common.ProductId, ProductTypes.Product>,
  nextOrderId : { var value : Common.OrderId },
  admins : Set.Set<Principal>,
) {
  public shared ({ caller }) func createOrder(
    items : [OrderTypes.CreateOrderItem],
    prescriptionId : ?Common.PrescriptionId,
  ) : async OrderTypes.Order {
    OrdersLib.createOrder(orders, products, nextOrderId, caller, items, prescriptionId);
  };

  public query ({ caller }) func getMyOrders() : async [OrderTypes.Order] {
    OrdersLib.listPatientOrders(orders, caller);
  };

  public query ({ caller }) func getOrder(id : Common.OrderId) : async ?OrderTypes.Order {
    switch (OrdersLib.getOrder(orders, id)) {
      case null null;
      case (?o) {
        if (Principal.equal(o.patientId, caller) or AdminLib.isAdmin(admins, caller)) {
          ?o;
        } else {
          null;
        };
      };
    };
  };

  public query ({ caller }) func listAllOrders() : async [OrderTypes.Order] {
    if (not AdminLib.isAdmin(admins, caller)) {
      Runtime.trap("Unauthorized: caller is not an admin");
    };
    OrdersLib.listAllOrders(orders);
  };

  public shared ({ caller }) func updateOrderStatus(
    id : Common.OrderId,
    status : OrderTypes.OrderStatus,
  ) : async ?OrderTypes.Order {
    if (not AdminLib.isAdmin(admins, caller)) {
      Runtime.trap("Unauthorized: caller is not an admin");
    };
    OrdersLib.updateOrderStatus(orders, id, status);
  };
};
