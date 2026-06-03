"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

/**
 * PageWrapper
 * Wraps page content with a fade-up transition that fires on route changes.
 * Add this inside each page component or in the root layout around <main>.
 *
 * Usage in layout.tsx:
 *   <PageWrapper>
 *     {children}
 *   </PageWrapper>
 */
export default function PageWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [show, setShow] = useState(false);

  useEffect(() => {
    setShow(false);
    const id = requestAnimationFrame(() => {
      requestAnimationFrame(() => setShow(true));
    });
    return () => cancelAnimationFrame(id);
  }, [pathname]);

  return (
    <div
      style={{
        opacity:    show ? 1 : 0,
        transform:  show ? "none" : "translateY(10px)",
        transition: "opacity 0.4s cubic-bezier(0.16,1,0.3,1), transform 0.4s cubic-bezier(0.16,1,0.3,1)",
      }}
    >
      {children}
    </div>
  );
}
