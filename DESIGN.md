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

## Tipografía Editorial de Temporada
- **Display (`--font-display`):** `Instrument Serif` (peso 400 regular + itálica natural, tracking `-0.02em`)
- **UI & Cuerpo (`--font-sans`):** `Plus Jakarta Sans` (pesos 400–700, números tabulares en precios)
- **Códigos & Tallas (`--font-mono`):** `JetBrains Mono` (`tabular-nums`, solo para índices `01..06`, tallas y etiquetas técnicas)

## Reglas Anti-Slop y Mobile-First
- Cero fuentes anchas brutales en navegación móvil; menú móvil en `Plus Jakarta Sans` de `20px` con ritmo limpio.
- Cero bordes de caja rígidos alrededor de tarjetas, paneles o botones.
- Movimiento en GPU (`transform`, `opacity`), `prefers-reduced-motion` obligatorio y `touch-action: pan-y` en el riel móvil.
