// Genera los 22 beats del proyecto minutos_regalados con METÁFORAS VISUALES DISTINTAS
// por grupo de beats, para evitar repetición visual.
// Cada grupo usa un componente principal diferente:
//   1-3:   Reloj de arena (gancho)
//   4-6:   Plato de comida (error 1: hora de comida)
//   7-9:   Despertador + puerta (error 2: horario)
//   10-12: Chat + luna (error 3: mensajes nocturnos)
//   13-15: Contrato + sello (error 4: horas extra)
//   16-18: Calendario festivo (error 5: festivo)
//   19-22: Checklist OK (cierre)
// No toca beat_01.js (ya escrito a mano).
import fs from 'node:fs';
import path from 'node:path';

const RAIZ = path.resolve('.');
const DIR = path.join(RAIZ, 'proyectos', 'minutos_regalados', 'beats');
const GUION = JSON.parse(fs.readFileSync(path.join(RAIZ, 'proyectos', 'minutos_regalados', 'guion.json'), 'utf8'));

const C = {
  durazno: '#FFC9A8', lila: '#CDBEFF', menta: '#A8EBCB', cielo: '#A9D8FF', rosa: '#FFB3C7',
  crema: '#FBF6EE', pizarra: '#0F172A', verde: '#19D46B', violeta: '#5B2EFF', rojo: '#FF3B30',
  naranja: '#FF9F1C', amarillo: '#FFDD00', azulMarca: '#0F265C', tinta: '#14121F', blanco: '#FFFFFF',
};

const FONDOS = ['#FBF6EE', '#F3EDE2', '#EBF3F9', '#F5EFE6', '#D9F99D', '#BAE6FD', '#DDD6FE', '#FDE68A', '#FCE7F3', '#E3F2FD'];

function fondoColor(n) { return FONDOS[(n - 1) % FONDOS.length]; }
function bombaFondoName(n) { return ['naranja', 'verde', 'violeta', 'rojo'][(n - 1) % 4]; }
function textoAcento(texto) {
  const palabras = texto.split(/\s+/).filter((w) => w.length >= 5);
  return palabras.length ? palabras[palabras.length - 1] : 'TIEMPO';
}
function escapar(texto) {
  return String(texto).replace(/'/g, "\\'").replace(/\\/g, '\\\\');
}

// Mapea número de beat a componente principal y su configuración.
function componentePrincipal(n) {
  const g = Math.ceil(n / 3); // grupo de 3 beats
  switch (g) {
    case 1:
      return {
        nombre: 'reloj',
        importName: 'crearRelojArenaMinutos',
        props: { etiqueta: 'TIEMPO', colorArena: 'C.violeta' },
        tieneArena: true,
        colorArenaVar: 'C.violeta',
      };
    case 2:
      return {
        nombre: 'comida',
        importName: 'crearPlatoComida',
        props: { color: 'C.amarillo' },
        tieneArena: false,
      };
    case 3:
      return {
        nombre: 'puerta',
        importName: 'crearDespertadorPuerta',
        props: { color: 'C.rojo' },
        tieneArena: false,
      };
    case 4:
      return {
        nombre: 'chat',
        importName: 'crearChatNoche',
        props: { color: 'C.violeta' },
        tieneArena: false,
      };
    case 5:
      return {
        nombre: 'contrato',
        importName: 'crearContratoSello',
        props: { color: 'C.naranja' },
        tieneArena: false,
      };
    case 6:
      return {
        nombre: 'calendario',
        importName: 'crearCalendarioFestivo',
        props: { colorCab: 'C.rojo' },
        tieneArena: false,
      };
    case 7:
      return {
        nombre: 'checklist',
        importName: 'crearChecklistOK',
        props: { color: 'C.verde' },
        tieneArena: false,
      };
    default:
      return {
        nombre: 'reloj',
        importName: 'crearRelojArenaMinutos',
        props: { etiqueta: 'TIEMPO', colorArena: 'C.violeta' },
        tieneArena: true,
        colorArenaVar: 'C.violeta',
      };
  }
}

function generarBeat({ n, id, item }) {
  const fondo = fondoColor(n);
  const bfn = bombaFondoName(n);
  const semilla = n * 17 + 3;
  const titular = item.titularSugerido || `BEAT ${n}`;
  const accento = textoAcento(titular);
  const colorAcento = n % 2 === 0 ? 'rojo' : 'violeta';
  const comp = componentePrincipal(n);
  const esPrimeroDelGrupo = (n - 1) % 3 === 0;

  // Posición del componente principal varía ligeramente por beat dentro del grupo.
  const posX = 360 + (n % 3 - 1) * 40;
  const posY = 566 + (n % 2) * 30;

  // Construir props como objeto JS (no JSON string) para que C.* se resuelva correctamente.
  const propsObj = {};
  for (const [k, v] of Object.entries(comp.props)) {
    propsObj[k] = v.startsWith('C.') ? v : `'${v}'`;
  }
  const propsStr = JSON.stringify(propsObj).replace(/"([^"]+)":/g, '$1:'); // quitar comillas de claves

  // Línea de construcción del componente principal
  const lineaConstruccion = `    const principal = ${comp.importName}(heroe, {${Object.entries(propsObj).map(([k, v]) => `${k}: ${v}`).join(', ')}});`;

  // Línea de arena si aplica (en render, con t y duracion disponibles)
  const lineaArena = comp.tieneArena
    ? `    o.principal.arena(0.08 + p * 0.84);`
    : '';

  // Línea de poner del componente principal en render
  const lineaPonerPrincipal = `    o.principal.poner({ x: ${posX}, y: ${posY}, s: mezcla(0.8, 1, qEnt), r: mezcla(-6, 0, qEnt), op: qEnt });`;

  return `// Beat ${n} — ${escapar(item.texto.slice(0, 60))}... [${comp.nombre}]
import {
  C, ease, tramo, mezcla, componerBeatPapel2D, secuenciaTransiciones,
  crearRelojArena, crearBarraLimite, crearBillete, crearAnillo, crearParticulas,
} from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { crearRejillaPuntos } from '../utileria/propsPiloto.js';
import { ${comp.importName} } from '../utileria/propsMinutos.js';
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
${lineaConstruccion}
    const rejilla = crearRejillaPuntos(fondo, { n: ${n} });
    const barra = crearBarraLimite(medio, { etiqueta: 'TIEMPO', color: C.${n % 2 === 0 ? 'verde' : 'rojo'}, ancho: 180, alto: 300 });
    const chispas = crearParticulas(frente, ${8 + (n % 6)}, 'moneda');
    return { principal, rejilla, barra, chispas };
  },
  render(o, t, { tBomba, duracion, progreso, ctx }) {
    const p = t / duracion;
    const qEnt = tramo(t, 0, 0.45, ease.back);

    o.rejilla.poner({ x: 360, y: 640, op: 1 });
    o.barra.poner({ x: 374, y: 610, s: mezcla(0.8, 1, qEnt), r: mezcla(6, 0, qEnt), op: qEnt });
    o.barra.nivel(0.08 + p * 0.9);
${lineaPonerPrincipal}
${lineaArena}
    o.chispas.poner(t, tBomba, {
      origen: { x: ${posX}, y: ${posY} },
      vel: [150, 360],
      vida: 0.62,
      semilla: ${semilla},
      escala: 1.05,
    });
    o.fx = o.fx || crearFXPantalla(null, { ctx });
    o.fx.flash(progreso, { inicio: tBomba / duracion, duracion: 0.1 });
  },
});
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
