import Set "mo:core/Set";
import Runtime "mo:core/Runtime";

module {
  public func isAdmin(admins : Set.Set<Principal>, caller : Principal) : Bool {
    admins.contains(Principal.compare, caller);
  };

  public func addAdmin(admins : Set.Set<Principal>, caller : Principal, newAdmin : Principal) {
    if (not admins.contains(Principal.compare, caller)) {
      Runtime.trap("Unauthorized: caller is not an admin");
    };
    admins.add(Principal.compare, newAdmin);
  };

  public func removeAdmin(admins : Set.Set<Principal>, caller : Principal, adminToRemove : Principal) {
    if (not admins.contains(Principal.compare, caller)) {
      Runtime.trap("Unauthorized: caller is not an admin");
    };
    admins.remove(Principal.compare, adminToRemove);
  };

  public func listAdmins(admins : Set.Set<Principal>) : [Principal] {
    admins.toArray();
  };
};
