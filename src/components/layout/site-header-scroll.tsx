"use client";

import { useEffect, useState, type ReactNode } from "react";

interface SiteHeaderScrollProps {
  children: ReactNode;
}

export function SiteHeaderScroll({ children }: SiteHeaderScrollProps) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const y = window.scrollY;
      setScrolled((prev) => (prev ? y > 16 : y > 64));
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, []);

  return (
    <header
      data-scrolled={scrolled ? "true" : "false"}
      className="group/header sticky top-0 z-40 border-b border-rule-hairline bg-background/95 backdrop-blur-sm transition-shadow duration-300 data-[scrolled=true]:max-md:shadow-sm motion-reduce:transition-none"
    >
      {children}
    </header>
  );
}
