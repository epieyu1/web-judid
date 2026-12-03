# DESIGN.md — Sistema Visual Oficial (Judith Buti · Caribe Editorial)

## Paleta Única (Estudio Cálido + Acento de Temporada)
- `--bg-primary`: `#FAF8F5` (Marfil arena suave — lienzo principal cálido y editorial)
- `--bg-surface`: `#FFFFFF` (Blanco puro — tarjetas de prenda, modales y cabecera)
- `--bg-elevated`: `#F2EDE6` (Arena tibia — estados hover, badges y superficies secundarias)
- `--accent`: `#B83227` (Carmesí tierra — acento editorial para etiquetas activas, puntos de atención y detalles de temporada)
- `--rail-metal`: `#B5B7BC` (Barra metálica horizontal y perchas finas del perchero)
- `--rail-bracket`: `#222326` (Soportes cilíndricos oscuros del riel)
- `--text-primary`: `#151412` (Carbón cálido para titulares, precios y CTAs)
- `--text-secondary`: `#4D4A46` (Cuerpo de texto y descripciones)
- `--text-muted`: `#7C7770` (Metadatos, tallas y etiquetas secundarias)
- `--border-subtle`: `rgba(21, 20, 18, 0.09)` (Divisores horizontales mínimos; prohibidos bordes de caja alrededor de tarjetas o botones)

## Tipografía Editorial Sobria y Minimalista
- **Display (`--font-display`):** `Cormorant Garamond` (pesos 300–500, proporciones clásicas sobrias y minimalistas)
- **UI, Precios & Cuerpo (`--font-sans` / `--font-mono`):** `Inter` (pesos 300–600, `tabular-nums` en precios y tallas)

## Reglas Anti-Slop y Mobile-First
- Cero fuentes anchas brutales en navegación móvil; menú móvil en `Plus Jakarta Sans` de `20px` con ritmo limpio.
- Cero bordes de caja rígidos alrededor de tarjetas, paneles o botones.
- Movimiento en GPU (`transform`, `opacity`), `prefers-reduced-motion` obligatorio y `touch-action: pan-y` en el riel móvil.
