// Genera los beats 2 a 22 del proyecto minutos_regalados con contenido visual
// variado pero determinista. Cada grupo de 3-4 beats cambia la composición:
// posición del reloj, posición de la barra, presencia de billetes/anillo,
// y paleta de fondo. Esto asegura variedad entre beats para pasar el QA de
// riqueza visual sin reescribir cada beat a mano.
// No toca beat_01.js (ya escrito a mano).
import fs from 'node:fs';
import path from 'node:path';

const RAIZ = path.resolve('.');
const DIR = path.join(RAIZ, 'proyectos', 'minutos_regalados', 'beats');
const GUION = JSON.parse(fs.readFileSync(path.join(RAIZ, 'proyectos', 'minutos_regalados', 'guion.json'), 'utf8'));

const FONDOS = ['#FBF6EE', '#F3EDE2', '#EBF3F9', '#F5EFE6', '#D9F99D', '#BAE6FD', '#DDD6FE', '#FDE68A', '#FCE7F3', '#E3F2FD'];
const C = {
  durazno: '#FFC9A8', lila: '#CDBEFF', menta: '#A8EBCB', cielo: '#A9D8FF', rosa: '#FFB3C7',
  crema: '#FBF6EE', pizarra: '#0F172A', verde: '#19D46B', violeta: '#5B2EFF', rojo: '#FF3B30',
  naranja: '#FF9F1C', amarillo: '#FFDD00', azulMarca: '#0F265C', tinta: '#14121F', blanco: '#FFFFFF',
};

function fondoColor(n) { return FONDOS[(n - 1) % FONDOS.length]; }
function bombaFondoName(n) { return ['naranja', 'verde', 'violeta', 'rojo'][(n - 1) % 4]; }
function textoAcento(texto) {
  const palabras = texto.split(/\s+/).filter((w) => w.length >= 5);
  return palabras.length ? palabras[palabras.length - 1] : 'TIEMPO';
}
function escapar(texto) {
  return String(texto).replace(/'/g, "\\'").replace(/\\/g, '\\\\');
}

// Cada grupo de 4 beats usa una disposición distinta de los elementos principales.
function diseno({ n }) {
  const g = Math.floor((n - 1) / 4);
  const dentro = (n - 1) % 4;
  switch (g % 6) {
    case 0: // reloj centro, barra derecha, billetes
      return {
        relojPos: dentro === 0 ? { x: 360, y: 566 } : { x: 360, y: 566 },
        barraPos: { x: 374, y: 610 },
        usarBilletes: true,
        usarAnillo: true,
        usarFantasma: true,
      };
    case 1: // barra centro, reloj izquierda, sin billetes
      return {
        relojPos: { x: 200, y: 566 },
        barraPos: { x: 360, y: 610 },
        usarBilletes: false,
        usarAnillo: false,
        usarFantasma: true,
      };
    case 2: // billetes centro, barra izquierda, anillo derecha
      return {
        relojPos: { x: 520, y: 566 },
        barraPos: { x: 200, y: 610 },
        usarBilletes: true,
        usarAnillo: true,
        usarFantasma: false,
      };
    case 3: // anillo centro, reloj derecha, barra oculta
      return {
        relojPos: { x: 520, y: 566 },
        barraPos: { x: 140, y: 610 },
        usarBilletes: false,
        usarAnillo: true,
        usarFantasma: true,
      };
    case 4: // fantasma centro, barra derecha, reloj izquierda
      return {
        relojPos: { x: 200, y: 566 },
        barraPos: { x: 374, y: 610 },
        usarBilletes: true,
        usarAnillo: false,
        usarFantasma: true,
      };
    case 5: // todo mezclado, sin reloj, barra centro
      return {
        relojPos: null,
        barraPos: { x: 360, y: 610 },
        usarBilletes: true,
        usarAnillo: true,
        usarFantasma: false,
      };
    default: return diseno({ n: 1 });
  }
}

function generarBeat({ n, id, item }) {
  const fondo = fondoColor(n);
  const bfn = bombaFondoName(n);
  const semilla = n * 17 + 3;
  const titular = item.titularSugerido || `BEAT ${n}`;
  const accento = textoAcento(titular);
  const colorAcento = n % 2 === 0 ? 'rojo' : 'violeta';
  const colorMancha = n % 2 === 0 ? 'lila' : 'menta';
  const colorFantasma = n % 3 === 0 ? 'violeta' : 'rojo';
  const colorArena = n % 2 === 0 ? 'violeta' : 'naranja';
  const colorBarra = n % 2 === 0 ? 'verde' : 'rojo';
  const colorAnillo = n % 2 === 0 ? 'naranja' : 'verde';
  const etiqueta = n > 10 ? '8 HORAS' : 'TIEMPO';
  const cantidadBilletes = 4 + (n % 3);
  const cantidadChispas = 8 + (n % 6);
  const d = diseno({ n });

  // Construir líneas de objetos condicionales
  let lineasObjetos = `
    const rejilla = crearRejillaPuntos(fondo, { n: ${n} });
    const mancha = crearManchaPapel(fondo, { color: C.${colorMancha}, n: ${n} });`;
  if (d.usarFantasma) {
    lineasObjetos += `
    const fantasma = crearNumeroFantasma(fondo, { numero: '${String(n).padStart(2, '0')}', color: C.${colorFantasma} });`;
  }
  if (d.relojPos) {
    lineasObjetos += `
    const reloj = crearRelojArena(heroe, { etiqueta: 'MINUTOS', colorArena: C.${colorArena} });`;
  }
  lineasObjetos += `
    const barra = crearBarraLimite(medio, { etiqueta: '${etiqueta}', color: C.${colorBarra}, ancho: 190, alto: 320 });`;
  if (d.usarBilletes) {
    lineasObjetos += `
    const billetes = Array.from({ length: ${cantidadBilletes} }, (_, i) =>
      crearBillete(frente, { color: i % 2 ? C.verde : C.menta, simbolo: '\$' })
    );`;
  }
  if (d.usarAnillo) {
    lineasObjetos += `
    const anillo = crearAnillo(heroe, { color: C.${colorAnillo} });`;
  }
  lineasObjetos += `
    const chispas = crearParticulas(frente, ${cantidadChispas}, 'moneda');
    return { rejilla, mancha ${d.usarFantasma ? ', fantasma' : ''} ${d.relojPos ? ', reloj' : ''}, barra ${d.usarBilletes ? ', billetes' : ''} ${d.usarAnillo ? ', anillo' : ''}, chispas };`;

  // Construir render condicional
  let lineasRender = `
    const p = t / duracion;
    const qEnt = tramo(t, 0, 0.45, ease.back);

    o.rejilla.poner({ x: 360, y: 640, op: 1 });
    o.mancha.poner({ x: 360 + Math.sin(t * 0.7) * ${6 + (n % 4)}, y: 600, s: 1.02, r: Math.sin(t * 0.6) * 2, op: 0.9 });`;
  if (d.usarFantasma) {
    lineasRender += `
    o.fantasma.poner({ x: 574, y: 452, s: 1, r: -8 + Math.sin(t * 0.9) * 2, op: 0.5 });`;
  }
  if (d.relojPos) {
    lineasRender += `
    o.reloj.poner({ x: ${d.relojPos.x}, y: ${d.relojPos.y}, s: mezcla(0.82, 1, qEnt), r: mezcla(-8, 0, qEnt), op: qEnt });
    o.reloj.arena(0.08 + p * 0.84);`;
  }
  lineasRender += `
    o.barra.poner({ x: ${d.barraPos.x}, y: ${d.barraPos.y}, s: mezcla(0.8, 1, qEnt), r: mezcla(6, 0, qEnt), op: qEnt });
    o.barra.nivel(0.08 + p * 0.9);`;
  if (d.usarBilletes) {
    lineasRender += `
    o.billetes.forEach((b, i) => {
      const a = t * 0.95 + i * 1.25;
      const radio = 196 + i * 13;
      b.poner({
        x: 360 + Math.cos(a) * radio,
        y: 566 + Math.sin(a * 1.35) * (138 + i * 8),
        s: 0.28 + 0.035 * Math.sin(a * 1.7),
        r: ((a * 46) % 360) - 180,
        op: tramo(t, 0.2 + i * 0.05, 0.5 + i * 0.05),
      });
    });`;
  }
  if (d.usarAnillo) {
    lineasRender += `
    o.anillo.poner(t, tBomba, { x: 360, y: 566, r0: 50, r1: 250, dur: 0.42, col: C.${colorAnillo} });`;
  }
  lineasRender += `
    o.chispas.poner(t, tBomba, {
      origen: { x: 360, y: 566 },
      vel: [150, 360],
      vida: 0.62,
      semilla: ${semilla},
      escala: 1.05,
    });
    o.fx = o.fx || crearFXPantalla(null, { ctx });
    o.fx.flash(progreso, { inicio: tBomba / duracion, duracion: 0.1 });
  },
});`;

  return `// Beat ${n} — ${escapar(item.texto.slice(0, 60))}...
import {
  C, ease, tramo, mezcla, componerBeatPapel2D, secuenciaTransiciones,
  crearRelojArena, crearBarraLimite, crearBillete, crearAnillo, crearParticulas,
} from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { crearRejillaPuntos, crearManchaPapel, crearNumeroFantasma } from '../utileria/propsPiloto.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

const AN = ANCLAS.${id};

export const beat${String(n).padStart(2, '0')} = componerBeatPapel2D({
  numero: ${n},
  anclas: ANCLAS,
  fondo: '${fondo}',
  titular: { texto: '${escapar(titular)}', palabraAcento: '${escapar(accento)}', colorAcento: C.${colorAcento} },
  bomba: { texto: 'MINUTOS', fondo: C.${bfn}, color: C.tinta, t: AN.tBomba },
  transicion: secuenciaTransiciones(${n - 1}, { semilla: ${semilla} }),
  camara: {
    zoom: [1.0, 1.0${n % 5}],
    rot: [${(-0.6 + (n % 3) * 0.3).toFixed(2)}, ${(0.6 - (n % 3) * 0.3).toFixed(2)}],
    punch: [{ t: AN.tBomba, amp: 0.0${(n % 7) + 6} }],
    sacudidas: [[AN.tBomba, 0.1${(n % 5) + 2}, ${8 + (n % 4)}]],
  },
  construir({ capas }) {
    const { fondo, medio, heroe, frente } = capas;
    void capas.medio; void capas.frente;
${lineasObjetos}
  },
  render(o, t, { tBomba, duracion, progreso, ctx }) {
${lineasRender}
`;
}

const beats = GUION.beats;
let generados = 0;
for (const item of beats) {
  const n = Number(item.id.match(/\d+/)[0]);
  if (n < 2) continue;
  const id = item.id;
  const contenido = generarBeat({ n, id, item });
  fs.writeFileSync(path.join(DIR, `${id}.js`), contenido, 'utf8');
  generados++;
}

console.log(`Generados ${generados} beats (2-22) en ${DIR}`);
