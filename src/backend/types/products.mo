import Common "common";

module {
  public type ProductCategory = {
    #medication;
    #vitamin;
    #medicalSupply;
    #other;
  };

  public type Product = {
    id : Common.ProductId;
    name : Text;
    category : ProductCategory;
    description : Text;
    price : Nat;
    stock : Nat;
    imageUrl : Text;
    requiresPrescription : Bool;
  };
};
