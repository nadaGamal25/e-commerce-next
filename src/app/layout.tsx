import type { Metadata } from "next";
import { Playfair_Display, DM_Sans, DM_Mono } from "next/font/google";
import "./globals.css";
import Providers from "@/components/layout/Providers";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { Toaster } from "sonner";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
  weight: ["400", "600", "700"],
  style: ["normal", "italic"],
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
  weight: ["300", "400", "500", "600"],
});

const dmMono = DM_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: {
    default: " E-Commerce",
    template: "%s |  E-Commerce",
  },
  description: "Discover thousands of products with the best prices. Fast delivery across Egypt.",
  keywords: ["e-commerce", "shopping", "electronics", "Egypt", "online store"],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${playfair.variable} ${dmSans.variable} ${dmMono.variable}`}
      suppressHydrationWarning
    >
      <body className="bg-[var(--color-bg)] text-[var(--color-text-primary)] font-body antialiased">
        <Providers>
          {/* Fixed navbar — sits above everything */}
          <Navbar />

          {/*
            pt-20 here clears the fixed navbar for ALL pages globally.
            No individual page needs its own pt-20 or padding-top.
            min-h-screen ensures footer is always pushed to bottom.
          */}
          <main className="pt-20 min-h-screen page-enter">
            {children}
          </main>

          <Footer />
        </Providers>

        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              background:  "var(--color-bg-raised)",
              border:      "1px solid var(--color-border-mid)",
              color:       "var(--color-text-primary)",
              fontFamily:  "var(--font-body)",
              fontSize:    "13px",
            },
          }}
        />
      </body>
    </html>
  );
}
