import Common "common";

module {
  public type PrescriptionStatus = {
    #pending;
    #approved;
    #rejected;
  };

  public type Prescription = {
    id : Common.PrescriptionId;
    patientId : Principal;
    imageData : Blob;
    notes : Text;
    status : PrescriptionStatus;
    submittedAt : Common.Timestamp;
    reviewedAt : ?Common.Timestamp;
    reviewedBy : ?Principal;
  };
};
