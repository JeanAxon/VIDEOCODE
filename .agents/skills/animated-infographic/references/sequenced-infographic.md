# Infografía en Secuencia — Referencia ejecutable (VIDEOCODE)

Escena completa lista para `proyectos/<id>/escenas/beat_NN.js` usando el motor **Papel 2D Cinético** (`@libreria/papel2d/index.js`, `@libreria/ritmo.js`, `@libreria/zonaSegura.js`, **sin Remotion**). Tres pasos verticales adaptados a **720×1280 (9:16)** a **30 fps**: **pop de icono → contador con `ease.out` → etiqueta**, unidos por **conectores `stroke-dashoffset`**, terminando en un *hold* ensamblado con respiración sutil.

## Modelo mental

Tres relojes derivados de una sola fuente pura (`tLocal` en segundos):

1. **Tiempo del beat (`tLocal`)** — entregado por `render(o, tLocal, ctxRender)`. Es la única base temporal; cero `Date.now`, `Math.random`, `performance.now` o `requestAnimationFrame`.
2. **Reloj local del ítem (`tItem = tLocal - inicioPaso`)** — cada paso tiene su propia línea temporal desde `0`, así la misma función anima cualquier paso sin reescribir lógica.
3. **Desfase por nivel jerárquico** — dentro de cada paso: el icono lidera (`+0.00 s`), el contador le sigue (`+0.18 s`), la etiqueta se asienta (`+0.36 s`) y el conector al siguiente paso arranca al cerrar el ítem.

Diseña primero el **layout estático vertical** dentro de `ZONA_SEGURA.heroe` (`x 36–674, y 340–856`); los relojes solo controlan cuándo y cómo entra cada pieza.

## Fábrica reutilizable: `crearBeatInfografia` (plantilla × datos)

Guarda la plantilla en `proyectos/<id>/utileria/infografiaSecuencia.js` (o adapta directamente en `proyectos/<id>/escenas/beat_NN.js`).

```js
// proyectos/<id>/utileria/infografiaSecuencia.js
import {
  componerBeatPapel2D,
  asegurarSVG,
  svgEl,
  C,
  FUENTE,
  ease,
  tramo,
  llegadaConPeso,
  respirarSutil,
  formatoMiles,
} from '@libreria/papel2d/index.js';
import { ZONA_SEGURA, validarCajaSegura } from '@libreria/zonaSegura.js';

const ICONOS_SVG = {
  lupa: 'M11 19a8 8 0 1 1 5.3-2L21 21',
  llave: 'M14 7a4 4 0 0 1-5 5L4 17l3 3 5-5a4 4 0 0 1 5-5l-3-3z',
  cohete: 'M5 15l4 4M9 11a8 8 0 0 1 9-6 8 8 0 0 1-6 9l-3 3-3-3 3-3z',
  escudo: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z',
  check: 'M20 6L9 17l-5-5',
};

const TEMA_DEFECTO = {
  fondo: C.crema,
  tinta: C.tinta,
  tarjeta: C.blanco,
  sub: '#475569',
  acento: C.violeta,
  linea: '#64748B',
};

// Coreografía por tiempos (en segundos; adaptable a la duración real del beat)
const RETENCION_TITULAR = 0.85; // espera tras aparecer el titular
const PASO_INTERVALO = 1.55;    // un paso cada 1.55 s (solo 1 contador activo a la vez)
const OFFSET_CONTADOR = 0.18;
const DUR_CONTADOR = 0.85;
const OFFSET_ETIQUETA = 0.36;
const OFFSET_CONECTOR = 1.05;
const DUR_CONECTOR = 0.45;

/** Valida los datos antes de construir el beat (falla ruidosamente en desarrollo). */
export function validarPasosInfografia(pasos) {
  if (!Array.isArray(pasos) || pasos.length < 3 || pasos.length > 5) {
    throw new Error(`Se esperan entre 3 y 5 pasos; recibidos: ${Array.isArray(pasos) ? pasos.length : 'ninguno'}`);
  }
  for (const [i, p] of pasos.entries()) {
    if (!Number.isFinite(p?.valor)) throw new Error(`Paso ${i}: valor no numérico (${p?.valor})`);
    if (!ICONOS_SVG[p?.icono]) throw new Error(`Paso ${i}: icono desconocido "${p?.icono}"`);
    if (!String(p?.etiqueta || '').trim()) throw new Error(`Paso ${i}: falta etiqueta`);
  }
  return pasos;
}

/** Calcula posiciones verticales equilibradas dentro de ZONA_SEGURA.heroe. */
function calcularLayoutVertical(cantidad) {
  const anchoTarjeta = 588;
  const xCentro = 355; // centrado en [36..674]
  const yMin = ZONA_SEGURA.heroe.yMin + 12; // ~352
  const yMax = ZONA_SEGURA.heroe.yMax - 12; // ~844
  const espacioTotal = yMax - yMin;
  const separacion = 26;
  const altoTarjeta = Math.min(132, Math.floor((espacioTotal - separacion * (cantidad - 1)) / cantidad));
  const altoBloque = altoTarjeta * cantidad + separacion * (cantidad - 1);
  const yInicio = yMin + (espacioTotal - altoBloque) / 2;

  return Array.from({ length: cantidad }, (_, i) => {
    const cy = yInicio + i * (altoTarjeta + separacion) + altoTarjeta / 2;
    const caja = validarCajaSegura({
      x: xCentro,
      y: cy,
      ancho: anchoTarjeta,
      alto: altoTarjeta,
      banda: 'heroe',
      ancla: 'centro',
    });
    return { x: caja.x, y: caja.y, ancho: anchoTarjeta, alto: altoTarjeta };
  });
}

/** Crea un beat completo de infografía secuencial parametrizado por datos. */
export function crearBeatInfografia({
  numero,
  id = null,
  anclas = null,
  titular,
  palabraAcento = null,
  pasos,
  bomba = false,
  tema = {},
  semilla = 1,
}) {
  validarPasosInfografia(pasos);
  const T = { ...TEMA_DEFECTO, ...tema };
  const layout = calcularLayoutVertical(pasos.length);

  return componerBeatPapel2D({
    numero,
    id,
    anclas,
    fondo: T.fondo,
    semilla,
    titular: {
      texto: titular,
      ...(palabraAcento ? { palabraAcento, colorAcento: T.acento } : {}),
    },
    bomba,
    construir({ capas }) {
      const svg = asegurarSVG(capas.heroe, `info-b${numero}`);
      const conectores = [];
      const tarjetas = [];

      // 1. Conectores (detrás de las tarjetas)
      for (let i = 0; i < pasos.length - 1; i += 1) {
        const a = layout[i];
        const b = layout[i + 1];
        const y1 = a.y + a.alto / 2 - 2;
        const y2 = b.y - b.alto / 2 + 2;
        const path = svgEl('path', {
          d: `M${a.x} ${y1} L${b.x} ${y2}`,
          fill: 'none',
          stroke: T.linea,
          'stroke-width': 6,
          'stroke-linecap': 'round',
          pathLength: 1,
          'stroke-dasharray': 1,
          'stroke-dashoffset': 1,
        }, svg);
        const punta = svgEl('path', {
          d: `M${b.x - 11} ${y2 - 14} L${b.x} ${y2} L${b.x + 11} ${y2 - 14}`,
          fill: 'none',
          stroke: T.linea,
          'stroke-width': 5,
          'stroke-linecap': 'round',
          'stroke-linejoin': 'round',
          opacity: 0,
        }, svg);
        conectores.push({ path, punta });
      }

      // 2. Tarjetas (layout final estático definido aquí)
      pasos.forEach((paso, i) => {
        const box = layout[i];
        const gCard = svgEl('g', { opacity: 0 }, svg);

        svgEl('rect', {
          x: box.x - box.ancho / 2 + 6,
          y: box.y - box.alto / 2 + 6,
          width: box.ancho,
          height: box.alto,
          rx: 22,
          fill: T.tinta,
        }, gCard);
        svgEl('rect', {
          x: box.x - box.ancho / 2,
          y: box.y - box.alto / 2,
          width: box.ancho,
          height: box.alto,
          rx: 22,
          fill: T.tarjeta,
          stroke: T.tinta,
          'stroke-width': 5,
        }, gCard);

        // Icono (ancla izquierda, con su propio grupo para el pop)
        const ix = box.x - box.ancho / 2 + 64;
        const gIcono = svgEl('g', { transform: `translate(${ix},${box.y}) scale(0.001)` }, gCard);
        svgEl('rect', {
          x: -38, y: -38, width: 76, height: 76, rx: 18,
          fill: T.acento, 'fill-opacity': 0.16,
          stroke: T.acento, 'stroke-width': 4,
        }, gIcono);
        svgEl('path', {
          d: ICONOS_SVG[paso.icono],
          transform: 'translate(-22,-22) scale(1.85)',
          fill: 'none',
          stroke: T.acento,
          'stroke-width': 2.2,
          'stroke-linecap': 'round',
          'stroke-linejoin': 'round',
        }, gIcono);

        // Cifra clave (tabular-nums evita saltos de ancho)
        const tx = ix + 64;
        const txtNumero = svgEl('text', {
          x: tx,
          y: box.y - 6,
          fill: T.tinta,
          'font-family': FUENTE,
          'font-size': 48,
          'font-weight': 900,
          'dominant-baseline': 'middle',
          style: 'font-variant-numeric:tabular-nums;line-height:1',
        }, gCard);
        txtNumero.textContent = `0${paso.sufijo || ''}`;

        // Etiqueta (mínimo 28 px por accesibilidad en reglas/limites_duros.json)
        const txtEtiqueta = svgEl('text', {
          x: tx,
          y: box.y + 34,
          fill: T.sub,
          'font-family': FUENTE,
          'font-size': 28,
          'font-weight': 700,
          'dominant-baseline': 'middle',
          opacity: 0,
        }, gCard);
        txtEtiqueta.textContent = paso.etiqueta;

        tarjetas.push({ gCard, gIcono, txtNumero, txtEtiqueta, ix, y: box.y, paso });
      });

      return { tarjetas, conectores };
    },
    render({ tarjetas, conectores }, tLocal) {
      const resp = respirarSutil(tLocal, 2.6, 2.2);

      tarjetas.forEach((item, i) => {
        const inicio = RETENCION_TITULAR + i * PASO_INTERVALO;
        const tItem = tLocal - inicio;

        // Tarjeta entra suave junto con su icono
        const opCard = tramo(tItem, -0.05, 0.25, ease.out);
        item.gCard.setAttribute('opacity', opCard.toFixed(3));
        const yRespiro = tItem > 0.9 ? resp * (i % 2 === 0 ? 1 : -1) : 0;
        item.gCard.setAttribute('transform', `translate(0,${((1 - opCard) * 18 + yRespiro).toFixed(2)})`);

        // Pop de icono con sobrepaso
        const qPop = tramo(tItem, 0, 0.42, (u) => llegadaConPeso(u, 0.2));
        item.gIcono.setAttribute(
          'transform',
          `translate(${item.ix},${item.y}) scale(${Math.max(0.001, qPop).toFixed(4)})`
        );

        // Contador ease.out (solo uno corre a la vez gracias a PASO_INTERVALO)
        const qNum = tramo(tItem, OFFSET_CONTADOR, OFFSET_CONTADOR + DUR_CONTADOR, ease.out);
        const valor = Math.round(item.paso.valor * qNum);
        item.txtNumero.textContent = `${item.paso.prefijo || ''}${formatoMiles(valor)}${item.paso.sufijo || ''}`;

        // Etiqueta (nivel 4: aparece sin drama)
        const qLbl = tramo(tItem, OFFSET_ETIQUETA, OFFSET_ETIQUETA + 0.28, ease.out);
        item.txtEtiqueta.setAttribute('opacity', qLbl.toFixed(3));

        // Conector hacia el paso siguiente
        if (i < conectores.length) {
          const con = conectores[i];
          const qTrazo = tramo(tItem, OFFSET_CONECTOR, OFFSET_CONECTOR + DUR_CONECTOR, ease.inOut);
          con.path.setAttribute('stroke-dashoffset', (1 - qTrazo).toFixed(4));
          const opPunta = tramo(qTrazo, 0.78, 1.0, ease.out);
          con.punta.setAttribute('opacity', opPunta.toFixed(3));
        }
      });
    },
  });
}
```

### Instanciar el beat (`proyectos/<id>/escenas/beat_03.js`)

```js
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { crearBeatInfografia } from '../utileria/infografiaSecuencia.js';

export const beat03 = crearBeatInfografia({
  numero: 3,
  anclas: ANCLAS,
  titular: 'ASÍ SE FILTRA',
  palabraAcento: 'FILTRA',
  pasos: [
    { icono: 'lupa', valor: 3000, sufijo: '+', etiqueta: 'Fuentes revisadas' },
    { icono: 'llave', valor: 92, sufijo: '%', etiqueta: 'Cruce automático' },
    { icono: 'cohete', valor: 1287, etiqueta: 'Reportes listos' },
  ],
});
```

## Mapa maestro de tiempos (ejemplo 3 pasos, 30 fps)

| Tiempo (s) | Frame @ 30 fps | Evento |
|---|---|---|
| 0.00–0.85 | 0–25 | Titular entra y se asienta solo |
| 0.85 | 26 | Icono del paso 1 hace pop |
| 1.03 | 31 | Contador del paso 1 inicia (termina en ~1.88 s / f 56) |
| 1.21 | 36 | Etiqueta del paso 1 aparece |
| 1.90 | 57 | Conector 1 se dibuja hacia el paso 2 |
| 2.40 | 72 | Icono del paso 2 hace pop (intervalo 1.55 s) |
| 3.95 | 119 | Icono del paso 3 hace pop |
| ~5.50 | ~165 | Todos los elementos asentados |
| 5.50–8.00 | 165–240 | **Hold final ensamblado** con respiración sutil |

Solo corre un contador a la vez (intervalo `1.55 s`, duración `0.85 s`) — el ojo nunca tiene que leer dos cifras en movimiento. Ajusta `RETENCION_TITULAR` y `PASO_INTERVALO` al audio real usando `sincro.duracion` o `sincro.palabra(...)` si la duración del beat es distinta.

## Patrón plantilla × datos (sin duplicar código)

Guarda los datos por separado (p. ej. `proyectos/<id>/datos/pasos_b03.json`) y deja que la misma fábrica genere varios beats o proyectos:

```json
{
  "titular": "Q2 EN CIFRAS",
  "palabraAcento": "CIFRAS",
  "pasos": [
    { "icono": "lupa", "valor": 48, "sufijo": "k", "etiqueta": "Nuevos usuarios" },
    { "icono": "escudo", "valor": 99, "sufijo": "%", "etiqueta": "Disponibilidad" },
    { "icono": "cohete", "valor": 2400000, "etiqueta": "Llamadas al día" }
  ]
}
```

## Integración declarativa con `@libreria/papel2d/graficos2d.js`

Si uno de los bloques de la infografía ya es un diagrama estándar (`venn`, `embudo`, `cascada`, `pendiente` o `lineaTiempo`), usa `crearGrafico(capas.heroe, spec)` en lugar de dibujar SVG a mano:

```js
import { crearGrafico } from '@libreria/papel2d/index.js';

const grafico = crearGrafico(capas.heroe, {
  tipo: 'embudo',
  titulo: 'DEL CLIC A LA COMPRA',
  fuente: 'Datos internos',
  datos: [
    { etiqueta: 'Visitan', valor: 1000 },
    { etiqueta: 'Prueban', valor: 320 },
    { etiqueta: 'Compran', valor: 84 },
  ],
});
// En render(o, tLocal, { progreso }):
grafico.poner({ x: 360, y: 580, op: 1 });
grafico.actualizar(progreso, { foco: 2, tSeg: tLocal });
```

## Verificación en VIDEOCODE

```bash
npm run pre:vuelo -- --proyecto=<id>
npm run lint:beats -- --proyecto=<id>
npm run ver:beats -- --proyecto=<id> --beats=3
npm run qa -- --proyecto=<id>
npm run render:colab -- --proyecto=<id>
npm run auditar:video -- --proyecto=<id>
npm run colab:apagar
```
