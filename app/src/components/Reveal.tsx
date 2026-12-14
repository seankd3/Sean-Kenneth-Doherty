'use client';

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

/**
 * Progressive below-the-fold reveal.
 *
 * Renders completely visible in SSR HTML and when JS is disabled (no opacity: 0
 * in initial HTML). After hydration, elements already in or above the viewport
 * stay visible without flashing; strictly below-the-fold elements are marked
 * `data-reveal="armed"` -> `"revealed"`, styled in globals.css strictly inside
 * `@media screen and (prefers-reduced-motion: no-preference)` so print output
 * and reduced-motion (including live OS toggles) are always visible.
 */
export default function Reveal({ children, className, delay = 0 }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<'armed' | 'revealed' | undefined>(undefined);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    // Never hide content that is already in or above the viewport on load
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight) return;

    setPhase('armed');

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setPhase('revealed');
          observer.disconnect();
        }
      },
      { rootMargin: '0px', threshold: 0.01 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const style =
    delay > 0 ? ({ '--reveal-delay': `${delay}s` } as CSSProperties) : undefined;

  return (
    <div ref={ref} data-reveal={phase} style={style} className={className}>
      {children}
    </div>
  );
}
