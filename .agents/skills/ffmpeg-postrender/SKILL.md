---
name: ffmpeg-postrender
description: Ejecuta tareas locales de post-render con FFmpeg en VIDEOCODE sin gastar tokens: perfiles optimizados por plataforma (Facebook Reels, TikTok, YouTube Shorts, WhatsApp), teasers cortos con fade limpio, extracción de portadas PNG/JPG desde cualquier segundo, entrada alternativa y verificación con ffprobe. Úsala cuando el MP4 ya exista y haya que exportar, cortar, portada o diagnosticar codificación.
---

# Post-render local con FFmpeg — VIDEOCODE

Usa siempre el CLI oficial `npm run exportar:redes` en lugar de escribir comandos FFmpeg largos a mano. Todas las salidas se guardan ordenadas en `salida/<id>/exportes/`.

> **Nota (2026-12-21):** el render principal (`npm run render`) ya entrega `salida/<id>/<id>.mp4` en `1080×1920`, H.264 High, BT.709 (mismo perfil que Facebook Reels), así que para Facebook no hace falta un export aparte. `exportar:redes` sigue siendo necesario para TikTok, Shorts, WhatsApp, teasers y portada, o para re-exportar una versión concreta.

## Requisito y estado previo

- El MP4 de entrada debe existir: `salida/<id>/<id>.mp4` (renderizado en `vc-render-qa`).
- `ffmpeg` debe estar disponible en el `PATH`; el script lo invoca directamente y falla si no está.
- Si no existe la entrada, el script sale con error y sugiere renderizar primero con `npm run render:rapido -- --proyecto=<id>` (salvo con `--seco`, que no valida la entrada).

## Comandos principales

```bash
# Acción por defecto: Facebook + TikTok + Shorts y portada en 0.5 s
npm run exportar:redes -- --proyecto=<id>

# Exportar perfiles concretos (o todos, o ninguno)
npm run exportar:redes -- --proyecto=<id> --perfiles=facebook,tiktok
npm run exportar:redes -- --proyecto=<id> --perfiles=todos
npm run exportar:redes -- --proyecto=<id> --perfiles=ninguno --teaser=18

# Versión ligera para revisión por WhatsApp
npm run exportar:redes -- --proyecto=<id> --perfiles=whatsapp

# Teaser de 18 s, de una duración exacta o de los primeros N beats
npm run exportar:redes -- --proyecto=<id> --perfiles=ninguno --teaser
npm run exportar:redes -- --proyecto=<id> --perfiles=ninguno --teaser=30
npm run exportar:redes -- --proyecto=<id> --perfiles=ninguno --teaser-beats=3

# Portada PNG y JPG en un segundo exacto
npm run exportar:redes -- --proyecto=<id> --perfiles=ninguno --portada-seg=1.2

# Entrada alternativa (por ejemplo, la versión con movimiento reducido)
npm run exportar:redes -- --proyecto=<id> --entrada=salida/<id>/<id>_movimiento_reducido.mp4

# Previsualizar los comandos FFmpeg sin ejecutarlos
npm run exportar:redes -- --proyecto=<id> --seco
```

> Ojo con las flags: si no pasas ninguna acción, el script asume los 3 perfiles principales + portada en 0.5 s. Para un teaser o una portada sola, añade siempre `--perfiles=ninguno`.

## Perfiles disponibles

| Perfil | Resolución | H.264 | CRF / maxrate | Audio | Uso |
|---|---|---|---|---|---|
| `facebook` | 1080×1920 | High, BT.709 | 14 / 18M | se copia sin recomprimir (si no, AAC 48 kHz 256k) | Facebook Reels: **el que sube el dueño** |
| `tiktok` | 1080×1920 | High, BT.709 | 19 / 8M | AAC 48 kHz 192k | TikTok |
| `shorts` | 1080×1920 | High, BT.709 | 17 / 12M | AAC 48 kHz 192k | YouTube Shorts |
| `whatsapp` | 720×1280 | Main | 26 / 2500k | AAC 48 kHz 128k | Revisión ligera móvil, no publicación |

Todos llevan un fotograma completo cada 2 s con grupo cerrado, como pide Meta; los valores están en `scripts/calidad_entrega.mjs`, que también usa el render. En Flash 3D las copias salen solas al terminar el video.

Los tres perfiles verticales fuerzan `yuv420p`, `+faststart`, `setsar=1` y escala con Lanczos conservando el aspecto (`force_original_aspect_ratio=decrease`) sobre un lienzo negro de 1080×1920. Si el video fuente es 9:16 no hay barras; si es más ancho, se rellena con negro (no se recorta).

## Nombres de salida

En `salida/<id>/exportes/`:

- `<id>_facebook_reels.mp4`
- `<id>_tiktok.mp4`
- `<id>_youtube_shorts.mp4`
- `<id>_whatsapp_ligero.mp4`
- `<id>_teaser_<Ns>.mp4` (la duración se redondea a segundos enteros)
- `<id>_portada.png` y `<id>_portada.jpg`

## Teaser: detalles que importan

- `--teaser` sin valor equivale a 18 s; `--teaser=<seg>` acepta cualquier valor > 1.
- `--teaser-beats=N` calcula el fin con los primeros N beats de `salida/<id>/audio_tiempos.json`; si no existe o no se puede leer, avisa y cae a la duración de `--teaser` (18 s por defecto).
- Lleva fade-out de video y audio de 0.45 s, que empieza en `max(0.2, duración − 0.45)`.
- Se codifica a H.264 CRF 18 + AAC 192k con `+faststart`, sin escalar.

## Verificación obligatoria con ffprobe

No declares una exportación terminada solo porque el script imprimió `Exportación finalizada`. Comprueba cada archivo:

```bash
ffprobe -v error -show_entries format=duration,size,bit_rate:stream=codec_name,profile,width,height,pix_fmt,sample_aspect_ratio,r_frame_rate,sample_rate,channels,color_space,color_primaries,color_transfer \
  -of json salida/<id>/exportes/<id>_tiktok.mp4
```

Qué revisar:

1. **Duración**: igual a la del MP4 fuente (tolerancia de un frame). El teaser debe durar lo pedido.
2. **Resolución y SAR**: 1080×1920 (o 720×1280 en WhatsApp) y `sample_aspect_ratio` 1:1.
3. **Códec**: `h264`, `yuv420p`, perfil High (Main en WhatsApp) y audio `aac` a 48 kHz.
4. **Color**: `bt709` en espacio, primarias y transferencia.
5. **Peso**: coherente con la duración; `maxrate` es un techo, no un objetivo, así que el CRF manda en el tamaño real.
6. **Portada**: que el PNG/JPG no esté en negro ni en una transición y que se vea el sujeto.

Compara además el peso y la duración entre perfiles: si TikTok pesa más que Shorts, algo va mal (Shorts usa CRF más bajo).

## Diagnóstico de fallos

| Síntoma | Causa probable | Acción |
|---|---|---|
| `Error: no existe el video de entrada` | Falta `salida/<id>/<id>.mp4` | Renderizar antes en `vc-render-qa` |
| `Perfil desconocido` | Nombre mal escrito | Usar `facebook`, `tiktok`, `shorts`, `whatsapp`, `todos` o `ninguno` |
| `ffmpeg terminó con código N` | Entrada corrupta, disco lleno o códec no disponible | Leer el `stderr` completo de FFmpeg; probar con un archivo corto y `--seco` |
| El teaser dura 18 s aunque pediste beats | No se pudo leer `audio_tiempos.json` | Regenerar tiempos en `vc-audio` |
| El video sale con barras negras | La fuente no es 9:16 y el script rellena | Es el comportamiento esperado; si se quiere recorte, cambiar el `vf` del script con criterio |
| WhatsApp no se reproduce en un móvil | Perfil Main o bitrate alto para ese equipo | Regenerar; el perfil ya es el ligero |
| La portada sale negra | Segundo pedido cae en un fundido | Probar otro `--portada-seg` |

## Reglas de la estación

- **Nunca escribas un comando FFmpeg largo a mano** para una tarea que ya cubre `exportar:redes`; si falta una opción, se añade al script con una razón.
- **`--seco` primero** cuando uses una combinación nueva de flags: muestra los comandos exactos sin escribir nada.
- **Una plataforma, un archivo**: no reutilices el export de TikTok para Shorts aunque pesen parecido.
- **El teaser no sustituye al video completo** en la publicación; es material de promoción.
- **Portada y copys van juntos**: la portada elegida se referencia desde `proyectos/<id>/publicacion.md` (`distribucion-multired`).
- **El script continúa tras un fallo**: al final sale con código 1 si alguna acción falló, pero las demás se ejecutaron; revisa qué archivos se generaron y cuáles no.
