"use client";

import { useEffect, useRef } from "react";

interface EmbroideredBoutiqueCanvasProps {
  /** Altura CSS del texto en píxeles (igual que la altura de línea de JUDITH) */
  heightPx: number;
  /** Color principal del hilo */
  threadColor?: string;
  /** Mostrar aguja de máquina de coser durante la animación */
  showNeedle?: boolean;
  /** Duración total de la costura en ms */
  durationMs?: number;
  /** Repetir la costura cada N ms (0 = solo una vez) */
  repeatIntervalMs?: number;
  /** Callback al completar la primera costura */
  onComplete?: () => void;
  className?: string;
}

type Pt = [number, number];
type StrokeDef =
  | { kind: "line"; from: Pt; to: Pt }
  | { kind: "quad"; from: Pt; cp: Pt; to: Pt };

/**
 * Esqueletos vectoriales normalizados (caja 0..42 x 0..100 por letra)
 * para "B O U T I Q U E" con proporciones editoriales clásicas.
 */
const LETTER_PATHS: Record<string, { width: number; strokes: StrokeDef[] }> = {
  B: {
    width: 44,
    strokes: [
      { kind: "line", from: [8, 12], to: [8, 88] },
      { kind: "line", from: [8, 12], to: [25, 12] },
      { kind: "quad", from: [25, 12], cp: [40, 12], to: [40, 29] },
      { kind: "quad", from: [40, 29], cp: [40, 48], to: [23, 48] },
      { kind: "line", from: [23, 48], to: [8, 48] },
      { kind: "line", from: [8, 48], to: [27, 48] },
      { kind: "quad", from: [27, 48], cp: [42, 48], to: [42, 68] },
      { kind: "quad", from: [42, 68], cp: [42, 88], to: [25, 88] },
      { kind: "line", from: [25, 88], to: [8, 88] },
    ],
  },
  O: {
    width: 50,
    strokes: [
      { kind: "quad", from: [25, 12], cp: [45, 12], to: [45, 50] },
      { kind: "quad", from: [45, 50], cp: [45, 88], to: [25, 88] },
      { kind: "quad", from: [25, 88], cp: [5, 88], to: [5, 50] },
      { kind: "quad", from: [5, 50], cp: [5, 12], to: [25, 12] },
    ],
  },
  U: {
    width: 46,
    strokes: [
      { kind: "line", from: [7, 12], to: [7, 64] },
      { kind: "quad", from: [7, 64], cp: [7, 88], to: [23, 88] },
      { kind: "quad", from: [23, 88], cp: [39, 88], to: [39, 64] },
      { kind: "line", from: [39, 64], to: [39, 12] },
    ],
  },
  T: {
    width: 44,
    strokes: [
      { kind: "line", from: [4, 12], to: [40, 12] },
      { kind: "line", from: [22, 12], to: [22, 88] },
    ],
  },
  I: {
    width: 22,
    strokes: [
      { kind: "line", from: [5, 12], to: [17, 12] },
      { kind: "line", from: [11, 12], to: [11, 88] },
      { kind: "line", from: [5, 88], to: [17, 88] },
    ],
  },
  Q: {
    width: 50,
    strokes: [
      { kind: "quad", from: [25, 12], cp: [45, 12], to: [45, 50] },
      { kind: "quad", from: [45, 50], cp: [45, 88], to: [25, 88] },
      { kind: "quad", from: [25, 88], cp: [5, 88], to: [5, 50] },
      { kind: "quad", from: [5, 50], cp: [5, 12], to: [25, 12] },
      { kind: "quad", from: [28, 72], cp: [38, 86], to: [48, 94] },
    ],
  },
  E: {
    width: 40,
    strokes: [
      { kind: "line", from: [35, 12], to: [8, 12] },
      { kind: "line", from: [8, 12], to: [8, 88] },
      { kind: "line", from: [8, 88], to: [36, 88] },
      { kind: "line", from: [8, 49], to: [31, 49] },
    ],
  },
};

const WORD = ["B", "O", "U", "T", "I", "Q", "U", "E"] as const;
const LETTER_GAP = 10;

interface StitchSample {
  x: number;
  y: number;
  nx: number;
  ny: number;
  jitter: number;
}

function buildStitchSamples(stepUnits: number): {
  totalWidth: number;
  samples: StitchSample[];
} {
  const samples: StitchSample[] = [];
  let cursorX = 0;

  WORD.forEach((ch, wordIdx) => {
    const def = LETTER_PATHS[ch];
    for (const s of def.strokes) {
      const pts: Pt[] = [];
      if (s.kind === "line") {
        const dx = s.to[0] - s.from[0];
        const dy = s.to[1] - s.from[1];
        const len = Math.hypot(dx, dy);
        const steps = Math.max(2, Math.ceil(len / stepUnits));
        for (let i = 0; i <= steps; i++) {
          const t = i / steps;
          pts.push([s.from[0] + dx * t, s.from[1] + dy * t]);
        }
      } else {
        const approxLen =
          Math.hypot(s.cp[0] - s.from[0], s.cp[1] - s.from[1]) +
          Math.hypot(s.to[0] - s.cp[0], s.to[1] - s.cp[1]);
        const steps = Math.max(4, Math.ceil(approxLen / stepUnits));
        for (let i = 0; i <= steps; i++) {
          const t = i / steps;
          const u = 1 - t;
          const x =
            u * u * s.from[0] + 2 * u * t * s.cp[0] + t * t * s.to[0];
          const y =
            u * u * s.from[1] + 2 * u * t * s.cp[1] + t * t * s.to[1];
          pts.push([x, y]);
        }
      }

      for (let i = 0; i < pts.length; i++) {
        const prev = pts[Math.max(0, i - 1)];
        const next = pts[Math.min(pts.length - 1, i + 1)];
        const angle = Math.atan2(next[1] - prev[1], next[0] - prev[0]);
        const nx = Math.cos(angle + Math.PI / 2);
        const ny = Math.sin(angle + Math.PI / 2);
        const seed = Math.sin((samples.length + 1) * 12.9898) * 43758.5453;
        const jitter = (seed - Math.floor(seed) - 0.5) * 0.22;
        samples.push({
          x: cursorX + pts[i][0],
          y: pts[i][1],
          nx,
          ny,
          jitter,
        });
      }
    }
    cursorX += def.width + (wordIdx < WORD.length - 1 ? LETTER_GAP : 0);
  });

  return { totalWidth: cursorX, samples };
}

export function EmbroideredBoutiqueCanvas({
  heightPx,
  threadColor = "#B83227",
  showNeedle = true,
  durationMs = 2100,
  repeatIntervalMs = 0,
  onComplete,
  className = "",
}: EmbroideredBoutiqueCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const isLarge = heightPx >= 36;
    const stepUnits = isLarge ? 2.1 : 3.2;
    const { totalWidth, samples } = buildStitchSamples(stepUnits);

    const scale = heightPx / 100;
    const padX = Math.max(6, Math.round(heightPx * 0.22));
    const padTop = showNeedle ? Math.max(8, Math.round(heightPx * 0.28)) : 2;
    const padBottom = Math.max(3, Math.round(heightPx * 0.1));
    const cssWidth = Math.ceil(totalWidth * scale + padX * 2);
    const cssHeight = Math.ceil(heightPx + padTop + padBottom);

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(cssWidth * dpr);
    canvas.height = Math.round(cssHeight * dpr);
    canvas.style.width = `${cssWidth}px`;
    canvas.style.height = `${cssHeight}px`;

    const halfStitchWidth = isLarge
      ? Math.max(1.4, heightPx * 0.042)
      : Math.max(0.75, heightPx * 0.032);
    const threadLineW = isLarge
      ? Math.max(1.15, heightPx * 0.03)
      : 0.9;
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const drawStitchesUpTo = (count: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cssWidth, cssHeight);

      const maxIdx = Math.min(samples.length, Math.max(0, Math.floor(count)));
      ctx.lineCap = "round";

      for (let i = 0; i < maxIdx; i++) {
        const s = samples[i];
        const cx = padX + s.x * scale;
        const cy = padTop + s.y * scale;
        const hw = halfStitchWidth * (1 + s.jitter * 0.35);
        const sx = cx - s.nx * hw;
        const sy = cy - s.ny * hw;
        const ex = cx + s.nx * hw;
        const ey = cy + s.ny * hw;

        // 1. Sombra de relieve 3D del hilo
        ctx.strokeStyle = "rgba(21, 20, 18, 0.24)";
        ctx.lineWidth = threadLineW * 1.15;
        ctx.beginPath();
        ctx.moveTo(sx + 0.45, sy + 0.85);
        ctx.lineTo(ex + 0.45, ey + 0.85);
        ctx.stroke();

        // 2. Hilo satín principal
        ctx.strokeStyle = threadColor;
        ctx.lineWidth = threadLineW;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(ex, ey);
        ctx.stroke();

        // 3. Brillo sedoso central
        ctx.strokeStyle = "rgba(255, 245, 240, 0.34)";
        ctx.lineWidth = Math.max(0.5, threadLineW * 0.34);
        ctx.beginPath();
        ctx.moveTo(cx - s.nx * hw * 0.28, cy - s.ny * hw * 0.28);
        ctx.lineTo(cx + s.nx * hw * 0.28, cy + s.ny * hw * 0.28);
        ctx.stroke();
      }

      // Aguja de máquina de coser + hebra en la puntada activa
      if (showNeedle && maxIdx > 0 && maxIdx < samples.length) {
        const active = samples[maxIdx - 1];
        const ax = padX + active.x * scale;
        const ay = padTop + active.y * scale;
        const bounce = Math.abs(Math.sin(maxIdx * 0.55)) * Math.max(2, heightPx * 0.08);

        ctx.save();
        ctx.translate(ax, ay - bounce);
        ctx.rotate(0.28);

        const needleLen = Math.max(11, heightPx * 0.42);
        const needleW = Math.max(1.1, heightPx * 0.032);

        // Hilo entrando al ojo de la aguja
        ctx.strokeStyle = threadColor;
        ctx.lineWidth = Math.max(0.9, heightPx * 0.022);
        ctx.beginPath();
        ctx.moveTo(0, -needleLen * 0.72);
        ctx.bezierCurveTo(
          needleLen * 0.45,
          -needleLen * 1.15,
          needleLen * 0.9,
          -needleLen * 0.45,
          needleLen * 1.4,
          -needleLen * 0.95
        );
        ctx.stroke();

        // Cuerpo metálico de la aguja
        ctx.strokeStyle = "#2A2824";
        ctx.lineWidth = needleW;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -needleLen);
        ctx.stroke();

        // Brillo metálico
        ctx.strokeStyle = "#ECEAE4";
        ctx.lineWidth = Math.max(0.5, needleW * 0.45);
        ctx.beginPath();
        ctx.moveTo(-needleW * 0.2, -needleLen * 0.15);
        ctx.lineTo(-needleW * 0.2, -needleLen * 0.85);
        ctx.stroke();

        ctx.restore();
      }
    };

    if (reducedMotion || durationMs <= 0) {
      drawStitchesUpTo(samples.length);
      onCompleteRef.current?.();
      return;
    }

    let rafId = 0;
    let intervalId = 0;
    let startTime = 0;
    let completedOnce = false;

    const runCycle = () => {
      cancelAnimationFrame(rafId);
      startTime = performance.now();

      const step = (now: number) => {
        const elapsed = now - startTime;
        const p = Math.min(1, elapsed / durationMs);
        drawStitchesUpTo(p * samples.length);

        if (p < 1) {
          rafId = requestAnimationFrame(step);
        } else {
          drawStitchesUpTo(samples.length);
          if (!completedOnce) {
            completedOnce = true;
            onCompleteRef.current?.();
          }
        }
      };

      rafId = requestAnimationFrame(step);
    };

    runCycle();

    if (repeatIntervalMs > 0) {
      intervalId = window.setInterval(() => {
        if (!document.hidden) runCycle();
      }, repeatIntervalMs);
    }

    return () => {
      cancelAnimationFrame(rafId);
      if (intervalId) window.clearInterval(intervalId);
    };
  }, [heightPx, threadColor, showNeedle, durationMs, repeatIntervalMs]);

  return (
    <canvas
      ref={canvasRef}
      aria-label="BOUTIQUE"
      role="img"
      className={`inline-block align-middle ${className}`}
    />
  );
}
