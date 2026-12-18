# PLAN MAESTRO VIRAL — `cuenta_olvidada`

> **Proyecto:** `cuenta_olvidada` («La cuenta que no usas puede dejar de ser tuya»)
> **Especificación editorial, audio y visual completa:** [`plan.md`](plan.md) (21 beats, 5 actos, metáfora visual y testigo «EL CAJÓN», Papel 2D Cinético v4 con `@libreria/papel2d/index.js`).
> **Fuente única de límites duros:** [`reglas/limites_duros.json`](../../reglas/limites_duros.json).
> **Reglas clave para ejecución por cualquier LLM:**
> 1. **Compuerta 1 antes de tocar `beats/`:** redactar `proyecto.json` + `guion.json` según `plan.md` §4–§5, pasar `pre:vuelo`, `audio`, `anclas:palabras` y `auditoria_qa --solo-guion-audio` con `estado_general === "aprobado"`.
> 2. **Tandas reales de `estado_plan.mjs` para 21 beats:** `1-6`, `7-12`, `13-18`, `19-21` (nunca `1-4`).
> 3. **Revisión obligatoria con visión:** abrir `salida/cuenta_olvidada/ver_beats.png` tras cada tanda y verificar manualmente solapes, márgenes de bomba/testigo/subtítulos, fotograma 0 y ausencia de flash blanco sobre el frame 92 % antes de marcar `--visto=A-B`.

<!-- AUTO:ESTADO_PLAN:INICIO -->
## Estado vivo automático *(0 tokens · actualizado: 13/12/2026, 14:02:58)*
> **No edites este bloque a mano.** Refresca con `node scripts/estado_plan.mjs --proyecto=cuenta_olvidada` · Marca tandas revisadas con visión con `--visto=1-6`, `--visto=7-12`, `--visto=13-18`, `--visto=19-21`, `--visto=mp4`.

**Progreso:** **9/9 pasos listos** · **Gasto:** 430,450 tokens (estimados) · 21% menos vs. `cuenta_congelada` (545,827)

### ✅ PROYECTO COMPLETO — Listo para publicar en Facebook Reels *(pendiente escucha humana final de `mezcla_pro.wav`)* .

| Hecho | ID | Paso | Evidencia real en disco |
|---|---|---|---|
| [x] | C1.1 | Guion y manifiesto (`proyecto.json` + `guion.json`) | 21 beats · música: stupy_doo_audio_2_original |
| [x] | C1.2 | Voz TTS + alineación (`audio` + `anclas:palabras`) | audio OK · anclas OK |
| [x] | C1.3 | Compuerta 1 QA (`--solo-guion-audio`) | puertas 7/7 · Stupy Doo 64/100 (VERDE) |
| [x] | C2.0 | Base visual + esqueletos (`--modo=papel2d`) + utilería SVG | index:OK · proyecto.js:OK · utilería:3 · beats:21/21 |
| [x] | C2.1 | Tanda visual beats 1..6 + visión | revisado con visión (hash c415685c1405) |
| [x] | C2.2 | Tanda visual beats 7..12 + visión | revisado con visión (hash f4967a526ad4) |
| [x] | C2.3 | Tanda visual beats 13..18 + visión | revisado con visión (hash d636460369f3) |
| [x] | C2.4 | Tanda visual beats 19..21 + visión | revisado con visión (hash 2ad1d1b82b38) |
| [x] | C2.5 | QA completo + mezcla pro (`−14 LUFS`) + render MP4 | qa:puertas 14/14 (80/100) · mezcla_pro:OK · mp4:OK y verificado |
<!-- AUTO:ESTADO_PLAN:FIN -->
