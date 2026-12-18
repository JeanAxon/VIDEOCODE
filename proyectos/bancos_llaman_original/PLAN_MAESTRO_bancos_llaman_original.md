# PLAN MAESTRO VIRAL — `bancos_llaman_original`

> **Proyecto:** `bancos_llaman_original` (`¿Por qué te llaman los bancos cuando te pagan?`)
> **Base editorial:** `plan.md`, `plan_grafico.md` y `BIBLIA_GRAFICA.md` (16 beats, 5 actos, testigo-radar de 8 puntos, caricatura original del meme en beat 1, Papel 2D Cinético v4 con `@libreria/papel2d/index.js`).

<!-- AUTO:ESTADO_PLAN:INICIO -->
## Estado vivo automático *(0 tokens · actualizado: 13/12/2026, 12:02:48)*
> **No edites este bloque a mano.** Refresca con `node scripts/estado_plan.mjs --proyecto=bancos_llaman_original` · Marca tandas revisadas con visión con `--visto=1-6`, `--visto=7-12`, `--visto=13-16`, `--visto=mp4`.

**Progreso:** **7/8 pasos listos** · **Gasto:** 318,456 tokens (estimados) · 42% menos vs. `cuenta_congelada` (545,827)

### ▶ SIGUIENTE PASO: `C2.5` — QA completo + mezcla pro (`−14 LUFS`) + render MP4
```bash
npm run qa -- --proyecto=bancos_llaman_original && npm run mezcla:pro -- --proyecto=bancos_llaman_original --publicar && npm run render:rapido -- --proyecto=bancos_llaman_original && npm run tokens:runs
```

| Hecho | ID | Paso | Evidencia real en disco |
|---|---|---|---|
| [x] | C1.1 | Guion y manifiesto (`proyecto.json` + `guion.json`) | 16 beats · música: fondo_adictivo_v1 |
| [x] | C1.2 | Voz TTS + alineación (`audio` + `anclas:palabras`) | audio OK · anclas OK |
| [x] | C1.3 | Compuerta 1 QA (`--solo-guion-audio`) | puertas 7/7 · Stupy Doo 64/100 (VERDE) |
| [x] | C2.0 | Base visual + esqueletos (`--modo=papel2d`) + utilería SVG | index:OK · proyecto.js:OK · utilería:3 · beats:16/16 |
| [x] | C2.1 | Tanda visual beats 1..6 + visión | revisado con visión (hash 30a0178230ed) |
| [x] | C2.2 | Tanda visual beats 7..12 + visión | revisado con visión (hash afbe555e67e0) |
| [x] | C2.3 | Tanda visual beats 13..16 + visión | revisado con visión (hash 681f21d14b3a) |
| [ ] | C2.5 | QA completo + mezcla pro (`−14 LUFS`) + render MP4 | qa:puertas 14/14 (80/100) · mezcla_pro:OK · mp4:generado, falta --visto=mp4 |
<!-- AUTO:ESTADO_PLAN:FIN -->
