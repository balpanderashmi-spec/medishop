import Set "mo:core/Set";
import AdminLib "../lib/admin";

mixin (admins : Set.Set<Principal>) {
  public query func listAdmins() : async [Principal] {
    AdminLib.listAdmins(admins);
  };

  public shared ({ caller }) func addAdmin(newAdmin : Principal) : async () {
    AdminLib.addAdmin(admins, caller, newAdmin);
  };

  public shared ({ caller }) func removeAdmin(adminToRemove : Principal) : async () {
    AdminLib.removeAdmin(admins, caller, adminToRemove);
  };

  public query ({ caller }) func isAdmin() : async Bool {
    AdminLib.isAdmin(admins, caller);
  };
};
