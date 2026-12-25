# Plan Maestro — `transferencia_desconocida_trampa`

> **Estilo:** Papel 2D Cinético de Estudio (`papel2d`) · Plano Secuencia Cinematográfico (`crearPlanoSecuencia2D`, 15 viajes motivados, cero cortinillas opacas) · 4 capas activas (`fondo`, `medio`, `heroe`, `frente`).
> **Perfil QA:** `stupy_doo` (vigente, 16 beats · 351 palabras · ~121.8 s).

<!-- AUTO:ESTADO_PLAN:INICIO -->
## Estado vivo automático *(0 tokens · actualizado: 25/12/2026, 12:19:41)*
> **No edites este bloque a mano.** Refresca con `node scripts/estado_plan.mjs --proyecto=transferencia_desconocida_trampa` · Marca tandas revisadas con visión con `--visto=1-6`, `--visto=7-11`, `--visto=mp4`.

**Progreso:** **5/7 pasos listos** · **Gasto:** sin medición aún (`npm run tokens:runs` al cerrar cada fase)

### ▶ SIGUIENTE PASO: `C2.2` — Tanda visual beats 7..11 + visión
```bash
npm run ver:beats -- --proyecto=transferencia_desconocida_trampa --beats=7..11 && node scripts/estado_plan.mjs --proyecto=transferencia_desconocida_trampa --visto=7-11
```

| Hecho | ID | Paso | Evidencia real en disco |
|---|---|---|---|
| [x] | C1.1 | Guion y manifiesto (`proyecto.json` + `guion.json`) | 11 beats · música: fondo_adictivo_v1 |
| [x] | C1.2 | Voz TTS + alineación (`audio` + `anclas:palabras`) | audio OK · anclas OK |
| [x] | C1.3 | Compuerta 1 QA (`--solo-guion-audio`) | puertas 20/20 · Stupy Doo 100/100 (VERDE) |
| [x] | C2.0 | Base visual + esqueletos (`--modo=papel2d`) + utilería | modo:papel2d · index:OK · proyecto.js:OK · utilería:1 · beats:11/11 |
| [x] | C2.1 | Tanda visual beats 1..6 + visión | revisado con visión (hash e736acec48df) |
| [ ] | C2.2 | Tanda visual beats 7..11 + visión | beats listos · falta revisar ver_beats.png con visión |
| [ ] | C2.5 | QA completo + mezcla pro (`−14 LUFS`) + render MP4 | qa:no · mezcla_pro:no · mp4:no |
<!-- AUTO:ESTADO_PLAN:FIN -->

## 1. Arquitectura visual (16 metáforas físicas en plano secuencia)
- **Acto 1 (Beats 1–3 · Anzuelo nocturno):** Teléfono con abono `+$500` y anzuelo sobre tu billetera → avalancha de mensajes urgentes → cuenta tachada y desvío a cuenta fantasma.
- **Acto 2 (Beats 4–7 · Triángulo y doble golpe):** Triángulo bancario vivo (Robada → Tu cuenta → Estafador) → golpe doble `-$1,000` (reversión + envío) → saldo hundiéndose bajo `$0` con ancla → expediente legal con mazo y sello `DEVOLVER`.
- **Acto 3 (Beats 8–10 · Pánico, presión y caso real):** Balanza física articulada (Devolver al instante vs. No tocar nada) → llamada de presión con botón cortar → canal oficial directo entre dos bancos.
- **Acto 4 (Beats 11–16 · Blindaje en 4 pasos y cierre):** Caja de cristal con candado articulado → carpeta de evidencia con marco de captura → reverso de tarjeta con sello `FOLIO #8421` → devolución oficial al origen con escudo → interruptor de alertas de 5 s → tarjeta guardable de 4 pasos + escudo + avión para compartir.
