# PLAN MAESTRO REMASTER EN 2 COMPUERTAS — `ruedas_tren_v3`

> **Remaster 3D Toon Cinematográfico + Híbrido 2D** del proyecto `ruedas_tren_v2`.
> **Fuente única de límites duros:** [`reglas/limites_duros.json`](../../reglas/limites_duros.json).

<!-- AUTO:ESTADO_PLAN:INICIO -->
## Estado vivo automático *(0 tokens · actualizado: 13/12/2026, 09:21:47)*
> **No edites este bloque a mano.** Refresca con `node scripts/estado_plan.mjs --proyecto=ruedas_tren_v3` · Marca tandas revisadas con visión con `--visto=1-6`, `--visto=7-12`, `--visto=13-18`, `--visto=19-24`, `--visto=mp4`.

**Progreso:** **9/9 pasos listos** · **Gasto:** 864,132 tokens (estimados) · 58% más vs. `cuenta_congelada` (545,827)

### ✅ PROYECTO COMPLETO — Listo para publicar en Facebook Reels *(pendiente escucha humana final de `mezcla_pro.wav`)* .

| Hecho | ID | Paso | Evidencia real en disco |
|---|---|---|---|
| [x] | C1.1 | Guion y manifiesto (`proyecto.json` + `guion.json`) | 24 beats · música: fondo_adictivo_v1 |
| [x] | C1.2 | Voz TTS + alineación (`audio` + `anclas:palabras`) | audio OK · anclas OK |
| [x] | C1.3 | Compuerta 1 QA (`--solo-guion-audio`) | puertas 7/7 · Stupy Doo 64/100 (VERDE) |
| [x] | C2.0 | Base visual + esqueletos (`--modo=papel2d`) + utilería SVG | index:OK · proyecto.js:OK · utilería:7 · beats:24/24 |
| [x] | C2.1 | Tanda visual beats 1..6 + visión | revisado con visión (hash 7a2128a0e5c0) |
| [x] | C2.2 | Tanda visual beats 7..12 + visión | revisado con visión (hash 5078814efaea) |
| [x] | C2.3 | Tanda visual beats 13..18 + visión | revisado con visión (hash c59bb913a796) |
| [x] | C2.4 | Tanda visual beats 19..24 + visión | revisado con visión (hash afb0a18730bc) |
| [x] | C2.5 | QA completo + mezcla pro (`−14 LUFS`) + render MP4 | qa:puertas 14/14 (80/100) · mezcla_pro:OK · mp4:OK y verificado |
<!-- AUTO:ESTADO_PLAN:FIN -->

---

## 0. Ficha editorial y problemas corregidos respecto a `ruedas_tren_v2`

- **ID / Carpeta:** `ruedas_tren_v3` · `proyectos/ruedas_tren_v3/`
- **Gancho renovado:** Choque cognitivo + mito roto desde el segundo 0 (*«Un tren de quinientas toneladas dobla sin volante. Pero ese borde metálico de la rueda ni siquiera toca el riel.»*) con locomotora 3D real entrando en curva y zoom al hueco con tache rojo.
- **Disparadores de comentarios y compartidos:**
  - **Beat 12 (~50 %):** Ruptura de cuarta pared con panel CTA estilo Facebook (`PAUSA RÁPIDA`, `ME GUSTA / COMENTAR / COMPARTIR` + likes/corazones SVG voladores).
  - **Beat 21:** Revelación cotidiana del chillido metálico (*«no son los frenos»*).
  - **Beat 23–24:** Reto físico verificable de los 2 vasos (*«¿boca con boca o fondo con fondo?»*) + cierre ritual obligatorio (*«Felicidades, ya puedes…»*) + llamado explícito a comentar y compartir.
- **Correcciones de física, guion y animación:**
  1. Rieles curvos con perfil Vignoles real a la altura exacta `ALTURA_TOPE_RIEL = 0.42` (cero flotación).
  2. Cinemática cónica exacta `posicionarSobreRieles(xDesp)`: calcula `rollZ` y `yCentro` según pendiente 1:20 / 1:40, acotado a la holgura real `±holguraMax` (cero clipping / cero penetración).
  3. Cortes transversales CAD sólidos con tapas metálicas rayadas (sin cáscaras huecas ni z-fighting de `mallaPestana`).
  4. Escenas ricas y variadas: locomotora 3D con bogies articulados reales, auto 3D con diferencial funcional (`ω_ext > ω_int`), mesa de laboratorio con vasos boca-con-boca vs fondo-con-fondo en arco real, tren bala Shinkansen 3D a 300 km/h, subtítulos karaoke sincronizados con `anclasPalabras.js`, overlays 2D (`@libreria/capas2d.js`, `@libreria/fxPantalla.js`) y música oficial `fondo_adictivo_v1` a `-8 dB`.
  5. Uso de `@libreria/estadoEscena.js` (`crearGestorEscena`) sin sombrear módulos de `libreria/`.

---

## 1. Compuerta 1 — Guion, Audio Frase por Frase, Anclas y QA

1. `npm.cmd run pre:vuelo -- --proyecto=ruedas_tren_v3`
2. `npm.cmd run audio -- --proyecto=ruedas_tren_v3`
3. `npm.cmd run anclas:palabras -- --proyecto=ruedas_tren_v3`
4. `node scripts/auditoria_qa.mjs --proyecto=ruedas_tren_v3 --solo-guion-audio`

## 2. Compuerta 2 — Utilería 3D/2D y Tandas de 6 Beats (`1-6`, `7-12`, `13-18`, `19-24`)

- Auditar cada tanda con `npm.cmd run ver:beats -- --proyecto=ruedas_tren_v3 --beats=A..B`, inspeccionar `salida/ruedas_tren_v3/ver_beats.png` visualmente y aprobar con `node scripts/estado_plan.mjs --proyecto=ruedas_tren_v3 --visto=A-B`.

## 3. Cierre, Auditoría de Audio, Mezcla Pro y Render Final

- `npm.cmd run pre:vuelo -- --proyecto=ruedas_tren_v3`
- `npm.cmd run qa -- --proyecto=ruedas_tren_v3`
- `npm.cmd run auditar:audio -- --proyecto=ruedas_tren_v3`
- `npm.cmd run mezcla:pro -- --proyecto=ruedas_tren_v3 --publicar`
- `npm.cmd run render:rapido -- --proyecto=ruedas_tren_v3`
- `npm.cmd run tokens:runs` y `npm.cmd run aprendizajes`
