import sharp from "sharp";
import { mkdirSync } from "node:fs";
import path from "node:path";

const PROJECT_ROOT = path.resolve(process.cwd(), "..");
const JUDY_SRC = path.join(PROJECT_ROOT, "Judy Buti");
const OUT_ROOT = path.join(process.cwd(), "public", "images", "rail");

mkdirSync(OUT_ROOT, { recursive: true });

function rgbToHsv(r, g, b) {
  const rf = r / 255, gf = g / 255, bf = b / 255;
  const max = Math.max(rf, gf, bf), min = Math.min(rf, gf, bf);
  const d = max - min;
  let h = 0;
  const s = max === 0 ? 0 : d / max;
  const v = max;
  if (max !== min) {
    switch (max) {
      case rf: h = (gf - bf) / d + (gf < bf ? 6 : 0); break;
      case gf: h = (bf - rf) / d + 2; break;
      case bf: h = (rf - gf) / d + 4; break;
    }
    h /= 6;
  }
  return [h * 360, s, v];
}

function pointInPoly(x, y, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0], yi = poly[i][1];
    const xj = poly[j][0], yj = poly[j][1];
    const intersect = ((yi > y) !== (yj > y)) &&
      (x < (xj - xi) * (y - yi) / (yj - yi + 1e-9) + xi);
    if (intersect) inside = !inside;
  }
  return inside;
}

function solidifyRowSpan(mask, w, h, startYRatio = 0.0) {
  const out = new Uint8Array(mask);
  const yStart = Math.floor(h * startYRatio);
  for (let y = yStart; y < h; y++) {
    let minX = -1, maxX = -1;
    for (let x = 0; x < w; x++) {
      if (mask[y * w + x] === 255) {
        if (minX === -1) minX = x;
        maxX = x;
      }
    }
    if (minX !== -1 && maxX > minX) {
      for (let x = minX; x <= maxX; x++) {
        out[y * w + x] = 255;
      }
    }
  }
  return out;
}

function fillInteriorHoles(mask, w, h) {
  const exterior = new Uint8Array(w * h);
  const qx = new Int32Array(w * h);
  const qy = new Int32Array(w * h);
  let head = 0, tail = 0;

  const push = (x, y) => {
    const idx = y * w + x;
    if (exterior[idx] === 0 && mask[idx] === 0) {
      exterior[idx] = 1;
      qx[tail] = x;
      qy[tail] = y;
      tail++;
    }
  };

  for (let x = 0; x < w; x++) {
    push(x, 0);
    push(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    push(0, y);
    push(w - 1, y);
  }

  while (head < tail) {
    const cx = qx[head];
    const cy = qy[head];
    head++;
    if (cx > 0) push(cx - 1, cy);
    if (cx < w - 1) push(cx + 1, cy);
    if (cy > 0) push(cx, cy - 1);
    if (cy < h - 1) push(cx, cy + 1);
  }

  const filled = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) {
    filled[i] = exterior[i] === 0 ? 255 : 0;
  }
  return filled;
}

function keepLargestComponent(mask, w, h) {
  const visited = new Int32Array(w * h);
  let compId = 0;
  let bestId = -1;
  let bestCount = 0;
  const q = new Int32Array(w * h);

  for (let i = 0; i < w * h; i++) {
    if (mask[i] === 255 && visited[i] === 0) {
      compId++;
      let head = 0, tail = 0;
      visited[i] = compId;
      q[tail++] = i;
      while (head < tail) {
        const curr = q[head++];
        const cx = curr % w;
        const cy = (curr - cx) / w;
        if (cx > 0 && mask[curr - 1] === 255 && visited[curr - 1] === 0) {
          visited[curr - 1] = compId; q[tail++] = curr - 1;
        }
        if (cx < w - 1 && mask[curr + 1] === 255 && visited[curr + 1] === 0) {
          visited[curr + 1] = compId; q[tail++] = curr + 1;
        }
        if (cy > 0 && mask[curr - w] === 255 && visited[curr - w] === 0) {
          visited[curr - w] = compId; q[tail++] = curr - w;
        }
        if (cy < h - 1 && mask[curr + w] === 255 && visited[curr + w] === 0) {
          visited[curr + w] = compId; q[tail++] = curr + w;
        }
      }
      if (tail > bestCount) {
        bestCount = tail;
        bestId = compId;
      }
    }
  }

  const out = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) {
    out[i] = visited[i] === bestId ? 255 : 0;
  }
  return out;
}

function blurAlphaChannel(alpha, w, h, radius = 2) {
  const tmp = new Float32Array(w * h);
  const out = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) out[i] = alpha[i];

  for (let pass = 0; pass < 2; pass++) {
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        let sum = 0, cnt = 0;
        for (let dx = -radius; dx <= radius; dx++) {
          const nx = x + dx;
          if (nx >= 0 && nx < w) { sum += out[y * w + nx]; cnt++; }
        }
        tmp[y * w + x] = sum / cnt;
      }
    }
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        let sum = 0, cnt = 0;
        for (let dy = -radius; dy <= radius; dy++) {
          const ny = y + dy;
          if (ny >= 0 && ny < h) { sum += tmp[ny * w + x]; cnt++; }
        }
        out[y * w + x] = Math.round(sum / cnt);
      }
    }
  }
  return out;
}

function buildHangerSvg(w, h, shoulderY = 102, spanHalf = 148) {
  const cx = Math.round(w / 2);
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
    <defs>
      <linearGradient id="chrome" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="40%" stop-color="#e3e6ec"/>
        <stop offset="75%" stop-color="#9ca2ae"/>
        <stop offset="100%" stop-color="#5a606b"/>
      </linearGradient>
      <linearGradient id="woodbar" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#2c3038"/>
        <stop offset="50%" stop-color="#15171a"/>
        <stop offset="100%" stop-color="#0b0c0e"/>
      </linearGradient>
      <filter id="hshadow" x="-15%" y="-15%" width="130%" height="130%">
        <feDropShadow dx="0" dy="5" stdDeviation="5" flood-color="#0d0f12" flood-opacity="0.32"/>
      </filter>
    </defs>
    <g filter="url(#hshadow)">
      <path d="M ${cx} 58 L ${cx} 42 C ${cx} 24, ${cx + 26} 14, ${cx + 6} 5 C ${cx - 14} -2, ${cx - 24} 16, ${cx - 10} 26"
            fill="none" stroke="url(#chrome)" stroke-width="6.5" stroke-linecap="round"/>
      <path d="M ${cx - spanHalf} ${shoulderY} Q ${cx - spanHalf * 0.45} ${shoulderY - 36} ${cx} 56 Q ${cx + spanHalf * 0.45} ${shoulderY - 36} ${cx + spanHalf} ${shoulderY}"
            fill="none" stroke="url(#woodbar)" stroke-width="14" stroke-linecap="round"/>
      <circle cx="${cx}" cy="56" r="6" fill="url(#chrome)"/>
    </g>
  </svg>`);
}

const GARMENT_SPECS = [
  {
    id: "g1",
    src: "10_C2NW1gyuUR4.jpg", // Blusa Roja Perlas Manga Globo (1440x1440)
    crop: { left: 325, top: 410, width: 825, height: 700 },
    shoulderY: 110,
    spanHalf: 154,
    solidifyFromY: 0.15,
    poly: [
      [0.08, 0.04], [0.24, 0.02], [0.42, 0.09], [0.64, 0.03], [0.88, 0.04],
      [0.98, 0.22], [0.96, 0.48], [0.76, 0.56], [0.70, 0.90], [0.22, 0.92],
      [0.14, 0.55], [0.02, 0.35]
    ],
    // El rojo carmesí puro de la blusa; excluye la correa azul celeste y brazos blancos
    isCloth: (r, g, b, h, s) => r > 120 && r > g * 1.65 && r > b * 1.65 && s > 0.45,
  },
  {
    id: "g2",
    src: "01_C0nNeUdubOF.jpg", // Vestido Maxi Floral Sol y Coral
    crop: { left: 320, top: 220, width: 830, height: 1190 },
    shoulderY: 98,
    spanHalf: 145,
    solidifyFromY: 0.26,
    poly: [
      [0.24, 0.02], [0.40, 0.02], [0.50, 0.13], [0.60, 0.02], [0.75, 0.02],
      [0.85, 0.15], [0.82, 0.26], [0.68, 0.26], [0.72, 0.35], [0.92, 0.49],
      [0.97, 0.98], [0.03, 0.98], [0.03, 0.46], [0.28, 0.35], [0.31, 0.25],
      [0.16, 0.24], [0.15, 0.12]
    ],
    isCloth: (r, g, b, h, s) => s > 0.20 && r > 135 && (g > 105 || r > b * 1.3),
  },
  {
    id: "g3",
    src: "22_Cz7AepLONIO.jpg", // Vestido Manga Globo Blanco Hueso
    crop: { left: 130, top: 120, width: 770, height: 1200 },
    shoulderY: 98,
    spanHalf: 156,
    solidifyFromY: 0.32,
    poly: [
      [0.16, 0.03], [0.34, 0.03], [0.37, 0.11], [0.64, 0.12], [0.69, 0.04],
      [0.88, 0.05], [0.95, 0.16], [0.94, 0.29], [0.78, 0.29], [0.72, 0.37],
      [0.83, 0.58], [0.91, 0.93], [0.55, 0.98], [0.04, 0.92], [0.14, 0.54],
      [0.26, 0.36], [0.22, 0.26], [0.06, 0.26], [0.05, 0.12]
    ],
    isCloth: (r, g, b, h, s, v) => {
      const isBrick = r > b + 30 && s > 0.20;
      const isBlackNeck = v < 0.28;
      return !isBrick && !isBlackNeck && v > 0.42;
    },
  },
  {
    id: "g4",
    src: "07_CxloLB0uP2y.jpg", // Conjunto Sastre Camisa Blanca + Falda Azul Cobalto
    crop: { left: 730, top: 340, width: 640, height: 1180 },
    shoulderY: 98,
    spanHalf: 142,
    solidifyFromY: 0.38,
    poly: [
      [0.22, 0.05], [0.46, 0.02], [0.68, 0.04], [0.90, 0.18], [0.94, 0.32],
      [0.78, 0.39], [0.66, 0.37], [0.69, 0.52], [0.62, 0.76], [0.56, 0.97],
      [0.27, 0.97], [0.22, 0.75], [0.22, 0.37], [0.12, 0.36], [0.14, 0.18]
    ],
    isCloth: (r, g, b, h, s, v, nx, ny) => {
      const isBlueSkirt = b > 105 && b > r * 1.3 && s > 0.32;
      const isWhiteShirt = ny < 0.46 && v > 0.68 && s < 0.24;
      const isSkin = r > g + 16 && g > b + 10 && s > 0.21 && b < 168;
      return (isBlueSkirt || isWhiteShirt) && !isSkin;
    },
  },
  {
    id: "g5",
    src: "24_Czob7i_uJ9A.jpg", // Vestido Midi Azul Turquesa
    crop: { left: 170, top: 105, width: 720, height: 1220 },
    shoulderY: 98,
    spanHalf: 144,
    solidifyFromY: 0.25,
    poly: [
      [0.22, 0.06], [0.36, 0.04], [0.48, 0.10], [0.64, 0.02], [0.76, 0.05],
      [0.80, 0.22], [0.72, 0.24], [0.74, 0.52], [0.83, 0.78], [0.85, 0.97],
      [0.06, 0.97], [0.12, 0.58], [0.25, 0.38], [0.26, 0.23], [0.17, 0.21]
    ],
    isCloth: (r, g, b, h, s) => b > 55 && b > r * 1.25 && s > 0.26,
  },
  {
    id: "g6",
    src: "13_C2IIZGtuLLr.jpg", // Conjunto Top Volantes Verde Lima + Short Negro
    crop: { left: 320, top: 365, width: 740, height: 835 },
    shoulderY: 98,
    spanHalf: 152,
    solidifyFromY: 0.15,
    poly: [
      [0.14, 0.05], [0.42, 0.04], [0.78, 0.01], [0.98, 0.24], [0.85, 0.34],
      [0.78, 0.46], [0.82, 0.97], [0.54, 0.97], [0.48, 0.85], [0.44, 0.95],
      [0.18, 0.94], [0.22, 0.48], [0.02, 0.40], [0.06, 0.20]
    ],
    isCloth: (r, g, b, h, s, v, nx, ny) => {
      const isLimeTop = g > 120 && g > r * 1.12 && g > b * 1.35 && s > 0.32;
      const isBlackShort = ny > 0.42 && nx > 0.18 && nx < 0.82 && v < 0.26;
      return isLimeTop || isBlackShort;
    },
  },
  {
    id: "g7",
    src: "25_CzZTcpZuSWJ.jpg", // Vestido Volantes Broderie en Marfil
    crop: { left: 310, top: 190, width: 710, height: 1200 },
    shoulderY: 96,
    spanHalf: 155,
    solidifyFromY: 0.32,
    poly: [
      [0.10, 0.02], [0.26, 0.02], [0.35, 0.13], [0.50, 0.16], [0.65, 0.12],
      [0.74, 0.03], [0.90, 0.05], [0.97, 0.20], [0.92, 0.32], [0.75, 0.32],
      [0.74, 0.38], [0.93, 0.55], [0.95, 0.93], [0.52, 0.98], [0.08, 0.94],
      [0.11, 0.54], [0.26, 0.38], [0.22, 0.32], [0.04, 0.28], [0.03, 0.13]
    ],
    isCloth: (r, g, b, h, s, v) => v > 0.60 && s < 0.23,
  },
  {
    id: "g8",
    src: "20_C1ZzpQ8OytH.jpg", // Vestido Largo Bugambilia / Rosa Malva (933x933)
    crop: { left: 235, top: 70, width: 390, height: 855 },
    shoulderY: 98,
    spanHalf: 142,
    solidifyFromY: 0.20,
    poly: [
      [0.14, 0.03], [0.30, 0.02], [0.38, 0.18], [0.56, 0.02], [0.80, 0.02],
      [0.95, 0.18], [0.92, 0.32], [0.75, 0.34], [0.74, 0.46], [0.88, 0.72],
      [0.94, 0.98], [0.24, 0.98], [0.18, 0.58], [0.18, 0.38], [0.04, 0.28],
      [0.04, 0.14]
    ],
    isCloth: (r, g, b, h, s) => {
      // Vestido rosa bugambilia/malva: R y B altos respecto a G, excluye el cuello negro y la falda naranja del fondo
      return r > 110 && b > 95 && r > g + 16 && b > g + 5 && s > 0.18;
    },
  },
];

for (const spec of GARMENT_SPECS) {
  const inputPath = path.join(JUDY_SRC, spec.src);
  const TW = 540;
  const TH = 780;
  const TOP_PAD = 72;
  const bodyH = TH - TOP_PAD;

  const { data, info } = await sharp(inputPath)
    .extract(spec.crop)
    .resize(TW, bodyH, { fit: "fill", kernel: "lanczos3" })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const w = info.width;
  const h = info.height;
  const rawMask = new Uint8Array(w * h);
  const polyPx = spec.poly.map(([nx, ny]) => [nx * w, ny * h]);

  for (let y = 0; y < h; y++) {
    const ny = y / h;
    for (let x = 0; x < w; x++) {
      const nx = x / w;
      if (!pointInPoly(x, y, polyPx)) continue;
      const idx = (y * w + x) * 4;
      const r = data[idx], g = data[idx + 1], b = data[idx + 2];
      const [hue, sat, val] = rgbToHsv(r, g, b);
      if (spec.isCloth(r, g, b, hue, sat, val, nx, ny)) {
        rawMask[y * w + x] = 255;
      }
    }
  }

  const largestMask = keepLargestComponent(rawMask, w, h);
  const spanSolidMask = solidifyRowSpan(largestMask, w, h, spec.solidifyFromY ?? 0.25);
  const solidMask = fillInteriorHoles(spanSolidMask, w, h);
  const finalAlpha = blurAlphaChannel(solidMask, w, h, 2);

  for (let i = 0; i < w * h; i++) {
    data[i * 4 + 3] = finalAlpha[i];
  }

  const maskedBodyPng = await sharp(data, {
    raw: { width: w, height: h, channels: 4 },
  })
    .extend({
      top: TOP_PAD,
      bottom: 0,
      left: 0,
      right: 0,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .png()
    .toBuffer();

  const frontHanger = buildHangerSvg(TW, TH, spec.shoulderY, spec.spanHalf);

  // FRONT
  await sharp(maskedBodyPng)
    .composite([{ input: frontHanger, blend: "over" }])
    .webp({ quality: 82, alphaQuality: 90, effort: 6 })
    .toFile(path.join(OUT_ROOT, `${spec.id}-front.webp`));

  // SIDE
  const SW = 250;
  const sideBodyPng = await sharp(maskedBodyPng)
    .resize(SW, TH, { fit: "fill", kernel: "lanczos3" })
    .modulate({ brightness: 0.93 })
    .png()
    .toBuffer();
  const sideHanger = buildHangerSvg(SW, TH, spec.shoulderY, Math.round(spec.spanHalf * 0.44));

  await sharp(sideBodyPng)
    .composite([{ input: sideHanger, blend: "over" }])
    .webp({ quality: 80, alphaQuality: 90, effort: 6 })
    .toFile(path.join(OUT_ROOT, `${spec.id}-side.webp`));

  // BACK
  const backBodyPng = await sharp(maskedBodyPng)
    .flop()
    .modulate({ brightness: 0.95 })
    .png()
    .toBuffer();

  await sharp(backBodyPng)
    .composite([{ input: frontHanger, blend: "over" }])
    .webp({ quality: 80, alphaQuality: 90, effort: 6 })
    .toFile(path.join(OUT_ROOT, `${spec.id}-back.webp`));

  // WEAR
  await sharp(inputPath)
    .resize(720, 900, { fit: "cover", position: "attention" })
    .webp({ quality: 78, effort: 6 })
    .toFile(path.join(OUT_ROOT, `${spec.id}-wear.webp`));

  console.log(`✓ ${spec.id} (${spec.src}) -> Silueta 100% sólida y limpia`);
}

console.log("\n✓ 32 texturas 3D perfeccionadas.");
