// ─────────────────────────────────────────────────────────────────────────────
// Auth Tests — Phase 2
// Covers: authStore, authApi, useAuth hook
// ─────────────────────────────────────────────────────────────────────────────

// ── 1. authStore ──────────────────────────────────────────────────────────────
import { act, renderHook } from "@testing-library/react";
import { useAuthStore } from "@/store/authStore";
import * as authApi from "@/lib/authApi";
import { User } from "@/types/auth";

const mockUser: User = {
  _id: "user-123",
  name: "Ahmed Sayed",
  email: "ahmed@example.com",
  phone: "01012345678",
  photo: "https://example.com/photo.jpg",
  role: "user",
  createdAt: "2024-01-01T00:00:00.000Z",
  updatedAt: "2024-01-01T00:00:00.000Z",
};

describe("authStore", () => {
  beforeEach(() => {
    // Reset store and localStorage between tests
    const { result } = renderHook(() => useAuthStore());
    act(() => result.current.clearCredentials());
    localStorage.clear();
  });

  it("starts unauthenticated with no user or token", () => {
    const { result } = renderHook(() => useAuthStore());
    expect(result.current.user).toBeNull();
    expect(result.current.token).toBeNull();
    expect(result.current.isAuthenticated).toBe(false);
  });

  it("setCredentials stores user, token, and sets isAuthenticated true", () => {
    const { result } = renderHook(() => useAuthStore());

    act(() => result.current.setCredentials(mockUser, "fake-jwt-token"));

    expect(result.current.user).toEqual(mockUser);
    expect(result.current.token).toBe("fake-jwt-token");
    expect(result.current.isAuthenticated).toBe(true);
  });

  it("setCredentials also writes token to localStorage", () => {
    const { result } = renderHook(() => useAuthStore());
    act(() => result.current.setCredentials(mockUser, "fake-jwt-token"));
    expect(localStorage.getItem("token")).toBe("fake-jwt-token");
  });

  it("clearCredentials resets state and removes token from localStorage", () => {
    const { result } = renderHook(() => useAuthStore());

    act(() => result.current.setCredentials(mockUser, "fake-jwt-token"));
    act(() => result.current.clearCredentials());

    expect(result.current.user).toBeNull();
    expect(result.current.token).toBeNull();
    expect(result.current.isAuthenticated).toBe(false);
    expect(localStorage.getItem("token")).toBeNull();
  });
});

// ── 2. authApi ────────────────────────────────────────────────────────────────
import axios from "axios";

jest.mock("axios");
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe("authApi.login", () => {
  it("calls the correct endpoint and returns user + token", async () => {
    const mockResponse = {
      data: { message: "success", user: mockUser, token: "jwt-abc" },
    };
    mockedAxios.post.mockResolvedValueOnce(mockResponse);

    const result = await authApi.login({
      email: "ahmed@example.com",
      password: "Test1234",
    });

    expect(mockedAxios.post).toHaveBeenCalledWith(
      "/api/v1/auth/signin",
      expect.objectContaining({ email: "ahmed@example.com" })
    );
    expect(result.token).toBe("jwt-abc");
    expect(result.user.name).toBe("Ahmed Sayed");
  });

  it("throws when credentials are wrong", async () => {
    mockedAxios.post.mockRejectedValueOnce({
      response: { status: 401, data: { message: "Incorrect email or password" } },
    });

    await expect(
      authApi.login({ email: "wrong@example.com", password: "badpass" })
    ).rejects.toMatchObject({
      response: { data: { message: "Incorrect email or password" } },
    });
  });
});

describe("authApi.register", () => {
  it("calls signup endpoint with correct payload", async () => {
    const mockResponse = {
      data: { message: "success", user: mockUser, token: "jwt-xyz" },
    };
    mockedAxios.post.mockResolvedValueOnce(mockResponse);

    const result = await authApi.register({
      name: "Ahmed Sayed",
      email: "ahmed@example.com",
      password: "Test1234",
      rePassword: "Test1234",
      phone: "01012345678",
    });

    expect(mockedAxios.post).toHaveBeenCalledWith(
      "/api/v1/auth/signup",
      expect.objectContaining({ name: "Ahmed Sayed" })
    );
    expect(result.token).toBe("jwt-xyz");
  });
});

describe("authApi.logout", () => {
  it("removes token and user from localStorage", () => {
    localStorage.setItem("token", "fake-token");
    localStorage.setItem("user", JSON.stringify(mockUser));

    authApi.logout();

    expect(localStorage.getItem("token")).toBeNull();
    expect(localStorage.getItem("user")).toBeNull();
  });
});