"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RAIL_GARMENTS, type RailGarment } from "@/content/rail-data";
import { useBag } from "./BagContext";

const clamp = (v: number, min: number, max: number) =>
  Math.max(min, Math.min(max, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeSmooth = (t: number) => t * t * (3 - 2 * t);
const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

// Dimensiones y proporciones exactas medidas en los masters PNG (canvas 700x980 front, 320x980 side)
// Ápice del gancho fotográfico en y=18px, apoyo interior sobre la barra en y=22px (22/980 = 0.02245)
const HOOK_CONTACT_NORM_Y = 22 / 980;
const PLANE_FRONT_W = 700 / 980;
const PLANE_H = 1.0;

interface GarmentMetrics {
  frontRatio: number; // ancho real de tela / 980
  sideRatio: number;  // ancho real de perfil / 980
  turnDir: 1 | -1;    // sentido natural de giro según orientación del perfil
}

const GARMENT_METRICS: GarmentMetrics[] = [
  { frontRatio: 474 / 980, sideRatio: 188 / 980, turnDir: 1 },  // g1
  { frontRatio: 500 / 980, sideRatio: 227 / 980, turnDir: -1 }, // g2
  { frontRatio: 396 / 980, sideRatio: 239 / 980, turnDir: 1 },  // g3
  { frontRatio: 395 / 980, sideRatio: 160 / 980, turnDir: 1 },  // g4
  { frontRatio: 405 / 980, sideRatio: 268 / 980, turnDir: 1 },  // g5
  { frontRatio: 445 / 980, sideRatio: 213 / 980, turnDir: 1 },  // g6
  { frontRatio: 374 / 980, sideRatio: 235 / 980, turnDir: 1 },  // g7
  { frontRatio: 473 / 980, sideRatio: 279 / 980, turnDir: 1 },  // g8
  { frontRatio: 345 / 980, sideRatio: 180 / 980, turnDir: 1 },  // g9
];

const VERTEX_SHADER = `
  uniform float uBend;
  varying vec2 vUv;
  varying float vShade;

  void main() {
    vUv = uv;
    vec3 pos = position;

    // Relieve cilíndrico sutil SOLO durante el giro intermedio; 0.0 exacto en reposo (side) y frente (front)
    float xNorm = (uv.x - 0.5) * 2.0;
    float yFromTop = 1.0 - uv.y;
    float bodyEnvelope = smoothstep(0.14, 0.30, yFromTop) * smoothstep(1.0, 0.90, yFromTop);
    pos.z += (1.0 - xNorm * xNorm) * uBend * bodyEnvelope;

    vec3 n = normalize(vec3(-xNorm * uBend * 3.8 * bodyEnvelope, 0.02, 1.0));
    vec3 normalView = normalize(normalMatrix * n);
    vec3 lightDir = normalize(vec3(0.12, 0.32, 0.94));
    float diff = dot(normalView, lightDir);
    vShade = mix(0.97, 1.015, clamp(diff * 0.5 + 0.5, 0.0, 1.0));

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  uniform sampler2D uMapSide;
  uniform sampler2D uMapFront;
  uniform float uFade;
  uniform float uSideScaleX;
  uniform float uFrontScaleX;
  uniform float uOpacity;
  varying vec2 vUv;
  varying float vShade;

  vec4 sampleClamped(sampler2D tex, vec2 uv) {
    if (uv.x < 0.002 || uv.x > 0.998 || uv.y < 0.002 || uv.y > 0.998) {
      return vec4(0.0);
    }
    return texture2D(tex, uv);
  }

  void main() {
    float sideUvX = (vUv.x - 0.5) * (700.0 / 320.0) / max(uSideScaleX, 0.05) + 0.5;
    float frontUvX = (vUv.x - 0.5) / max(uFrontScaleX, 0.05) + 0.5;

    vec4 colS = uFade < 0.999 ? sampleClamped(uMapSide, vec2(sideUvX, vUv.y)) : vec4(0.0);
    vec4 colF = uFade > 0.001 ? sampleClamped(uMapFront, vec2(frontUvX, vUv.y)) : vec4(0.0);

    float alpha = mix(colS.a, colF.a, uFade) * uOpacity;
    if (alpha < 0.08) discard;

    // Mezcla limpia sin halo oscuro ni transparencia hacia el fondo
    vec3 rgbS = colS.a > 0.02 ? colS.rgb : colF.rgb;
    vec3 rgbF = colF.a > 0.02 ? colF.rgb : colS.rgb;
    vec3 col = mix(rgbS, rgbF, uFade) * vShade;

    gl_FragColor = vec4(col, alpha);
  }
`;

interface GarmentNode {
  x: number;
  tx: number;
  rawP: number;
  tp: number;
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
      <path
        d="M 10.2 10.5 C 10.2 6.2 11.8 4.2 14 4.2"
        fill="none"
        stroke="rgba(21,20,18,0.42)"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M 14 31 L 14 15.5 C 14 12.2 18 11.2 18 7.6 C 18 5.0 16.2 4.2 14 4.2"
        fill="none"
        stroke="#2A2926"
        strokeWidth="1.85"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Hangar3DRail() {
  const { addItem, openBag, openCustomOrder } = useBag();
  const [focusedIdx, setFocusedIdx] = useState<number>(2);
  const [openIdx, setOpenIdx] = useState<number>(-1);
  const [activeView, setActiveView] = useState<"front" | "side" | "back">(
    "front"
  );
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
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const swingRefs = useRef<(HTMLDivElement | null)[]>([]);
  const tagRefs = useRef<(HTMLDivElement | null)[]>([]);
  const sideFallbackRefs = useRef<(HTMLImageElement | null)[]>([]);
  const frontFallbackRefs = useRef<(HTMLImageElement | null)[]>([]);
  const shadowRefs = useRef<(HTMLSpanElement | null)[]>([]);

  // Control de estado en escritorio: hover directo o auto-pase pausado
  const hoveredIdxRef = useRef<number>(-1);
  const autoTargetIdxRef = useRef<number>(2);
  const autoTurnIdxRef = useRef<number>(2);
  const autoPhaseRef = useRef<"show" | "rest">("show");
  const isHoveringDesktopRef = useRef<boolean>(false);
  const pauseAutoBeatsRef = useRef<number>(0);

  // Control de cámara en móvil
  const camPosRef = useRef<number>(2);
  const camTargetRef = useRef<number>(2);
  const prevCamRef = useRef<number>(2);
  const pauseMobileCyclesRef = useRef<number>(0);
  const wasDesktopRef = useRef<boolean>(true);

  const nodesRef = useRef<GarmentNode[]>(
    RAIL_GARMENTS.map((_, i) => ({
      x: (i - (RAIL_GARMENTS.length - 1) / 2) * 115,
      tx: (i - (RAIL_GARMENTS.length - 1) / 2) * 115,
      rawP: i === 2 ? 1 : 0,
      tp: i === 2 ? 1 : 0,
      a: 0,
      av: 0,
      ta: 0,
      tav: 0,
    }))
  );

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
    const trackEl = trackRef.current;
    const canvasEl = canvasRef.current;
    if (!trackEl) return;

    const n = RAIL_GARMENTS.length;
    let renderer: THREE.WebGLRenderer | null = null;
    let scene: THREE.Scene | null = null;
    let camera: THREE.OrthographicCamera | null = null;
    const pivots: THREE.Group[] = [];
    const materials: THREE.ShaderMaterial[] = [];
    const textures: THREE.Texture[] = [];
    const geometries: THREE.BufferGeometry[] = [];
    const texReady = Array.from({ length: n }, () => ({
      side: false,
      front: false,
    }));
    let webglReady = false;

    if (canvasEl) {
      try {
        renderer = new THREE.WebGLRenderer({
          canvas: canvasEl,
          alpha: true,
          antialias: true,
          powerPreference: "high-performance",
        });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.outputColorSpace = THREE.SRGBColorSpace;

        scene = new THREE.Scene();
        camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);

        // Pivote exacto en (0, 0) = apoyo del gancho fotográfico sobre la barra
        const sharedGeo = new THREE.PlaneGeometry(PLANE_FRONT_W, PLANE_H, 28, 36);
        sharedGeo.translate(0, -PLANE_H / 2 + HOOK_CONTACT_NORM_Y, 0);
        geometries.push(sharedGeo);

        const loader = new THREE.TextureLoader();

        for (let i = 0; i < n; i++) {
          const texSide = loader.load(RAIL_GARMENTS[i].images.side, () => {
            texReady[i].side = true;
          });
          texSide.colorSpace = THREE.SRGBColorSpace;
          texSide.anisotropy = 4;
          textures.push(texSide);

          const texFront = loader.load(RAIL_GARMENTS[i].images.front, () => {
            texReady[i].front = true;
          });
          texFront.colorSpace = THREE.SRGBColorSpace;
          texFront.anisotropy = 4;
          textures.push(texFront);

          const mat = new THREE.ShaderMaterial({
            vertexShader: VERTEX_SHADER,
            fragmentShader: FRAGMENT_SHADER,
            uniforms: {
              uMapSide: { value: texSide },
              uMapFront: { value: texFront },
              uFade: { value: i === 2 ? 1.0 : 0.0 },
              uSideScaleX: { value: 1.0 },
              uFrontScaleX: { value: 1.0 },
              uBend: { value: 0.0 },
              uOpacity: { value: 1.0 },
            },
            transparent: true,
            side: THREE.DoubleSide,
            depthWrite: false,
          });
          materials.push(mat);

          const mesh = new THREE.Mesh(sharedGeo, mat);
          const pivot = new THREE.Group();
          pivot.add(mesh);
          scene.add(pivot);
          pivots.push(pivot);
        }

        webglReady = true;
      } catch {
        webglReady = false;
      }
    }

    let lastW = 0;
    let lastH = 0;
    let raf = 0;
    let isHeroVisible = true;
    let lastNow = performance.now();

    const tick = (now: number) => {
      if (!isHeroVisible) {
        raf = 0;
        return;
      }
      const dtSec = clamp((now - lastNow) / 1000, 0.004, 0.05);
      const dt = dtSec * 60;
      lastNow = now;

      const w = trackEl.clientWidth;
      const h = trackEl.clientHeight;
      const nodes = nodesRef.current;

      // La barra horizontal está en y=0..4px de .wr-track; anclamos el apoyo del gancho en y=2px
      const barContactY = 2;
      const baseBoxH = Math.max(250, h - 10);
      const pxPerUnit = baseBoxH / PLANE_H;

      if (webglReady && renderer && camera && w > 0 && h > 0) {
        if (w !== lastW || h !== lastH) {
          lastW = w;
          lastH = h;
          renderer.setSize(w, h, false);
        }
        const halfW = w / (2 * pxPerUnit);
        const halfH = h / (2 * pxPerUnit);
        if (
          Math.abs(camera.right - halfW) > 0.0001 ||
          Math.abs(camera.top - halfH) > 0.0001
        ) {
          camera.left = -halfW;
          camera.right = halfW;
          camera.top = halfH;
          camera.bottom = -halfH;
          camera.updateProjectionMatrix();
        }
        camera.position.set(0, 0, 10);
      }

      const barWorldY = (h / 2 - barContactY) / pxPerUnit;
      const isDesktop = w >= 768;

      if (w > 0 && isDesktop !== wasDesktopRef.current) {
        wasDesktopRef.current = isDesktop;
        if (!isDesktop) {
          camPosRef.current = autoTurnIdxRef.current;
          camTargetRef.current = autoTurnIdxRef.current;
        } else {
          const synced = ((Math.round(camTargetRef.current) % n) + n) % n;
          autoTurnIdxRef.current = synced;
          autoTargetIdxRef.current = synced;
          autoPhaseRef.current = "show";
        }
      }

      if (w > 0 && isDesktop) {
        // MODO ESCRITORIO:
        // Todas las prendas cuelgan de perfil (side) 100% rectas a lo largo de la barra.
        // Solo la prenda bajo hover (o la de turno en auto-pase) gira suavemente a frente.
        const activeTarget =
          hoveredIdxRef.current >= 0
            ? hoveredIdxRef.current
            : autoTargetIdxRef.current;

        for (let i = 0; i < n; i++) {
          const it = nodes[i];
          it.tp = i === activeTarget ? 1 : 0;

          if (reduced) {
            it.rawP = it.tp;
          } else if (it.rawP !== it.tp) {
            const duration = it.tp > it.rawP ? 0.92 : 0.86;
            const step = dtSec / duration;
            if (it.tp > it.rawP) {
              it.rawP = Math.min(1, it.rawP + step);
            } else {
              it.rawP = Math.max(0, it.rawP - step);
            }
          }
        }

        // Espaciado adaptativo por silueta real: cero amontonamiento en cualquier ancho de escritorio
        const sideScaleBase = 0.88;
        const frontScaleBase = 1.04;
        const sideGap = clamp(w * 0.022, 16, 30);
        const frontExtraGap = clamp(w * 0.032, 24, 44);

        const rawSlotWidths = nodes.map((it, i) => {
          const e = easeInOutCubic(it.rawP);
          const m = GARMENT_METRICS[i];
          const bodySidePx = m.sideRatio * baseBoxH * sideScaleBase;
          const bodyFrontPx = m.frontRatio * baseBoxH * frontScaleBase;
          return lerp(bodySidePx + sideGap, bodyFrontPx + frontExtraGap, e);
        });

        const rawTotalW = rawSlotWidths.reduce((acc, v) => acc + v, 0);
        const maxRackSpan = Math.max(420, Math.min(w - 116, 1120));
        const fitFactor = rawTotalW > maxRackSpan ? maxRackSpan / rawTotalW : 1;

        let cursorX = -(rawTotalW * fitFactor) / 2;
        for (let i = 0; i < n; i++) {
          const slotW = rawSlotWidths[i] * fitFactor;
          nodes[i].tx = cursorX + slotW / 2;
          cursorX += slotW;
        }

        const posLerp = 1 - Math.exp(-8.5 * dtSec);

        for (let i = 0; i < n; i++) {
          const it = nodes[i];
          const prevX = it.x;
          it.x = reduced ? it.tx : lerp(it.x, it.tx, posLerp);
          if (Math.abs(it.tx - it.x) < 0.08) it.x = it.tx;
          const vx = (it.x - prevX) / Math.max(dtSec * 60, 0.25);

          const e = easeInOutCubic(it.rawP);
          const m = GARMENT_METRICS[i];
          const scale = lerp(sideScaleBase, frontScaleBase, e) * fitFactor;

          if (reduced) {
            it.a = 0;
            it.ta = 0;
          } else {
            // Péndulo mínimo amortiguado solo al desplazarse; exactamente 0.0° en reposo
            it.av = (it.av + vx * -0.028 * dt + (0 - it.a) * 0.14 * dt) * Math.pow(0.76, dt);
            it.a = clamp(it.a + it.av * dt, -0.45, 0.45);
            if (Math.abs(it.a) < 0.004 && Math.abs(it.av) < 0.004) {
              it.a = 0;
              it.av = 0;
            }

            it.tav = (it.tav + vx * -0.14 * dt + (0 - it.ta) * 0.11 * dt) * Math.pow(0.80, dt);
            it.ta = clamp(it.ta + it.tav * dt, -2.5, 2.5);
          }

          // Geometría continua del giro Lado -> Frente -> Lado:
          // - En reposo (e=0): side 100% plano, 0° de rotación, 0 deformación
          // - En tránsito (e~0.42): ancho de side y front emparejados exactamente al cruzar
          // - De frente (e=1): front 100% plano, 0° de rotación, 0 deformación
          const handoffRatio = clamp((m.sideRatio * 1.2) / m.frontRatio, 0.42, 0.88);
          const sideScaleX = lerp(1.0, 1.2, clamp(e / 0.48, 0, 1));
          const frontScaleX = lerp(
            handoffRatio,
            1.0,
            easeSmooth(clamp((e - 0.30) / 0.70, 0, 1))
          );
          const fade = clamp((e - 0.28) / 0.26, 0, 1);
          const fadeSmooth = easeSmooth(fade);

          // Giro suave de la percha en el eje Y que vuelve a 0° en ambos extremos
          const yawDeg = m.turnDir * Math.sin(Math.PI * e) * 18;
          const bend = Math.sin(Math.PI * e) * 0.032;

          const el = itemRefs.current[i];
          const swing = swingRefs.current[i];
          const tag = tagRefs.current[i];
          const sideFallback = sideFallbackRefs.current[i];
          const frontFallback = frontFallbackRefs.current[i];
          const shadow = shadowRefs.current[i];

          if (el) {
            const hitW = rawSlotWidths[i] * fitFactor;
            el.style.width = `${hitW.toFixed(1)}px`;
            el.style.marginLeft = `${(-hitW / 2).toFixed(1)}px`;
            el.style.opacity = "1";
            el.style.pointerEvents = "auto";
            el.style.transform = `translate3d(${it.x.toFixed(1)}px, 0, ${(e * 28).toFixed(1)}px)`;
            el.style.zIndex = String(
              i === activeTarget
                ? 50
                : Math.round(30 - Math.abs(i - (activeTarget >= 0 ? activeTarget : 4)) * 2)
            );
          }

          if (swing) {
            swing.style.transform = `rotateZ(${it.a.toFixed(2)}deg)`;
          }
          if (tag) {
            const tagOp = clamp((e - 0.58) * 2.4, 0, 1);
            tag.style.opacity = tagOp.toFixed(2);
            tag.style.transform = `translate3d(${(e * 6).toFixed(1)}px, 0, 12px) rotateZ(${(it.ta + (1 - e) * 0.6).toFixed(2)}deg)`;
          }

          const useWebGL =
            webglReady &&
            pivots[i] &&
            materials[i] &&
            texReady[i].side &&
            texReady[i].front;

          if (useWebGL) {
            const pivot = pivots[i];
            const mat = materials[i];
            pivot.visible = true;
            pivot.position.set(it.x / pxPerUnit, barWorldY, e * 0.6);
            pivot.rotation.set(
              0,
              (yawDeg * Math.PI) / 180,
              (-it.a * Math.PI) / 180
            );
            pivot.scale.setScalar(scale);

            mat.uniforms.uFade.value = fadeSmooth;
            mat.uniforms.uSideScaleX.value = sideScaleX;
            mat.uniforms.uFrontScaleX.value = frontScaleX;
            mat.uniforms.uBend.value = bend;
            mat.uniforms.uOpacity.value = 1.0;

            if (sideFallback) sideFallback.style.opacity = "0";
            if (frontFallback) frontFallback.style.opacity = "0";
          } else {
            if (pivots[i]) pivots[i].visible = false;
            if (sideFallback && frontFallback) {
              const imgScale = scale;
              sideFallback.style.opacity = (1 - fadeSmooth).toFixed(3);
              sideFallback.style.transform = `scale(${(imgScale * sideScaleX).toFixed(3)}, ${imgScale.toFixed(3)}) rotateY(${yawDeg.toFixed(1)}deg)`;
              frontFallback.style.opacity = fadeSmooth.toFixed(3);
              frontFallback.style.transform = `scale(${(imgScale * frontScaleX).toFixed(3)}, ${imgScale.toFixed(3)}) rotateY(${yawDeg.toFixed(1)}deg)`;
            }
          }

          if (shadow) {
            const shadowScaleX = lerp(0.32, 0.72, e) * fitFactor;
            shadow.style.transform = `translateX(-50%) scaleX(${shadowScaleX.toFixed(3)})`;
            shadow.style.opacity = (e * 0.44).toFixed(2);
          }
        }
      } else if (w > 0) {
        // MODO MÓVIL (< 768px): centro absoluto + 2 vecinas 100% verticales, simétricas y completamente dentro del encuadre
        const camGoal = camTargetRef.current;
        const camCur = camPosRef.current;
        const alphaCam = 1 - Math.pow(1 - 0.095, dt);
        const cam =
          reduced || dragRef.current.active
            ? camGoal
            : camCur + (camGoal - camCur) * alphaCam;
        camPosRef.current = Math.abs(camGoal - cam) < 0.0006 ? camGoal : cam;
        prevCamRef.current = camPosRef.current;

        const centerScale = 0.9;
        const sideScale = 0.76;
        const cFloor = Math.floor(camPosRef.current);
        const c0 = ((cFloor % n) + n) % n;
        const c1 = (c0 + 1) % n;
        const cFrac = camPosRef.current - cFloor;
        const halfCenter =
          lerp(
            GARMENT_METRICS[c0].frontRatio,
            GARMENT_METRICS[c1].frontRatio,
            cFrac
          ) *
          baseBoxH *
          centerScale *
          0.5;
        const mobileGap = clamp(w * 0.072, 20, 34);

        for (let i = 0; i < n; i++) {
          const it = nodes[i];
          const m = GARMENT_METRICS[i];

          let rel = i - camPosRef.current;
          rel = ((rel % n) + n) % n;
          if (rel > n / 2) rel -= n;
          const dist = Math.abs(rel);

          // Solo la prenda que llega al centro gira a frente; las vecinas cuelgan 100% rectas a plomo
          const e = easeInOutCubic(clamp(1 - dist / 0.68, 0, 1));
          const scale = lerp(sideScale, centerScale, e);

          // Cero inclinación lateral en móvil para caída vertical impecable
          it.a = 0;
          it.av = 0;
          it.ta = 0;
          it.tav = 0;

          const halfSelf = m.sideRatio * baseBoxH * sideScale * 0.5;
          const maxSafeCenter = Math.max(82, w * 0.5 - halfSelf - 18);
          const unitStep = Math.min(
            halfCenter + mobileGap + halfSelf,
            maxSafeCenter
          );
          const x =
            Math.sign(rel) *
            (Math.min(dist, 1) * unitStep +
              Math.max(0, dist - 1) * (unitStep * 0.85));

          const neighborOpacity = lerp(0.88, 1.0, e);
          const edgeFade =
            dist <= 1.04 ? 1 : clamp((1.3 - dist) / 0.26, 0, 1);
          const itemOpacity = neighborOpacity * edgeFade;

          const handoffRatio = clamp((m.sideRatio * 1.2) / m.frontRatio, 0.42, 0.88);
          const sideScaleX = lerp(1.0, 1.2, clamp(e / 0.48, 0, 1));
          const frontScaleX = lerp(
            handoffRatio,
            1.0,
            easeSmooth(clamp((e - 0.30) / 0.70, 0, 1))
          );
          const fadeSmooth = easeSmooth(clamp((e - 0.28) / 0.26, 0, 1));
          const yawDeg = m.turnDir * Math.sin(Math.PI * e) * 18;
          const bend = Math.sin(Math.PI * e) * 0.032;

          const el = itemRefs.current[i];
          const swing = swingRefs.current[i];
          const tag = tagRefs.current[i];
          const sideFallback = sideFallbackRefs.current[i];
          const frontFallback = frontFallbackRefs.current[i];
          const shadow = shadowRefs.current[i];

          if (el) {
            const hitW = lerp(90, 190, e);
            el.style.width = `${hitW.toFixed(1)}px`;
            el.style.marginLeft = `${(-hitW / 2).toFixed(1)}px`;
            el.style.opacity = itemOpacity.toFixed(3);
            el.style.pointerEvents = dist <= 1.15 ? "auto" : "none";
            el.style.transform = `translate3d(${x.toFixed(1)}px, 0, ${(e * 24).toFixed(1)}px)`;
            el.style.zIndex = String(Math.round(50 - dist * 12));
          }

          if (swing) {
            swing.style.transform = `rotateZ(${it.a.toFixed(2)}deg)`;
          }
          if (tag) {
            tag.style.opacity = clamp((e - 0.55) * 2.2, 0, 1).toFixed(2);
            tag.style.transform = `translate3d(${(e * 6).toFixed(1)}px, 0, 12px) rotateZ(${(it.ta + (1 - e) * 0.5).toFixed(2)}deg)`;
          }

          const useWebGL =
            webglReady &&
            pivots[i] &&
            materials[i] &&
            texReady[i].side &&
            texReady[i].front;

          if (useWebGL) {
            const pivot = pivots[i];
            const mat = materials[i];
            pivot.visible = itemOpacity > 0.015;
            pivot.position.set(x / pxPerUnit, barWorldY, e * 0.5 - dist * 0.08);
            pivot.rotation.set(
              0,
              (yawDeg * Math.PI) / 180,
              (-it.a * Math.PI) / 180
            );
            pivot.scale.setScalar(scale);

            mat.uniforms.uFade.value = fadeSmooth;
            mat.uniforms.uSideScaleX.value = sideScaleX;
            mat.uniforms.uFrontScaleX.value = frontScaleX;
            mat.uniforms.uBend.value = bend;
            mat.uniforms.uOpacity.value = itemOpacity;

            if (sideFallback) sideFallback.style.opacity = "0";
            if (frontFallback) frontFallback.style.opacity = "0";
          } else {
            if (pivots[i]) pivots[i].visible = false;
            if (sideFallback && frontFallback) {
              sideFallback.style.opacity = (itemOpacity * (1 - fadeSmooth)).toFixed(3);
              sideFallback.style.transform = `scale(${(scale * sideScaleX).toFixed(3)}, ${scale.toFixed(3)}) rotateY(${yawDeg.toFixed(1)}deg)`;
              frontFallback.style.opacity = (itemOpacity * fadeSmooth).toFixed(3);
              frontFallback.style.transform = `scale(${(scale * frontScaleX).toFixed(3)}, ${scale.toFixed(3)}) rotateY(${yawDeg.toFixed(1)}deg)`;
            }
          }

          if (shadow) {
            shadow.style.transform = `translateX(-50%) scaleX(${lerp(0.32, 0.72, e).toFixed(3)})`;
            shadow.style.opacity = (itemOpacity * e * 0.44).toFixed(2);
          }
        }
      }

      if (webglReady && renderer && scene && camera && w > 0 && h > 0) {
        renderer.render(scene, camera);
      }

      raf = requestAnimationFrame(tick);
    };

    const observer =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              const visible = entries.some((entry) => entry.isIntersecting);
              isHeroVisible = visible;
              if (visible && !raf) {
                lastNow = performance.now();
                raf = requestAnimationFrame(tick);
              } else if (!visible && raf) {
                cancelAnimationFrame(raf);
                raf = 0;
              }
            },
            { rootMargin: "120px 0px" }
          )
        : null;
    observer?.observe(trackEl);

    raf = requestAnimationFrame(tick);
    return () => {
      observer?.disconnect();
      if (raf) cancelAnimationFrame(raf);
      for (const tex of textures) tex.dispose();
      for (const mat of materials) mat.dispose();
      for (const geo of geometries) geo.dispose();
      renderer?.dispose();
    };
  }, []);

  // Auto-pase pausado y elegante:
  // En escritorio: exhibe la prenda de frente ~3.8s, vuelve a quedar 100% recta de perfil (~1.15s) y avanza a la siguiente.
  // Se detiene inmediatamente al poner el mouse encima en escritorio.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const n = RAIL_GARMENTS.length;
    let phaseTimeout = 0;

    const scheduleNext = (delayMs: number) => {
      phaseTimeout = window.setTimeout(runStep, delayMs);
    };

    const runStep = () => {
      if (
        openIdx >= 0 ||
        dragRef.current.active ||
        (window.innerWidth >= 768 && isHoveringDesktopRef.current)
      ) {
        scheduleNext(600);
        return;
      }

      if (pauseAutoBeatsRef.current > 0) {
        pauseAutoBeatsRef.current -= 1;
        scheduleNext(600);
        return;
      }

      if (window.innerWidth >= 768) {
        if (autoPhaseRef.current === "show") {
          // Vuelve suavemente a colocarse de perfil recta antes de girar la siguiente
          autoPhaseRef.current = "rest";
          autoTargetIdxRef.current = -1;
          scheduleNext(1150);
        } else {
          const next = (autoTurnIdxRef.current + 1) % n;
          autoTurnIdxRef.current = next;
          autoPhaseRef.current = "show";
          autoTargetIdxRef.current = next;
          camTargetRef.current = next;
          setFocusedIdx(next);
          scheduleNext(4100);
        }
      } else {
        if (pauseMobileCyclesRef.current > 0) {
          pauseMobileCyclesRef.current -= 1;
          scheduleNext(2600);
          return;
        }
        const nextCam = Math.round(camTargetRef.current) + 1;
        camTargetRef.current = nextCam;
        setFocusedIdx(((nextCam % n) + n) % n);
        scheduleNext(4800);
      }
    };

    scheduleNext(4000);
    return () => window.clearTimeout(phaseTimeout);
  }, [openIdx]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const n = RAIL_GARMENTS.length;

    const onTouchStart = (e: TouchEvent) => {
      if (window.innerWidth >= 768 || e.touches.length !== 1) return;
      const t = e.touches[0];
      pauseMobileCyclesRef.current = 2;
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
      pauseMobileCyclesRef.current = 2;
      const w = track.clientWidth || 360;
      const dragPxPerItem = Math.max(72, w * 0.22);
      const nextCam = d.startCam - dx / dragPxPerItem;
      camTargetRef.current = nextCam;
      camPosRef.current = nextCam;
      setFocusedIdx(((Math.round(nextCam) % n) + n) % n);
    };

    const onTouchEnd = () => {
      const d = dragRef.current;
      if (!d.active || d.source !== "touch") return;
      d.active = false;
      d.source = null;
      pauseMobileCyclesRef.current = 2;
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

  const hoverDesktopGarment = (idx: number) => {
    hoveredIdxRef.current = idx;
    if (idx >= 0) {
      autoTurnIdxRef.current = idx;
      autoTargetIdxRef.current = idx;
      autoPhaseRef.current = "show";
      camTargetRef.current = idx;
      setFocusedIdx(idx);
    }
  };

  const focusGarment = (idx: number) => {
    const n = RAIL_GARMENTS.length;
    const targetMod = ((idx % n) + n) % n;

    if (window.innerWidth >= 768) {
      pauseAutoBeatsRef.current = 12;
      autoTurnIdxRef.current = targetMod;
      autoTargetIdxRef.current = targetMod;
      autoPhaseRef.current = "show";
      camTargetRef.current = targetMod;
      setFocusedIdx(targetMod);
      return;
    }

    pauseMobileCyclesRef.current = 2;
    const curRound = Math.round(camTargetRef.current);
    const curMod = ((curRound % n) + n) % n;
    let delta = targetMod - curMod;
    if (delta > n / 2) delta -= n;
    if (delta < -n / 2) delta += n;
    camTargetRef.current = curRound + delta;
    setFocusedIdx(targetMod);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const n = RAIL_GARMENTS.length;
      if (openIdx >= 0) {
        if (e.key === "Escape") setOpenIdx(-1);
        else if (e.key === "ArrowRight") {
          const next = (openIdx + 1) % n;
          setOpenIdx(next);
          autoTurnIdxRef.current = next;
          autoTargetIdxRef.current = next;
          camTargetRef.current = Math.round(camTargetRef.current) + 1;
          setFocusedIdx(next);
          setActiveView("front");
        } else if (e.key === "ArrowLeft") {
          const prev = (openIdx - 1 + n) % n;
          setOpenIdx(prev);
          autoTurnIdxRef.current = prev;
          autoTargetIdxRef.current = prev;
          camTargetRef.current = Math.round(camTargetRef.current) - 1;
          setFocusedIdx(prev);
          setActiveView("front");
        }
      } else if (e.key === "ArrowRight") {
        pauseAutoBeatsRef.current = 12;
        const next = (autoTurnIdxRef.current + 1) % n;
        autoTurnIdxRef.current = next;
        autoTargetIdxRef.current = next;
        autoPhaseRef.current = "show";
        camTargetRef.current = Math.round(camTargetRef.current) + 1;
        setFocusedIdx(next);
      } else if (e.key === "ArrowLeft") {
        pauseAutoBeatsRef.current = 12;
        const prev = (autoTurnIdxRef.current - 1 + n) % n;
        autoTurnIdxRef.current = prev;
        autoTargetIdxRef.current = prev;
        autoPhaseRef.current = "show";
        camTargetRef.current = Math.round(camTargetRef.current) - 1;
        setFocusedIdx(prev);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openIdx]);

  const handleTrackPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch" || window.innerWidth >= 768) return;
    pauseMobileCyclesRef.current = 2;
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
    // En escritorio, si el cursor se mueve entre ranuras, mantenemos seguimiento suave
    if (window.innerWidth >= 768 && e.pointerType !== "touch") {
      const track = trackRef.current;
      if (!track) return;
      const rect = track.getBoundingClientRect();
      const relX = e.clientX - (rect.left + rect.width / 2);
      let nearest = -1;
      let bestDist = 72;
      for (let i = 0; i < RAIL_GARMENTS.length; i++) {
        const d = Math.abs(relX - nodesRef.current[i].x);
        if (d < bestDist) {
          bestDist = d;
          nearest = i;
        }
      }
      if (nearest >= 0 && nearest !== hoveredIdxRef.current) {
        isHoveringDesktopRef.current = true;
        hoverDesktopGarment(nearest);
      }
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

    pauseMobileCyclesRef.current = 2;
    const n = RAIL_GARMENTS.length;
    const w = trackRef.current?.clientWidth ?? 360;
    const dragPxPerItem = Math.max(80, w * 0.2);
    const nextCam = d.startCam - dx / dragPxPerItem;
    camTargetRef.current = nextCam;
    camPosRef.current = nextCam;
    setFocusedIdx(((Math.round(nextCam) % n) + n) % n);
  };

  const handleTrackPointerEnd = () => {
    const d = dragRef.current;
    if (!d.active || d.source !== "pointer") return;
    d.active = false;
    d.source = null;
    pauseMobileCyclesRef.current = 2;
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

  return (
    <section
      id="perchero"
      aria-label="Perchero interactivo de Judith Buti"
      className="wr-room relative flex min-h-[calc(100svh-8px)] w-full flex-col justify-between gap-2 pt-20 pb-6 text-[#151412] md:min-h-[100svh] sm:pt-20 sm:pb-7"
    >
      {/* Encabezado sobrio: 1 línea limpia en móvil, editorial completo en escritorio */}
      <div
        className={`wr-stage-fade relative z-10 mx-auto flex w-full max-w-[900px] flex-col items-center px-5 text-center sm:px-10 ${
          modalGarment ? "pointer-events-none opacity-0" : "opacity-100"
        }`}
      >
        <p className="eyebrow hidden md:inline-flex">
          <span
            className="inline-block size-1.5 rounded-full bg-[#B83227]"
            aria-hidden="true"
          />
          Mingueo, La Guajira · Series cortas &amp; a medida
        </p>
        <h1 className="font-display mt-1 text-[29px] font-normal leading-[1.08] tracking-[-0.015em] text-[#151412] md:mt-2 sm:text-[40px] md:text-[48px]">
          Siluetas del Caribe cortadas a mano
        </h1>
        <p className="mt-2 hidden max-w-[48ch] text-[13.5px] font-light leading-relaxed text-[#4D4A46] md:block">
          Explora cada pieza en el perchero o solicita tu talla exacta con entalle artesanal en taller.
        </p>
      </div>

      {/* ESCENARIO CENTRAL DEL PERCHERO (100% centrado sin desplazamiento lateral) */}
      <div
        className={`wr-stage wr-stage-fade relative mx-auto w-full py-1 md:my-auto md:max-w-[1220px] md:py-2 ${
          modalGarment
            ? "pointer-events-none scale-[0.98] opacity-0"
            : "scale-100 opacity-100"
        }`}
        onMouseEnter={() => {
          if (window.innerWidth >= 768) {
            isHoveringDesktopRef.current = true;
          }
        }}
        onMouseLeave={() => {
          if (window.innerWidth >= 768) {
            isHoveringDesktopRef.current = false;
            hoveredIdxRef.current = -1;
            pauseAutoBeatsRef.current = 3;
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
          aria-label="Perchero interactivo: pasa el cursor o desliza para explorar cada prenda"
          onPointerDown={handleTrackPointerDown}
          onPointerMove={handleTrackPointerMove}
          onPointerUp={handleTrackPointerEnd}
          onPointerCancel={handleTrackPointerEnd}
        >
          <canvas
            ref={canvasRef}
            className="pointer-events-none absolute inset-0 z-[3] h-full w-full"
            aria-hidden="true"
          />

          {RAIL_GARMENTS.map((g, idx) => (
            <button
              key={g.id}
              ref={(el) => {
                itemRefs.current[idx] = el;
              }}
              type="button"
              onMouseEnter={() => {
                if (window.innerWidth >= 768) {
                  isHoveringDesktopRef.current = true;
                  hoverDesktopGarment(idx);
                }
              }}
              onFocus={() => {
                focusGarment(idx);
              }}
              onClick={() => {
                if (dragRef.current.moved) return;
                if (window.innerWidth < 768 && idx !== focusedIdx) {
                  focusGarment(idx);
                  return;
                }
                focusGarment(idx);
                setOpenIdx(idx);
                setActiveView("front");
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
                {/* Etiqueta colgante de papel (solo escritorio para no tapar mangas en móvil) */}
                <div
                  ref={(el) => {
                    tagRefs.current[idx] = el;
                  }}
                  className="wr-tag hidden md:block"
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

                {/* Capas DOM visibles mientras cargan texturas WebGL o si WebGL no está activo */}
                <div className="wr-garment-box">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    ref={(el) => {
                      sideFallbackRefs.current[idx] = el;
                    }}
                    src={g.images.side}
                    alt=""
                    width={320}
                    height={980}
                    fetchPriority={idx <= 4 ? "high" : "auto"}
                    decoding="async"
                    draggable={false}
                    className="wr-garment-layer"
                    style={{ opacity: idx === 2 ? 0 : 1 }}
                  />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    ref={(el) => {
                      frontFallbackRefs.current[idx] = el;
                    }}
                    src={g.images.front}
                    alt={`${g.title} en ${g.colorLabel}`}
                    width={700}
                    height={980}
                    fetchPriority={idx === 2 ? "high" : "auto"}
                    decoding="async"
                    draggable={false}
                    className="wr-garment-layer"
                    style={{ opacity: idx === 2 ? 1 : 0 }}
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
      </div>

      {/* PIE DEL HERO: sobrio, sin puntitos ni flechas */}
      <div
        className={`wr-stage-fade relative z-10 mx-auto flex w-full max-w-[780px] flex-col items-center gap-3.5 px-5 text-center sm:px-10 ${
          modalGarment ? "pointer-events-none opacity-0" : "opacity-100"
        }`}
      >
        <div className="min-w-0">
          <p className="font-display truncate text-[24px] font-normal leading-tight tracking-[-0.01em] sm:text-[28px]">
            {currentGarment.title}
          </p>
          <p className="mt-0.5 text-[12px] font-medium tracking-[0.02em] text-[#4D4A46] tabular-nums">
            {currentGarment.priceFormatted} COP
            <span className="hidden md:inline"> · {currentGarment.colorLabel}</span>
          </p>
        </div>

        <div className="grid w-full max-w-[330px] grid-cols-2 gap-2.5 md:flex md:w-auto md:max-w-none md:items-center md:justify-center md:gap-3">
          <button
            type="button"
            onClick={() => {
              setOpenIdx(focusedIdx);
              setActiveView("front");
            }}
            className="btn-primary min-h-[42px] w-full justify-center px-4 text-[12px] tracking-[0.04em] md:w-auto md:px-6 md:text-[12.5px]"
          >
            Hacer pedido →
          </button>
          <button
            type="button"
            onClick={() => openCustomOrder(`Referencia perchero: ${currentGarment.title}`)}
            className="btn-secondary min-h-[42px] w-full justify-center px-4 text-[12px] tracking-[0.04em] md:w-auto md:px-5 md:text-[12.5px]"
          >
            A medida
          </button>
        </div>
      </div>

      {/* VISTA DE ZOOM IN-SITU */}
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

            <div className="flex flex-col items-center lg:col-span-6">
              <div className="relative flex h-[38svh] min-h-[250px] w-full items-center justify-center sm:h-[460px]">
                <div
                  className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2"
                  aria-hidden="true"
                >
                  <MinimalHookSvg />
                </div>
                <Image
                  src={modalGarment.images[activeView]}
                  alt={`${modalGarment.title} vista ${activeView}`}
                  fill
                  sizes="(min-width: 1024px) 460px, 92vw"
                  className="object-contain pt-5 drop-shadow-[0_22px_28px_rgba(21,20,18,0.14)]"
                />
              </div>

              <div className="mt-4 inline-flex items-center gap-1 rounded-full bg-white p-1 shadow-xs">
                {(["front", "side", "back"] as const).map((view) => (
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
                        : "Espalda"}
                  </button>
                ))}
              </div>
            </div>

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
