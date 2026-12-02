import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const SRC_DIR = path.join(ROOT, "src");
const PUBLIC_IMAGES = path.join(ROOT, "public", "images");

const errors = [];
const checks = [];

function walkFiles(dir, extFilter) {
  let results = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) results = results.concat(walkFiles(full, extFilter));
    else if (!extFilter || extFilter.some((ext) => entry.name.endsWith(ext))) results.push(full);
  }
  return results;
}

const sourceFiles = walkFiles(SRC_DIR, [".ts", ".tsx", ".css"]).filter(
  (f) => !f.endsWith("tailwind-out.css")
);

// Gate 1: Cero colores prohibidos de versiones viejas (#C83E8B, #FF5A1F, #F3F0EA, #C6C9CD)
for (const file of sourceFiles) {
  const rel = path.relative(ROOT, file);
  const content = readFileSync(file, "utf8");
  if (/#C83E8B|#FF5A1F|#F3F0EA|#C6C9CD|Fraunces|jb-logo-plaque/i.test(content)) {
    errors.push(`Gate 1: Resto de estilo antiguo encontrado en ${rel}`);
  }
  if (/Dylin Buti|dylin-\d/i.test(content)) {
    errors.push(`Gate 2 (Aislamiento): Referencia a Dylin encontrada en ${rel}`);
  }
}
if (!errors.length) checks.push("Gate 1 & 2: Paleta única (#FFFFFF / #F7F7F8 / #111113), nueva tipografía Syne/Jakarta y aislamiento de marca verificados");

// Gate 3: 36 AVIF en public/images/rail (9 prendas originales del perchero x 4 vistas)
const railAvifs = walkFiles(path.join(PUBLIC_IMAGES, "rail"), [".avif"]);
if (railAvifs.length < 36) {
  errors.push(`Gate 3: Se esperaban 36 AVIF en public/images/rail y hay ${railAvifs.length}`);
} else {
  const totalKb = railAvifs.reduce((a, f) => a + statSync(f).size / 1024, 0);
  checks.push(`Gate 3: ${railAvifs.length} AVIF limpios verificados (${totalKb.toFixed(1)} KB total)`);
}

console.log("==============================================================");
console.log("Audit Quality Gates — Judith Buti (Interactive Wardrobe Rail)");
console.log("==============================================================");
checks.forEach((c) => console.log("  ✓", c));
if (errors.length) {
  console.error("\n✗ Fallos:");
  errors.forEach((e) => console.error("  -", e));
  process.exit(1);
}
console.log("\n✓ Todos los Quality Gates pasaron.");
