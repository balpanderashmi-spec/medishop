import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createActor } from "../backend";
import type { Product, ProductCategory, ProductId } from "../types";

export function useProducts() {
  const { actor, isFetching } = useActor(createActor);

  return useQuery<Product[]>({
    queryKey: ["products"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listProducts();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useProduct(id: ProductId) {
  const { actor, isFetching } = useActor(createActor);

  return useQuery<Product | null>({
    queryKey: ["product", id.toString()],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getProduct(id);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddProduct() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      name: string;
      category: ProductCategory;
      description: string;
      price: bigint;
      stock: bigint;
      imageUrl: string;
      requiresPrescription: boolean;
    }) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.addProduct(
        data.name,
        data.category,
        data.description,
        data.price,
        data.stock,
        data.imageUrl,
        data.requiresPrescription,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
    },
  });
}

export function useUpdateProduct() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      id: ProductId;
      name: string;
      category: ProductCategory;
      description: string;
      price: bigint;
      stock: bigint;
      imageUrl: string;
      requiresPrescription: boolean;
    }) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.updateProduct(
        data.id,
        data.name,
        data.category,
        data.description,
        data.price,
        data.stock,
        data.imageUrl,
        data.requiresPrescription,
      );
    },
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({
        queryKey: ["product", vars.id.toString()],
      });
    },
  });
}

export function useDeleteProduct() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: ProductId) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.deleteProduct(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
    },
  });
}
