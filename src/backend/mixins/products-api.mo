import Map "mo:core/Map";
import Set "mo:core/Set";
import Runtime "mo:core/Runtime";
import Common "../types/common";
import ProductTypes "../types/products";
import AdminLib "../lib/admin";
import ProductsLib "../lib/products";

mixin (
  products : Map.Map<Common.ProductId, ProductTypes.Product>,
  nextProductId : { var value : Common.ProductId },
  admins : Set.Set<Principal>,
) {
  public query func listProducts() : async [ProductTypes.Product] {
    ProductsLib.listProducts(products);
  };

  public query func getProduct(id : Common.ProductId) : async ?ProductTypes.Product {
    ProductsLib.getProduct(products, id);
  };

  public shared ({ caller }) func addProduct(
    name : Text,
    category : ProductTypes.ProductCategory,
    description : Text,
    price : Nat,
    stock : Nat,
    imageUrl : Text,
    requiresPrescription : Bool,
  ) : async ProductTypes.Product {
    if (not AdminLib.isAdmin(admins, caller)) {
      Runtime.trap("Unauthorized: caller is not an admin");
    };
    ProductsLib.addProduct(products, nextProductId, name, category, description, price, stock, imageUrl, requiresPrescription);
  };

  public shared ({ caller }) func updateProduct(
    id : Common.ProductId,
    name : Text,
    category : ProductTypes.ProductCategory,
    description : Text,
    price : Nat,
    stock : Nat,
    imageUrl : Text,
    requiresPrescription : Bool,
  ) : async ?ProductTypes.Product {
    if (not AdminLib.isAdmin(admins, caller)) {
      Runtime.trap("Unauthorized: caller is not an admin");
    };
    ProductsLib.updateProduct(products, id, name, category, description, price, stock, imageUrl, requiresPrescription);
  };

  public shared ({ caller }) func deleteProduct(id : Common.ProductId) : async Bool {
    if (not AdminLib.isAdmin(admins, caller)) {
      Runtime.trap("Unauthorized: caller is not an admin");
    };
    ProductsLib.deleteProduct(products, id);
  };
};
