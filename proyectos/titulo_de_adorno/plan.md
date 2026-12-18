# Plan de producción — `titulo_de_adorno`

## Concepto y estilo visual (Compuerta 2)
- **ID:** `titulo_de_adorno`
- **Título:** Título de adorno: ¿respeto o ego?
- **Formato:** Short vertical 720×1280, 30 fps.
- **Estilo visual:** Sátira Editorial / Tinta Neo-Brutalista.
  - Contornos de tinta `#141414`
  - Sombra dura `+8, +8` sin desenfoque
- **Paleta por acto:**
  - **Acto 1 (beats 01–03, gancho y tesis):** `#F4F1EA` (papel hueso editorial)
  - **Acto 2 (beats 04–08, escena absurda cotidiana):** `#F7E396` (amarillo sátira)
  - **Acto 3 (beats 09–12, diagnóstico psicológico):** `#DFE4EA` (gris frío de expediente)
  - **Acto 4 (beats 13–15, objeciones y hambre de validación):** `#F6D2CC` (salmón alerta)
  - **Acto 5 (beats 16–20, contraste con los brillantes):** `#D4EBE2` (menta claridad)
  - **Beat 21 (cierre ritual):** `#F4F1EA` (regreso a papel hueso)

## Audio y actuaciones (Compuerta 1)
- **Voz:** `narrador_principal` (Qwen3-TTS, `velocidadVoz: 1.10`, ajuste fino permitido hasta `1.12` sin recortar palabras).
- **Micro-segmentos con actuaciones (`libreria/audio/actuaciones.json`):** beats `01`, `05`, `06`, `09`, `11`, `13`, `15`, `18` usando `normal`, `burlon`, `quejumbroso`, `golpe_seco` y `lista_rapida`.
- **Música:** `fondo_adictivo_v1` (`libreria/audio/musica/fondo_adictivo_v1.wav`), `volumenDb: -14`, `fadeInSeg: 0.3`, `fadeOutSeg: 0.6`, ducking `{ threshold: 0.03, ratio: 5.0, attack: 12, release: 220 }`.
- **SFX:** exclusivos de `libreria/audio/sfx/`, con `pop_titulo` a `0.04 s` en todos los beats, `bomba_riser_hit` en `tBomba - 0.02 s` y curva crescendo (clímax 60–90 %, aterrizaje 90–100 %).

## Resumen del guion (21 beats, 451 palabras)
1. **01 — ¿TE MOLESTA?** (bomba: `molesta`) · Segmentado (`normal` → `golpe_seco`)
2. **02 — A TUS ESPALDAS** (bomba: `espalda`)
3. **03 — MULETA DE EGO** (bomba: `muleta`)
4. **04 — HOLA, CARLOS** (bomba: `Carlos`)
5. **05 — "INGENIERO, POR FAVOR"** (bomba: `ingeniero`) · Segmentado (`normal` → `burlon` → `golpe_seco`)
6. **06 — EN TODAS PARTES** (bomba: `guardia`) · Segmentado (`lista_rapida`)
7. **07 — SE LES TRANSFORMA** (bomba: `transforma`)
8. **08 — DETRÁS DE LA ETIQUETA** (bomba: `etiqueta`)
9. **09 — NO ES RESPETO** (bomba: `autoestima`) · Segmentado (`normal` → `golpe_seco`)
10. **10 — NO ES UN ADORNO** (bomba: `adorno`)
11. **11 — SIN EL CARTÓN** (bomba: `vales`) · Segmentado (`normal` → `golpe_seco`)
12. **12 — MURALLA DE MIEDO** (bomba: `miedo`)
13. **13 — "ME COSTÓ 5 AÑOS"** (bomba: `costó`) · Segmentado (`normal` → `quejumbroso`)
14. **14 — CERO PLEITESÍA** (bomba: `pleitesía`)
15. **15 — HAMBRE DE VALIDACIÓN** (bomba: `validación`) · Segmentado (`normal` → `golpe_seco`)
16. **16 — LOS MÁS BRILLANTES** (bomba: `brillantes`)
17. **17 — SOLO SU NOMBRE** (bomba: `nombre`)
18. **18 — SE DEMUESTRA** (bomba: `demuestra`) · Segmentado (`normal` → `golpe_seco`)
19. **19 — HECHOS REALES** (bomba: `resultados`)
20. **20 — SONRÍE EN SILENCIO** (bomba: `esconder`)
21. **21 — ¿RESPETO O EGO?** (bomba: `ego`) · Cierre ritual con `"ya puedes"`
