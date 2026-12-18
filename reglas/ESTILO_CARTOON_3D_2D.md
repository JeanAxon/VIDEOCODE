# Estilo "2D en mundo 3D" — VIDEOCODE

> Documento técnico para invocar las skills/repos externos de shorts animados
> "2D en mundo 3D" dentro del flujo de VIDEOCODE (Compuerta 1 + Compuerta 2).
> Todo en espanol. Fuente de limites duros: `reglas/limites_duros.json`.

---

## 1. Qué es este estilo

Escenario y personajes **3D en Three.js** (cel-shaded/toon, mundo pintado a mano, sol congelado por shot, niebla = color de horizonte, profundidad de campo) con **caras y expresiones 2D pintadas en canvas** (billboard frente a la cabeza) y **titulares/subtítulos 2D** en una capa SVG/DOM encima del canvas WebGL. Cámaras 3D por planos (plano general, medio, contraplano, zoom de impacto). Todo renderizado con el motor determinista de VIDEOCODE + Playwright (`window.irAFrame(frame, fps)`), **sin Remotion** y **sin generadores de vídeo por IA**.

Repos de referencia que estaban en `herramientas_externas/` (ya eliminados del disco para aligerar el repo; el código adaptado vive en `@libreria/` y estas rutas quedan solo como procedencia histórica):

| Repo | Ruta local | Qué aporte |
|---|---|---|
| `mromidev/claude-animated-shorts` | `herramientas_externas/claude-animated-shorts/` | **Skill principal.** `SKILL.md` (pipeline de 11 pasos), `templates/bridge/` (toon, cast, ink, lens blur, grade, story, mundo, cámara), `templates/audio/` (DSP), `references/STYLE_BIBLE.md` + 7 informes medidos (`references/reports/`). MIT. |
| `fahniazz/claude-shorts-skills` | `herramientas_externas/claude-shorts-skills/` | **Secundario.** Motor Remotion estilo Minecraft/voxel, director de schema, `mcsound/`. Solo referencia de patrones de render, no motor principal. |

---

## 2. Opción elegida: puente hacia `@libreria/` (modo hibrido 3D + 2D)

Se usa **opción 1**: las skills/prompts y la lógica visual de los repos externos se traducen a beats de VIDEOCODE renderizados con el motor determinista Three.js + Playwright.

**Por qué no opción 2 (motor alternativo Remotion):**
- Remotion requiere Node + Python + ffmpeg y rompe el render determinista de Playwright (`window.irAFrame(frame, fps)`).
- VIDEOCODE prohíbe `Math.random`, `Date.now`, `performance.now()` en animaciones (`reglas/limites_duros.json`, `lintBeats.prohibirApisNoDeterministas`).
- Compuerta 1 (`guion.json` → Qwen3-TTS → `anclasPalabras.js` → `auditoria_qa.mjs`) y Compuerta 2 (render + QA) funcionan nativamente con `@libreria/`.

---

## 3. Módulos nuevos en `libreria/`

| Archivo | Responsabilidad |
|---|---|
| `libreria/puente_cartoon_3d_2d.js` | `crearBeatCartoon3D2D()` → beat híbrido para `@motor/timeline`; `mapearFormulaAGuion()` / `crearEsqueletoGuion()`; `ESTILO_CARTOON_3D_2D` (preset de look). |
| `libreria/personaje_cartoon_3d.js` | `crearPersonajeCartoon3D()` → personaje 3D (cabeza+tuerpo+c contorno negro via `EdgesGeometry`) + rostro 2D (canvas texture, expresiones deterministas). `POSES`: `neutral`, `caminar`, `hablar`, `sorpresa`, `sentarse`. |
| `libreria/presets_camara_3d.js` | `PLANOS_3D` (planoGeneral, planoMedio, contraplanoIzq/Der, zoomImpacto, etc.) y `MOVIMIENTOS_3D` compatibles con `camaraPorPlanos` de `@motor/camaraPlanos.js`. `construirPlanosCamara()` / `aplicarPlanosCamara()`. |

---

## 4. Flujo de creación de un video estilo cartoon 3D + 2D

### Compuerta 1 (0 tokens visuales)

1. Redacta `proyectos/<id>/guion.json` siguiendo `reglas/limites_duros.json` y la Fórmula Stupy Doo. Usa la **fórmula de guion del skill externo** como esqueleto de actos:
   - **Hook:** paradoja como hecho, frase 1, sin preparación (~10-16 palabras).
   - **Setting:** 1-2 líneas, presente, detalles concretos.
   - **Escalación:** 3-6 beats, stakes suben.
   - **Misterio:** 1 "¿y si...?" por video.
   - **Pivote:** "Verás..." → mecanismo real, analogía cotidiana.
   - **Pago irónico:** 1-2 frases finales, cierra en la última palabra.
   - Nunca describas en pantalla lo que el espectador ya ve.
2. `npm run audio -- --proyecto=<id>` → `salida/<id>/mezcla.wav`, `salida/<id>/audio_tiempos.json`, `salida/<id>/cache_audio/`.
3. `npm run anclas:palabras -- --proyecto=<id>` → `utileria/anclasPalabras.js`.
4. `node scripts/auditoria_qa.mjs --proyecto=<id> --solo-guion-audio` → `salida/<id>/qa_guion_audio.json` con `resumen.estado_general === "aprobado"`.

### Compuerta 2 (gráficos, QA, render)

1. Genera esqueletos: `npm run esqueleto:beat -- --proyecto=<id> --modo=hibrido --todos`.
2. Diseña cada beat con `crearBeatCartoon3D2D()` del puente:
   - `mundo3D: true` (escena 3D activa, atmósfera toon).
   - `personajes`: lista de personajes 3D con rostro 2D.
   - `cortesCamara`: secuencia de planos 3D (`PLANOS_3D`) compatibles con `camaraPorPlanos`.
   - `render3D` / `render2D` para animación propia del beat.
   - 4 capas activas (`fondo`, `medio`, `heroe`, `frente`) si se usa papel2d, o escena 3D + capa 2D en modo hibrido.
   - 3 fases reales en segundos (Fase A, Fase B en `tBomba` + `crearFXPantalla`, Fase C viva hasta `duracion`).
3. Revisa cada tanda: `npm run ver:beats -- --proyecto=<id> --beats=A..B`.
4. Aprueba: `node scripts/estado_plan.mjs --proyecto=<id> --visto=A-B`.
5. Valida: `npm run pre:vuelo -- --proyecto=<id>` + `npm run qa -- --proyecto=<id>` + `npm run auditar:audio -- --proyecto=<id>`.
6. Publica mezcla y renderiza:
   `npm run mezcla:pro -- --proyecto=<id> --publicar` y
   `npm run render:rapido -- --proyecto=<id>`.
7. **Escucha humana final de `mezcla_pro.wav` antes de publicar.**

---

## 5. Ejemplo de beat híbrido (esqueleto)

```js
import { crearBeatCartoon3D2D } from '@libreria/puente_cartoon_3d_2d.js';
import { PLANOS_3D, MOVIMIENTOS_3D } from '@libreria/presets_camara_3d.js';
import { crearPersonajeCartoon3D, POSES } from '@libreria/personaje_cartoon_3d.js';

const ANCLAS = await import('../utileria/anclasPalabras.js'); // o según ruta del proyecto

export const beat01 = crearBeatCartoon3D2D({
  id: 'beat_01', numero: 1, anclas: ANCLAS.beat_01, duracion: 6.1,
  tipo: 'hook',
  titular: 'EL HECHO IMPOSIBLE', palabraAcento: 'HECHO', colorAcento: 'naranja',
  mundo3D: true,
  personajes: [{ nombre: 'ana', semilla: 7, escala: 1, altura: 1.7 }],
  cortesCamara: [
    { t: 0,   sujeto: 'ana', preset: PLANOS_3D.planoGeneral },
    { t: 2.0, sujeto: 'ana', preset: PLANOS_3D.planoMedio, mov: MOVIMIENTOS_3D.acercar, intensidad: 1 },
    { t: 4.5, sujeto: 'ana', preset: PLANOS_3D.contraplanoDer },
  ],
  render3D(personajes, tLocal, { tBomba }) {
    personajes.ana.posar(POSES.hablar, tLocal / 6.1);
  },
  render2D(capa2d, progreso) {
    // animaciones 2D propias sobre la capa (subtitulos, insignias, flechas)
  },
});
```

---

## 6. Reglas de estilo visual (adaptadas a VIDEOCODE)

Tomadas de `references/STYLE_BIBLE.md` y `references/reports/` del repo principal:

- **Formato:** 720×1280, 30 fps, vertical 9:16. Voz inicia en el frame 1-4 (sin intro, logo, outro, CTA).
- **Personajes:** cabeza de frijol (ancho/alto ~0.93), miembros de palo ~0.055 del ancho de cabeza, manos punto de tinta, sin sonrojo, parpadeos cada 0.5-2.3 s (4 frames).
- **Tinta:** mundo ~3 px (1080 eq), cerca-negro `#0b0a0c`; personajes plum `#201628`, más grueso en lado sombra. Personajes en capa `NOINK` (llevan su propia tinta).
- **Cámara:** cortes fuertes solo en saltos grandes; glides smootherstep 18-40 f; push-in 0.15-0.35 %/f en holds; rolls 4-5°; sin hand-held float; sacudidas de impacto invierten signo cada frame y decaen en 7 f.
- **DOF:** cInf 10-16 px en CU/MS/insertos; establishing y wides nítidos. Nieba = color de horizonte, 25→420 m de día.
- **Color:** lum mediana ~0.57, chroma C* p90 ~55, saturación alta. Nunca amarillo limón ni caras iluminadas lavanda.
- **Post:** tinta → pre-lens → lens principal → bloom → tone map NEUTRAL → grade; MSAA 4.

---

## 7. Comandos rápidos

```bash
# 1. Pre-vuelo (antes de empezar)
npm run pre:vuelo -- --proyecto=<id>

# 2. Compuerta 1
npm run audio -- --proyecto=<id>
npm run anclas:palabras -- --proyecto=<id>
node scripts/auditoria_qa.mjs --proyecto=<id> --solo-guion-audio

# 3. Esqueletos de beats (modo hibrido)
npm run esqueleto:beat -- --proyecto=<id> --modo=hibrido --todos

# 4. Revisar y aprobar beats
npm run ver:beats -- --proyecto=<id> --beats=1..5
node scripts/estado_plan.mjs --proyecto=<id> --visto=1-5

# 5. Compuerta 2
npm run pre:vuelo -- --proyecto=<id>
npm run qa -- --proyecto=<id>
npm run auditar:audio -- --proyecto=<id>
npm run mezcla:pro -- --proyecto=<id> --publicar
npm run render:rapido -- --proyecto=<id>
```

---

## 8. Limitaciones y notas

- Las referencias (frames, contact sheets, informes) de `herramientas_externas/claude-animated-shorts/references/` son material de estudio privado: **no subir, publicar ni enviar**; nunca copiar guiones, personajes ni tomas.
- Historia, personajes y voz son siempre propios. Usa las referencias solo para el look.
- Música: solo pistas de `reglas/limites_duros.json` (`musica.pistasPermitidas`), **sin scripts generadores locales** en el proyecto.
- Todo código nuevo en VIDEOCODE va en espanol (rutas, scripts, reglas, documentación).
