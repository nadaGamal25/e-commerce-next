import { useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";

import { login, register, logout } from "@/lib/authApi";
import { useAuthStore } from "@/store/authStore";
import { LoginPayload, RegisterPayload, ApiError } from "@/types/auth";
import { AxiosError } from "axios";
import Cookies  from "js-cookie";

export function useAuth() {
  const router = useRouter();
  const { setCredentials, clearCredentials, user, isAuthenticated } =
    useAuthStore();
  const [error, setError] = useState<string | null>(null);

  // ── Login mutation ─────────────────────────────────────────────────────
  const loginMutation = useMutation({
    mutationFn: (payload: LoginPayload) => login(payload),
    onSuccess: (data) => {
      setError(null);
      setCredentials(data.user, data.token);
      // Write token to cookie so Next.js middleware can read it
      Cookies.set("token", data.token, { expires: 7, secure: true });
      router.push("/");
    },
    onError: (err: AxiosError<ApiError>) => {
      setError(err.response?.data?.message || "Login failed. Please try again.");
    },
  });

  // ── Register mutation ──────────────────────────────────────────────────
  const registerMutation = useMutation({
    mutationFn: (payload: RegisterPayload) => register(payload),
    onSuccess: (data) => {
      setError(null);
      setCredentials(data.user, data.token);
      Cookies.set("token", data.token, { expires: 7, secure: true });
      router.push("/");
    },
    onError: (err: AxiosError<ApiError>) => {
      setError(
        err.response?.data?.message || "Registration failed. Please try again."
      );
    },
  });

  // ── Logout ─────────────────────────────────────────────────────────────
  const handleLogout = () => {
    logout(); 
    clearCredentials();
    Cookies.remove("token");
    router.push("/login");
  };

  return {
    user,
    isAuthenticated,
    error,
    setError,

    login: loginMutation.mutate,
    isLoginLoading: loginMutation.isPending,

    register: registerMutation.mutate,
    isRegisterLoading: registerMutation.isPending,

    logout: handleLogout,
  };
}