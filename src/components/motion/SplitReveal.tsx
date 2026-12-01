import { useRef } from "react";
import { gsap, SplitText, useGSAP } from "@/lib/motion/gsap";

type Props = {
  children: React.ReactNode;
  as?: "h1" | "h2" | "h3" | "p" | "blockquote";
  className?: string;
  delay?: number;
};

export function SplitReveal({
  children,
  as: Tag = "h2",
  className = "",
  delay = 0,
}: Props) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        gsap.set(el, { opacity: 1 });
        return;
      }

      let split: SplitText | null = null;
      let tween: gsap.core.Tween | null = null;

      const build = () => {
        split?.revert();

        split = SplitText.create(el, {
          type: "lines",
          mask: "lines",
          linesClass: "split-line",
          aria: "auto",
          autoSplit: true,
          onSplit: (self) => {
            // Añadir clase a las máscaras para no cortar descendentes (g, p, y)
            self.masks?.forEach((m) => m.classList.add("split-line-mask"));
            gsap.set(el, { opacity: 1 });
            tween = gsap.from(self.lines, {
              yPercent: 105,
              duration: 0.9,
              delay,
              ease: "expo.out",
              stagger: 0.08,
              scrollTrigger: { trigger: el, start: "top 82%", once: true },
            });
            return tween;
          },
        });
      };

      if (document.fonts) {
        document.fonts.ready.then(build);
      } else {
        build();
      }

      return () => {
        tween?.scrollTrigger?.kill();
        tween?.kill();
        split?.revert();
      };
    },
    { scope: ref }
  );

  return (
    <Tag ref={ref as never} data-reveal className={className} style={{ opacity: 0 }}>
      {children}
    </Tag>
  );
}
