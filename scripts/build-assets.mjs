import sharp from "sharp";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

const PROJECT_ROOT = path.resolve(process.cwd(), "..");
const JUDY_SRC = path.join(PROJECT_ROOT, "Judy Buti");
const OUT_ROOT = path.join(process.cwd(), "public", "images");

// Crear carpetas de salida
const dirs = ["ornaments", "hero", "lookbook", "product", "textile", "lifestyle"];
for (const d of dirs) {
  mkdirSync(path.join(OUT_ROOT, d), { recursive: true });
}

// 1. Generar grain.svg (tile 180x180 estático, stitchTiles="stitch")
const grainSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180">
  <filter id="n">
    <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch"/>
    <feColorMatrix type="saturate" values="0"/>
  </filter>
  <rect width="180" height="180" filter="url(#n)"/>
</svg>`;
writeFileSync(path.join(OUT_ROOT, "ornaments", "grain.svg"), grainSvg);

// 2. Generar scribble.svg (garabato en espiral 1px)
const scribbleSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" fill="none">
  <path d="M60 60c0 6-8 8-11 3s0-12 8-13 17 5 18 15-8 20-20 21-24-8-25-22 10-27 26-28 31 11 32 29"
        stroke="#1B1A17" stroke-opacity=".55" stroke-width="1.1" stroke-linecap="round"/>
</svg>`;
writeFileSync(path.join(OUT_ROOT, "ornaments", "scribble.svg"), scribbleSvg);

// 3. Generar smudges deterministas (smudge-01..04.svg) según paint-smudge-layer skill
function rng(seed) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeSmudge(seed, w = 900, h = 520) {
  const r = rng(seed);
  const cx = w / 2,
    cy = h / 2;
  const rx = w * 0.46,
    ry = h * 0.42;

  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = (i / 10) * Math.PI * 2;
    const k = 0.72 + r() * 0.5;
    return [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k];
  });

  const d =
    pts
      .map((p, i) => {
        const p0 = pts[(i - 1 + pts.length) % pts.length];
        const p2 = pts[(i + 1) % pts.length];
        const p3 = pts[(i + 2) % pts.length];
        const c1 = [p[0] + (p2[0] - p0[0]) / 6, p[1] + (p2[1] - p0[1]) / 6];
        const c2 = [p2[0] - (p3[0] - p[0]) / 6, p2[1] - (p3[1] - p[1]) / 6];
        return `${i === 0 ? "M" : "C"}${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
      })
      .join(" ") + "Z";

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" fill="none">
  <defs>
    <filter id="rough-${seed}" x="-20%" y="-20%" width="140%" height="140%">
      <feTurbulence type="fractalNoise" baseFrequency="0.012 0.02" numOctaves="4" seed="${seed}" result="noise"/>
      <feDisplacementMap in="SourceGraphic" in2="noise" scale="${52 + (seed % 20)}" xChannelSelector="R" yChannelSelector="G"/>
      <feGaussianBlur stdDeviation="1.2"/>
    </filter>
    <filter id="grainy-${seed}">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="${seed + 7}"/>
      <feColorMatrix type="saturate" values="0"/>
      <feComponentTransfer><feFuncA type="linear" slope="0.18"/></feComponentTransfer>
      <feComposite in2="SourceGraphic" operator="in"/>
    </filter>
  </defs>
  <g filter="url(#rough-${seed})">
    <path d="${d}" fill="#A8765C" fill-opacity="0.62"/>
  </g>
  <g filter="url(#grainy-${seed})" opacity="0.5">
    <path d="${d}" fill="#A8765C"/>
  </g>
</svg>`;
}

for (let i = 1; i <= 4; i++) {
  writeFileSync(path.join(OUT_ROOT, "ornaments", `smudge-0${i}.svg`), makeSmudge(i * 137));
}

// 4. Procesar fotos exclusivas de Judith Buti (NUNCA Dylin Buti)
// Desaturación sutil 8% (0.92) según 01-libro-de-marca.md §4 para respetar el color del producto sobre papel ivory
const assets = [
  // Hero scenes (en un plano, conservando prenda completa)
  { src: "01_C0nNeUdubOF.jpg", out: "hero/judy-01-hero-main.avif", width: 1200, quality: 58 },
  { src: "07_CxloLB0uP2y.jpg", out: "hero/judy-07-hero-look.avif", width: 1200, quality: 58 },
  { src: "18_CxWiRxKu9PP.jpg", out: "hero/judy-18-hero-playa.avif", width: 1200, quality: 58 },

  // Lookbook & Lifestyle aprobados en CSV
  { src: "07_CxloLB0uP2y.jpg", out: "lookbook/judy-07-lookbook-01.avif", width: 1000, quality: 55 },
  { src: "15_C2AhZehuUYs.jpg", out: "lifestyle/judy-15-lifestyle-01.avif", width: 1000, quality: 55 },
  { src: "17_C170POHOP9P.jpg", out: "lifestyle/judy-17-lifestyle-01.avif", width: 1000, quality: 55 },
  { src: "18_CxWiRxKu9PP.jpg", out: "lifestyle/judy-18-lifestyle-01.avif", width: 1000, quality: 55 },
  { src: "28_Cxbrka1uxWK.jpg", out: "lifestyle/judy-28-lifestyle-01.avif", width: 1000, quality: 55 },

  // Productos candidatos en CSV (para rail y fichas en modo DEMO)
  { src: "26_CzJlSMnOSKX.jpg", out: "product/judy-26-top-rojo-01.avif", width: 800, quality: 55 },
  { src: "22_Cz7AepLONIO.jpg", out: "product/judy-22-vestido-blanco-01.avif", width: 800, quality: 55 },
  { src: "24_Czob7i_uJ9A.jpg", out: "product/judy-24-vestido-bicolor-01.avif", width: 800, quality: 55 },
  { src: "25_CzZTcpZuSWJ.jpg", out: "product/judy-25-vestido-volantes-01.avif", width: 800, quality: 55 },
  { src: "09_C2NpV3OOjqC.jpg", out: "product/judy-09-conjunto-rayas-01.avif", width: 800, quality: 55 },
  { src: "10_C2NW1gyuUR4.jpg", out: "product/judy-10-top-rojo-01.avif", width: 800, quality: 55 },

  // Detalles de tejido en CSV
  { src: "08_C2Nw-c8OCWs.jpg", out: "textile/judy-08-tiedye-swatch.avif", width: 400, quality: 55 },
  { src: "19_C1cVuHSON7E.jpg", out: "textile/judy-19-gasa-hueso-swatch.avif", width: 400, quality: 55 },
  { src: "21_C1XiI33OX9-.jpg", out: "textile/judy-21-gasa-rosa-swatch.avif", width: 400, quality: 55 },
];

const manifest = {};

for (const item of assets) {
  const inputPath = path.join(JUDY_SRC, item.src);
  const outputPath = path.join(OUT_ROOT, item.out);

  const pipeline = sharp(inputPath)
    .resize({ width: item.width, withoutEnlargement: true })
    .modulate({ saturation: 0.92, brightness: 1.01 });

  await pipeline.avif({ quality: item.quality }).toFile(outputPath);

  const meta = await sharp(outputPath).metadata();
  const blurBuf = await sharp(outputPath)
    .resize(16, null, { fit: "inside" })
    .jpeg({ quality: 40 })
    .toBuffer();

  manifest[`/images/${item.out}`] = {
    width: meta.width,
    height: meta.height,
    blurDataURL: `data:image/jpeg;base64,${blurBuf.toString("base64")}`,
    sourceFile: `Judy Buti/${item.src}`,
    boutique: "judith",
  };
  console.log(`✓ ${item.out} (${meta.width}x${meta.height})`);
}

writeFileSync(path.join(OUT_ROOT, "manifest.json"), JSON.stringify(manifest, null, 2));
console.log(`\nManifiesto generado con ${Object.keys(manifest).length} derivados exclusivos de Judith Buti.`);
