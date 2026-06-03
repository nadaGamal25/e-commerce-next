"use client";

import { useEffect, useRef, useState } from "react";

interface Options extends IntersectionObserverInit {
  triggerOnce?: boolean;
}

/**
 * useIntersectionObserver
 * Returns a ref to attach to a DOM element and a boolean `isVisible`.
 * When triggerOnce=true (default), stays visible after first intersection.
 *
 * Usage:
 *   const { ref, isVisible } = useIntersectionObserver({ threshold: 0.1 });
 *   <div ref={ref} className={isVisible ? "reveal visible" : "reveal"} />
 */
export function useIntersectionObserver({
  threshold = 0.1,
  rootMargin = "0px 0px -60px 0px",
  triggerOnce = true,
}: Options = {}) {
  const ref = useRef<HTMLElement | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          if (triggerOnce) observer.unobserve(el);
        } else if (!triggerOnce) {
          setIsVisible(false);
        }
      },
      { threshold, rootMargin }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold, rootMargin, triggerOnce]);

  return { ref, isVisible };
}