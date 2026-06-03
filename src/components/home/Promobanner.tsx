"use client";

import Link from "next/link";
import Reveal from "@/components/motion/Reveal";

export default function PromoBanner() {
  return (
    <Reveal>
      <section className="max-w-screen-xl mx-auto px-5 py-6">
        <div className="relative rounded-3xl overflow-hidden border border-[var(--color-accent)]/20 bg-[var(--color-bg-card)]">

          {/* Background texture */}
          <div
            className="absolute inset-0 opacity-40"
            style={{
              backgroundImage: "radial-gradient(at 20% 50%, rgba(74,222,128,0.12) 0, transparent 60%), radial-gradient(at 80% 20%, rgba(74,222,128,0.06) 0, transparent 50%)",
            }}
          />
          <div
            className="absolute inset-0 opacity-[0.04]"
            style={{
              backgroundImage: "repeating-linear-gradient(45deg, var(--color-text-primary) 0, var(--color-text-primary) 1px, transparent 0, transparent 50%)",
              backgroundSize: "12px 12px",
            }}
          />

          <div className="relative flex flex-col md:flex-row items-center justify-between gap-8 px-10 py-12">
            <div>
              <p className="text-[11px] font-semibold text-[var(--color-accent)] uppercase tracking-[0.15em] mb-3">
                Limited time offer
              </p>
              <h2 className="font-display text-3xl lg:text-4xl font-semibold text-[var(--color-text-primary)] leading-tight">
                New arrivals every week.<br />
                <span className="italic text-[var(--color-accent)]">Don't miss out.</span>
              </h2>
            </div>
            <Link
              href="/products?sort=-createdAt"
              className="flex-shrink-0 group inline-flex items-center gap-3 bg-[var(--color-accent)] text-zinc-950 font-semibold text-sm px-8 py-4 rounded-xl hover:opacity-90 transition-all active:scale-95 whitespace-nowrap"
            >
              Shop New Arrivals
              <svg className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </Link>
          </div>
        </div>
      </section>
    </Reveal>
  );
}
