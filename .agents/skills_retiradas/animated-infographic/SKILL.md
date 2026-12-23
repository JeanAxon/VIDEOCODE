---
name: animated-infographic
description: Usa esta skill cuando el usuario pida "hacer una infografía animada", "crear un video infográfico", "animar una infografía explicativa", "revelar iconos y cifras en secuencia", "animar iconos con contadores y conectores", "make an animated infographic" o "sequenced reveal of icons and stats". Cubre jerarquía visual, revelaciones escalonadas, iconos con pop, contadores con easing, conectores animados y ritmo por sección sobre el motor determinista propio de VIDEOCODE (sin Remotion). Para gráficos pesados (bar chart race, gráficos desde CSV/JSON) usa chart-animation.
version: 0.2.0
---

# Infografía Animada (VIDEOCODE)

Construye una infografía *diseñada* — iconos, pocas cifras clave, etiquetas cortas y formas simples con jerarquía visual real — y anímala en secuencia dentro del motor propio de **VIDEOCODE** (`@libreria/papel2d/index.js`, `@libreria/ritmo.js`, `@libreria/zonaSegura.js`, **sin Remotion**). El oficio es composición primero, coreografía segundo: un frame estático que se entiende solo, revelado en cascada para guiar la mirada.

> **En VIDEOCODE:** lienzo vertical **720×1280 (9:16)** a **30 fps**, **duración libre** (`reglas/limites_duros.json` tiene `exigir: false` y `exigirLimitesDuracion: false`; cualquier cifra de 30–90 s es solo un ejemplo orientativo). Todo código, variables y comentarios en **español**. Para el flujo completo de producción, respeta las estaciones `vc-*` (no las sustituyas desde esta skill).

## Cuándo usarla

- Explicadores de diseño mixto: «X en 3 pasos», «cómo funciona», «en cifras», cuadrícula de tarjetas de datos.
- Revelación secuencial de icono + cifra + etiqueta + conector como una escena diseñada.
- Animación de pictogramas/iconos, contadores de cifras clave y conectores de flujo entre pasos.

Esta skill cubre la **infografía compuesta**. Cuando el gráfico *es* el protagonista (carrera de barras, línea/área animada, datos desde CSV/JSON o tipos `venn`/`embudo`/`cascada`/`pendiente`/`lineaTiempo`), usa **chart-animation** y `@libreria/papel2d/graficos2d.js` — integra el gráfico como bloque dentro de esta escena en lugar de reconstruirlo.

## La regla única: diseña primero el frame estático

Una gran infografía animada es una gran infografía *estática* que además se mueve. Distribuye y equilibra toda la composición — cada icono, número y etiqueta en su posición final dentro de `ZONA_SEGURA` — antes de animar nada. La animación solo controla *cuándo* y *cómo* entra cada elemento ya colocado; nunca decide el layout.

En **720×1280**, respeta siempre las bandas de `reglas/limites_duros.json` / `@libreria/zonaSegura.js`:
- `titular`: `x 48–672, y 64–236`
- `bomba`: `x 48–672, y 240–340`
- `heroe`: `x 36–674, y 340–856` *(zona principal de tarjetas, iconos, contadores y conectores; máx. ~638×516 px)*
- `subtitulos`: `x 48–672, y 872–960`
- **Prohibido Shorts:** `x > 674` o `y > 980`.
- **Legibilidad mínima:** etiquetas de datos `>= 28 px`, texto general `>= 24 px`.

Acota el foco: una idea central y **3–5 puntos de apoyo** (apilados en columna o en flujo zig-zag vertical para 9:16). Más de cinco elementos compitiendo convierten la cascada en ruido.

## Jerarquía visual → orden de revelación

El orden de revelación *es* la jerarquía. El ojo sigue lo que aparece, así que anima por importancia, no por orden geométrico. Asigna cada elemento a un nivel y revélalo por turnos:

| Nivel | Elemento | Momento | Movimiento |
|---|---|---|---|
| 1 | Titular / idea central | primero, solo | `crearTitular` con aparición + leve subida |
| 2 | Icono (ancla cada ítem) | por ítem, abre su grupo | pop / escala con sobrepaso (`ease.back` / `llegadaConPeso`) |
| 3 | Cifra clave (contador) | justo después del icono | conteo con `ease.out` + `tabular-nums` |
| 4 | Etiqueta / subtítulo corto | se asienta junto/bajo la cifra | entrada suave, sin drama |
| 5 | Conector / línea de flujo | une el ítem actual con el siguiente | trazado progresivo (`stroke-dashoffset`) |

Usa tamaño, peso y color para la jerarquía estática; usa **tiempo y curva** para la jerarquía animada. Una cosa protagonista a la vez: **nunca cuentes dos cifras en simultáneo**.

## Escalonado: la cascada determinista

Revela ítems hermanos con un desfase fijo para que se lean como secuencia y no como destello. En VIDEOCODE **todo es función pura de `(tLocal, progreso)`**: **prohibido** `Math.random`, `Date.now`, `performance.now`, `requestAnimationFrame` y transiciones CSS.

```js
import { escalonar, aplicarEntrada2D } from '@libreria/ritmo.js';
import { ease, tramo } from '@libreria/papel2d/index.js';

// Progreso escalonado de `total` hermanos dentro de la ventana [0.10, 0.78] del beat.
// Con 3–5 ítems y un beat de ~5–8 s, solape ~0.35–0.45 equivale a ~6–10 frames (0.20–0.33 s) de desfase visual.
function animarGrupo(tarjetas, progreso, posiciones) {
  tarjetas.forEach((tarjeta, i) => {
    const q = escalonar(i, tarjetas.length, progreso, {
      inicio: 0.10,
      fin: 0.78,
      solape: 0.35,
      curva: ease.out,
    });
    aplicarEntrada2D(tarjeta, q, {
      tipo: 'deslizar',
      direccion: 'abajo',
      distancia: 30,
      x: posiciones[i].x,
      y: posiciones[i].y,
      curva: ease.out,
    });
  });
}
```

Alternativa en segundos reales usando `tramo(tLocal, inicio, fin, curva)`: un desfase de **0.20–0.33 s** (6–10 frames a 30 fps) se siente ágil; por encima de ~0.5 s (15 frames) arrastra el ritmo. Usa una sola curva de entrada para todos los hermanos.

## Animar iconos: el «pop»

Los iconos anclan cada bloque, así que merecen la entrada con más carácter: escala con sobrepaso que se asienta con peso. Usa `llegadaConPeso` o `ease.back` (nunca escala lineal, que se siente robótica).

```js
import { llegadaConPeso, tramo, ease } from '@libreria/papel2d/index.js';

// En render(o, t):
const qPop = tramo(t, tInicio, tInicio + 0.42, (u) => llegadaConPeso(u, 0.18));
// O con ease.back para un pop más elástico:
// const qPop = tramo(t, tInicio, tInicio + 0.40, ease.back);
iconoGrupo.setAttribute('transform', `translate(${x}, ${y}) scale(${Math.max(0.001, qPop).toFixed(4)})`);
```

Para rellenos de pictograma (p. ej. «7 de cada 10 personas»), revela unidades con el mismo escalonado y recorta la unidad parcial con un `<clipPath>` / máscara SVG en lugar de deformarla por escala.

## Cifras clave: contadores que se asientan

Interpola el número subyacente con `ease.out`, **redondea antes de formatear** y aplica `font-variant-numeric: tabular-nums` para que el ancho de los dígitos no tiemble. Reutiliza `formatoMiles` de `@libreria/papel2d/index.js` o `Intl.NumberFormat('es-EC')` (técnica compartida con `chart-animation`).

```js
import { ease, tramo, formatoMiles } from '@libreria/papel2d/index.js';

function formatearContador(t, tInicio, duracion, objetivo, sufijo = '') {
  const q = tramo(t, tInicio, tInicio + duracion, ease.out);
  const valor = Math.round(objetivo * q);
  return `${formatoMiles(valor)}${sufijo}`;
}
// En el <text> o <div> del contador:
// style="font-variant-numeric: tabular-nums; line-height: 1;"
```

`ease.out` da sensación de llegada firme; lineal parece un odómetro mecánico. Deja respirar cada cifra ~0.4–0.6 s antes de arrancar el siguiente ítem.

## Conectores y flujo

Los conectores convierten una lista de tarjetas en un *proceso*. Anima cada línea o flecha con `pathLength="1"`, `stroke-dasharray="1"` y `stroke-dashoffset` calculado a partir de `tramo(t, ...)` — así no necesitas medir longitudes en vivo ni leer refs DOM cada frame.

```js
import { ease, tramo } from '@libreria/papel2d/index.js';

// <path id="con-1" d="M360,478 C360,502 360,502 360,524" pathLength="1"
//       fill="none" stroke="#14121F" stroke-width="5" stroke-linecap="round"
//       stroke-dasharray="1" stroke-dashoffset="1" />
const qTrazo = tramo(t, tConector, tConector + 0.48, ease.inOut);
conectorPath.setAttribute('stroke-dashoffset', (1 - qTrazo).toFixed(4));
```

Dibuja el conector *en el hueco* entre el ítem origen y el destino para guiar la mirada al siguiente paso. Si prefieres formas dibujadas a mano (flecha curva, subrayado, círculo, ruta), puedes usar `crearTrazoAnimado` de `@libreria/papel2d/index.js` (`vfx2d.js`).

## Ritmo por sección

Presupuesta el tiempo por evento visual, no por segundo de adorno. La vista solo puede seguir una cosa en movimiento a la vez.

| Momento | Presupuesto sugerido |
|---|---|
| Titular (que aterrice solo) | 0.8–1.2 s |
| Por ítem (pop de icono → contador → etiqueta) | 1.2–2.0 s |
| Trazado de conector | 0.4–0.6 s (solapando con el arranque del siguiente ítem) |
| Pausa final armada (capturable) | 2.0–3.0 s con respiración sutil (`respirarSutil`) |

Termina con la **infografía completa en calma** durante ≥ 2 s — el mensaje vive en el cuadro ensamblado. Usa `respirarSutil(t, 2.4, 0.015)` para evitar que el detector de congelamiento de `ver:beats` marque el beat como estático si hay un *hold* largo.

## Lista de verificación

- Layout estático diseñado y equilibrado en **720×1280** dentro de `ZONA_SEGURA` *antes* de animar.
- Una idea central y 3–5 datos de apoyo; **duración libre** ajustada a la voz/contenido.
- Orden de revelación por jerarquía (titular → icono → cifra → etiqueta → conector).
- Hermanos escalonados de forma uniforme (~0.20–0.33 s / 6–10 frames a 30 fps) con una sola curva.
- Iconos con pop (`llegadaConPeso` / `ease.back`); cifras con `ease.out`, redondeadas y `tabular-nums`; una sola cifra contando a la vez.
- Conectores con `pathLength="1"` y `stroke-dashoffset` guiando al siguiente ítem.
- Etiquetas `>= 28 px`, texto general `>= 24 px`, contraste WCAG `>= 4.5:1` (`>= 3:1` grande).
- 100 % determinista en `(tLocal, progreso)` — cero `Math.random`, `Date.now`, `performance.now`, `requestAnimationFrame` ni transiciones CSS.
- Hold final ensamblado `>= 2 s`.

## Entrega y verificación (VIDEOCODE)

> **Política estricta de GPU (`AGENTS.md`):** el TTS (`npm run audio`) y el render final (`npm run render:colab`) corren **siempre en GPU T4 de Google Colab**. Nunca ejecutes renders ni TTS locales (ni pases `--local` / `--confirmar-local`) sin autorización explícita del usuario.

El beat vive en `proyectos/<id>/escenas/beat_NN.js` exportando `componerBeatPapel2D(...)` (sin Remotion, sin `<Composition>`, sin `zod`). Verifica siempre fotogramas antes de codificar el MP4:

```bash
# 1. Pre-vuelo y lint determinista (0 tokens): sintaxis, imports, APIs prohibidas, zonas seguras
npm run pre:vuelo -- --proyecto=<id>
npm run lint:beats -- --proyecto=<id>

# 2. Compuerta de Styleframes: captura p = 0.08, 0.25, 0.50, 0.75, 0.92 y detecta congelamiento
npm run ver:beats -- --proyecto=<id> --beats=1..N
#    Hoja de contactos opcional del proyecto o beat concreto:
npm run preview -- --proyecto=<id>

# 3. QA integral del proyecto
npm run qa -- --proyecto=<id>

# 4. Render final en Colab T4 (solo tras aprobar styleframes con el usuario)
npm run render:colab -- --proyecto=<id>

# 5. Auditorías post-render (hoja de contacto, flashes WCAG, similitud SSIM/pHash, contraste WCAG)
npm run auditar:video -- --proyecto=<id>

# 6. Apagar la sesión de Colab al terminar
npm run colab:apagar
```

**Al inspeccionar las capturas de `salida/<id>/ver_beats.png`:**
1. **Fidelidad de datos:** cada cifra exacta (redondeada, `tabular-nums`), etiqueta correcta e icono apropiado.
2. **Layout seguro:** ningún texto, icono ni conector fuera de `heroe` (`x 36–674, y 340–856`) ni invadiendo la zona prohibida de Shorts (`x > 674` o `y > 980`).
3. **Sincronía:** cada conector apunta al ítem correcto y solo una cifra corre en cada instante.
4. **Reutilización / lote:** si una misma plantilla se usa en varios beats o proyectos con distintos datos, valida **un** beat representativo con `ver:beats` antes de replicar.

## Archivos de referencia

- `references/sequenced-infographic.md` — escena ejecutable completa en **VIDEOCODE** (`componerBeatPapel2D`, vertical 720×1280): infografía de 3 pasos con pop de iconos, contadores `ease.out`, conectores `pathLength="1"`, mapa maestro de tiempos, patrón plantilla × datos (fábrica reutilizable) e integración con `crearGrafico` (`@libreria/papel2d/graficos2d.js`).
