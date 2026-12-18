import { create } from "zustand";
import { persist } from "zustand/middleware";
import { z } from "zod";
import { UserSchema, type User } from "./api";

const persistedAuthSchema = z.object({
  user: UserSchema.nullable(),
});

type AuthStore = {
  user: User | null;
  login: (user: User) => void;
  logout: () => void;
};

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      user: null,
      login: (user) => set({ user }),
      logout: () => set({ user: null }),
    }),
    {
      name: "mediatheque-auth",
      partialize: (state) => ({ user: state.user }),
      merge: (persistedState, currentState) => {
        const parsed = persistedAuthSchema.safeParse(persistedState);
        return parsed.success
          ? { ...currentState, user: parsed.data.user }
          : currentState;
      },
    },
  ),
);

export function useCurrentUser(): User {
  const user = useAuthStore((state) => state.user);
  if (!user) throw new Error("Utilisateur non connecté.");
  return user;
}
