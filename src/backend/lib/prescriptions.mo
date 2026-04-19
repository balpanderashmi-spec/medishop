import Map "mo:core/Map";
import Time "mo:core/Time";
import Common "../types/common";
import PrescriptionTypes "../types/prescriptions";

module {
  public type Prescription = PrescriptionTypes.Prescription;
  public type PrescriptionStatus = PrescriptionTypes.PrescriptionStatus;

  public func submitPrescription(
    prescriptions : Map.Map<Common.PrescriptionId, Prescription>,
    nextId : { var value : Common.PrescriptionId },
    patientId : Principal,
    imageData : Blob,
    notes : Text,
  ) : Prescription {
    let id = nextId.value;
    nextId.value += 1;
    let prescription : Prescription = {
      id;
      patientId;
      imageData;
      notes;
      status = #pending;
      submittedAt = Time.now();
      reviewedAt = null;
      reviewedBy = null;
    };
    prescriptions.add(id, prescription);
    prescription;
  };

  public func getPrescription(
    prescriptions : Map.Map<Common.PrescriptionId, Prescription>,
    id : Common.PrescriptionId,
  ) : ?Prescription {
    prescriptions.get(id);
  };

  public func listAllPrescriptions(prescriptions : Map.Map<Common.PrescriptionId, Prescription>) : [Prescription] {
    prescriptions.values().toArray();
  };

  public func listPatientPrescriptions(
    prescriptions : Map.Map<Common.PrescriptionId, Prescription>,
    patientId : Principal,
  ) : [Prescription] {
    prescriptions.values().filter(func(p : Prescription) : Bool {
      Principal.equal(p.patientId, patientId)
    }).toArray();
  };

  public func updatePrescriptionStatus(
    prescriptions : Map.Map<Common.PrescriptionId, Prescription>,
    id : Common.PrescriptionId,
    status : PrescriptionStatus,
    reviewedBy : Principal,
  ) : ?Prescription {
    switch (prescriptions.get(id)) {
      case null null;
      case (?existing) {
        let updated : Prescription = {
          existing with
          status;
          reviewedAt = ?Time.now();
          reviewedBy = ?reviewedBy;
        };
        prescriptions.add(id, updated);
        ?updated;
      };
    };
  };
};
