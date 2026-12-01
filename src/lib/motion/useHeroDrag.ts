"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/motion/gsap";

type Options = {
  count: number;
  onIndexChange?: (i: number) => void;
};

export function useHeroDrag({ count, onIndexChange }: Options) {
  const stageRef = useRef<HTMLDivElement>(null);
  const state = useRef({
    target: 0,
    current: 0,
    pending: false,
    dragging: false,
    startX: 0,
    startY: 0,
    startTarget: 0,
    lastX: 0,
    lastT: 0,
    velocity: 0,
  });
  const indexRef = useRef(0);
  const [index, setIndex] = useState(0);

  const goTo = useCallback(
    (nextIdx: number) => {
      const clamped = Math.max(0, Math.min(count - 1, nextIdx));
      const stage = stageRef.current;
      const reduce =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const isMobile =
        typeof window !== "undefined" &&
        window.matchMedia("(max-width: 1023px)").matches;

      if (isMobile && stage) {
        stage.scrollTo({
          left: clamped * stage.clientWidth,
          behavior: reduce ? "auto" : "smooth",
        });
        indexRef.current = clamped;
        setIndex(clamped);
        onIndexChange?.(clamped);
        return;
      }

      gsap.to(state.current, {
        target: clamped,
        duration: reduce ? 0 : 0.6,
        ease: "expo.out",
        overwrite: true,
      });
    },
    [count, onIndexChange]
  );

  const prev = useCallback(() => {
    goTo(indexRef.current - 1);
  }, [goTo]);

  const next = useCallback(() => {
    goTo(indexRef.current + 1);
  }, [goTo]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || count <= 0) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isMobileQuery = window.matchMedia("(max-width: 1023px)");
    const tracks = Array.from(stage.querySelectorAll<HTMLElement>("[data-depth]"));
    const clamp = gsap.utils.clamp(0, count - 1);

    const render = () => {
      if (isMobileQuery.matches) {
        tracks.forEach((track) => gsap.set(track, { clearProps: "transform" }));
        return;
      }
      const current = state.current.current;
      tracks.forEach((track) => {
        const depth = parseFloat(track.dataset.depth ?? "1");
        gsap.set(track, { x: -current * stage.clientWidth * depth });
      });
    };

    const tick = () => {
      if (isMobileQuery.matches) return;
      const s = state.current;
      if (reduce) {
        s.current = s.target;
      } else {
        s.current += (s.target - s.current) * 0.08;
        if (Math.abs(s.target - s.current) < 0.0005) s.current = s.target;
      }
      render();

      const rounded = Math.round(s.current);
      if (rounded !== indexRef.current) {
        indexRef.current = rounded;
        setIndex(rounded);
        onIndexChange?.(rounded);
      }
    };

    const onDown = (e: PointerEvent) => {
      if (reduce || isMobileQuery.matches || e.button !== 0) return;
      const s = state.current;
      s.pending = true;
      s.startX = e.clientX;
      s.startY = e.clientY;
      s.startTarget = s.target;
      s.lastX = e.clientX;
      s.lastT = performance.now();
      s.velocity = 0;
      gsap.killTweensOf(s);
    };

    const onMove = (e: PointerEvent) => {
      if (isMobileQuery.matches) return;
      const s = state.current;
      if (s.pending && !s.dragging) {
        const dx = e.clientX - s.startX;
        const dy = e.clientY - s.startY;
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 8) return;
        if (Math.abs(dy) >= Math.abs(dx)) {
          s.pending = false;
          return;
        }
        s.pending = false;
        s.dragging = true;
        stage.setPointerCapture(e.pointerId);
      }
      if (!s.dragging) return;

      const dx = e.clientX - s.startX;
      const width = Math.max(stage.clientWidth, 1);
      s.target = clamp(s.startTarget - dx / width);

      const now = performance.now();
      const dt = Math.max(now - s.lastT, 1);
      s.velocity = (e.clientX - s.lastX) / dt;
      s.lastX = e.clientX;
      s.lastT = now;
    };

    const onUp = (e: PointerEvent) => {
      const s = state.current;
      s.pending = false;
      if (!s.dragging) return;
      s.dragging = false;
      if (stage.hasPointerCapture(e.pointerId)) {
        stage.releasePointerCapture(e.pointerId);
      }

      const width = Math.max(stage.clientWidth, 1);
      const projected = s.target - (s.velocity * 180) / width;
      const snap = Math.round(clamp(projected));

      gsap.to(s, {
        target: snap,
        duration: reduce ? 0 : 0.6,
        ease: "expo.out",
        overwrite: true,
      });
    };

    const onWheel = (e: WheelEvent) => {
      if (reduce || isMobileQuery.matches) return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 12) {
        e.preventDefault();
        const s = state.current;
        const step = e.deltaX > 0 ? 1 : -1;
        const nextSnap = clamp(Math.round(s.target) + step);
        gsap.to(s, {
          target: nextSnap,
          duration: 0.55,
          ease: "expo.out",
          overwrite: true,
        });
      }
    };

    const onKey = (e: KeyboardEvent) => {
      if (["ArrowRight", "ArrowLeft", "Home", "End"].includes(e.key)) {
        e.preventDefault();
        const base = indexRef.current;
        const nextIdx =
          e.key === "ArrowRight"
            ? Math.min(base + 1, count - 1)
            : e.key === "ArrowLeft"
            ? Math.max(base - 1, 0)
            : e.key === "Home"
            ? 0
            : count - 1;
        goTo(nextIdx);
      }
    };

    const onNativeScroll = () => {
      if (!isMobileQuery.matches) return;
      const width = Math.max(stage.clientWidth, 1);
      const nextIdx = Math.round(stage.scrollLeft / width);
      if (nextIdx !== indexRef.current) {
        indexRef.current = nextIdx;
        setIndex(nextIdx);
        onIndexChange?.(nextIdx);
      }
    };

    stage.addEventListener("pointerdown", onDown);
    stage.addEventListener("pointermove", onMove);
    stage.addEventListener("pointerup", onUp);
    stage.addEventListener("pointercancel", onUp);
    stage.addEventListener("wheel", onWheel, { passive: false });
    stage.addEventListener("keydown", onKey);
    stage.addEventListener("scroll", onNativeScroll, { passive: true });

    const dragState = state.current;
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      stage.removeEventListener("pointerdown", onDown);
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerup", onUp);
      stage.removeEventListener("pointercancel", onUp);
      stage.removeEventListener("wheel", onWheel);
      stage.removeEventListener("keydown", onKey);
      stage.removeEventListener("scroll", onNativeScroll);
      gsap.killTweensOf(dragState);
    };
  }, [count, goTo, onIndexChange]);

  return { stageRef, index, goTo, prev, next };
}
