# PLAN MAESTRO VIRAL EN 2 FASES — `dinero_banco_quiebra_v2`

> **Proyecto hermano optimizado para audiencia hispana en EE. UU., compartidos y comentarios (Estándar Papel 2D Cinético · `@libreria/papel2d/index.js`).**
> **Fuente única de límites duros:** [`reglas/limites_duros.json`](../../reglas/limites_duros.json).

<!-- AUTO:ESTADO_PLAN:INICIO -->
## Estado vivo automático *(0 tokens · actualizado: 12/12/2026, 14:08:11)*
> **No edites este bloque a mano.** Refresca con `node scripts/estado_plan.mjs --proyecto=dinero_banco_quiebra_v2` · Marca tandas revisadas con visión con `--visto=1-6`, `--visto=7-12`, `--visto=13-18`, `--visto=mp4`.

**Progreso:** **7/8 pasos listos** · **Gasto:** 343,184 tokens (estimados) · 37% menos vs. `cuenta_congelada` (545,827)

### ▶ SIGUIENTE PASO: `C2.5` — QA completo + mezcla pro (`−14 LUFS`) + render MP4
```bash
npm run qa -- --proyecto=dinero_banco_quiebra_v2 && npm run mezcla:pro -- --proyecto=dinero_banco_quiebra_v2 --publicar && npm run render:rapido -- --proyecto=dinero_banco_quiebra_v2 && npm run tokens:runs
```

| Hecho | ID | Paso | Evidencia real en disco |
|---|---|---|---|
| [x] | C1.1 | Guion y manifiesto (`proyecto.json` + `guion.json`) | 18 beats · música: fondo_adictivo_v1 |
| [x] | C1.2 | Voz TTS + alineación (`audio` + `anclas:palabras`) | audio OK · anclas OK |
| [x] | C1.3 | Compuerta 1 QA (`--solo-guion-audio`) | puertas 7/7 · Stupy Doo 64/100 (VERDE) |
| [x] | C2.0 | Base visual + esqueletos (`--modo=papel2d`) + utilería SVG | index:OK · proyecto.js:OK · utilería:3 · beats:18/18 |
| [x] | C2.1 | Tanda visual beats 1..6 + visión | revisado con visión (hash 694361a75d20) |
| [x] | C2.2 | Tanda visual beats 7..12 + visión | revisado con visión (hash 8ef63be07c3e) |
| [x] | C2.3 | Tanda visual beats 13..18 + visión | revisado con visión (hash 9187e3c2361c) |
| [ ] | C2.5 | QA completo + mezcla pro (`−14 LUFS`) + render MP4 | qa:puertas 14/14 (80/100) · mezcla_pro:OK · mp4:generado, falta --visto=mp4 |
<!-- AUTO:ESTADO_PLAN:FIN -->

---

## 0. Ficha editorial y correcciones respecto a v1

- **ID / Carpeta:** `dinero_banco_quiebra_v2` · `proyectos/dinero_banco_quiebra_v2/`
- **Concepto visual rector:** *«EL SELLO FDIC BAJO LUPA · ESCUDO EN EE. UU.»*
- **Audiencia objetivo:** Latinos en Estados Unidos (`FDIC $250,000`, `NCUA`, apps fintech con intermediarios, cuentas conjuntas `$500,000` y regla FDIC 2024 de beneficiarios `POD` hasta `$1,250,000`).
- **Correcciones críticas sobre v1:**
  1. Gancho con loop abierto (cero spoiler en beat 2; frame 0 sin `entra` con `FDIC $250,000` vs `$0 CUBIERTO`).
  2. Cero pausa CTA de 9.4 s en medio del video (micro-gatillo integrado en beat 9 + debate polarizante en beat 17 + envío familiar USA en beat 18).
  3. Ritmo 188–200 WPM (`velocidadVoz: 1.08`, `nivelarRitmoPorBeat: true`, `wpmObjetivoBeat: 196`, `velocidadMaxBeat: 1.12`, `pausaEntreFrasesSeg: 0.12`) en 18 beats (~144–156 s).
  4. 4 actos cromáticamente diferenciados (`#FDECE4`, `#DCEFFB`, `#D9F4E5`, `#FBF2DA`), subtítulos karaoke siempre sobre el avatar y avatar en cameo compacto izquierdo (`beats 1, 9, 13, 18`) lejos de los botones derechos de Facebook Reels.

## 1. Compuerta 1 — Guion, Audio, Anclas y QA

1. `npm run pre:vuelo -- --proyecto=dinero_banco_quiebra_v2`
2. `npm run audio -- --proyecto=dinero_banco_quiebra_v2`
3. `npm run anclas:palabras -- --proyecto=dinero_banco_quiebra_v2`
4. `node scripts/auditoria_qa.mjs --proyecto=dinero_banco_quiebra_v2 --solo-guion-audio`

## 2. Compuerta 2 — Base Visual y 3 Tandas (`1-6`, `7-12`, `13-18`)

1. `npm run esqueleto:beat -- --proyecto=dinero_banco_quiebra_v2 --modo=papel2d --todos`
2. Fábrica `utileria/quiebraV2.js` + utilería SVG `utileria/componentesUsa.js`.
3. Tandas en paralelo con auditoría visual obligatoria (`ver:beats` + visión) y `--visto=1-6`, `--visto=7-12`, `--visto=13-18`.

## 3. Cierre, Mezcla Pro y Render Final

1. `npm run pre:vuelo -- --proyecto=dinero_banco_quiebra_v2`
2. `npm run qa -- --proyecto=dinero_banco_quiebra_v2`
3. `npm run auditar:audio -- --proyecto=dinero_banco_quiebra_v2`
4. `npm run mezcla:pro -- --proyecto=dinero_banco_quiebra_v2 --publicar`
5. `npm run render:rapido -- --proyecto=dinero_banco_quiebra_v2`
6. `npm run tokens:runs` y `npm run aprendizajes`
7. Escucha humana obligatoria de `salida/dinero_banco_quiebra_v2/mezcla_pro.wav` y MP4 final → `node scripts/estado_plan.mjs --proyecto=dinero_banco_quiebra_v2 --visto=mp4`.
