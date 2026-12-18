# PLAN MAESTRO VIRAL EN 2 FASES — `transferencia_equivocada_v2`

> **«Los bancos SÍ pueden devolverte una transferencia equivocada (si activas esto en 24 horas)»**
>
> **Estándar:** VIDEOCODE · Estándar Cinematográfico Papel 2D + Plano Secuencia (`@libreria/papel2d/index.js`, referencia v4)
> **Formato:** `720×1280` (render maestro `1080×1920` @ 30 fps) · Vertical `9:16` · **21 beats** (~466 palabras · ~190 WPM)
> **Fuente única de límites duros:** [`reglas/limites_duros.json`](../../reglas/limites_duros.json).
>
> **Reglas operativas obligatorias:**
> 1. **Lee SOLO [`reglas/API_LIBRERIA.md`](../../reglas/API_LIBRERIA.md)**, [`reglas/ESTUDIO_PAPEL2D.md`](../../reglas/ESTUDIO_PAPEL2D.md) y [`reglas/limites_duros.json`](../../reglas/limites_duros.json).
> 2. **Compuerta 1 verde antes de tocar archivos visuales (`0` tokens visuales):** `pre:vuelo` → `earshot` → `audio` → `anclas:palabras` → `auditoria_qa --solo-guion-audio`.
> 3. **Determinismo y zonas seguras:** cero `Math.random()`, `Date.now()`, `performance.now()`, CSS `transition`, emojis Unicode ni `X5`.
> 4. **Estado vivo automático:** no edites el bloque `AUTO:ESTADO_PLAN` a mano; refresca con `estado_plan.mjs`.
> 5. **Escucha humana obligatoria antes de publicar:** revisar completo `salida/transferencia_equivocada_v2/mezcla_pro.wav` y el MP4 final.

<!-- AUTO:ESTADO_PLAN:INICIO -->
## Estado vivo automático *(0 tokens · actualizado: 13/12/2026, 15:48:40)*
> **No edites este bloque a mano.** Refresca con `node scripts/estado_plan.mjs --proyecto=transferencia_equivocada_v2` · Marca tandas revisadas con visión con `--visto=1-6`, `--visto=7-12`, `--visto=13-18`, `--visto=19-21`, `--visto=mp4`.

**Progreso:** **9/9 pasos listos** · **Gasto:** 333,812 tokens (estimados) · 39% menos vs. `cuenta_congelada` (545,827)

### ✅ PROYECTO COMPLETO — Listo para publicar en Facebook Reels *(pendiente escucha humana final de `mezcla_pro.wav`)* .

| Hecho | ID | Paso | Evidencia real en disco |
|---|---|---|---|
| [x] | C1.1 | Guion y manifiesto (`proyecto.json` + `guion.json`) | 21 beats · música: stupy_doo_audio_1_original |
| [x] | C1.2 | Voz TTS + alineación (`audio` + `anclas:palabras`) | audio OK · anclas OK |
| [x] | C1.3 | Compuerta 1 QA (`--solo-guion-audio`) | puertas 7/7 · Stupy Doo 64/100 (VERDE) |
| [x] | C2.0 | Base visual + esqueletos (`--modo=papel2d`) + utilería SVG | index:OK · proyecto.js:OK · utilería:3 · beats:21/21 |
| [x] | C2.1 | Tanda visual beats 1..6 + visión | revisado con visión (hash 40dc465c42f7) |
| [x] | C2.2 | Tanda visual beats 7..12 + visión | revisado con visión (hash 6e6443f6258e) |
| [x] | C2.3 | Tanda visual beats 13..18 + visión | revisado con visión (hash 34534d86a1a6) |
| [x] | C2.4 | Tanda visual beats 19..21 + visión | revisado con visión (hash d1b7b2cc7a09) |
| [x] | C2.5 | QA completo + mezcla pro (`−14 LUFS`) + render MP4 | qa:puertas 14/14 (80/100) · mezcla_pro:OK · mp4:OK y verificado |
<!-- AUTO:ESTADO_PLAN:FIN -->

---

## 0. Mejoras aplicadas respecto a `transferencia_equivocada` (v1) y al líder `cuenta_congelada`

| Área | Diagnóstico en v1 (`12,099` vistas / `22.9 %` ret.) | Mejora aplicada en `transferencia_equivocada_v2` |
|---|---|---|
| **Alineación Título ↔ Segundo 0** | Título decía *«sí pueden devolverte»*, pero `beat_01` cerraba con *«no puede devolvértelo»* (fricción antes del segundo 10). | Título y `beat_01` alineados desde el frame 0: *«parece perdido, pero todavía puedes rescatarlo hoy mismo»*. |
| **Duración del gancho (`beat_01`)** | `7.07 s` (falló `duracion_gancho` `3.2–6.9 s`; `cuenta_congelada` duró `5.30 s`). | Gancho corto de 15 palabras (`~4.8–5.6 s`), estructura condicional constructiva (`Si... pero...`). |
| **Portada Frame 0** | Fondo azul nocturno oscuro (`#2E548A`), asociado a menor retención inicial que las portadas pastel claras. | **Fondo luminoso pintura fluida azul-cielo (`#C6E4FF`)** (`PALETAS_PINTURA_AZUL_VERDE`) desde `t = 0` + Avatar Estilizado en primer plano. |
| **Ritmo (WPM) y beats largos** | `176.1 WPM` (`velocidadVoz: 1.06`), 24 frases largas, `beat_16` (`10.47 s`) y `beat_21` (`10.80 s`). | `velocidadVoz: 1.1`, `nivelarRitmoPorBeat: true`, `wpmObjetivoBeat: 196`, `velocidadMaxBeat: 1.12`, `39` frases ágiles y ningún beat > `9.5 s`. |
| **Actuación vocal (`segmentos`)** | El plan v1 la propuso, pero el `guion.json` final quedó sin `segmentos` (voz plana). | Micro-segmentos activos (`normal`, `golpe_seco`, `quejumbroso`, `burlon`, `lista_rapida`) en `B01`, `B02`, `B06`, `B07`, `B09`, `B14`, `B18`, `B21`. |
| **Alcance geográfico** | v1 era genérico en Acto 4; el borrador v2 era solo México (`SPEI`/`CONDUSEF` desde B02). | Actos 1–3 100 % panhispánicos + **localización en B16** (México `CONDUSEF` · EE. UU. disputa formal · Latam denuncia), replicando la fórmula México + EE. UU. + Latam de `cuenta_congelada`. |
| **Comentarios y Compartidos** | v1 logró `87` guardados (`0.80 %`), pero solo `4` comentarios (`0.04 %`) y `21` compartidos (`0.19 %`). | **Beat 11 CTA Facebook explícito** (`#1877F2` + `ME GUSTA`/`COMENTAR`/`COMPARTIR` + likes/corazones SVG) + **cierre polarizante en B21** (*«¿lo devuelves hoy o esperas?»*). |
| **Estándar visual y audio** | Transiciones clásicas `X1–X4` sin plano secuencia ni avatar; `stupy_doo` a `-7 dB`. | **Plano secuencia real (`crearPlanoSecuencia2D`)**, **Avatar en primer plano (`crearAvatarAutorEstilizado`)**, 12 SFX foley `earshot` + curva crescendo y música a **`-8 dB`**. |

---

## 1. Compuerta 1 — Audio Foley `earshot`, TTS, Anclas y QA (0 tokens visuales)

1. Generar el kit foley de 12 SFX temáticos (`audio/earshot_spec.json` → `audio/sfx/`):
   ```powershell
   herramientas\earshot\.venv\Scripts\python.exe -m earshot make --spec proyectos\transferencia_equivocada_v2\audio\earshot_spec.json -o proyectos\transferencia_equivocada_v2\audio\sfx
   ```
2. Ejecutar pre-vuelo, TTS incremental, alineación Whisper y QA de Compuerta 1:
   ```powershell
   npm run pre:vuelo -- --proyecto=transferencia_equivocada_v2
   npm run audio -- --proyecto=transferencia_equivocada_v2
   npm run anclas:palabras -- --proyecto=transferencia_equivocada_v2
   node scripts/auditoria_qa.mjs --proyecto=transferencia_equivocada_v2 --solo-guion-audio
   ```

---

## 2. Compuerta 2 — Plano Secuencia, Avatar y Tandas Visuales

- **Concepto visual rector:** *«El buzón con cerradura ajena · Clase en Plano Secuencia»*.
- **Fábrica (`utileria/buzonV2.js`):** importa `crearAvatarAutorEstilizado`, `PALETAS_PINTURA_AZUL_VERDE`, `crearFondoPinturaFluida` y `crearPlanoSecuencia2D` desde `@libreria/papel2d/index.js`, más props SVG articulados propios (`crearBuzon`, `crearSobreBilletes`, `crearLlaveDorada`, `crearCelularApp`, `crearComprobante`, `crearSelloImpacto`, `crearMedallonPaso`, `crearEscudo`, `crearBalanza`, `crearEscanerQR`, `crearCronometro`, `crearMapaBanderas`).
- **6 actos cromáticos (`PALETAS_PINTURA_AZUL_VERDE`):** Acto 1 (`1–4` `#C6E4FF`) · Acto 2 (`5–8` `#C4F2E8`) · Acto 3 (`9–12` `#BFD9FF`) · Acto 4 (`13–16` `#C8F5DC`) · Acto 5 (`17–19` `#B9F2D4`) · Acto 6 (`20–21` `#C2EAFF`).
- **Tandas reales de revisión (`21` beats → `1-6`, `7-12`, `13-18`, `19-21`):** correr `npm run ver:beats`, abrir `salida/transferencia_equivocada_v2/ver_beats.png` con visión y sellar con `node scripts/estado_plan.mjs --proyecto=transferencia_equivocada_v2 --visto=A-B`.

---

## 3. Copy de publicación sugerido para Facebook Reels

```text
Los bancos SÍ tienen un protocolo para devolverte una transferencia equivocada (pero solo si actúas en las primeras 24 horas). 🏦✉️

Guarda estos 4 pasos y 3 escudos:
✅ Captura folio, hora y comprobante al instante
✅ Exige folio formal por transferencia errónea hoy mismo
✅ Entrega solicitud por escrito y escala según tu país (CONDUSEF en México / disputa en EE. UU.)
✅ Verifica nombre en pantalla + haz la prueba del dólar antes de enviar montos altos

Si hoy te cayera dinero por error en tu cuenta, ¿lo devuelves el mismo día o esperas a que el banco te llame? Cuéntame abajo 👇

Contenido informativo y educativo; no constituye asesoría legal ni financiera.
#FinanzasPersonales #Bancos #Transferencias #EducacionFinanciera
```

- **Primer comentario fijado:** `¿Alguna vez enviaste dinero a una cuenta equivocada o conoces a alguien que le pasó? ¿Se lo devolvieron? 👇`
