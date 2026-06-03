import axiosInstance from "@/lib/axios";
import {
  AuthResponse,
  LoginPayload,
  RegisterPayload,
} from "@/types/auth";

/**
 * POST /api/v1/auth/signup
 * Registers a new user and returns a token on success.
 */
export async function register(payload: RegisterPayload): Promise<AuthResponse> {
  const { data } = await axiosInstance.post<AuthResponse>(
    "/api/v1/auth/signup",
    payload
  );
  return data;
}

/**
 * POST /api/v1/auth/signin
 * Authenticates an existing user and returns a token.
 */
export async function login(payload: LoginPayload): Promise<AuthResponse> {
  const { data } = await axiosInstance.post<AuthResponse>(
    "/api/v1/auth/signin",
    payload
  );
  return data;
}

/**
 * Client-side logout — clears local storage.
 * The Route API has no dedicated logout endpoint.
 */
export function logout(): void {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  localStorage.removeItem("auth-storage");
  localStorage.removeItem("wishlist-storage");
}