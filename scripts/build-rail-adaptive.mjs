import sharp from "sharp";
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const PLAN = JSON.parse(
  readFileSync(path.join(ROOT, "scripts", "rail-build-plan.json"), "utf8")
);
const SRC_DIR = path.resolve(ROOT, "..", "media-output");
const OUT_DIR = path.join(ROOT, "public", "images", "rail");
const MASTER_DIR = path.join(OUT_DIR, "master");
const HANGER_PATH = path.join(ROOT, "scripts", "assets-hanger-front.png");

mkdirSync(OUT_DIR, { recursive: true });
mkdirSync(MASTER_DIR, { recursive: true });

const CANVAS = {
  front: { w: 700, h: 980 },
  back: { w: 700, h: 980 },
  side: { w: 320, h: 980 },
};

const APEX_Y = 18;
// Coordenadas medidas en assets-hanger-front.png (768x1024):
// topY = 222, barStartY = 524, barShoulderY = 545, barMidY = 608, bottomY = 719, maxW = 740
const HANGER_RAW_TOP = 222;
const HANGER_RAW_SHOULDER = 548; // línea superior-media de la barra negra donde apoyan los hombros

async function matteBuffer(inputPath) {
  const { data, info } = await sharp(inputPath)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const w = info.width;
  const h = info.height;

  // Color promedio de las esquinas superiores para detectar fondo plano de estudio
  const sampleCorners = [
    [2, 2],
    [w - 3, 2],
    [2, 10],
    [w - 3, 10],
  ];
  let cr = 0, cg = 0, cb = 0;
  for (const [sx, sy] of sampleCorners) {
    const p = (sy * w + sx) * 4;
    cr += data[p];
    cg += data[p + 1];
    cb += data[p + 2];
  }
  cr /= sampleCorners.length;
  cg /= sampleCorners.length;
  cb /= sampleCorners.length;

  const isBg = (idx) => {
    const p = idx * 4;
    const dr = Math.abs(data[p] - cr);
    const dg = Math.abs(data[p + 1] - cg);
    const db = Math.abs(data[p + 2] - cb);
    return Math.max(dr, dg, db) < 6;
  };

  const visited = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let head = 0;
  let tail = 0;

  const tryPush = (x, y) => {
    if (x < 0 || x >= w || y < 0 || y >= h) return;
    const idx = y * w + x;
    if (visited[idx]) return;
    if (isBg(idx)) {
      visited[idx] = 1;
      queue[tail++] = idx;
    }
  };

  for (let x = 0; x < w; x++) {
    tryPush(x, 0);
    tryPush(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    tryPush(0, y);
    tryPush(w - 1, y);
  }

  while (head < tail) {
    const curr = queue[head++];
    const cx = curr % w;
    const cy = (curr - cx) / w;
    tryPush(cx - 1, cy);
    tryPush(cx + 1, cy);
    tryPush(cx, cy - 1);
    tryPush(cx, cy + 1);
  }

  for (let i = 0; i < w * h; i++) {
    if (visited[i]) {
      data[i * 4 + 3] = 0;
    }
  }

  // Suavizado ligero de borde (anti-halo 1px)
  const alphaCopy = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) alphaCopy[i] = data[i * 4 + 3];
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const idx = y * w + x;
      if (alphaCopy[idx] === 255) {
        const hasZero =
          alphaCopy[idx - 1] === 0 ||
          alphaCopy[idx + 1] === 0 ||
          alphaCopy[idx - w] === 0 ||
          alphaCopy[idx + w] === 0;
        if (hasZero) {
          const p = idx * 4;
          const dr = Math.abs(data[p] - cr);
          const dg = Math.abs(data[p + 1] - cg);
          const db = Math.abs(data[p + 2] - cb);
          const dev = Math.max(dr, dg, db);
          if (dev < 36) data[p + 3] = 110;
        }
      }
    }
  }

  return sharp(data, { raw: { width: w, height: h, channels: 4 } })
    .trim({ threshold: 10 })
    .png()
    .toBuffer();
}

async function analyzeGarmentGeometry(bodyPngBuf) {
  const { data, info } = await sharp(bodyPngBuf)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const w = info.width;
  const h = info.height;
  const rowWidths = new Int32Array(h);

  for (let y = 0; y < h; y++) {
    let minX = w, maxX = -1;
    for (let x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] > 128) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
      }
    }
    rowWidths[y] = maxX >= minX ? maxX - minX + 1 : 0;
  }

  // Ancho de hombros en el tercio superior (6% a 24% de la altura)
  const yFrom = Math.floor(h * 0.06);
  const yTo = Math.floor(h * 0.24);
  let shoulderMaxW = 0;
  for (let y = yFrom; y <= yTo; y++) {
    if (rowWidths[y] > shoulderMaxW) shoulderMaxW = rowWidths[y];
  }
  if (shoulderMaxW === 0) shoulderMaxW = Math.round(w * 0.6);

  // Detectar fila real donde nacen los hombros (después de cuello alto o tiras)
  let shoulderRowY = Math.floor(h * 0.05);
  for (let y = 0; y <= yTo; y++) {
    if (rowWidths[y] >= shoulderMaxW * 0.56) {
      shoulderRowY = y;
      break;
    }
  }

  // Medir también ancho en la zona justa de hombros (shoulderRowY + 4% de altura)
  const checkY = Math.min(h - 1, shoulderRowY + Math.floor(h * 0.04));
  const upperBodyW = Math.max(rowWidths[checkY], Math.round(shoulderMaxW * 0.85));

  return { w, h, shoulderRowY, shoulderMaxW, upperBodyW };
}

async function prepareHangerBase() {
  const raw = await matteBuffer(HANGER_PATH);
  const meta = await sharp(raw).metadata();
  return { buffer: raw, w: meta.width, h: meta.height };
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

async function buildHangerForSize(hangerBase, cw, targetW, view) {
  const scale = targetW / hangerBase.w;
  const drawW = view === "side" ? Math.max(12, Math.round(targetW * 0.26)) : targetW;
  const drawH = Math.max(1, Math.round(hangerBase.h * scale));

  const buf = await sharp(hangerBase.buffer)
    .resize(drawW, drawH, { fit: "fill" })
    .png()
    .toBuffer();

  // Dónde cae la línea de hombros de la barra en coordenadas del canvas
  const shoulderOffsetFromApex = Math.round(
    (HANGER_RAW_SHOULDER - HANGER_RAW_TOP) * scale
  );
  const hangerBarShoulderY = APEX_Y + shoulderOffsetFromApex;
  const left = Math.round((cw - drawW) / 2);

  return { buffer: buf, left, top: APEX_Y, hangerBarShoulderY };
}

const hangerBase = await prepareHangerBase();

for (const item of Object.values(PLAN)) {
  const gid = item.id;
  if (!existsSync(path.join(SRC_DIR, item.front.file))) {
    console.log(`! Saltando ${gid}: falta fuente en media-output`);
    continue;
  }

  // 1. Analizar geometría de FRONT para definir ancho de gancho y altura de hombros consistente
  const frontMatte = await matteBuffer(path.join(SRC_DIR, item.front.file));
  const frontGeo = await analyzeGarmentGeometry(frontMatte);

  // Escala de front respecto al canvas 700x980
  const maxFrontW = CANVAS.front.w - 32;
  // Estimamos un anchor de hombros ~152px desde arriba en el canvas
  const estShoulderCanvasY = 152;
  const targetBottom = item.front.bottom;
  const estAvailH = Math.max(260, targetBottom - (estShoulderCanvasY - 20));
  const frontScale = Math.min(estAvailH / frontGeo.h, maxFrontW / frontGeo.w);

  const scaledUpperW = frontGeo.upperBodyW * frontScale;
  // El gancho mide ~72% del ancho real de hombros de la prenda (acotado entre 170 y 268 px)
  const adaptiveHangerW = clamp(Math.round(scaledUpperW * 0.72), 170, 268);

  // Construimos el gancho frontal para saber la altura exacta donde apoyan los hombros
  const frontHanger = await buildHangerForSize(
    hangerBase,
    CANVAS.front.w,
    adaptiveHangerW,
    "front"
  );

  // Cuánto sube el cuello por encima de la línea de hombros (ej: cuello de camisa g4)
  const collarRisePx = Math.round(frontGeo.shoulderRowY * frontScale);
  // Posición vertical de la prenda para que la barra del gancho quede DENTRO de los hombros
  const sharedTopY = Math.max(
    APEX_Y + 34,
    frontHanger.hangerBarShoulderY - collarRisePx - 6
  );

  for (const view of ["front", "back", "side"]) {
    const entry = item[view];
    if (!entry) continue;
    const cw = CANVAS[view].w;
    const ch = CANVAS[view].h;

    const bodyMatte =
      view === "front" ? frontMatte : await matteBuffer(path.join(SRC_DIR, entry.file));
    const geo = view === "front" ? frontGeo : await analyzeGarmentGeometry(bodyMatte);

    const availH = Math.max(200, entry.bottom - sharedTopY);
    const availW = cw - 24;
    const scale = Math.min(availH / geo.h, availW / geo.w);
    const nw = Math.max(1, Math.round(geo.w * scale));
    const nh = Math.max(1, Math.round(geo.h * scale));

    const resizedBody = await sharp(bodyMatte)
      .resize(nw, nh, { fit: "fill" })
      .png()
      .toBuffer();

    const hanger =
      view === "front"
        ? frontHanger
        : await buildHangerForSize(hangerBase, cw, adaptiveHangerW, view);

    const canvasPng = await sharp({
      create: {
        width: cw,
        height: ch,
        channels: 4,
        background: { r: 0, g: 0, b: 0, alpha: 0 },
      },
    })
      .composite([
        { input: hanger.buffer, left: hanger.left, top: hanger.top },
        { input: resizedBody, left: Math.round((cw - nw) / 2), top: sharedTopY },
      ])
      .png()
      .toBuffer();

    await sharp(canvasPng).toFile(path.join(MASTER_DIR, `${gid}-${view}.png`));
    await sharp(canvasPng)
      .webp({ quality: 80, alphaQuality: 100, effort: 5 })
      .toFile(path.join(OUT_DIR, `${gid}-${view}.webp`));
    await sharp(canvasPng)
      .avif({ quality: 62, effort: 4 })
      .toFile(path.join(OUT_DIR, `${gid}-${view}.avif`));
  }

  console.log(
    `✓ ${gid}: hangerW=${adaptiveHangerW}px, collarRise=${collarRisePx}px, topY=${sharedTopY}px`
  );
}

console.log("\n✓ Todas las prendas del perchero re-encajadas con lógica adaptativa.");
