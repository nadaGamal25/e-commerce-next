import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { User } from "@/types/auth";

interface AuthStore {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;

  // Actions
  setCredentials: (user: User, token: string) => void;
  clearCredentials: () => void;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,

      setCredentials: (user, token) => {
        // Also write to localStorage so the Axios interceptor can read it
        localStorage.setItem("token", token);
        localStorage.setItem("user", JSON.stringify(user));

        set({ user, token, isAuthenticated: true });
      },

      clearCredentials: () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        set({ user: null, token: null, isAuthenticated: false });
      },
    }),
    {
      name: "auth-storage",           // key in localStorage
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({       // only persist these fields
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);