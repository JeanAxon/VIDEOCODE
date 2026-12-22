# Tubería de Datos — CSV/JSON → datos validados, contadores, líneas y plantilla × datos (VIDEOCODE)

Todo lo que rodea al gráfico: limpiar y validar datos antes de renderizar, centralizar el tema visual, recetas puras para contadores y revelado de líneas/áreas, anotaciones en el instante exacto y reutilización plantilla × datos en **VIDEOCODE** (sin Remotion).

## CSV → JSON validado (sin dependencias externas)

Trata el dataset como la única fuente de verdad. Parsea, valida y **falla ruidosamente** antes de lanzar un render — un `NaN` silencioso produce una barra invisible que solo notas al ver el video terminado.

```js
// Script auxiliar opcional de proyecto: proyectos/<id>/datos/preparar_datos.mjs
import fs from 'node:fs';

// Formato ancho: primera columna = fecha, resto = ítems.
// fecha,Apple,Samsung,Xiaomi,Oppo
// 2019,961,805,122,116
export function cargarDatosCarrera(rutaCsv) {
  const lineas = fs.readFileSync(rutaCsv, 'utf8').trim().split(/\r?\n/).filter(Boolean);
  if (lineas.length < 3) throw new Error(`${rutaCsv}: se necesitan encabezado y ≥ 2 filas`);

  const encabezados = lineas[0].split(',').map((h) => h.trim());
  const items = encabezados.slice(1);
  if (!items.length) throw new Error(`${rutaCsv}: no hay columnas de ítems`);

  const filas = lineas.slice(1).map((linea, idx) => {
    const celdas = linea.split(',').map((c) => c.trim());
    const fila = { fecha: String(celdas[0] ?? '') };
    items.forEach((item, j) => {
      const crudo = String(celdas[j + 1] ?? '').replace(/[$,%\s]/g, '');
      const v = Number(crudo);
      if (crudo === '' || !Number.isFinite(v)) {
        throw new Error(`${rutaCsv} fila ${idx + 2} (${fila.fecha}): "${item}" no es un número válido ("${celdas[j + 1]}")`);
      }
      fila[item] = v;
    });
    return fila;
  });

  return { filas, items };
}
```

### Reglas de limpieza recomendadas

- **Limpia símbolos antes de `Number()`**: elimina `$`, `,`, `%` y espacios (cuida separador decimal `.` vs `,` según el CSV de origen).
- **Rellena huecos explícitamente.** Un año faltante rompe la interpolación; interpola o arrastra el último valor, nunca dejes `undefined`.
- **Ordena cronológicamente.** Filas desordenadas hacen retroceder la carrera.
- **Limita el número de barras.** En **720×1280** vertical, más de 5–6 barras simultáneas compromete el mínimo de `28 px`; agrupa la cola larga en «Otros».

## Objeto tema — un diseño, muchos beats o proyectos

No incrustes colores en la lógica del gráfico. Alinea el tema con `PALETAS_EMOCION` o `PALETAS_ESTUDIO` de `@libreria/papel2d/index.js`:

```js
export const TEMA_GRAFICO = {
  fondo: '#F1EDE4', // elegido por el tema (no azul marino+neón por defecto)
  tinta: '#1C1B19',
  sub: '#57534E',
  // Primero un acento protagonista, luego neutros con buen contraste
  paleta: ['#D9452B', '#1C1B19', '#8A8478', '#C9A227', '#3D6B5C'],
  colorPara: (nombre, i) => TEMA_GRAFICO.paleta[i % TEMA_GRAFICO.paleta.length],
};
```

## Contador / marcador numérico puro

Interpola el número, aplica `ease.out`, redondea **antes** de formatear y fija `tabular-nums`:

```js
import { ease, tramo, formatoMiles } from '@libreria/papel2d/index.js';

export function textoContador(tLocal, {
  desde = 0,
  hasta,
  inicio = 0,
  duracion = 1.4,
  formato = 'numero', // 'numero' | 'dinero' | 'porcentaje'
}) {
  const q = tramo(tLocal, inicio, inicio + duracion, ease.out);
  const valor = desde + (hasta - desde) * q;

  if (formato === 'porcentaje') {
    return `${(valor).toFixed(1)}%`;
  }
  if (formato === 'dinero') {
    return `$${formatoMiles(Math.round(valor))}`;
  }
  return formatoMiles(Math.round(valor));
}
// En SVG/DOM: style="font-variant-numeric: tabular-nums; line-height: 1;"
```

## Revelado animado de línea y área (SVG puro)

Genera el `<path>` una sola vez en `construir()` y anima solo `stroke-dashoffset` con `pathLength="1"` en `render()` — sin D3 `.transition()` ni `useCurrentFrame`.

```js
import { svgEl, ease, tramo } from '@libreria/papel2d/index.js';

function crearEscala(d0, d1, r0, r1) {
  return (v) => (d1 === d0 ? r0 : r0 + ((v - d0) / (d1 - d0)) * (r1 - r0));
}

export function construirLineaArea(svg, serie, { x0 = 56, y0 = 400, ancho = 590, alto = 380, color = '#D9452B' } = {}) {
  const pad = 18;
  const maxV = Math.max(1, ...serie);
  const ex = crearEscala(0, serie.length - 1, x0 + pad, x0 + ancho - pad);
  const ey = crearEscala(0, maxV, y0 + alto - pad, y0 + pad);

  const puntos = serie.map((v, i) => [ex(i), ey(v)]);
  const dLinea = puntos.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  const yBase = (y0 + alto - pad).toFixed(1);
  const dArea = `${dLinea} L${puntos.at(-1)[0].toFixed(1)},${yBase} L${puntos[0][0].toFixed(1)},${yBase} Z`;

  const pathArea = svgEl('path', { d: dArea, fill: color, 'fill-opacity': 0 }, svg);
  const pathLinea = svgEl('path', {
    d: dLinea,
    fill: 'none',
    stroke: color,
    'stroke-width': 7,
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
    pathLength: 1,
    'stroke-dasharray': 1,
    'stroke-dashoffset': 1,
  }, svg);

  return {
    actualizar(tLocal, { inicio = 0.3, duracion = 2.0 } = {}) {
      const q = tramo(tLocal, inicio, inicio + duracion, ease.inOut);
      pathLinea.setAttribute('stroke-dashoffset', (1 - q).toFixed(4));
      // El área aparece detrás del trazo cuando la línea ya avanzó
      const opArea = tramo(q, 0.55, 1.0, ease.out) * 0.18;
      pathArea.setAttribute('fill-opacity', opArea.toFixed(3));
    },
  };
}
```

## Anotar el instante que importa (cruces / récords)

No etiquetes cada punto. Calcula el segundo exacto del evento (o únelo a la voz con `sincro.palabra(...)`) y muestra el *callout* con `ventanaOpacidad` de `@libreria/ritmo.js`:

```js
import { ventanaOpacidad } from '@libreria/ritmo.js';

// En render(o, tLocal):
const opCallout = ventanaOpacidad(tLocal, {
  inicio: tEvento - 0.2,
  fin: tEvento + 1.8,
  rampaIn: 0.25,
  rampaOut: 0.30,
});
callout.setAttribute('opacity', opCallout.toFixed(3));
```

## Flujo plantilla × datos en VIDEOCODE

1. Guarda los datasets validados en `proyectos/<id>/datos/*.json` (o genera un proyecto por dataset).
2. Reutiliza la misma fábrica (`crearBeatCarreraBarras`, `crearBeatInfografia` o `crearGrafico`) cambiando solo el JSON de entrada.
3. Verifica **un** beat representativo antes de replicar a los demás:

```bash
npm run pre:vuelo -- --proyecto=<id>
npm run lint:beats -- --proyecto=<id>
npm run ver:beats -- --proyecto=<id> --beats=1..N
npm run qa -- --proyecto=<id>
npm run render:colab -- --proyecto=<id>
npm run auditar:video -- --proyecto=<id>
npm run colab:apagar
```

### Claves para mantener consistencia en lote

- Fija `720×1280`, `30 fps`, tipografía (`FUENTE`) y el objeto tema en un solo módulo compartido.
- Deja que la duración sea libre y dependiente de los datos/audio (`ANCLAS` / `tLocal`).
- Usa `colorPara(nombre, i)` determinista para que una marca o categoría conserve su color en todos los videos.
