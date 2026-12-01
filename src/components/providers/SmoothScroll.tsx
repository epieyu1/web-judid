"use client";

import { useEffect } from "react";

/**
 * Proveedor ligero sin secuestro de rueda (Zero Scroll Hijacking).
 * Se desactivó Lenis + GSAP ticker global porque interceptaba todos los eventos
 * de wheel/touch y degradaba severamente los FPS cuando convivía con Three.js WebGL.
 */
export function SmoothScroll() {
  useEffect(() => {
    document.documentElement.classList.add("js-enabled");
  }, []);

  return null;
}
