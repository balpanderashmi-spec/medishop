import Map "mo:core/Map";
import Common "../types/common";
import ProductTypes "../types/products";

module {
  public type Product = ProductTypes.Product;
  public type ProductCategory = ProductTypes.ProductCategory;

  public func listProducts(products : Map.Map<Common.ProductId, Product>) : [Product] {
    products.values().toArray();
  };

  public func getProduct(products : Map.Map<Common.ProductId, Product>, id : Common.ProductId) : ?Product {
    products.get(id);
  };

  public func addProduct(
    products : Map.Map<Common.ProductId, Product>,
    nextId : { var value : Common.ProductId },
    name : Text,
    category : ProductCategory,
    description : Text,
    price : Nat,
    stock : Nat,
    imageUrl : Text,
    requiresPrescription : Bool,
  ) : Product {
    let id = nextId.value;
    nextId.value += 1;
    let product : Product = {
      id;
      name;
      category;
      description;
      price;
      stock;
      imageUrl;
      requiresPrescription;
    };
    products.add(id, product);
    product;
  };

  public func updateProduct(
    products : Map.Map<Common.ProductId, Product>,
    id : Common.ProductId,
    name : Text,
    category : ProductCategory,
    description : Text,
    price : Nat,
    stock : Nat,
    imageUrl : Text,
    requiresPrescription : Bool,
  ) : ?Product {
    switch (products.get(id)) {
      case null null;
      case (?existing) {
        let updated : Product = {
          existing with
          name;
          category;
          description;
          price;
          stock;
          imageUrl;
          requiresPrescription;
        };
        products.add(id, updated);
        ?updated;
      };
    };
  };

  public func deleteProduct(products : Map.Map<Common.ProductId, Product>, id : Common.ProductId) : Bool {
    switch (products.get(id)) {
      case null false;
      case (?_) {
        products.remove(id);
        true;
      };
    };
  };
};
