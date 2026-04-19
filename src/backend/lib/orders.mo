import Map "mo:core/Map";
import Time "mo:core/Time";
import Common "../types/common";
import OrderTypes "../types/orders";
import ProductTypes "../types/products";

module {
  public type Order = OrderTypes.Order;
  public type OrderItem = OrderTypes.OrderItem;
  public type OrderStatus = OrderTypes.OrderStatus;
  public type CreateOrderItem = OrderTypes.CreateOrderItem;

  public func createOrder(
    orders : Map.Map<Common.OrderId, Order>,
    products : Map.Map<Common.ProductId, ProductTypes.Product>,
    nextId : { var value : Common.OrderId },
    patientId : Principal,
    items : [CreateOrderItem],
    prescriptionId : ?Common.PrescriptionId,
  ) : Order {
    let id = nextId.value;
    nextId.value += 1;
    var totalAmount : Nat = 0;
    let orderItems : [OrderItem] = items.map<CreateOrderItem, OrderItem>(
      func(item) {
        let unitPrice = switch (products.get(item.productId)) {
          case (?p) p.price;
          case null 0;
        };
        totalAmount += unitPrice * item.quantity;
        { productId = item.productId; quantity = item.quantity; unitPrice };
      }
    );
    let order : Order = {
      id;
      patientId;
      items = orderItems;
      totalAmount;
      status = #pending;
      prescriptionId;
      createdAt = Time.now();
    };
    orders.add(id, order);
    order;
  };

  public func getOrder(orders : Map.Map<Common.OrderId, Order>, id : Common.OrderId) : ?Order {
    orders.get(id);
  };

  public func listPatientOrders(
    orders : Map.Map<Common.OrderId, Order>,
    patientId : Principal,
  ) : [Order] {
    orders.values().filter(func(o : Order) : Bool {
      Principal.equal(o.patientId, patientId)
    }).toArray();
  };

  public func listAllOrders(orders : Map.Map<Common.OrderId, Order>) : [Order] {
    orders.values().toArray();
  };

  public func updateOrderStatus(
    orders : Map.Map<Common.OrderId, Order>,
    id : Common.OrderId,
    status : OrderStatus,
  ) : ?Order {
    switch (orders.get(id)) {
      case null null;
      case (?existing) {
        let updated : Order = { existing with status };
        orders.add(id, updated);
        ?updated;
      };
    };
  };
};
