# Estándar de Producción — Papel 2D Cinético de Estudio (`@libreria/papel2d`)

> **Alcance:** Papel 2D está retirado: esta guía solo sirve para mantener videos que ya lo usan. En 2D, los nuevos usan `vc-laboratorio2d`.

> Guía compacta para agentes IA en VIDEOCODE. Reutiliza el motor compartido en `@libreria/papel2d/index.js` para lograr calidad de estudio consumiendo **60–70 % menos tokens** por proyecto.
> **Referencia completa de firmas (2D, 3D e híbrido):** lee [reglas/API_LIBRERIA.md](API_LIBRERIA.md) antes de abrir código fuente de `libreria/`.

## 1. Flujo de producción (5 pasos obligatorios)
1. **Guion + audio primero:** redacta `guion.json` y genera voz con `node scripts/generar_audio.mjs --proyecto=<id>`.
2. **Alineación palabra por palabra:** ejecuta `node scripts/generar_anclas_palabras.mjs --proyecto=<id>` (usa `faster_whisper` y escribe `utileria/anclasPalabras.js`).
3. **Beats en `@libreria/papel2d`:** importa todo el motor desde `@libreria/papel2d/index.js` y crea **solo** las ilustraciones SVG temáticas propias del proyecto en `utileria/`. En `proyecto.js` llama `await precargarFuentes()` (carga Montserrat 800/900 y JetBrains Mono 800 desde `/libreria/fuentes/`).
4. **Diseñar viendo lo diseñado (obligatorio por acto):** tras cada bloque de 4–6 beats corre `node scripts/ver_beats.mjs --proyecto=<id> --beats=1..5` y **abre `salida/<id>/ver_beats.png` con visión** para corregir solapes, recortes y márgenes antes de seguir.
5. **Masterización profesional de audio + render:** corre `node scripts/mezcla_pro.mjs --proyecto=<id> --publicar` (clava `−14 LUFS`, `≤ −1.5 dBTP`, ducking calculado y buses SFX con reverb) y luego `node scripts/render_video.mjs --proyecto=<id>`.

## 2. Plantilla mínima de beat con `componerBeatPapel2D` (recomendada, ~20 líneas)
```js
import {
  C,
  tramo,
  anticiparSalida,
  llegadaConPeso,
  respirarSutil,
  componerBeatPapel2D,
  secuenciaTransiciones,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

export const beat01 = componerBeatPapel2D({
  numero: 1,
  anclas: ANCLAS,
  fondo: C.durazno,
  titular: { texto: ANCLAS.beat_01.titular, palabraAcento: 'CLAVE', colorAcento: C.verde },
  bomba: { texto: 'IMPACTO', fondo: C.verde, color: C.tinta }, // false salvo beats clave
  velos: { opacidadSup: 0.92, opacidadInf: 0.85 }, // ui.velos (zIndex 15, sobre escena y bajo UI)
  transicion: secuenciaTransiciones(0, { semilla: 17 }),
  construir({ capas }) {
    // Máximo 2-3 elementos activos en capas.fondo / medio / heroe / frente; nunca velos en capas.medio
    return {};
  },
  render(o, t, { sfx, tBomba }) {
    // Anticipación + movimiento con peso + hold respirado como función pura de t
    void o; void t; void sfx; void tBomba; void tramo; void anticiparSalida; void llegadaConPeso; void respirarSutil;
  },
});
```
*(Para beats 100 % custom sin compositor, usa directamente `obtenerPapel(ctx)` + `montarVelosProtectores(esc.ui.velos, ...)` + `camaraCapas` + `transicionBeat`.)*

## 3. Reglas visuales no negociables (720×1280, 30 fps)
- **Zonas seguras y autoajuste:** Titular `y 64–236` (`<= 620 px` ancho útil, autoajuste a 2 líneas o reducción de `fs` sin invadir `x < 40` ni `x > 680`) · Bomba `y 240–340` · Héroe `x 36–674, y 290–856` · Subtítulos `y 872–960` · Prohibido (UI Shorts) `y > 980` o `x > 674`.
- **Velos protectores por defecto:** `velo-sup` (`y:0..248`) y `velo-inf` (`y:855..1030`) se montan en `ui.velos` (`zIndex: 15`), siempre encima de `fondo/medio/heroe/frente` y debajo de `titular`, `bomba` y `subtitulos` (nunca en `capas.medio`).
- **Contrato narrativo-espacial (Fase 2):** máximo `2–3` elementos activos por beat; Frame 0 abre con objeto real reconocible (prohibido esquema abstracto de entrada) → puente espacial limpio (giro 2D / apertura / rayos X) → retorno al objeto sólido en consejos prácticos; cortes o *match cuts* a escenas limpias cuando cambie el concepto; máximo `2` textos simultáneos (Titular + Karaoke, prohibido crear micro-tarjetas HUD de relleno); cero alias `crear*` en utilerías compartidas.
- **Determinismo y curvas:** prohibido `Math.random()`, `Date.now()`, `performance.now()`, `requestAnimationFrame` o CSS `transition`. Usa `hash01(semilla)`, `tramo(t, a, b, ease.xxx)`, `anticiparSalida(p)`, `llegadaConPeso(p)` y `respirarSutil(t)`.
- **Sincronía:** todo golpe visual cae en `[−0.10 s, +0.03 s]` del SFX; acción física muda comprensible en `1 s` sin audio (causa y efecto, nunca parpadeos); titular asentado en ≤ 0.35 s; fotograma 0 nunca cubierto (`X6_INICIAL`).
- **Paletas y variedad:** usa `PALETAS_ESTUDIO` (`pastel_turno`, `editorial_crema`, `editorial_oscuro`, `fintech_vivo`) y rota transiciones (`X1`–`X6`) y movimientos de cámara (`K1`–`K9`) sin repetir dos seguidos.
- **SFX compartidos (38 en `libreria/audio/sfx/`):** incluye `bomba_riser_hit`, `barrido_papel`, `rasgado_ticket`, `sello_goma`, `pagina_voltea`, `puerta_boveda`, `tictac_reloj`, `tecla_maquina`, `odometro_rodar`, `glitch_error`, `hielo_crujir`, `tachon_marcador`, `solari_flip`, `succion_boveda`, `confeti_pop`, `moneda_cae`, `whoosh_corto`, `latido_grave`.

## 4. Contrato de riqueza, `lint_beats` y revisión visual obligatoria (con visión)

`npm run ver:beats` mide el render real con 5 fotogramas por beat y escribe `salida/<id>/ver_beats_congelamiento.json`. El QA lo consume como `riqueza_visual` (`>= 80`) y `pre:vuelo` corre `lint_beats`.

- **Movimiento continuo (SIN repetir/rebobinar la acción principal):** la animación no puede terminar tras la entrada, **pero tampoco puede repetir en bucle (`% 1`) la acción narrativa del héroe durante todo el beat** (ej. un billete teletransportándose y volviendo a cruzar 4 veces, o un objeto reiniciando su golpe). La acción principal ocurre **una sola vez** ligada al relato (`Fase A` entrada → `Fase B` transformación/clímax en `tBomba` → `Fase C` consecuencia nueva, cambio de estado, cámara/parallax suave o detalle secundario vivo hasta `duracion`). Los bucles solo se permiten en textura ambiental de fondo (`poblarFondo*`, partículas, ondas sutiles), nunca en el héroe. Lo marca `lint_beats` (`bucle_repetitivo_en_beat`).
- **Riqueza mínima y anti-monotonía (`lint_beats`):** contenido real en `capas.heroe`/`capas.medio` (`capas.frente` es opcional; no añadas siluetas oscuras desenfocadas artificiales), `crearFXPantalla` en `>= 25 %` de los beats y ningún prop genérico `crear*` (fuera de utilería compartida `utileria/`, escenografía base y FX) repetido en más de `Math.max(3, Math.floor(N * 0.45))` beats.
- **Variedad entre beats:** compara los fotogramas al 50 % de todos los beats; si dos beats son casi iguales, cambia encuadre, plantilla o metáfora.
- **Lista de visión sobre `ver_beats.png` (lo que los scripts NO detectan):** un modelo **sin visión** no puede validar esto; abre siempre `salida/<id>/ver_beats.png` por tanda y verifica:
  1. **Sin desbordes dentro de SVGs:** texto dentro de botones/tarjetas `>= 20–24 px` (solo `>= 44 px` en titulares y cifras gigantes) con margen interior suficiente.
  2. **Zonas despejadas:** héroe centrado en `y 595–610` sin pisar la bomba (`y 240–340`), el testigo `(618, 276)` ni los subtítulos (`y 872–960`).
  3. **Escalas de plano y `closeup` seguro:** en `componerEscenaCine` (modo cine) usa escalas reales por tipo de plano (`PG` `0.95–1.05`, `PM` `1.15–1.25`, `PP` `1.45–1.65`, `PD` `1.55–1.85`) con `orig` centrado en el sujeto (`[360, 560]`). El límite `zoom <= 1.12` aplica solo a beats clásicos de `componerBeatPapel2D` con testigo o tarjetas laterales.
  4. **Sin flash lavando el frame 92 %:** si `tBomba > 0.85 * duracion`, desactiva `fxImpacto` (`fx.flash`) en ese beat.
  5. **Fotograma 0 legible:** el primer prop héroe debe verse desde `t = 0` (sin empezar vacío ni tapado por `X6_INICIAL`).

## 5. Rig articulado (`personajeCine.js`) y mobiliario desacoplado (`escenariosCine.js`)
- **Rig articulado de 2 segmentos (`@libreria/papel2d/personajeCine.js`, re-exportado en `cine.js` e `index.js`):**
  - `crearPersonajeCine(capa, opts)` cuenta con codos (`brazoSup` + `antebrazo`) y rodillas (`muslo` + `pantorrilla`) con continuidad visual en `C.tinta` y sombreado 2 tonos, raíz en pies `(0, 0)` y `ROLES_PERSONAJE_CINE`.
  - **Solver IK de 2 huesos (`resolverIK2Huesos`) y sockets:** pasa `socketAsiento` (`{ x, y, ancho }`) y/o `socketSuperficie` (`{ x, y, ancho }`) en `sentado`, `comer`, `descansar` o `hablar` para anclar cadera/pies y apoyar manos sobre superficies sin flotación. Usa `pers.obtenerSocketsMano()` → `{ manoDer, manoIzq, manoCercana, manoLejana }` para acoplar props a las manos.
  - **Expresiones (`EXPRESIONES_PERSONAJE_CINE`):** `neutral`, `feliz`, `alivio`, `cansado`, `pensativo`, `furioso`, `molesto`, `shock`, `sorpresa`, `incomodo`, `dolor`.
  - **Poses/acciones:** `caminar`, `pelear`, `reaccionar`, `hablar`, `senalar`, `pensar`, `celebrar`, `frustrarse`, más **`sentado`**, **`descansar`** (usa `'alivio'` por defecto), **`comer`** y **`empujar`**.
- **Desacoplamiento de mobiliario (`conMesa: false` + `crearMesaCine`):**
  - Todo escenario habitable de `escenariosCine.js` acepta `conMesa` y devuelve `{ detrasMesa, sueloY, socketSuperficie, socketAsiento, mesa, actualizar(t, opts), tipo, paleta, nodos }`.
  - El estándar por defecto es `conMesa: false` (salvo `oficina_escritorio`, que conserva `conMesa: true` por retrocompatibilidad con proyectos legados y acepta `{ conMesa: false }` explícito).
  - Cuando un plano necesite mesa, móntala explícitamente con `crearMesaCine(capas.medio, { estilo: 'madera'|'cocina'|'oficina'|'laboratorio'|'piedra', ySuperficie, ancho, paleta })` → `{ grupo, detrasMesa, tablero, socketSuperficie, socketAsiento, ySuperficie }` y coloca al personaje en `mesa.detrasMesa` acoplado a sus sockets.
