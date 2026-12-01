"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { RAIL_GARMENTS, type RailGarment } from "@/content/rail-data";
import { useBag } from "./BagContext";

const clamp = (v: number, min: number, max: number) =>
  Math.max(min, Math.min(max, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeSmooth = (t: number) => t * t * (3 - 2 * t);

interface SpringNode {
  x: number;
  tx: number;
  xv: number;
  p: number;
  tp: number;
  pv: number;
  a: number;
  av: number;
  ta: number;
  tav: number;
}

function MinimalHookSvg({
  svgRef,
}: {
  svgRef?: (el: SVGSVGElement | null) => void;
}) {
  return (
    <svg
      ref={svgRef}
      viewBox="0 0 28 32"
      className="wr-hook-svg"
      aria-hidden="true"
    >
      {/* Parte trasera del gancho detrás de la barra horizontal */}
      <path
        d="M 10.2 10.5 C 10.2 6.2 11.8 4.2 14 4.2"
        fill="none"
        stroke="rgba(21,20,18,0.42)"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      {/* Sombra de apoyo del metal sobre la barra */}
      <path
        d="M 14 31 L 14 15.5 C 14 12.2 18 11.2 18 7.6 C 18 5.0 16.2 4.2 14 4.2"
        fill="none"
        stroke="rgba(0,0,0,0.16)"
        strokeWidth="2.2"
        strokeLinecap="round"
        transform="translate(0.45 0.6)"
      />
      {/* Gancho metálico grafito apoyado justo al ras sobre la barra */}
      <path
        d="M 14 31 L 14 15.5 C 14 12.2 18 11.2 18 7.6 C 18 5.0 16.2 4.2 14 4.2"
        fill="none"
        stroke="#2A2926"
        strokeWidth="1.85"
        strokeLinecap="round"
      />
      {/* Brillo especular fino para realismo metálico */}
      <path
        d="M 14 30 L 14 15.5 C 14 12.2 18 11.2 18 7.6 C 18 5.2 16.3 4.4 14.2 4.3"
        fill="none"
        stroke="#D8D5CE"
        strokeWidth="0.55"
        strokeLinecap="round"
        transform="translate(-0.3 -0.2)"
      />
    </svg>
  );
}

function playMetalHangerSound(
  ctxRef: { current: AudioContext | null },
  lastTimeRef: { current: number }
) {
  if (typeof window === "undefined") return;
  const nowMs = performance.now();
  if (nowMs - lastTimeRef.current < 75) return;
  lastTimeRef.current = nowMs;

  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    if (!ctxRef.current) {
      ctxRef.current = new AudioCtx();
    }
    const ctx = ctxRef.current;
    if (ctx.state === "suspended") {
      void ctx.resume().catch(() => {});
    }
    if (ctx.state !== "running") return;

    const t0 = ctx.currentTime;
    const duration = 0.085;
    const jitter = 0.94 + Math.random() * 0.14;

    // 1. Fricción de gancho metálico deslizando sobre barra
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      const env = Math.pow(1 - i / bufferSize, 1.8);
      data[i] = (Math.random() * 2 - 1) * env;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(2900 * jitter, t0);
    filter.frequency.exponentialRampToValueAtTime(2100 * jitter, t0 + duration);
    filter.Q.value = 4.2;

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.055, t0);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, t0 + duration);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    noise.start(t0);
    noise.stop(t0 + duration);

    // 2. Resonancia metálica breve del gancho
    const osc = ctx.createOscillator();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(2150 * jitter, t0);
    osc.frequency.exponentialRampToValueAtTime(1680 * jitter, t0 + 0.065);

    const oscGain = ctx.createGain();
    oscGain.gain.setValueAtTime(0.022, t0);
    oscGain.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.065);

    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + 0.065);
  } catch {
    // ignorar si el navegador bloquea audio sin gesto previo
  }
}

export function Hangar3DRail() {
  const { addItem, openBag } = useBag();
  const [activeIdx, setActiveIdx] = useState<number>(-1);
  const [focusedIdx, setFocusedIdx] = useState<number>(2);
  const [openIdx, setOpenIdx] = useState<number>(-1);
  const [activeView, setActiveView] = useState<
    "front" | "side" | "back" | "wear"
  >("front");
  const [selectedSizes, setSelectedSizes] = useState<Record<string, string>>(
    () => {
      const init: Record<string, string> = {};
      for (const g of RAIL_GARMENTS) {
        init[g.id] = g.variants.find((v) => v.available)?.size ?? "M";
      }
      return init;
    }
  );
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [isFlying, setIsFlying] = useState(false);

  const trackRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const swingRefs = useRef<(HTMLDivElement | null)[]>([]);
  const hookRefs = useRef<(SVGSVGElement | null)[]>([]);
  const tagRefs = useRef<(HTMLDivElement | null)[]>([]);
  const sideImgRefs = useRef<(HTMLImageElement | null)[]>([]);
  const frontImgRefs = useRef<(HTMLImageElement | null)[]>([]);
  const shadowRefs = useRef<(HTMLSpanElement | null)[]>([]);

  const targetIdxRef = useRef<number>(-1);
  const lastPointerXRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const lastSoundTimeRef = useRef<number>(0);
  const lastSwipeSoundIdxRef = useRef<number>(2);
  const nodesRef = useRef<SpringNode[]>(
    RAIL_GARMENTS.map((_, i) => ({
      x: (i - (RAIL_GARMENTS.length - 1) / 2) * 120,
      tx: (i - (RAIL_GARMENTS.length - 1) / 2) * 120,
      xv: 0,
      p: 0,
      tp: 0,
      pv: 0,
      a: 0,
      av: 0,
      ta: 0,
      tav: 0,
    }))
  );

  const camPosRef = useRef<number>(2);
  const camTargetRef = useRef<number>(2);
  const prevCamRef = useRef<number>(2);
  const pauseCyclesRef = useRef<number>(0);
  const dragRef = useRef<{
    active: boolean;
    source: "touch" | "pointer" | null;
    startX: number;
    startY: number;
    startCam: number;
    moved: boolean;
  }>({
    active: false,
    source: null,
    startX: 0,
    startY: 0,
    startCam: 2,
    moved: false,
  });

  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    let raf = 0;

    const tick = () => {
      const w = trackRef.current?.clientWidth ?? 0;
      const n = RAIL_GARMENTS.length;
      const nodes = nodesRef.current;

      if (w >= 768) {
        const target = targetIdxRef.current;
        const frontW = clamp(w * 0.25, 220, 340);
        const avail = Math.max(320, w - 24 - frontW);
        const slotSide = avail / Math.max(1, n - 1);
        const gap = clamp(slotSide * 0.22, 10, 34);
        const sideW = clamp(slotSide - gap, 44, 128);

        for (let i = 0; i < n; i++) {
          const it = nodes[i];
          it.tp = i === target ? 1 : 0;
          if (reduced) {
            it.p = it.tp;
            it.pv = 0;
          } else {
            it.pv = (it.pv + (it.tp - it.p) * 0.08) * 0.8;
            it.p += it.pv;
            if (Math.abs(it.tp - it.p) < 0.001 && Math.abs(it.pv) < 0.001) {
              it.p = it.tp;
              it.pv = 0;
            }
          }
        }

        const widths = nodes.map(
          (it) => lerp(sideW, frontW, clamp(it.p, 0, 1)) + gap
        );
        const total = widths.reduce((a, b) => a + b, 0);
        let cur = -total / 2;
        for (let i = 0; i < n; i++) {
          nodes[i].tx = cur + widths[i] / 2;
          cur += widths[i];
        }

        for (let i = 0; i < n; i++) {
          const it = nodes[i];
          const prevXv = it.xv;

          if (reduced) {
            it.x = it.tx;
            it.xv = 0;
            it.a = 0;
            it.ta = 0;
          } else {
            it.xv = (it.xv + (it.tx - it.x) * 0.07) * 0.8;
            it.x += it.xv;

            const accel = it.xv - prevXv;
            it.av += accel * -0.15;
            it.av = (it.av + (0 - it.a) * 0.08) * 0.85;
            it.a = clamp(it.a + it.av, -1.8, 1.8);

            it.tav += accel * -0.4;
            it.tav = (it.tav + (0 - it.ta) * 0.075) * 0.84;
            it.ta = clamp(it.ta + it.tav, -7, 7);
          }

          const el = itemRefs.current[i];
          const swing = swingRefs.current[i];
          const hook = hookRefs.current[i];
          const tag = tagRefs.current[i];
          const sideImg = sideImgRefs.current[i];
          const frontImg = frontImgRefs.current[i];
          const shadow = shadowRefs.current[i];
          if (!el || !sideImg || !frontImg) continue;

          const t = clamp(it.p, 0, 1);
          const e = easeSmooth(t);
          const z = e * 68;
          const scale = 0.95 + e * 0.1;

          el.style.opacity = "1";
          el.style.pointerEvents = "auto";
          el.style.transform = `translate3d(${it.x.toFixed(1)}px, 0, ${z.toFixed(1)}px) scale(${scale.toFixed(3)})`;
          el.style.zIndex = String(
            i === target
              ? 50
              : Math.round(30 - Math.abs(i - (target >= 0 ? target : 2.5)) * 4)
          );

          if (swing) {
            swing.style.transform = `rotateZ(${it.a.toFixed(2)}deg)`;
          }
          if (hook) {
            hook.style.transform = `rotateY(${((1 - e) * 48).toFixed(1)}deg)`;
          }
          if (tag) {
            tag.style.opacity = clamp((e - 0.15) * 1.18, 0, 1).toFixed(2);
            tag.style.transform = `translate3d(${(e * 8).toFixed(1)}px, 0, 0) rotateZ(${(it.ta + (1 - e) * 2).toFixed(2)}deg)`;
          }

          const sideOp = clamp(1 - e * 1.15, 0, 1);
          const frontOp = clamp((e - 0.14) * 1.16, 0, 1);
          sideImg.style.opacity = sideOp.toFixed(3);
          sideImg.style.transform = `rotateY(${(e * 28).toFixed(1)}deg)`;
          frontImg.style.opacity = frontOp.toFixed(3);
          frontImg.style.transform = `rotateY(${((1 - e) * -28).toFixed(1)}deg)`;

          if (shadow) {
            shadow.style.transform = `translateX(-50%) scaleX(${(0.42 + e * 0.52).toFixed(3)})`;
          }
        }
      } else if (w > 0) {
        const camGoal = camTargetRef.current;
        const camCur = camPosRef.current;
        const cam =
          reduced || dragRef.current.active
            ? camGoal
            : camCur + (camGoal - camCur) * 0.095;
        camPosRef.current = Math.abs(camGoal - cam) < 0.0008 ? camGoal : cam;

        const camVel = camPosRef.current - prevCamRef.current;
        prevCamRef.current = camPosRef.current;

        const itemW = Math.min(260, Math.max(210, w * 0.56));
        const sideScale = 0.64;
        const sideHalfW = (itemW * sideScale) / 2;
        const sideOffset = Math.min(156, Math.max(96, w / 2 - sideHalfW - 8));

        for (let i = 0; i < n; i++) {
          const it = nodes[i];
          const el = itemRefs.current[i];
          const swing = swingRefs.current[i];
          const hook = hookRefs.current[i];
          const tag = tagRefs.current[i];
          const sideImg = sideImgRefs.current[i];
          const frontImg = frontImgRefs.current[i];
          const shadow = shadowRefs.current[i];
          if (!el || !sideImg || !frontImg) continue;

          let rel = i - camPosRef.current;
          rel = ((rel % n) + n) % n;
          if (rel > n / 2) rel -= n;
          const dist = Math.abs(rel);
          const t = clamp(1 - dist, 0, 1);
          const e = easeSmooth(t);

          if (reduced) {
            it.a = 0;
            it.ta = 0;
          } else {
            it.av += camVel * 1.0;
            it.av = (it.av + (0 - it.a) * 0.08) * 0.85;
            it.a = clamp(it.a + it.av, -1.3, 1.3);

            it.tav += camVel * 2.8;
            it.tav = (it.tav + (0 - it.ta) * 0.075) * 0.85;
            it.ta = clamp(it.ta + it.tav, -5.5, 5.5);
          }

          const x = rel * sideOffset;
          const z = e * 32;
          const scale = sideScale + e * (1 - sideScale);
          const itemOpacity =
            dist <= 0.92 ? 1 : clamp((1.16 - dist) / 0.24, 0, 1);

          el.style.opacity = itemOpacity.toFixed(3);
          el.style.pointerEvents = dist <= 1.18 ? "auto" : "none";
          el.style.transform = `translate3d(${x.toFixed(1)}px, 0, ${z.toFixed(1)}px) scale(${scale.toFixed(3)})`;
          el.style.zIndex = String(Math.round(45 - dist * 12));

          if (swing) {
            swing.style.transform = `rotateZ(${it.a.toFixed(2)}deg)`;
          }
          if (hook) {
            hook.style.transform = `rotateY(${((1 - e) * 42).toFixed(1)}deg)`;
          }
          if (tag) {
            tag.style.opacity = clamp((e - 0.42) * 1.72, 0, 1).toFixed(2);
            tag.style.transform = `translate3d(${(e * 6).toFixed(1)}px, 0, 0) rotateZ(${(it.ta + (1 - e) * 1.5).toFixed(2)}deg)`;
          }

          const sideOp = clamp(1 - Math.max(0, e - 0.12) * 1.35, 0, 1);
          const frontOp = clamp((e - 0.34) * 1.52, 0, 1);
          sideImg.style.opacity = sideOp.toFixed(3);
          sideImg.style.transform = `rotateY(${(e * 14).toFixed(1)}deg)`;
          frontImg.style.opacity = frontOp.toFixed(3);
          frontImg.style.transform = `rotateY(${((1 - e) * -14).toFixed(1)}deg)`;

          if (shadow) {
            shadow.style.transform = `translateX(-50%) scaleX(${(0.45 + e * 0.48).toFixed(3)})`;
          }
        }
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const n = RAIL_GARMENTS.length;
    const timer = window.setInterval(() => {
      if (window.innerWidth >= 768) return;
      if (openIdx >= 0 || dragRef.current.active) return;
      if (pauseCyclesRef.current > 0) {
        pauseCyclesRef.current -= 1;
        return;
      }

      const nextCam = Math.round(camTargetRef.current) + 1;
      camTargetRef.current = nextCam;
      setFocusedIdx(((nextCam % n) + n) % n);
    }, 4200);

    return () => window.clearInterval(timer);
  }, [openIdx]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const n = RAIL_GARMENTS.length;

    const onTouchStart = (e: TouchEvent) => {
      if (window.innerWidth >= 768 || e.touches.length !== 1) return;
      const t = e.touches[0];
      pauseCyclesRef.current = 2;
      dragRef.current = {
        active: true,
        source: "touch",
        startX: t.clientX,
        startY: t.clientY,
        startCam: camPosRef.current,
        moved: false,
      };
    };

    const onTouchMove = (e: TouchEvent) => {
      const d = dragRef.current;
      if (
        !d.active ||
        d.source !== "touch" ||
        window.innerWidth >= 768 ||
        e.touches.length !== 1
      )
        return;
      const t = e.touches[0];
      const dx = t.clientX - d.startX;
      const dy = t.clientY - d.startY;

      if (!d.moved && Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(dy)) {
        d.moved = true;
      }
      if (!d.moved) return;

      e.preventDefault();
      pauseCyclesRef.current = 2;
      const w = track.clientWidth || 360;
      const dragPxPerItem = Math.max(68, w * 0.22);
      const nextCam = d.startCam - dx / dragPxPerItem;
      camTargetRef.current = nextCam;
      camPosRef.current = nextCam;
      const nextFocused = ((Math.round(nextCam) % n) + n) % n;
      if (nextFocused !== lastSwipeSoundIdxRef.current) {
        lastSwipeSoundIdxRef.current = nextFocused;
        playMetalHangerSound(audioCtxRef, lastSoundTimeRef);
      }
      setFocusedIdx(nextFocused);
    };

    const onTouchEnd = () => {
      const d = dragRef.current;
      if (!d.active || d.source !== "touch") return;
      d.active = false;
      d.source = null;
      pauseCyclesRef.current = 2;
      const snapped = Math.round(camTargetRef.current);
      camTargetRef.current = snapped;
      setFocusedIdx(((snapped % n) + n) % n);
      if (d.moved) {
        setTimeout(() => {
          dragRef.current.moved = false;
        }, 80);
      }
    };

    track.addEventListener("touchstart", onTouchStart, { passive: true });
    track.addEventListener("touchmove", onTouchMove, { passive: false });
    track.addEventListener("touchend", onTouchEnd, { passive: true });
    track.addEventListener("touchcancel", onTouchEnd, { passive: true });

    return () => {
      track.removeEventListener("touchstart", onTouchStart);
      track.removeEventListener("touchmove", onTouchMove);
      track.removeEventListener("touchend", onTouchEnd);
      track.removeEventListener("touchcancel", onTouchEnd);
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (openIdx >= 0) {
        if (e.key === "Escape") setOpenIdx(-1);
        else if (e.key === "ArrowRight") {
          const next = (openIdx + 1) % RAIL_GARMENTS.length;
          setOpenIdx(next);
          targetIdxRef.current = next;
          camTargetRef.current = Math.round(camTargetRef.current) + 1;
          setActiveIdx(next);
          setFocusedIdx(next);
          setActiveView("front");
        } else if (e.key === "ArrowLeft") {
          const prev =
            (openIdx - 1 + RAIL_GARMENTS.length) % RAIL_GARMENTS.length;
          setOpenIdx(prev);
          targetIdxRef.current = prev;
          camTargetRef.current = Math.round(camTargetRef.current) - 1;
          setActiveIdx(prev);
          setFocusedIdx(prev);
          setActiveView("front");
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openIdx]);

  const hoverGarment = (idx: number) => {
    if (idx >= 0 && idx !== targetIdxRef.current) {
      playMetalHangerSound(audioCtxRef, lastSoundTimeRef);
    }
    targetIdxRef.current = idx;
    setActiveIdx(idx);
    if (idx >= 0) setFocusedIdx(idx);
  };

  const focusMobileGarment = (idx: number) => {
    pauseCyclesRef.current = 2;
    const n = RAIL_GARMENTS.length;
    const targetMod = ((idx % n) + n) % n;
    const curRound = Math.round(camTargetRef.current);
    const curMod = ((curRound % n) + n) % n;
    let delta = targetMod - curMod;
    if (delta > n / 2) delta -= n;
    if (delta < -n / 2) delta += n;
    camTargetRef.current = curRound + delta;
    if (targetMod !== lastSwipeSoundIdxRef.current) {
      lastSwipeSoundIdxRef.current = targetMod;
      playMetalHangerSound(audioCtxRef, lastSoundTimeRef);
    }
    setFocusedIdx(targetMod);
  };

  const stepMobileGarment = (delta: number) => {
    pauseCyclesRef.current = 2;
    const n = RAIL_GARMENTS.length;
    const nextCam = Math.round(camTargetRef.current) + delta;
    camTargetRef.current = nextCam;
    const nextMod = ((nextCam % n) + n) % n;
    lastSwipeSoundIdxRef.current = nextMod;
    playMetalHangerSound(audioCtxRef, lastSoundTimeRef);
    setFocusedIdx(nextMod);
  };

  const handleTrackPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch" || window.innerWidth >= 768) return;
    pauseCyclesRef.current = 2;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    dragRef.current = {
      active: true,
      source: "pointer",
      startX: e.clientX,
      startY: e.clientY,
      startCam: camPosRef.current,
      moved: false,
    };
  };

  const handleTrackPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (window.innerWidth >= 768) {
      if (lastPointerXRef.current !== null && targetIdxRef.current >= 0) {
        const dx = clamp(e.clientX - lastPointerXRef.current, -18, 18);
        const activeNode = nodesRef.current[targetIdxRef.current];
        if (activeNode) {
          activeNode.av += dx * -0.007;
          activeNode.tav += dx * -0.018;
        }
      }
      lastPointerXRef.current = e.clientX;
      return;
    }

    const d = dragRef.current;
    if (!d.active || d.source !== "pointer") return;

    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (!d.moved && Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(dy)) {
      d.moved = true;
    }
    if (!d.moved) return;

    pauseCyclesRef.current = 2;
    const n = RAIL_GARMENTS.length;
    const w = trackRef.current?.clientWidth ?? 360;
    const dragPxPerItem = Math.max(68, w * 0.22);
    const nextCam = d.startCam - dx / dragPxPerItem;
    camTargetRef.current = nextCam;
    camPosRef.current = nextCam;
    const nextFocused = ((Math.round(nextCam) % n) + n) % n;
    if (nextFocused !== lastSwipeSoundIdxRef.current) {
      lastSwipeSoundIdxRef.current = nextFocused;
      playMetalHangerSound(audioCtxRef, lastSoundTimeRef);
    }
    setFocusedIdx(nextFocused);
  };

  const handleTrackPointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d.active || d.source !== "pointer") return;
    if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    d.active = false;
    d.source = null;
    pauseCyclesRef.current = 2;
    const n = RAIL_GARMENTS.length;
    const snapped = Math.round(camTargetRef.current);
    camTargetRef.current = snapped;
    setFocusedIdx(((snapped % n) + n) % n);
    if (d.moved) {
      setTimeout(() => {
        dragRef.current.moved = false;
      }, 80);
    }
  };

  const triggerFly = async (idx: number) => {
    const el = itemRefs.current[idx];
    const bagBtn = document.querySelector("[data-bag-trigger]");
    if (
      !el ||
      !bagBtn ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;

    const r = el.getBoundingClientRect();
    const br = bagBtn.getBoundingClientRect();
    const img = document.createElement("img");
    img.src = RAIL_GARMENTS[idx].images.front;
    img.alt = "";
    img.className = "hg-fly";
    img.style.width = `${Math.min(180, r.width)}px`;
    img.style.height = `${Math.min(240, r.height)}px`;
    img.style.objectFit = "contain";
    document.body.appendChild(img);

    const sx = r.left + r.width / 2;
    const sy = r.top + r.height / 3;
    const tx = br.left + br.width / 2;
    const ty = br.top + br.height / 2;

    try {
      const anim = img.animate(
        [
          {
            transform: `translate3d(${sx - 80}px, ${sy - 100}px, 0) scale(1)`,
            opacity: 1,
          },
          {
            transform: `translate3d(${tx - 40}px, ${ty - 40}px, 0) scale(0.18)`,
            opacity: 0.2,
          },
        ],
        {
          duration: 680,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          fill: "forwards",
        }
      );
      await anim.finished;
    } catch {
      // ignore
    } finally {
      img.remove();
      bagBtn.classList.remove("hg-landed");
      void (bagBtn as HTMLElement).offsetWidth;
      bagBtn.classList.add("hg-landed");
    }
  };

  const handleAddToBag = async (idx: number) => {
    if (isFlying) return;
    const garment = RAIL_GARMENTS[idx];
    if (!garment) return;
    const size = selectedSizes[garment.id] ?? "M";
    const qty = quantities[garment.id] ?? 1;

    setIsFlying(true);
    await triggerFly(idx);
    addItem(garment, size, qty);
    setIsFlying(false);
    setOpenIdx(-1);
    openBag();
  };

  const currentGarment = RAIL_GARMENTS[focusedIdx] ?? RAIL_GARMENTS[0];
  const modalGarment: RailGarment | null =
    openIdx >= 0 ? RAIL_GARMENTS[openIdx] : null;
  const activeSize = modalGarment ? selectedSizes[modalGarment.id] ?? "M" : "M";
  const activeQty = modalGarment ? quantities[modalGarment.id] ?? 1 : 1;
  const isAvailable = modalGarment
    ? modalGarment.variants.find((v) => v.size === activeSize)?.available ??
      true
    : false;
  const showFocusedBar = activeIdx >= 0;

  return (
    <section
      id="perchero"
      aria-label="Perchero interactivo de Judith Buti"
      className="wr-room relative flex min-h-[calc(100svh-8px)] w-full flex-col justify-between gap-2 px-5 pt-20 pb-6 text-[#151412] md:min-h-[100svh] sm:px-10 sm:pt-24 sm:pb-10"
    >
      {/* H1 accesible para SEO sin recargar visualmente el encabezado del perchero */}
      <h1 className="sr-only">
        Judith Buti — Siluetas del Caribe · Colección en barra
      </h1>

      {/* Eyebrow limpio centrado encima del perchero (exacto al video) */}
      <div
        className={`wr-stage-fade relative z-10 mx-auto flex w-full max-w-[1440px] justify-center text-center ${
          modalGarment ? "pointer-events-none opacity-0" : "opacity-100"
        }`}
      >
        <p className="eyebrow">
          <span
            className="inline-block size-1.5 rounded-full bg-[#B83227]"
            aria-hidden="true"
          />
          Colección en barra · 09 piezas
        </p>
      </div>

      {/* ESCENARIO CENTRAL DEL PERCHERO (se desvanece suavemente al abrir zoom de prenda) */}
      <div
        className={`wr-stage wr-stage-fade mx-auto w-full max-w-[1220px] py-1 md:my-auto md:py-2 ${
          modalGarment
            ? "pointer-events-none scale-[0.98] opacity-0"
            : "scale-100 opacity-100"
        }`}
        onMouseLeave={() => {
          lastPointerXRef.current = null;
          if (window.innerWidth >= 768) {
            targetIdxRef.current = -1;
            setActiveIdx(-1);
          }
        }}
      >
        <div className="wr-bar-wrap">
          <div className="wr-bar">
            <span
              className="wr-bracket wr-bracket--left"
              aria-hidden="true"
            />
            <span
              className="wr-bracket wr-bracket--right"
              aria-hidden="true"
            />
          </div>
        </div>

        <div
          ref={trackRef}
          className="wr-track"
          aria-label="Perchero interactivo: desliza o toca una prenda"
          onPointerDown={handleTrackPointerDown}
          onPointerMove={handleTrackPointerMove}
          onPointerUp={handleTrackPointerEnd}
          onPointerCancel={handleTrackPointerEnd}
        >
          {RAIL_GARMENTS.map((g, idx) => (
            <button
              key={g.id}
              ref={(el) => {
                itemRefs.current[idx] = el;
              }}
              type="button"
              onMouseEnter={() => {
                if (window.innerWidth >= 768) hoverGarment(idx);
              }}
              onFocus={() => {
                if (window.innerWidth >= 768) hoverGarment(idx);
                else focusMobileGarment(idx);
              }}
              onClick={() => {
                if (dragRef.current.moved) return;
                if (window.innerWidth < 768) {
                  if (idx !== focusedIdx) focusMobileGarment(idx);
                  else {
                    setOpenIdx(idx);
                    setActiveView("front");
                  }
                } else {
                  hoverGarment(idx);
                  setOpenIdx(idx);
                  setActiveView("front");
                }
              }}
              aria-label={`${g.title} — ${g.priceFormatted} COP`}
              className="wr-item"
            >
              <div
                ref={(el) => {
                  swingRefs.current[idx] = el;
                }}
                className="wr-swing"
              >
                <MinimalHookSvg
                  svgRef={(el) => {
                    hookRefs.current[idx] = el;
                  }}
                />

                {/* Etiqueta colgante de papel conservada */}
                <div
                  ref={(el) => {
                    tagRefs.current[idx] = el;
                  }}
                  className="wr-tag"
                  aria-hidden="true"
                >
                  <svg viewBox="0 0 54 54" className="wr-string">
                    <path d="M 4 8 Q 12 36 18 34" />
                  </svg>
                  <div className="wr-tag-card">
                    <span className="wr-eyelet" />
                    <span className="wr-tag-no">No. {g.indexLabel}</span>
                    <span className="wr-tag-price">{g.priceFormatted}</span>
                    <span className="wr-tag-sub">{g.colorLabel}</span>
                  </div>
                </div>

                {/* Prenda limpia (topY=14) alineada exactamente al gancho */}
                <div className="wr-garment-box">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    ref={(el) => {
                      sideImgRefs.current[idx] = el;
                    }}
                    src={g.images.side}
                    alt=""
                    width={450}
                    height={800}
                    fetchPriority={idx <= 3 ? "high" : "auto"}
                    decoding="async"
                    draggable={false}
                    className="wr-garment-layer"
                  />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    ref={(el) => {
                      frontImgRefs.current[idx] = el;
                    }}
                    src={g.images.front}
                    alt={`${g.title} en ${g.colorLabel}`}
                    width={600}
                    height={800}
                    fetchPriority={idx <= 2 ? "high" : "auto"}
                    decoding="async"
                    draggable={false}
                    className="wr-garment-layer"
                    style={{ opacity: 0 }}
                  />
                </div>
              </div>

              <span
                ref={(el) => {
                  shadowRefs.current[idx] = el;
                }}
                className="wr-floor-shadow"
                aria-hidden="true"
              />
            </button>
          ))}
        </div>

        {/* Controles táctiles rápidos para adelantar/atrasar en móvil */}
        <div className="mt-1 flex items-center justify-center gap-3 md:hidden">
          <button
            type="button"
            onClick={() => stepMobileGarment(-1)}
            aria-label="Prenda anterior"
            className="flex size-9 items-center justify-center rounded-full bg-white text-[14px] text-[#151412] shadow-xs active:scale-95 cursor-pointer"
          >
            ←
          </button>
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#7C7770]">
            Desliza o toca una prenda
          </span>
          <button
            type="button"
            onClick={() => stepMobileGarment(1)}
            aria-label="Siguiente prenda"
            className="flex size-9 items-center justify-center rounded-full bg-white text-[14px] text-[#151412] shadow-xs active:scale-95 cursor-pointer"
          >
            →
          </button>
        </div>
      </div>

      {/* PIE MINIMALISTA CENTRADO (exacto al video):
          - En desktop en reposo: frase breve + botón píldora "Ver colección"
          - Con prenda enfocada o en móvil: cápsula flotante + título + precio */}
      <div
        className={`wr-stage-fade relative z-10 mx-auto flex w-full max-w-[780px] flex-col items-center gap-2.5 text-center ${
          modalGarment ? "pointer-events-none opacity-0" : "opacity-100"
        }`}
      >
        <div
          className={`flex flex-col items-center gap-2.5 ${
            showFocusedBar ? "flex" : "flex md:hidden"
          }`}
        >
          <div className="wr-pill-bar">
            <button
              type="button"
              onClick={() => {
                setOpenIdx(focusedIdx);
                setActiveView("front");
              }}
              className="text-[11.5px] font-semibold text-[#151412] hover:text-[#B83227] transition-colors cursor-pointer"
            >
              Ver prenda
            </button>

            <span className="h-3.5 w-px bg-[#151412]/12" aria-hidden="true" />

            <div className="flex items-center gap-1.5" aria-label="Cambiar prenda">
              {RAIL_GARMENTS.map((g, idx) => (
                <button
                  key={g.id}
                  type="button"
                  aria-label={`Seleccionar ${g.title}`}
                  aria-current={idx === focusedIdx ? "true" : undefined}
                  onClick={() => {
                    if (window.innerWidth < 768) {
                      focusMobileGarment(idx);
                    } else {
                      hoverGarment(idx);
                    }
                  }}
                  className={`wr-dot ${idx === focusedIdx ? "wr-dot--active" : ""}`}
                />
              ))}
            </div>

            <span className="h-3.5 w-px bg-[#151412]/12" aria-hidden="true" />

            <Link
              href={`/coleccion/${currentGarment.slug}`}
              aria-label={`Ver ficha completa de ${currentGarment.title}`}
              className="font-mono text-[11px] font-medium text-[#4D4A46] hover:text-[#151412]"
            >
              Ficha ↗
            </Link>
          </div>

          <div>
            <p className="font-display text-[24px] leading-none tracking-[-0.02em] sm:text-[28px]">
              {currentGarment.title}
            </p>
            <p className="mt-1 font-mono text-[12px] text-[#4D4A46]">
              {currentGarment.priceFormatted} COP · {currentGarment.colorLabel}
            </p>
          </div>
        </div>

        {/* Estado de reposo solo Desktop (exacto al 00:00 del video) */}
        <div
          className={`hidden flex-col items-center gap-3 ${
            showFocusedBar ? "md:hidden" : "md:flex"
          }`}
        >
          <p className="text-[13.5px] text-[#4D4A46]">
            Siluetas del Caribe cortadas a mano en Mingueo. Pasa el cursor sobre
            el perchero para explorar cada pieza.
          </p>
          <Link href="/coleccion" className="btn-secondary border border-[#151412]/10">
            Ver colección completa
          </Link>
        </div>
      </div>

      {/* VISTA DE ZOOM IN-SITU (estilo 00:05-00:06 del video: fondo limpio sin modal oscuro) */}
      {modalGarment && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={modalGarment.title}
          className="wr-zoom-stage fixed inset-0 z-50 flex flex-col justify-between overflow-y-auto bg-[#FAF8F5]/97 px-5 pt-20 pb-6 backdrop-blur-md sm:px-10 sm:pt-24 sm:pb-10"
          onClick={() => setOpenIdx(-1)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="mx-auto flex w-full max-w-[1040px] flex-1 flex-col justify-center gap-6 lg:grid lg:grid-cols-12 lg:items-center lg:gap-10"
          >
            {/* Botón cerrar limpio arriba derecha */}
            <div className="flex items-center justify-between lg:col-span-12">
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#7C7770]">
                No. {modalGarment.indexLabel} / 09 · {modalGarment.collectionName}
              </span>
              <button
                type="button"
                onClick={() => setOpenIdx(-1)}
                aria-label="Volver al perchero"
                className="flex size-10 items-center justify-center rounded-full bg-white text-[14px] text-[#151412] shadow-xs hover:bg-[#F2EDE6] cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Columna imagen protagonista en grande */}
            <div className="flex flex-col items-center lg:col-span-6">
              <div className="relative flex h-[38svh] min-h-[250px] w-full items-center justify-center sm:h-[460px]">
                {activeView !== "wear" && (
                  <div
                    className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2"
                    aria-hidden="true"
                  >
                    <MinimalHookSvg />
                  </div>
                )}
                <Image
                  src={modalGarment.images[activeView]}
                  alt={`${modalGarment.title} vista ${activeView}`}
                  fill
                  sizes="(min-width: 1024px) 460px, 92vw"
                  className={
                    activeView === "wear"
                      ? "rounded-2xl object-cover shadow-md"
                      : "object-contain pt-5 drop-shadow-[0_22px_28px_rgba(21,20,18,0.14)]"
                  }
                />
              </div>

              {/* Selector de 4 vistas estilo cápsula minimalista */}
              <div className="mt-4 inline-flex items-center gap-1 rounded-full bg-white p-1 shadow-xs">
                {(["front", "side", "back", "wear"] as const).map((view) => (
                  <button
                    key={view}
                    type="button"
                    onClick={() => setActiveView(view)}
                    className={`min-h-[36px] rounded-full px-3.5 font-mono text-[10.5px] uppercase transition-colors cursor-pointer ${
                      activeView === view
                        ? "bg-[#151412] text-[#FAF8F5] font-semibold"
                        : "text-[#4D4A46] hover:text-[#151412]"
                    }`}
                  >
                    {view === "front"
                      ? "Frente"
                      : view === "side"
                        ? "Lado"
                        : view === "back"
                          ? "Espalda"
                          : "Puesta"}
                  </button>
                ))}
              </div>
            </div>

            {/* Columna derecha: Detalles editoriales limpios */}
            <div className="flex flex-col justify-center lg:col-span-6">
              <h2 className="font-display text-[32px] leading-[1.0] tracking-[-0.02em] sm:text-[42px]">
                {modalGarment.title}
              </h2>
              <p className="mt-2 font-mono text-[13px] text-[#4D4A46]">
                {modalGarment.colorLabel} ·{" "}
                <strong className="text-[#151412]">
                  {modalGarment.priceFormatted} COP
                </strong>
                {modalGarment.compareAtFormatted && (
                  <s className="ml-2 text-[#7C7770]">
                    {modalGarment.compareAtFormatted}
                  </s>
                )}
              </p>

              <p className="mt-4 text-[14px] leading-relaxed text-[#4D4A46]">
                {modalGarment.blurb}
              </p>
              <p className="mt-2 font-mono text-[11px] text-[#7C7770]">
                {modalGarment.composition}
              </p>

              <div className="mt-6">
                <div className="flex justify-between font-mono text-[11px] uppercase tracking-[0.12em] text-[#7C7770]">
                  <span>Talla</span>
                  <b className="text-[#151412]">{activeSize}</b>
                </div>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {modalGarment.variants.map((v) => {
                    const on = activeSize === v.size;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        disabled={!v.available}
                        onClick={() =>
                          setSelectedSizes((prev) => ({
                            ...prev,
                            [modalGarment.id]: v.size,
                          }))
                        }
                        className={`min-h-[42px] min-w-[48px] rounded-full px-3.5 font-mono text-[12px] transition-colors cursor-pointer ${
                          on
                            ? "bg-[#151412] text-[#FAF8F5] font-semibold"
                            : "bg-white text-[#151412] hover:bg-[#EFEAE2]"
                        } ${
                          !v.available
                            ? "opacity-35 line-through cursor-not-allowed"
                            : ""
                        }`}
                      >
                        {v.size}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <div className="inline-flex h-[46px] items-center rounded-full bg-white px-2 shadow-xs">
                  <button
                    type="button"
                    onClick={() =>
                      setQuantities((p) => ({
                        ...p,
                        [modalGarment.id]: Math.max(1, activeQty - 1),
                      }))
                    }
                    className="flex size-10 items-center justify-center text-[15px] cursor-pointer"
                  >
                    −
                  </button>
                  <span className="w-8 text-center font-mono text-[13px] font-semibold">
                    {activeQty}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setQuantities((p) => ({
                        ...p,
                        [modalGarment.id]: activeQty + 1,
                      }))
                    }
                    className="flex size-10 items-center justify-center text-[15px] cursor-pointer"
                  >
                    +
                  </button>
                </div>

                <button
                  type="button"
                  disabled={!isAvailable || isFlying}
                  onClick={() => handleAddToBag(openIdx)}
                  className="btn-primary flex-1 justify-between disabled:opacity-40"
                >
                  <span>
                    {isFlying
                      ? "Añadiendo..."
                      : isAvailable
                        ? "Añadir a la bolsa"
                        : "Agotada"}
                  </span>
                  <span className="font-mono text-[12px]">
                    {modalGarment.priceFormatted}
                  </span>
                </button>

                <Link
                  href={`/coleccion/${modalGarment.slug}`}
                  className="btn-secondary"
                >
                  Ficha ↗
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
