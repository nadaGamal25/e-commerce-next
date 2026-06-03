import { NextRequest, NextResponse } from "next/server";

// Routes that require authentication
const PROTECTED_ROUTES = ["/cart", "/checkout", "/allorders", "/wishlist", "/profile"];

// Routes only for guests (redirect logged-in users away)
const GUEST_ROUTES = ["/login", "/register"];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Read token from cookies (set by login page after auth)
  // We use a cookie because middleware runs on the server and can't access localStorage
  const token = request.cookies.get("token")?.value;

  const isProtected = PROTECTED_ROUTES.some((route) =>
    pathname.startsWith(route)
  );
  const isGuestOnly = GUEST_ROUTES.some((route) =>
    pathname.startsWith(route)
  );

  // Unauthenticated user trying to access a protected page → redirect to login
  if (isProtected && !token) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", pathname); // so we can redirect back after login
    return NextResponse.redirect(loginUrl);
  }

  // Authenticated user trying to access login/register → redirect to home
  if (isGuestOnly && token) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
}

export const config = {
  // Run middleware on all routes except Next.js internals and static files
  matcher: ["/((?!_next/static|_next/image|favicon.ico|images|icons).*)"],
};