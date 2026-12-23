# Carrera de Barras (*Bar Chart Race*) — Implementaciones VIDEOCODE

Una carrera de barras clasifica ítems a lo largo del tiempo animando a la vez sus valores y posiciones. Dos retos clave:

1. **Datos dispersos.** Los conjuntos reales traen una fila por año o mes. Saltar de una fila a otra parece diapositiva; la solución es interpolar continuamente *entre* filas.
2. **Reordenamiento.** Cuando el ítem B supera al ítem A, las barras deben deslizarse suavemente, no teletransportarse. La clave: derivar `y` de un **rango interpolado** (y mantener nodos SVG estables por ítem).

## Forma de los datos

```js
// filas[i] = estado en el instante clave i; las claves son los nombres de los ítems
export const DATOS_CELULARES = {
  filas: [
    { fecha: '2019', Apple: 961, Samsung: 805, Xiaomi: 122, Oppo: 116 },
    { fecha: '2020', Apple: 1043, Samsung: 933, Xiaomi: 146, Oppo: 144 },
    { fecha: '2021', Apple: 1188, Samsung: 901, Xiaomi: 191, Oppo: 143 },
    { fecha: '2022', Apple: 1287, Samsung: 870, Xiaomi: 188, Oppo: 130 },
  ],
  items: ['Apple', 'Samsung', 'Xiaomi', 'Oppo'],
  unidad: 'millones de unidades',
};
```

## Beat completo en VIDEOCODE (`componerBeatPapel2D` + SVG vertical 720×1280)

Determinista, sin Remotion, sin `Math.random`, `Date.now`, `performance.now` ni `requestAnimationFrame`. Cada ítem conserva su `<g>` SVG creado una sola vez en `construir()` (equivalente a `key` estable en React).

```js
// proyectos/<id>/utileria/carreraBarras.js
import {
  componerBeatPapel2D,
  asegurarSVG,
  svgEl,
  C,
  FUENTE,
  lim,
  mezcla,
  ease,
  respirarSutil,
  formatoMiles,
} from '@libreria/papel2d/index.js';
import { ZONA_SEGURA } from '@libreria/zonaSegura.js';

const TEMA_DEFECTO = {
  fondo: '#F1EDE4', // papel cálido según el tema
  tinta: '#1C1B19',
  sub: '#57534E',
  colores: ['#1C1B19', '#1428A0', '#D95D39', '#1D6F42', '#64748B'],
};

/**
 * Crea un beat vertical (720×1280) de carrera de barras dentro de ZONA_SEGURA.heroe.
 */
export function crearBeatCarreraBarras({
  numero,
  id = null,
  anclas = null,
  titular,
  palabraAcento = null,
  datos,
  holdInicialSeg = 1.0,
  holdFinalSeg = 2.0,
  tema = {},
  semilla = 1,
}) {
  const { filas, items, unidad = '' } = datos;
  if (!Array.isArray(filas) || filas.length < 2) {
    throw new Error('Se requieren al menos 2 filas para animar una carrera de barras.');
  }
  const T = { ...TEMA_DEFECTO, ...tema };
  const colorPorItem = Object.fromEntries(
    items.map((nombre, i) => [nombre, (tema.coloresMapa && tema.coloresMapa[nombre]) || T.colores[i % T.colores.length]])
  );

  // Geometría calculada por aritmética dentro de ZONA_SEGURA.heroe (x: 36..674, y: 340..856)
  const xIzq = 52;
  const xDer = ZONA_SEGURA.heroe.xMax - 18; // ~656
  const anchoUtil = xDer - xIzq;            // ~604
  const anchoValor = 112;                   // reserva derecha para la cifra
  const anchoMaxBarra = anchoUtil - anchoValor;
  const altoBarra = 58;
  const espacio = 28;
  const yBase = ZONA_SEGURA.heroe.yMin + 70; // espacio para unidad y fecha

  // Estado puro precomputado: mapa de rango suavizado por muestra fija (determinista, sin estado mutable).
  const numPasos = filas.length - 1;
  const estadoEn = (tFila) => {
    const i = Math.min(Math.max(Math.floor(tFila), 0), numPasos - 1);
    const f = ease.inOut(lim(tFila - i, 0, 1));
    const lista = items.map((nombre) => ({
      nombre,
      valor: mezcla(filas[i][nombre], filas[i + 1][nombre], f),
    }));
    lista.sort((a, b) => b.valor - a.valor);
    const rangos = {};
    lista.forEach((d, r) => { rangos[d.nombre] = r; });
    return { lista, rangos, i, f };
  };

  return componerBeatPapel2D({
    numero,
    id,
    anclas,
    fondo: T.fondo,
    semilla,
    titular: {
      texto: titular,
      ...(palabraAcento ? { palabraAcento, colorAcento: T.colores[2] || C.rojo } : {}),
    },
    construir({ capas }) {
      const svg = asegurarSVG(capas.heroe, `carrera-b${numero}`);

      // Unidad (una sola vez arriba)
      if (unidad) {
        const txtUnidad = svgEl('text', {
          x: xIzq,
          y: ZONA_SEGURA.heroe.yMin + 28,
          fill: T.sub,
          'font-family': FUENTE,
          'font-size': 28,
          'font-weight': 700,
        }, svg);
        txtUnidad.textContent = unidad;
      }

      // Año/fecha grande de referencia (sin invadir la zona prohibida de Shorts)
      const txtFecha = svgEl('text', {
        x: xDer,
        y: ZONA_SEGURA.heroe.yMax - 12,
        fill: T.tinta,
        'fill-opacity': 0.2,
        'text-anchor': 'end',
        'font-family': FUENTE,
        'font-size': 86,
        'font-weight': 900,
        style: 'font-variant-numeric:tabular-nums;line-height:1',
      }, svg);
      txtFecha.textContent = filas[0].fecha;

      // Nodos estables por ítem (no se recrean al cambiar el orden)
      const nodos = {};
      items.forEach((nombre) => {
        const g = svgEl('g', {}, svg);
        const rect = svgEl('rect', {
          x: xIzq,
          y: 0,
          width: 10,
          height: altoBarra,
          rx: 12,
          fill: colorPorItem[nombre],
        }, g);
        const txtNombre = svgEl('text', {
          x: xIzq + 14,
          y: altoBarra / 2 + 1,
          fill: '#FFFFFF',
          'font-family': FUENTE,
          'font-size': 28,
          'font-weight': 800,
          'dominant-baseline': 'middle',
        }, g);
        txtNombre.textContent = nombre;

        const txtValor = svgEl('text', {
          x: xIzq + 20,
          y: altoBarra / 2 + 1,
          fill: T.tinta,
          'font-family': FUENTE,
          'font-size': 28,
          'font-weight': 900,
          'dominant-baseline': 'middle',
          style: 'font-variant-numeric:tabular-nums;line-height:1',
        }, g);
        txtValor.textContent = '0';

        nodos[nombre] = { g, rect, txtNombre, txtValor };
      });

      return { nodos, txtFecha };
    },
    render({ nodos, txtFecha }, tLocal, { duracion }) {
      const durAnim = Math.max(0.5, duracion - holdInicialSeg - holdFinalSeg);
      const u = lim((tLocal - holdInicialSeg) / durAnim, 0, 1);
      const tFila = u * numPasos;

      // Promedio local puro de rango para suavizar cruces sin estado mutable
      const { lista, i, f } = estadoEn(tFila);
      const pasoVentana = 0.14;
      const muestras = [-2, -1, 0, 1, 2].map((k) => estadoEn(lim(tFila + k * pasoVentana, 0, numPasos)));
      const maxVal = Math.max(1, ...lista.map((d) => d.valor));
      const resp = respirarSutil(tLocal, 2.8, 2.0);

      txtFecha.textContent = f < 0.5 ? filas[i].fecha : filas[i + 1].fecha;

      lista.forEach((d) => {
        const nodo = nodos[d.nombre];
        const rangoSuave = muestras.reduce((acc, m) => acc + m.rangos[d.nombre], 0) / muestras.length;
        const y = yBase + rangoSuave * (altoBarra + espacio) + (u >= 0.999 ? resp * 0.4 : 0);
        const w = Math.max(24, (d.valor / maxVal) * anchoMaxBarra);

        nodo.g.setAttribute('transform', `translate(0,${y.toFixed(2)})`);
        nodo.rect.setAttribute('width', w.toFixed(2));
        nodo.txtValor.setAttribute('x', (xIzq + w + 12).toFixed(2));
        nodo.txtValor.textContent = formatoMiles(Math.round(d.valor));

        // Si la barra aún es angosta, coloca el nombre arriba de la barra para evitar recorte
        if (w < 165) {
          nodo.txtNombre.setAttribute('fill', T.tinta);
          nodo.txtNombre.setAttribute('x', String(xIzq));
          nodo.txtNombre.setAttribute('y', String(-14));
        } else {
          nodo.txtNombre.setAttribute('fill', '#FFFFFF');
          nodo.txtNombre.setAttribute('x', String(xIzq + 16));
          nodo.txtNombre.setAttribute('y', String(altoBarra / 2 + 1));
        }
      });
    },
  });
}
```

### Por qué importa cada decisión

- **Rango suavizado como función pura.** Evaluar el rango en una ventana determinista `[-2..+2]` alrededor de `tFila` permite que las barras se crucen con deslizamiento suave **y** mantiene el render 100% buscable en cualquier frame (si saltas directo al frame 150 en `ver:beats`, el resultado es idéntico).
- **Nodos SVG estables.** Al crear cada `<g>` una sola vez en `construir()`, el navegador no recicla ni parpadea nodos al reordenar.
- **Escala relativa al líder.** La barra más larga siempre aprovecha `anchoMaxBarra`, haciendo legibles las brechas en pantalla vertical.
- **`lim()` y `clamp`.** Evitan que el último frame se pase de la última fila.

## Variante Canvas 2D pura (sin DOM por barra)

Útil cuando quieres dibujar decenas de barras o estelas con máximo rendimiento dentro de una escena VIDEOCODE. Se invoca desde `render(o, tLocal, { duracion })` — **nunca** desde `requestAnimationFrame` ni `Date.now()`:

```js
import { lim, mezcla, ease, formatoMiles } from '@libreria/papel2d/index.js';

export function dibujarCarreraCanvas(ctx, tLocal, { duracion, filas, items, colores, W = 720, H = 1280 }) {
  const numPasos = filas.length - 1;
  const tFila = lim(tLocal / Math.max(0.5, duracion), 0, 1) * numPasos;
  const i = Math.min(Math.floor(tFila), numPasos - 1);
  const f = ease.inOut(lim(tFila - i, 0, 1));

  const datos = items
    .map((nombre) => ({ nombre, valor: mezcla(filas[i][nombre], filas[i + 1][nombre], f) }))
    .sort((a, b) => b.valor - a.valor);

  const max = Math.max(1, ...datos.map((d) => d.valor));
  const altoBarra = 52, espacio = 22, xIzq = 52, anchoMax = W - 180;

  ctx.clearRect(0, 0, W, H);
  ctx.textBaseline = 'middle';

  datos.forEach((d, rango) => {
    const y = 410 + rango * (altoBarra + espacio);
    const w = Math.max(16, (d.valor / max) * anchoMax);
    ctx.fillStyle = colores[d.nombre] || '#1C1B19';
    ctx.fillRect(xIzq, y, w, altoBarra);
    ctx.font = '800 28px Montserrat, sans-serif';
    ctx.fillStyle = '#1C1B19';
    ctx.textAlign = 'left';
    ctx.fillText(formatoMiles(Math.round(d.valor)), xIzq + w + 12, y + altoBarra / 2);
  });
}
```

## Errores frecuentes

| Síntoma | Causa | Solución |
|---|---|---|
| Barras parpadean o saltan | Posición desde índice del array o transición CSS peleando con `tLocal` | Deriva `y` del rango interpolado y elimina animaciones CSS/timers |
| Cifras tiemblan de ancho | Dígitos proporcionales | `font-variant-numeric: tabular-nums` |
| Se siente como diapositiva | Cambia fila por segundo sin interpolación | Interpola continuamente con `mezcla(..., f)` |
| El último frame se pasa | Sin acotar `i` / `f` | Usa `lim()` y `Math.min(i, filas.length - 2)` |
| Etiquetas invaden Shorts o se cortan | Barras fuera de `heroe` o fuente < 28 px | Limita geometría a `x 36–674, y 340–856` y usa fuente ≥ 28 px |
