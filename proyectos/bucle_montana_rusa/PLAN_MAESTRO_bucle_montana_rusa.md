# PLAN MAESTRO — `bucle_montana_rusa`

> Réplica hecha a mano en español (estilo 3D cel-shaded + personajes caricaturescos 2D/3D) de *This Shape Saved Roller Coasters*.
> Fuente única de límites duros: `reglas/limites_duros.json`.

<!-- AUTO:ESTADO_PLAN:INICIO -->
## Estado vivo automático *(0 tokens · actualizado: 7/12/2026, 17:18:55)*
> **No edites este bloque a mano.** Refresca con `node scripts/estado_plan.mjs --proyecto=bucle_montana_rusa` · Marca tandas revisadas con visión con `--visto=1-6`, `--visto=7-12`, `--visto=mp4`.

**Progreso:** **5/7 pasos listos** · **Gasto:** 322,824 tokens (estimados) · 41% menos vs. `cuenta_congelada` (545,827)

### ▶ SIGUIENTE PASO: `C1.2` — Voz TTS + alineación (`audio` + `anclas:palabras`)
```bash
npm run audio -- --proyecto=bucle_montana_rusa && npm run anclas:palabras -- --proyecto=bucle_montana_rusa
```

| Hecho | ID | Paso | Evidencia real en disco |
|---|---|---|---|
| [x] | C1.1 | Guion y manifiesto (`proyecto.json` + `guion.json`) | 12 beats · música: fondo_adictivo_v1 |
| [ ] | C1.2 | Voz TTS + alineación (`audio` + `anclas:palabras`) | sin audio · anclas OK |
| [x] | C1.3 | Compuerta 1 QA (`--solo-guion-audio`) | puertas 7/7 · Stupy Doo 64/100 (VERDE) |
| [x] | C2.0 | Base visual + esqueletos (`--modo=papel2d`) + utilería SVG | index:OK · proyecto.js:OK · utilería:12 · beats:12/12 |
| [x] | C2.1 | Tanda visual beats 1..6 + visión | revisado con visión (hash b6545fc00529) |
| [x] | C2.2 | Tanda visual beats 7..12 + visión | revisado con visión (hash 14a6692c2dab) |
| [ ] | C2.5 | QA completo + mezcla pro (`−14 LUFS`) + render MP4 | qa:puertas 12/14 (60/100) · mezcla_pro:OK · mp4:generado, falta --visto=mp4 |
<!-- AUTO:ESTADO_PLAN:FIN -->
