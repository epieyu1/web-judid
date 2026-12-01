"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/motion/gsap";

type Props = {
  children: React.ReactNode;
  y?: number;
  delay?: number;
  className?: string;
};

export function Reveal({ children, y = 24, delay = 0, className = "" }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;

      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduce) {
        gsap.set(el, { opacity: 1, y: 0 });
        return;
      }

      gsap.fromTo(
        el,
        { opacity: 0, y },
        {
          opacity: 1,
          y: 0,
          duration: 0.9,
          delay,
          ease: "expo.out",
          scrollTrigger: { trigger: el, start: "top 82%", once: true },
        }
      );
    },
    { scope: ref }
  );

  return (
    <div ref={ref} data-reveal className={className} style={{ opacity: 0 }}>
      {children}
    </div>
  );
}
