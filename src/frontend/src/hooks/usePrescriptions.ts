import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createActor } from "../backend";
import type {
  Prescription,
  PrescriptionId,
  PrescriptionStatus,
} from "../types";

export function useMyPrescriptions() {
  const { actor, isFetching } = useActor(createActor);

  return useQuery<Prescription[]>({
    queryKey: ["myPrescriptions"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMyPrescriptions();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAllPrescriptions() {
  const { actor, isFetching } = useActor(createActor);

  return useQuery<Prescription[]>({
    queryKey: ["allPrescriptions"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listAllPrescriptions();
    },
    enabled: !!actor && !isFetching,
  });
}

export function usePrescription(id: PrescriptionId) {
  const { actor, isFetching } = useActor(createActor);

  return useQuery<Prescription | null>({
    queryKey: ["prescription", id.toString()],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getPrescription(id);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSubmitPrescription() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: { imageData: Uint8Array; notes: string }) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.submitPrescription(data.imageData, data.notes);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myPrescriptions"] });
      queryClient.invalidateQueries({ queryKey: ["allPrescriptions"] });
    },
  });
}

export function useUpdatePrescriptionStatus() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      id: PrescriptionId;
      status: PrescriptionStatus;
    }) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.updatePrescriptionStatus(data.id, data.status);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["allPrescriptions"] });
      queryClient.invalidateQueries({ queryKey: ["myPrescriptions"] });
    },
  });
}
