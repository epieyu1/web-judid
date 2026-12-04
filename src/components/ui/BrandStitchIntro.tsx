"use client";

import { useCallback, useEffect, useState } from "react";
import { EmbroideredBoutiqueCanvas } from "@/components/ui/EmbroideredBoutiqueCanvas";

const INTRO_KEY = "jb_stitch_intro_v1";

/**
 * Escena introductoria breve (~2.5s) al entrar por primera vez en la sesión:
 * muestra en grande sobre tela de lino cómo se borda "BOUTIQUE" puntada a puntada
 * con hilo satín 3D y aguja de máquina de coser antes de revelar el storefront.
 */
export function BrandStitchIntro() {
  const [phase, setPhase] = useState<"idle" | "playing" | "fading" | "done">(
    "idle"
  );
  const [stitchHeight, setStitchHeight] = useState(44);

  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    let seen = false;
    try {
      seen = window.sessionStorage.getItem(INTRO_KEY) === "1";
    } catch {
      seen = false;
    }

    if (reduced || seen) {
      queueMicrotask(() => setPhase("done"));
      return;
    }

    const isMob = window.innerWidth < 640;
    queueMicrotask(() => {
      setStitchHeight(isMob ? 30 : 46);
      setPhase("playing");
    });
  }, []);

  const dismiss = useCallback(() => {
    try {
      window.sessionStorage.setItem(INTRO_KEY, "1");
    } catch {
      // ignore
    }
    setPhase((prev) => (prev === "done" ? "done" : "fading"));
  }, []);

  useEffect(() => {
    if (phase !== "fading") return;
    const t = window.setTimeout(() => setPhase("done"), 480);
    return () => window.clearTimeout(t);
  }, [phase]);

  useEffect(() => {
    if (phase !== "playing") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") dismiss();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, dismiss]);

  if (phase === "idle" || phase === "done") return null;

  return (
    <div
      role="status"
      aria-label="Judith Boutique — Bordado de entrada"
      onClick={dismiss}
      className={`fixed inset-0 z-[70] flex flex-col items-center justify-center px-6 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        phase === "fading"
          ? "pointer-events-none -translate-y-2 opacity-0"
          : "opacity-100"
      }`}
      style={{
        backgroundColor: "#FAF8F5",
        backgroundImage:
          "repeating-linear-gradient(0deg, rgba(21,20,18,0.018) 0px, rgba(21,20,18,0.018) 1px, transparent 1px, transparent 4px), repeating-linear-gradient(90deg, rgba(21,20,18,0.018) 0px, rgba(21,20,18,0.018) 1px, transparent 1px, transparent 4px)",
      }}
    >
      <div className="flex flex-col items-center text-center">
        {/* Emblema JB */}
        <span
          aria-hidden="true"
          className="mb-4 flex size-11 items-center justify-center rounded-full border border-[#151412]/20 bg-[#F2EDE6]/80 font-display text-[18px] tracking-[-0.04em] text-[#151412]"
        >
          J<span className="text-[#B83227]">B</span>
        </span>

        {/* JUDITH + BOUTIQUE cosiéndose puntada a puntada */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3.5">
          <span className="font-display text-[30px] font-normal uppercase leading-none tracking-[0.08em] text-[#151412] sm:text-[46px]">
            JUDITH
          </span>
          <EmbroideredBoutiqueCanvas
            heightPx={stitchHeight}
            threadColor="#B83227"
            showNeedle={true}
            durationMs={2100}
            repeatIntervalMs={0}
            onComplete={() => {
              window.setTimeout(dismiss, 380);
            }}
            className="-mt-1"
          />
        </div>

        <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.2em] text-[#7C7770]">
          Confección a medida · Mingueo
        </p>
      </div>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          dismiss();
        }}
        className="mt-10 font-mono text-[10px] uppercase tracking-[0.16em] text-[#7C7770] transition-colors hover:text-[#151412] cursor-pointer"
      >
        Saltar →
      </button>
    </div>
  );
}
