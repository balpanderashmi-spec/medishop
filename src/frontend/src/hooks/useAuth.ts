import { useActor, useInternetIdentity } from "@caffeineai/core-infrastructure";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createActor } from "../backend";

export function useAuth() {
  const { identity, loginStatus, isAuthenticated, login, clear } =
    useInternetIdentity();
  const { actor, isFetching } = useActor(createActor);
  const queryClient = useQueryClient();

  const isInitializing = loginStatus === "initializing";
  const isLoggingIn = loginStatus === "logging-in";

  const { data: isAdmin = false } = useQuery({
    queryKey: ["isAdmin", identity?.getPrincipal().toString()],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isAdmin();
    },
    enabled: !!actor && !isFetching && isAuthenticated,
  });

  const principal = identity?.getPrincipal();

  const logout = () => {
    clear();
    queryClient.clear();
  };

  return {
    identity,
    principal,
    isAuthenticated,
    isAdmin,
    isInitializing,
    isLoggingIn,
    loginStatus,
    login,
    logout,
  };
}
