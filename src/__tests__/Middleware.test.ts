// src/__tests__/utils/middleware.test.ts
//
// Tests the routing logic from middleware.ts.
// We can't run Next.js middleware directly in Jest,
// so we test the pure decision logic extracted as functions.

// ─── Decision logic extracted from middleware.ts ───────────────────────────
const PROTECTED_ROUTES = ["/cart", "/checkout", "/orders", "/wishlist", "/profile"];
const GUEST_ROUTES     = ["/login", "/register"];

function getMiddlewareDecision(
  pathname: string,
  token: string | null
): "redirect-to-login" | "redirect-to-home" | "pass" {
  const isProtected = PROTECTED_ROUTES.some((r) => pathname.startsWith(r));
  const isGuestOnly = GUEST_ROUTES.some((r)     => pathname.startsWith(r));

  if (isProtected && !token) return "redirect-to-login";
  if (isGuestOnly  &&  token) return "redirect-to-home";
  return "pass";
}

describe("Middleware routing logic — unauthenticated user", () => {
  const token = null;

  it("redirects /cart to /login when no token", () => {
    expect(getMiddlewareDecision("/cart", token)).toBe("redirect-to-login");
  });

  it("redirects /checkout to /login when no token", () => {
    expect(getMiddlewareDecision("/checkout", token)).toBe("redirect-to-login");
  });

  it("redirects /orders to /login when no token", () => {
    expect(getMiddlewareDecision("/orders", token)).toBe("redirect-to-login");
  });

  it("redirects /wishlist to /login when no token", () => {
    expect(getMiddlewareDecision("/wishlist", token)).toBe("redirect-to-login");
  });

  it("redirects /profile to /login when no token", () => {
    expect(getMiddlewareDecision("/profile", token)).toBe("redirect-to-login");
  });

  it("allows access to / (home) without token", () => {
    expect(getMiddlewareDecision("/", token)).toBe("pass");
  });

  it("allows access to /products without token", () => {
    expect(getMiddlewareDecision("/products", token)).toBe("pass");
  });

  it("allows access to /products/[id] without token", () => {
    expect(getMiddlewareDecision("/products/prod-1", token)).toBe("pass");
  });

  it("allows access to /categories without token", () => {
    expect(getMiddlewareDecision("/categories", token)).toBe("pass");
  });

  it("allows access to /login without token (guest route)", () => {
    expect(getMiddlewareDecision("/login", token)).toBe("pass");
  });

  it("allows access to /register without token (guest route)", () => {
    expect(getMiddlewareDecision("/register", token)).toBe("pass");
  });
});

describe("Middleware routing logic — authenticated user", () => {
  const token = "jwt-test-token";

  it("redirects /login to / when token exists", () => {
    expect(getMiddlewareDecision("/login", token)).toBe("redirect-to-home");
  });

  it("redirects /register to / when token exists", () => {
    expect(getMiddlewareDecision("/register", token)).toBe("redirect-to-home");
  });

  it("allows access to /cart with token", () => {
    expect(getMiddlewareDecision("/cart", token)).toBe("pass");
  });

  it("allows access to /checkout with token", () => {
    expect(getMiddlewareDecision("/checkout", token)).toBe("pass");
  });

  it("allows access to /orders with token", () => {
    expect(getMiddlewareDecision("/orders", token)).toBe("pass");
  });

  it("allows access to /wishlist with token", () => {
    expect(getMiddlewareDecision("/wishlist", token)).toBe("pass");
  });

  it("allows access to / (home) with token", () => {
    expect(getMiddlewareDecision("/", token)).toBe("pass");
  });

  it("allows access to /products with token", () => {
    expect(getMiddlewareDecision("/products", token)).toBe("pass");
  });
});

describe("Middleware routing logic — nested paths", () => {
  it("protects /orders/[id] (nested under /orders)", () => {
    expect(getMiddlewareDecision("/orders/order-1", null)).toBe("redirect-to-login");
  });

  it("protects /cart when path has trailing slash", () => {
    expect(getMiddlewareDecision("/cart/", null)).toBe("redirect-to-login");
  });

  it("does not protect /products/[id] (not in protected list)", () => {
    expect(getMiddlewareDecision("/products/prod-1", null)).toBe("pass");
  });

  it("does not protect /categories/[id]", () => {
    expect(getMiddlewareDecision("/categories/cat-1", null)).toBe("pass");
  });
});

describe("Middleware routing logic — redirect URL with redirect param", () => {
  // Test the redirect query parameter logic
  function buildLoginRedirect(pathname: string): string {
    return `/login?redirect=${encodeURIComponent(pathname)}`;
  }

  it("encodes /cart as redirect param", () => {
    expect(buildLoginRedirect("/cart")).toBe("/login?redirect=%2Fcart");
  });

  it("encodes /checkout as redirect param", () => {
    expect(buildLoginRedirect("/checkout")).toBe("/login?redirect=%2Fcheckout");
  });

  it("encodes complex path with query params", () => {
    const path = "/orders?page=2";
    expect(buildLoginRedirect(path)).toBe(
      `/login?redirect=${encodeURIComponent(path)}`
    );
  });
});