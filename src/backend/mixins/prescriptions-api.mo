import Map "mo:core/Map";
import Set "mo:core/Set";
import Runtime "mo:core/Runtime";
import Common "../types/common";
import PrescriptionTypes "../types/prescriptions";
import AdminLib "../lib/admin";
import PrescriptionsLib "../lib/prescriptions";

mixin (
  prescriptions : Map.Map<Common.PrescriptionId, PrescriptionTypes.Prescription>,
  nextPrescriptionId : { var value : Common.PrescriptionId },
  admins : Set.Set<Principal>,
) {
  public shared ({ caller }) func submitPrescription(imageData : Blob, notes : Text) : async PrescriptionTypes.Prescription {
    PrescriptionsLib.submitPrescription(prescriptions, nextPrescriptionId, caller, imageData, notes);
  };

  public query ({ caller }) func getMyPrescriptions() : async [PrescriptionTypes.Prescription] {
    PrescriptionsLib.listPatientPrescriptions(prescriptions, caller);
  };

  public query ({ caller }) func getPrescription(id : Common.PrescriptionId) : async ?PrescriptionTypes.Prescription {
    switch (PrescriptionsLib.getPrescription(prescriptions, id)) {
      case null null;
      case (?p) {
        // Allow patient to see their own prescription or admin to see any
        if (Principal.equal(p.patientId, caller) or AdminLib.isAdmin(admins, caller)) {
          ?p;
        } else {
          null;
        };
      };
    };
  };

  public query ({ caller }) func listAllPrescriptions() : async [PrescriptionTypes.Prescription] {
    if (not AdminLib.isAdmin(admins, caller)) {
      Runtime.trap("Unauthorized: caller is not an admin");
    };
    PrescriptionsLib.listAllPrescriptions(prescriptions);
  };

  public shared ({ caller }) func updatePrescriptionStatus(
    id : Common.PrescriptionId,
    status : PrescriptionTypes.PrescriptionStatus,
  ) : async ?PrescriptionTypes.Prescription {
    if (not AdminLib.isAdmin(admins, caller)) {
      Runtime.trap("Unauthorized: caller is not an admin");
    };
    PrescriptionsLib.updatePrescriptionStatus(prescriptions, id, status, caller);
  };
};
