import { useAuthActions } from "@convex-dev/auth/react";
import { useConvexAuth, useQuery } from "convex/react";
import { api } from "./api";

/**
 * The signed-in state of the app: current user plus sign-in and sign-out actions.
 * Account data lives in the Convex backend.
 */
export function useAuth() {
  const { isLoading, isAuthenticated } = useConvexAuth();
  const user = useQuery(api.users.currentUser);
  const { signIn, signOut } = useAuthActions();
  return { isLoading: isLoading || user === undefined, isAuthenticated, user, signIn, signOut };
}
