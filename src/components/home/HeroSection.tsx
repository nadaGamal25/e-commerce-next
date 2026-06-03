"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const STATS = [
  { value: "50K+",  label: "Products" },
  { value: "120K+", label: "Happy Customers" },
  { value: "24h",   label: "Fast Delivery" },
];

const MARQUEE_ITEMS = [
  "Electronics", "Fashion", "Home & Garden", "Sports", "Beauty",
  "Books", "Toys", "Automotive", "Health", "Jewelry",
];

export default function HeroSection() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    // No pt-20 here — layout.tsx already adds pt-20 to <main>
    // min-h accounts for the navbar offset so hero fills the viewport
    <section className="relative min-h-[calc(100vh-80px)] flex flex-col justify-center overflow-hidden pb-0">

      {/* ── Animated background ───────────────────────────────────── */}
      <div className="absolute inset-0 pointer-events-none">
        <div
          className="absolute -top-32 -right-32 w-[600px] h-[600px] rounded-full opacity-20"
          style={{
            background: "radial-gradient(circle, rgba(74,222,128,0.3) 0%, transparent 70%)",
            animation: "blobFloat 8s ease-in-out infinite",
          }}
        />
        <div
          className="absolute -bottom-48 -left-24 w-[500px] h-[500px] rounded-full opacity-10"
          style={{
            background: "radial-gradient(circle, rgba(74,222,128,0.2) 0%, transparent 70%)",
            animation: "blobFloat 10s ease-in-out infinite reverse",
          }}
        />
        <div
          className="absolute inset-0 opacity-[0.025]"
          style={{
            backgroundImage: "linear-gradient(var(--color-text-primary) 1px, transparent 1px), linear-gradient(90deg, var(--color-text-primary) 1px, transparent 1px)",
            backgroundSize: "60px 60px",
          }}
        />
      </div>

      <style>{`
        @keyframes blobFloat {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33%       { transform: translate(20px, -30px) scale(1.05); }
          66%       { transform: translate(-15px, 15px) scale(0.97); }
        }
        @keyframes marquee {
          from { transform: translateX(0); }
          to   { transform: translateX(-50%); }
        }
        .marquee-track { animation: marquee 20s linear infinite; }
        .marquee-track:hover { animation-play-state: paused; }
      `}</style>

      {/* ── Main content ─────────────────────────────────────────── */}
      <div className="relative max-w-screen-xl mx-auto px-5 w-full py-16">
        <div className="max-w-3xl">

          {/* Eyebrow */}
          <div
            className="inline-flex items-center gap-2 border border-[var(--color-accent)]/30 bg-[var(--color-accent-dim)] rounded-full px-4 py-1.5 mb-8"
            style={{
              opacity:    mounted ? 1 : 0,
              transform:  mounted ? "none" : "translateY(12px)",
              transition: "opacity 0.6s 0.1s ease, transform 0.6s 0.1s ease",
            }}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-accent)] animate-pulse" />
            <span className="text-[11px] font-semibold text-[var(--color-accent)] tracking-[0.12em] uppercase">
              Egypt's Largest Online Store
            </span>
          </div>

          {/* Headline */}
          <h1
            className="font-display leading-[1.05] tracking-tight"
            style={{
              opacity:    mounted ? 1 : 0,
              transform:  mounted ? "none" : "translateY(20px)",
              transition: "opacity 0.7s 0.2s cubic-bezier(0.16,1,0.3,1), transform 0.7s 0.2s cubic-bezier(0.16,1,0.3,1)",
            }}
          >
            <span className="block text-5xl sm:text-6xl lg:text-7xl text-[var(--color-text-primary)]">
              Discover products
            </span>
            <span className="block text-5xl sm:text-6xl lg:text-7xl italic text-gradient">
              you&apos;ll love.
            </span>
          </h1>

          {/* Subheading */}
          <p
            className="mt-6 text-lg text-[var(--color-text-secondary)] max-w-xl leading-relaxed"
            style={{
              opacity:    mounted ? 1 : 0,
              transform:  mounted ? "none" : "translateY(16px)",
              transition: "opacity 0.7s 0.35s ease, transform 0.7s 0.35s ease",
            }}
          >
            Thousands of products across every category — with the best prices,
            fast delivery, and a shopping experience designed for you.
          </p>

          {/* CTAs */}
          <div
            className="mt-10 flex flex-wrap items-center gap-4"
            style={{
              opacity:    mounted ? 1 : 0,
              transform:  mounted ? "none" : "translateY(16px)",
              transition: "opacity 0.7s 0.48s ease, transform 0.7s 0.48s ease",
            }}
          >
            <Link
              href="/products"
              className="group inline-flex items-center gap-2 bg-[var(--color-accent)] text-zinc-950 font-semibold px-7 py-3.5 rounded-xl hover:opacity-90 transition-all active:scale-95 text-sm"
            >
              Browse Products
              <svg className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3"/>
              </svg>
            </Link>
            <Link
              href="/categories"
              className="inline-flex items-center gap-2 border border-[var(--color-border-mid)] text-[var(--color-text-secondary)] font-medium px-7 py-3.5 rounded-xl hover:border-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] transition-all text-sm"
            >
              View Categories
            </Link>
          </div>

          {/* Stats */}
          <div
            className="mt-14 flex flex-wrap gap-8"
            style={{
              opacity:    mounted ? 1 : 0,
              transition: "opacity 0.7s 0.6s ease",
            }}
          >
            {STATS.map((stat) => (
              <div key={stat.label}>
                <p className="font-display text-3xl font-semibold text-[var(--color-text-primary)]">
                  {stat.value}
                </p>
                <p className="text-xs text-[var(--color-text-muted)] mt-0.5 uppercase tracking-wider">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Floating card — desktop decoration */}
        <div
          className="hidden lg:block absolute right-5 top-1/2 -translate-y-1/2 w-72"
          style={{
            opacity:    mounted ? 1 : 0,
            transform:  mounted ? "translateY(-50%)" : "translateY(-40%)",
            transition: "opacity 0.9s 0.5s ease, transform 0.9s 0.5s cubic-bezier(0.16,1,0.3,1)",
          }}
        >
          <div
            className="bg-[var(--color-bg-card)] border border-[var(--color-border-mid)] rounded-2xl p-5 shadow-2xl shadow-black/40"
            style={{ animation: "blobFloat 6s ease-in-out infinite" }}
          >
            <div className="flex items-center gap-2 mb-4">
              <span className="w-2 h-2 rounded-full bg-[var(--color-accent)]" />
              <span className="text-xs font-mono text-[var(--color-text-muted)] uppercase tracking-wider">Live Sales</span>
            </div>
            {[
              { name: "Wireless Headphones", price: "EGP 999",   delta: "+12%" },
              { name: "Smart Watch Pro",      price: "EGP 2,499", delta: "+8%"  },
              { name: "Mechanical Keyboard",  price: "EGP 1,299", delta: "+23%" },
            ].map((item, i) => (
              <div key={i} className="flex items-center justify-between py-2 border-b border-[var(--color-border)] last:border-0">
                <div>
                  <p className="text-[12px] font-medium text-[var(--color-text-primary)] truncate max-w-[140px]">{item.name}</p>
                  <p className="text-[11px] text-[var(--color-text-muted)]">{item.price}</p>
                </div>
                <span className="text-[10px] font-semibold text-[var(--color-accent)] bg-[var(--color-accent-dim)] px-2 py-0.5 rounded-full">
                  {item.delta}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Marquee strip ─────────────────────────────────────────── */}
      <div className="relative overflow-hidden border-y border-[var(--color-border)] py-4 mt-auto">
        <div className="flex whitespace-nowrap marquee-track">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, i) => (
            <span key={i} className="inline-flex items-center gap-4 mx-6">
              <span className="text-[11px] font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-accent)] transition-colors cursor-default uppercase tracking-wider">
                {item}
              </span>
              <span className="w-1 h-1 rounded-full bg-[var(--color-border-mid)]" />
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
