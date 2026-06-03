"use client";

import { useState, useEffect, useRef, Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import { useCartStore } from "@/store/cartStore";
import { useAuth } from "@/hooks/useAuth";
import SearchBar from "@/components/search/SearchBar";

const NAV_LINKS = [
  { href: "/products", label: "Products" },
  { href: "/categories", label: "Categories" },
  { href: "/allorders", label: "Orders" },
  { href: "/wishlist", label: "Wishlist" },
];

export default function Navbar() {
  const pathname = usePathname();

  const { user, isAuthenticated } = useAuthStore();
  const { itemCount } = useCartStore();
  const { logout } = useAuth();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const profileMenuRef = useRef<HTMLDivElement>(null);

  /* ───────────────── Scroll ───────────────── */
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 24);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  /* ───────────────── Close menus on route change ───────────────── */
  useEffect(() => {
    setMobileMenuOpen(false);
    setProfileMenuOpen(false);
  }, [pathname]);

  /* ───────────────── Outside click ───────────────── */
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(e.target as Node)
      ) {
        setProfileMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handler);

    return () => {
      document.removeEventListener("mousedown", handler);
    };
  }, []);

  /* ───────────────── Helpers ───────────────── */
  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
  };

  const isActiveLink = (href: string) => {
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? "bg-[var(--color-bg)]/95 backdrop-blur-xl border-b border-[var(--color-border)] py-3"
            : "bg-transparent py-5"
        }`}
      >
        <div className="max-w-screen-xl mx-auto px-5 flex items-center gap-6">

          {/* ───────── Logo ───────── */}
          <Link
            href="/"
            className="flex items-center gap-2.5 flex-shrink-0"
          >
            <div className="w-7 h-7 rounded-lg bg-[var(--color-accent)] flex items-center justify-center">
              <svg
                className="w-4 h-4 text-zinc-950"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path d="M3 1a1 1 0 000 2h1.22l.305 1.222a.997.997 0 00.01.042l1.358 5.43-.893.892C3.74 11.846 4.632 14 6.414 14H15a1 1 0 000-2H6.414l1-1H14a1 1 0 00.894-.553l3-6A1 1 0 0017 3H6.28l-.31-1.243A1 1 0 005 1H3z" />
              </svg>
            </div>

            <span className="font-semibold text-lg text-[var(--color-text-primary)]">
              E-commerce
            </span>
          </Link>

          {/* ───────── Desktop Nav ───────── */}
          <nav className="hidden lg:flex items-center gap-1 ml-4">
            {NAV_LINKS.map((link) => {
              const active = isActiveLink(link.href);

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`relative px-3.5 py-2 text-sm rounded-lg transition-colors ${
                    active
                      ? "text-[var(--color-text-primary)]"
                      : "text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
                  }`}
                >
                  {active && (
                    <span className="absolute inset-0 rounded-lg bg-[var(--color-bg-raised)] border border-[var(--color-border)]" />
                  )}

                  <span className="relative z-10">
                    {link.label}
                  </span>
                </Link>
              );
            })}
          </nav>

          {/* ───────── Right Side ───────── */}
          <div className="ml-auto flex items-center gap-2">

            {/* Search */}
            <button
              onClick={() => setSearchOpen((prev) => !prev)}
              className="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-[var(--color-bg-raised)] transition"
              aria-label="Search"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </button>

            {/* Cart */}
            <Link
              href="/cart"
              className="relative w-9 h-9 flex items-center justify-center rounded-lg hover:bg-[var(--color-bg-raised)] transition"
            >
              🛒

              {itemCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[var(--color-accent)] text-black text-[10px] font-bold flex items-center justify-center">
                  {itemCount > 99 ? "99+" : itemCount}
                </span>
              )}
            </Link>

            {/* Desktop Auth */}
            {isAuthenticated ? (
              <div
                ref={profileMenuRef}
                className="relative hidden lg:block"
              >
                <button
                  onClick={() =>
                    setProfileMenuOpen((prev) => !prev)
                  }
                  className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-[var(--color-bg-raised)] transition"
                >
                  <div className="w-7 h-7 rounded-full bg-[var(--color-accent)] text-black flex items-center justify-center text-xs font-bold">
                    {user?.name?.[0]?.toUpperCase() ?? "U"}
                  </div>

                  <span className="text-sm">
                    {user?.name?.split(" ")[0]}
                  </span>
                </button>

                {profileMenuOpen && (
                  <div className="absolute right-0 top-full mt-2 w-52 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] shadow-2xl overflow-hidden">
                    {/* <Link
                      href="/profile"
                      className="block px-4 py-3 hover:bg-[var(--color-bg-raised)] transition"
                    >
                      Profile
                    </Link> */}

                    <Link
                      href="/allorders"
                      className="block px-4 py-3 hover:bg-[var(--color-bg-raised)] transition"
                    >
                      Orders
                    </Link>

                    <button
                      onClick={logout}
                      className="w-full text-left px-4 py-3 text-red-400 hover:bg-red-500/10 transition"
                    >
                      Sign out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="hidden lg:flex items-center gap-2">
                <Link
                  href="/login"
                  className="px-4 py-2 text-sm"
                >
                  Sign in
                </Link>

                <Link
                  href="/register"
                  className="px-4 py-2 rounded-lg bg-[var(--color-accent)] text-black text-sm font-medium"
                >
                  Get started
                </Link>
              </div>
            )}

            {/* Mobile Hamburger */}
            <button
              onClick={() =>
                setMobileMenuOpen((prev) => !prev)
              }
              className="lg:hidden w-9 h-9 flex flex-col items-center justify-center gap-1.5"
              aria-label="Toggle menu"
            >
              <span
                className={`w-5 h-px bg-white transition ${
                  mobileMenuOpen
                    ? "rotate-45 translate-y-1.5"
                    : ""
                }`}
              />
              <span
                className={`w-5 h-px bg-white transition ${
                  mobileMenuOpen
                    ? "opacity-0"
                    : ""
                }`}
              />
              <span
                className={`w-5 h-px bg-white transition ${
                  mobileMenuOpen
                    ? "-rotate-45 -translate-y-1.5"
                    : ""
                }`}
              />
            </button>
          </div>
        </div>

        {/* Search Dropdown */}
        <div
          className={`overflow-hidden transition-all duration-300 ${
            searchOpen
              ? "max-h-24 opacity-100"
              : "max-h-0 opacity-0"
          }`}
        >
          <div className="max-w-screen-xl mx-auto px-5 pb-3">
            <Suspense fallback={null}>
            <SearchBar />
            </Suspense>
          </div>
        </div>
      </header>

      {/* ───────── Mobile Menu ───────── */}
      <div
        className={`lg:hidden fixed inset-0 z-40 transition ${
          mobileMenuOpen
            ? "pointer-events-auto"
            : "pointer-events-none"
        }`}
      >
        {/* Backdrop */}
        <div
          onClick={closeMobileMenu}
          className={`absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300 ${
            mobileMenuOpen
              ? "opacity-100"
              : "opacity-0"
          }`}
        />

        {/* Sidebar */}
        <div
          className={`absolute top-0 right-0 h-full w-72 bg-[var(--color-bg-card)] border-l border-[var(--color-border)] transition-transform duration-300 ${
            mobileMenuOpen
              ? "translate-x-0"
              : "translate-x-full"
          }`}
        >
          <div className="flex flex-col h-full pt-20 pb-8 px-6">

            {/* Links */}
            <nav className="flex-1 space-y-2">
              {NAV_LINKS.map((link) => {
                const active = isActiveLink(link.href);

                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={closeMobileMenu}
                    className={`block px-4 py-3 rounded-xl transition ${
                      active
                        ? "bg-[var(--color-accent-dim)] text-[var(--color-accent)]"
                        : "hover:bg-[var(--color-bg-raised)]"
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>

            {/* Bottom */}
            <div className="border-t border-[var(--color-border)] pt-6 space-y-2">
              {isAuthenticated ? (
                <>
                  {/* <Link
                    href="/profile"
                    onClick={closeMobileMenu}
                    className="block px-4 py-3 rounded-xl hover:bg-[var(--color-bg-raised)] transition"
                  >
                    Profile
                  </Link> */}

                  <button
                    onClick={() => {
                      closeMobileMenu();
                      logout();
                    }}
                    className="w-full text-left px-4 py-3 rounded-xl text-red-400 hover:bg-red-500/10 transition"
                  >
                    Sign out
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    onClick={closeMobileMenu}
                    className="block px-4 py-3 rounded-xl hover:bg-[var(--color-bg-raised)] transition"
                  >
                    Sign in
                  </Link>

                  <Link
                    href="/register"
                    onClick={closeMobileMenu}
                    className="block px-4 py-3 rounded-xl bg-[var(--color-accent)] text-black text-center font-medium"
                  >
                    Get started
                  </Link>
                </>
              )}
            </div>

          </div>
        </div>
      </div>
    </>
  );
}