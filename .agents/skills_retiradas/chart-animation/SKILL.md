---
name: chart-animation
description: Usa esta skill cuando el usuario pida "hacer un bar chart race", "convertir un CSV en video", "animar cifras/porcentajes/estadísticas", "visualización de datos animada", "animar un gráfico", "hacer un contador de números", "animar un ranking en el tiempo", "make a bar chart race", "turn a CSV into a video" o "batch-render one chart template across many datasets". Cubre gráficos declarativos (@libreria/papel2d/graficos2d.js), interpolación de valores, transiciones de ranking, contadores, ritmo, anotaciones y patrón plantilla×datos en el motor propio de VIDEOCODE (sin Remotion).
version: 0.2.0
---

# Video de Datos y Gráficos Animados (VIDEOCODE)

Convierte un conjunto de datos en un gráfico que se mueve con intención: una carrera de barras (*bar chart race*), una línea que crece, una escalera proporcional o una cifra protagonista. Todo sobre el motor determinista propio de **VIDEOCODE** (`@libreria/papel2d/index.js`, `@libreria/papel2d/graficos2d.js`, `@libreria/ritmo.js`, `@libreria/zonaSegura.js`, **sin Remotion**).

> **En VIDEOCODE:** lienzo vertical **720×1280 (9:16)** a **30 fps**, **duración libre** (`reglas/limites_duros.json` tiene `exigir: false` y `exigirLimitesDuracion: false`). Todo código, variables y comentarios en **español**. Para el flujo completo de producción, respeta las estaciones `vc-*`.

## Cuándo usarla

- Gráficos declarativos ya incluidos en VIDEOCODE (`venn`, `embudo`, `cascada`, `pendiente`, `lineaTiempo`).
- Carrera de barras / ranking en el tiempo (caso estrella personalizado en SVG/Canvas).
- Revelación animada de línea/área, contadores numéricos y escaleras de crecimiento.
- Una misma plantilla de gráfico reutilizada con distintos conjuntos de datos (plantilla × CSV/JSON).

### Primero revisa `@libreria/papel2d/graficos2d.js`

Antes de programar un gráfico desde cero, comprueba si encaja en una de las 5 primitivas declarativas oficiales (con `sugerirGrafico(texto)` o `crearGrafico(capas.heroe, spec)`):

| Tipo | Gatillo narrativo | Datos |
|---|---|---|
| `venn` | «se superponen», «ambos» | 2 conjuntos + intersección |
| `embudo` | «solo quedan», «se filtra» | etapas descendentes |
| `cascada` (`waterfall`) | «se descompone», «a dónde se va» | deltas ± y total opcional |
| `pendiente` (`slope`) | «antes / después» | `desde` → `hasta` |
| `lineaTiempo` (`timeline`) | años, «primero / luego» | `{ fecha, etiqueta }` |

Todas exponen `poner()` y `actualizar(progreso, { foco, tSeg })` (ver `reglas/API_LIBRERIA.md` § 3c). Para carreras de barras, líneas/áreas continuas, escaleras o contadores personalizados, usa las técnicas de abajo dentro de `componerBeatPapel2D`.

## El look: el gráfico es la película

Los agentes suelen repetir siempre la misma estética: fondo azul marino o negro, acento neón azul/morado con brillo, un diagrama pequeño al centro, una frase abajo y un número de paso en la esquina. Todo eso huele a «plantilla generada». Decide el look antes de construir:

- **Fondo y color vienen del tema.** Elige claro u oscuro según *este* asunto, y un acento propio del tema o la marca (en VIDEOCODE puedes partir de `PALETAS_EMOCION` o `PALETAS_ESTUDIO` en `@libreria/papel2d/index.js`). Evita el fondo negro + neón gratuito.
- **El sujeto llena la banda `heroe`.** El gráfico ocupa ~80–90% del ancho útil de `ZONA_SEGURA.heroe` (`x 36–674, y 340–856` → aprox. `600×460 px`). Calcula los tamaños por aritmética, no por defecto. Para texto monoespaciado (`0.6 em` por carácter): `fontSize = 0.8 × anchoUtil / (0.6 × caracteresLineaMasLarga)`, respetando el mínimo de accesibilidad (`>= 28 px` etiquetas de datos, `>= 24 px` texto general).
- **Sin cromo decorativo.** Evita números de paso (`01 / 05`), etiquetas de esquina o barras de progreso duplicadas.
- **Pocas palabras.** Alrededor de 6 palabras grandes junto a la acción; nunca un párrafo explicando el gráfico.
- **El movimiento continúa y conecta cortes.** Lo que ya llegó sigue vivo con `respirarSutil`, y un elemento de un beat puede convertirse en el punto de partida del siguiente.

Ejemplos de cómo la **forma del dato** dicta el gráfico:
- **«La población mundial pasó de 1 a 8 mil millones»**: fondo papel cálido, tinta oscura, un rojo. Una escalera llena la banda `heroe`: cada peldaño es mil millones más y su ancho son los años que tardó (123, 33, 14, 13, 12, 12, 11). El estrechamiento *es* la aceleración.
- **Ranking en el tiempo**: las barras ocupan toda la zona `heroe`; cuando cambia el líder, frena brevemente y nombra el cruce («2009: Samsung supera a Nokia»).
- **Una cifra protagonista**: el número es el héroe tipográfico, y aquello que cuenta se dibuja junto a él (personas, autos, monedas apilándose), no un medidor circular genérico.

## La regla que evita el 90% de los errores

**Calcula cada valor como función pura de `(tLocal, progreso)` — nunca uses reloj de pared ni librerías con animación propia.** En VIDEOCODE **prohibido** `Math.random`, `Date.now`, `performance.now`, `requestAnimationFrame`, transiciones CSS o `.transition()` de D3/Chart.js. Las escalas matemáticas puras sí son válidas.

```js
import { ease, tramo, formatoMiles } from '@libreria/papel2d/index.js';

// En render(o, tLocal, { duracion }):
const q = tramo(tLocal, 0.2, 2.2, ease.out);
const valor = Math.round(1287 * q);
etiqueta.textContent = formatoMiles(valor); // "1.287"
```

## Separar datos → píxeles

Un gráfico son tres capas independientes:

| Capa | Herramienta en VIDEOCODE | Responsabilidad |
|---|---|---|
| Escala de valor | función lineal pura `escalaLineal(dom, ran)` | unidades de datos → px (ancho, alto, y) |
| Interpolación temporal | `tramo` / `ease` / `llegadaConPeso` / `escalonar` | `tLocal` o `progreso` → avance `0..1` |
| Valor visible | `Math.round` + `formatoMiles` / `Intl.NumberFormat('es-EC')` | avance → texto legible sin salto de ancho |

```js
import { lim, mezcla, ease, tramo } from '@libreria/papel2d/index.js';

const escalaLineal = (d0, d1, r0, r1) => (v) =>
  d1 === d0 ? r0 : r0 + ((v - d0) / (d1 - d0)) * (r1 - r0);

const escalaAlto = escalaLineal(0, maxValor, 0, altoGrafico);
const altoBarra = escalaAlto(dato.valor * tramo(tLocal, 0.1, 1.5, ease.out));
```

## Easing en cambios de valor

Aplica easing al *número*, no solo a la opacidad. Usa `ease.out` para conteos y barras que crecen («asentarse en la cifra»); usa `llegadaConPeso` o `ease.back` cuando una barra rebasa o entra con peso; usa `ease.inOut` en transiciones entre filas de una carrera.

Nunca interpoles linealmente una cifra protagonista que el espectador lee (reserva lineal solo para un reloj o eje temporal constante).

## Contadores y marcadores numéricos

Interpola el número real, redondea **antes** de formatear y fija el ancho de dígitos con `font-variant-numeric: tabular-nums; line-height: 1;`:

```js
import { ease, tramo, formatoMiles } from '@libreria/papel2d/index.js';

const q = tramo(tLocal, 0.0, 1.6, ease.out);
const n = Math.round(1287 * q);
const texto = formatoMiles(n); // o new Intl.NumberFormat('es-EC', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n)
```

## Carrera de barras (*bar chart race*): transiciones de rango

Los datos reales son dispersos (filas anuales/mensuales). Una carrera fluida necesita **interpolación continua entre filas** y **posición `y` derivada del rango actual**, para que los adelantamientos se deslicen en vez de teletransportarse.

```js
import { lim, mezcla, ease } from '@libreria/papel2d/index.js';

// tFila avanza de 0 a filas.length - 1 a lo largo del beat (respetando hold inicial y final)
const i = Math.min(Math.floor(tFila), filas.length - 2);
const f = ease.inOut(lim(tFila - i, 0, 1));
const actuales = items.map((nombre) => ({
  nombre,
  valor: mezcla(filas[i][nombre], filas[i + 1][nombre], f),
}));
actuales.sort((a, b) => b.valor - a.valor);
actuales.forEach((d, rango) => {
  d.y = yBase + rango * (altoBarra + espacio);
});
```

Crea los nodos SVG/DOM **una sola vez** en `construir()` (identidad estable por ítem — el equivalente a `key` en React) y actualiza sus atributos en `render()`. Consulta `references/bar-chart-race.md` para la implementación vertical completa en VIDEOCODE.

## Ritmo de los datos en el tiempo

| Momento | Presupuesto sugerido | Por qué |
|---|---|---|
| Intro / primer frame | hold 1.0–1.5 s | deja leer ejes y unidades antes del movimiento |
| Por fila (carrera) | 0.3–0.6 s (o hasta 1.2–1.5 s si hay lectura hablada) | vivo pero legible |
| Momento destacado | +0.5–1.0 s más lento | subraya el cruce / récord / inflexión |
| Estado final | hold 2.0–3.0 s con `respirarSutil` | la conclusión debe poder capturarse |

Revela progresivamente: una serie a la vez, nunca todo de golpe.

## Etiquetado y anotaciones

Cifras sin contexto son ruido. Muestra siempre: **etiqueta de valor** animada junto a cada barra/punto, **indicador temporal** (año/fecha) y **unidades del eje una sola vez**. Añade una llamada (*callout*) únicamente en el instante decisivo (cruce o pico) con `ventanaOpacidad` de `@libreria/ritmo.js`.

## Plantilla × datos (reutilización en lote)

Mantén los datos fuera del código del beat (p. ej. `proyectos/<id>/datos/*.json`) y exporta una fábrica parametrizada que reciba `{ numero, anclas, datos, tema }`. Valida el CSV/JSON antes de renderizar para fallar ruidosamente ante un `NaN` o fila faltante. Ver `references/data-pipeline.md`.

## Lista de verificación

- Cada valor animado es función pura de `(tLocal, progreso)` — sin `Math.random`, `Date.now`, `performance.now`, `requestAnimationFrame` ni timers de librerías.
- Números redondeados y formateados (`formatoMiles` / `Intl.NumberFormat`), con `tabular-nums`.
- En carreras, nodos estables por ítem y `y` derivada del rango interpolado.
- Ejes/unidades etiquetados una sola vez; etiquetas de valor `>= 28 px` dentro de `ZONA_SEGURA.heroe`.
- Hold inicial, ritmo legible por fila y hold final `>= 2 s` (con vida sutil).
- Datos separados de la plantilla para reutilizar sin reescribir la escena.
- Si encaja en `venn`/`embudo`/`cascada`/`pendiente`/`lineaTiempo`, usa `@libreria/papel2d/graficos2d.js`.

## Entrega y verificación (VIDEOCODE)

> **Política estricta de GPU (`AGENTS.md`):** el render final (`npm run render:colab`) y la voz (`npm run audio`) corren **siempre en GPU T4 de Google Colab**. Nunca ejecutes renders ni TTS locales (ni pases `--local` / `--confirmar-local`) sin autorización explícita del usuario.

**Mira la película completa, no solo tres frames.** Inspecciona las capturas de cada beat en `salida/<id>/ver_beats.png` (y la hoja de contacto del MP4 con `npm run hoja:contacto`). Reconstruye cualquier beat donde el frame parezca una diapositiva vacía, el fondo sea negro+neón sin motivo, las cifras no coincidan exactamente o falte continuidad.

```bash
# 1. Pre-vuelo y lint determinista (0 tokens)
npm run pre:vuelo -- --proyecto=<id>
npm run lint:beats -- --proyecto=<id>

# 2. Compuerta de Styleframes (5 fotogramas clave por beat + detección de congelamiento)
npm run ver:beats -- --proyecto=<id> --beats=1..N
npm run preview -- --proyecto=<id>

# 3. QA integral
npm run qa -- --proyecto=<id>

# 4. Render final en Colab T4 (solo tras aprobar styleframes y validar cifras exactas)
npm run render:colab -- --proyecto=<id>

# 5. Auditorías post-render (hoja de contacto, flashes WCAG, similitud SSIM/pHash, contraste WCAG)
npm run auditar:video -- --proyecto=<id>

# 6. Apagar la sesión de Colab
npm run colab:apagar
```

En modo plantilla × datos, **valida primero un conjunto representativo** con `ver:beats` antes de generar o renderizar el resto — detectar una columna mal mapeada o una escala cortada una sola vez ahorra muchos renders.

## Archivos de referencia

- `references/bar-chart-race.md` — implementación completa de carrera de barras en **VIDEOCODE** (`componerBeatPapel2D`, SVG vertical 720×1280 con nodos estables, interpolación entre filas, ranking suave y variante Canvas 2D pura).
- `references/data-pipeline.md` — validación CSV/JSON → datos tipados sin dependencias externas, objeto tema compatible con `PALETAS_EMOCION`, recetas de contadores/revelado de línea y área/anotación de cruces, y flujo plantilla × datos.
