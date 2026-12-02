import sharp from "sharp";
import { existsSync, mkdirSync, readdirSync } from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const SRC_DIR = path.resolve(ROOT, "..", "media-output-nuevas");
const OUT_DIR = path.join(ROOT, "public", "images", "rail");
const MASTER_DIR = path.join(OUT_DIR, "master");
const HANGER_PATH = path.join(ROOT, "scripts", "assets-hanger-front.png");

mkdirSync(SRC_DIR, { recursive: true });
mkdirSync(OUT_DIR, { recursive: true });
mkdirSync(MASTER_DIR, { recursive: true });

// Mapeo de las 4 prendas reales:
// g1 = Vestido Gala Capa Malva (Retrato nocturno junto a la piscina.png)
// g2 = Caftán Degradado Atardecer (Retrato en caftán degradado vibrante.png)
// g3 = Vestido Maxi Fucsia & Pañuelo (Selfie en rosa frente al espejo.png)
// g4 = Conjunto Brisa & Denim (Boutique con maniquí de moda.png)
const ITEMS = [
  {
    gid: "g1",
    originalNames: ["Retrato nocturno junto a la piscina", "g1-wear", "g1"],
  },
  {
    gid: "g2",
    originalNames: ["Retrato en caftán degradado vibrante", "g2-wear", "g2"],
  },
  {
    gid: "g3",
    originalNames: ["Selfie en rosa frente al espejo", "g3-wear", "g3"],
  },
  {
    gid: "g4",
    originalNames: ["Boutique con maniquí de moda", "g4-wear", "g4"],
  },
];

const CANVAS = {
  front: { w: 700, h: 980, bottomY: 920 },
  back: { w: 700, h: 980, bottomY: 920 },
  side: { w: 320, h: 980, bottomY: 920 },
};

function findByBaseNames(names) {
  const files = readdirSync(SRC_DIR);
  for (const name of names) {
    const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const pattern = new RegExp(`^${escaped}\\.(png|jpg|jpeg|webp|avif)$`, "i");
    const match = files.find((f) => pattern.test(f));
    if (match) return path.join(SRC_DIR, match);
  }
  return null;
}

async function removeWhiteBackground(inputPath) {
  const { data, info } = await sharp(inputPath)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width: w, height: h } = info;
  const visited = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let head = 0;
  let tail = 0;

  const isBg = (idx) => {
    const p = idx * 4;
    const r = data[p];
    const g = data[p + 1];
    const b = data[p + 2];
    const min = Math.min(r, g, b);
    const max = Math.max(r, g, b);
    return min > 232 && max - min < 22;
  };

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

  return sharp(data, { raw: { width: w, height: h, channels: 4 } })
    .trim({ threshold: 10 })
    .png()
    .toBuffer();
}

async function buildHangerLayer(cw, view) {
  if (!existsSync(HANGER_PATH)) return null;
  const meta = await sharp(HANGER_PATH).metadata();
  const targetBarW = view === "side" ? Math.round(300 * 0.26) : 300;
  const scale = 300 / (meta.width || 300);
  const th = Math.max(1, Math.round((meta.height || 100) * scale));
  const hangerBuf = await sharp(HANGER_PATH)
    .resize(targetBarW, th, { fit: "fill" })
    .png()
    .toBuffer();
  return {
    buffer: hangerBuf,
    left: Math.round((cw - targetBarW) / 2),
    top: 18,
    barBottom: 18 + th,
  };
}

async function exportWear(gid, inputPath) {
  const outWebp = path.join(OUT_DIR, `${gid}-wear.webp`);
  const outAvif = path.join(OUT_DIR, `${gid}-wear.avif`);
  const outMaster = path.join(MASTER_DIR, `${gid}-wear.png`);

  // Foto original real (sin generación IA) ajustada a 1000x1250
  const wearBuf = await sharp(inputPath)
    .resize(1000, 1250, { fit: "cover", position: "attention" })
    .png()
    .toBuffer();

  await sharp(wearBuf).toFile(outMaster);
  await sharp(wearBuf).webp({ quality: 82, effort: 6 }).toFile(outWebp);
  await sharp(wearBuf).avif({ quality: 65, effort: 6 }).toFile(outAvif);
  console.log(`✓ ${gid}-wear (foto original real) -> .png / .webp / .avif`);
}

async function exportRailView(gid, view, inputPath, fallbackFromOriginal = false) {
  const outWebp = path.join(OUT_DIR, `${gid}-${view}.webp`);
  const outAvif = path.join(OUT_DIR, `${gid}-${view}.avif`);
  const outMaster = path.join(MASTER_DIR, `${gid}-${view}.png`);
  const { w: cw, h: ch, bottomY } = CANVAS[view];

  const cutoutBuf = fallbackFromOriginal
    ? await sharp(inputPath).png().toBuffer()
    : await removeWhiteBackground(inputPath);

  const cutoutMeta = await sharp(cutoutBuf).metadata();
  const hanger = await buildHangerLayer(cw, view);

  const topY = hanger ? Math.max(40, hanger.barBottom - 38) : 110;
  const availH = bottomY - topY;
  const availW = cw - 24;
  const scale = Math.min(
    availH / (cutoutMeta.height || availH),
    availW / (cutoutMeta.width || availW)
  );
  const nw = Math.max(1, Math.round((cutoutMeta.width || availW) * scale));
  const nh = Math.max(1, Math.round((cutoutMeta.height || availH) * scale));

  const resizedCloth = await sharp(cutoutBuf)
    .resize(nw, nh, { fit: "fill" })
    .png()
    .toBuffer();

  const composites = [];
  if (hanger) {
    composites.push({ input: hanger.buffer, left: hanger.left, top: hanger.top });
  }
  composites.push({
    input: resizedCloth,
    left: Math.round((cw - nw) / 2),
    top: topY,
  });

  const finalPng = await sharp({
    create: {
      width: cw,
      height: ch,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite(composites)
    .png()
    .toBuffer();

  await sharp(finalPng).toFile(outMaster);
  await sharp(finalPng).webp({ quality: 80, alphaQuality: 95, effort: 6 }).toFile(outWebp);
  await sharp(finalPng).avif({ quality: 60, effort: 6 }).toFile(outAvif);
  console.log(`✓ ${gid}-${view} -> .png / .webp / .avif`);
}

let missing = [];

for (const item of ITEMS) {
  const wearInput = findByBaseNames(item.originalNames);
  if (!wearInput) {
    missing.push(`${item.gid} (${item.originalNames[0]}.png)`);
    continue;
  }

  await exportWear(item.gid, wearInput);

  for (const view of ["front", "back", "side"]) {
    const viewInput = findByBaseNames([`${item.gid}-${view}`]);
    if (viewInput) {
      await exportRailView(item.gid, view, viewInput, false);
    } else {
      await exportRailView(item.gid, view, wearInput, true);
    }
  }
}

if (missing.length) {
  console.log(`\nFaltan las fotos originales en ${SRC_DIR}: ${missing.join(", ")}`);
  process.exitCode = 1;
} else {
  console.log("\n✓ Todas las prendas reales procesadas correctamente.");
}
