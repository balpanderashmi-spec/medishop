import Common "common";

module {
  public type OrderStatus = {
    #pending;
    #processing;
    #ready;
    #completed;
  };

  public type OrderItem = {
    productId : Common.ProductId;
    quantity : Nat;
    unitPrice : Nat;
  };

  public type CreateOrderItem = {
    productId : Common.ProductId;
    quantity : Nat;
  };

  public type Order = {
    id : Common.OrderId;
    patientId : Principal;
    items : [OrderItem];
    totalAmount : Nat;
    status : OrderStatus;
    prescriptionId : ?Common.PrescriptionId;
    createdAt : Common.Timestamp;
  };
};
