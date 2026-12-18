# Fuentes de logos — dinero_banco_fallecido

Descargados el 2026-11-30. Carpeta: `proyectos/dinero_banco_fallecido/assets/logos/`.

| Archivo | Banco | URL de origen | Formato | Dimensiones | Página oficial |
|---|---|---|---|---|---|
| `pichincha.svg` | Banco Pichincha (Ecuador) | https://www.pichincha.com/themes/custom/pichincha_theme/logo.svg (encabezado del sitio oficial) | SVG | 576 × 48 (viewBox) | Sí — sitio oficial del banco |
| `guayaquil.png` | Banco Guayaquil (Ecuador) | https://www.bancoguayaquil.com/documents/images/logo_bg_magenta.png (sitio oficial) | PNG (RGBA, fondo transparente) | 1096 × 314 px | Sí — sitio oficial del banco |
| `bbva.svg` | BBVA (México) | https://upload.wikimedia.org/wikipedia/commons/9/98/BBVA_logo_2025.svg (Wikimedia Commons; fuente declarada: bbva.es, autor Banco Bilbao Vizcaya Argentaria, S.A.) | SVG | 600 × 179.8 (viewBox) | Logo unificado del Grupo BBVA; fuente original bbva.es (oficial). Obtenido vía Wikimedia Commons. |
| `banorte.svg` | Banorte (México) | https://upload.wikimedia.org/wikipedia/commons/5/53/Logo_de_Banorte.svg (Wikimedia Commons; fuente declarada: banorte.com, autor Banorte) | SVG | 1920 × 235.2 (viewBox) | Fuente original banorte.com (oficial). Obtenido vía Wikimedia Commons. |
| `banamex.svg` | Banamex (México) | https://upload.wikimedia.org/wikipedia/commons/5/58/Banamex.svg (Wikimedia Commons; fuente declarada: banamex.com, autor Banco Nacional de México) | SVG | 525.5 × 100 (viewBox) | Fuente original banamex.com (oficial). Obtenido vía Wikimedia Commons. |

## Notas
- `guayaquil`: el SVG servido por el encabezado oficial (`logo-banco-guayaquil.svg`) es la versión blanca sobre fondo transparente, no legible sobre fondo claro; se usó la versión a color (magenta) en PNG con fondo transparente (1096 px de ancho, cumple el mínimo de 600 px).
- `pichincha`: SVG a color (amarillo #FFDD00 + azul #0F265C) sobre fondo transparente.
- `bbva`, `banorte`, `banamex`: SVG a color sobre fondo transparente.
- No se modificó ningún archivo fuera de `assets/logos/`. No se tocaron beats, utilería ni guion.
- Pendiente para el otro job: `precargarLogos()` ya prueba `png`, `webp`, `svg` en ese orden, por lo que `guayaquil.png` se carga automáticamente; los demás se cargan como `.svg`. No se requiere cambio de código, pero si se prefiere un solo formato, renombrar/convertir a PNG todos.