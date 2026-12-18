# PLAN MAESTRO VIRAL EN 2 FASES — `olla_express_por_dentro`

> **Plantilla canónica de producción en VIDEOCODE (Papel 2D Cinético · `@libreria/papel2d/index.js`).**
> **Fuente única de límites duros:** [`reglas/limites_duros.json`](../../reglas/limites_duros.json).

<!-- AUTO:ESTADO_PLAN:INICIO -->
## Estado vivo automático *(0 tokens · actualizado: 6/12/2026, 14:35:14)*
> **No edites este bloque a mano.** Refresca con `node scripts/estado_plan.mjs --proyecto=olla_express_por_dentro` · Marca tandas revisadas con visión con `--visto=1-5`, `--visto=6-10`, `--visto=11-15`, `--visto=16-20`, `--visto=mp4`.

**Progreso:** **8/9 pasos listos** · **Gasto:** 1,253,576 tokens (estimados) · 130% más vs. `cuenta_congelada` (545,827)

### ▶ SIGUIENTE PASO: `C2.5` — QA completo + mezcla pro (`−14 LUFS`) + render MP4
```bash
npm run qa -- --proyecto=olla_express_por_dentro && npm run mezcla:pro -- --proyecto=olla_express_por_dentro --publicar && npm run render:rapido -- --proyecto=olla_express_por_dentro && npm run tokens:runs
```

| Hecho | ID | Paso | Evidencia real en disco |
|---|---|---|---|
| [x] | C1.1 | Guion y manifiesto (`proyecto.json` + `guion.json`) | 20 beats · música: stupy_doo_audio_1_original |
| [x] | C1.2 | Voz TTS + alineación (`audio` + `anclas:palabras`) | audio OK · anclas OK |
| [x] | C1.3 | Compuerta 1 QA (`--solo-guion-audio`) | puertas 7/7 · Stupy Doo 100/100 (VERDE) |
| [x] | C2.0 | Base visual + esqueletos (`--modo=papel2d`) + utilería SVG | index:OK · proyecto.js:OK · utilería:2 · beats:20/20 |
| [x] | C2.1 | Tanda visual beats 1..5 + visión | revisado con visión (hash e8e7a31f64af) |
| [x] | C2.2 | Tanda visual beats 6..10 + visión | revisado con visión (hash f4092feff0e2) |
| [x] | C2.3 | Tanda visual beats 11..15 + visión | revisado con visión (hash ba44f3fbfe07) |
| [x] | C2.4 | Tanda visual beats 16..20 + visión | revisado con visión (hash b958df15c6ed) |
| [ ] | C2.5 | QA completo + mezcla pro (`−14 LUFS`) + render MP4 | qa:puertas 9/12 (100/100) · mezcla_pro:OK · mp4:generado, falta --visto=mp4 |
<!-- AUTO:ESTADO_PLAN:FIN -->

---

## 0. Ficha editorial y concepto rector

- **ID / Carpeta:** `olla_express_por_dentro` · `proyectos/olla_express_por_dentro/`
- **Concepto visual rector:** *«Corte transversal 2D plano estilo Stupy Doo de una olla express: ingeniería pieza por pieza sobre lienzo editorial oscuro + tarjetas crema de diagnóstico, con paleta propia de 4 tintas editoriales (carbón pizarra, papel marfil, cobre/terracota flama, azul petróleo agua, latón técnico).»*
- **Rigor editorial:** cero marcas reales, física real verificada (100 °C → 120 °C bajo presión, empaque, válvula reguladora de peso, válvula de seguridad, seguro de bloqueo de mangos, fondo difusor, regla de 2/3).
- **Límites técnicos:** ver [`reglas/limites_duros.json`](../../reglas/limites_duros.json).

---

## 1. Compuerta 1 — Guion, Audio, Anclas y QA (0 tokens visuales)

```powershell
npm run pre:vuelo -- --proyecto=olla_express_por_dentro
npm run audio -- --proyecto=olla_express_por_dentro
npm run anclas:palabras -- --proyecto=olla_express_por_dentro
node scripts/auditoria_qa.mjs --proyecto=olla_express_por_dentro --solo-guion-audio
```

---

## 2. Compuerta 2 — Producción Visual por Tandas (20 beats = 4 tandas de 5)

- `1-5`, `6-10`, `11-15`, `16-20`

---

## 3. Cierre, Auditoría de Audio, Mezcla Pro y Render Final

- [ ] Reproducir completo `salida/olla_express_por_dentro/mezcla_pro.wav` y `salida/olla_express_por_dentro/olla_express_por_dentro.mp4`.
- [ ] Al confirmar el MP4 final, ejecutar: `node scripts/estado_plan.mjs --proyecto=olla_express_por_dentro --visto=mp4`.
