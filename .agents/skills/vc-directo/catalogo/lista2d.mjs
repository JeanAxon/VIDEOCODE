// Lo que la librería 2D ofrece al modo directo, sacado de ella misma: una persona, lugar u objeto nuevo entra solo al volver a correr --paso=catalogo2d.
// `crea` va arriba de escenas.js; `linea` es el SVG de un plano: dibujo(linea). `retrato` solo sirve para la foto.
import fs from 'node:fs';
import * as d2 from '../../../../libreria/personajes2d/index.js';
import { LUGARES, OBJETOS, objeto } from '../../../../libreria/escenarios2d/index.js';

const DE_CALLE = new Set(['arbol', 'arbusto', 'flores', 'roca', 'banca', 'farola', 'semaforo', 'basurero', 'hidrante', 'buzon', 'senal', 'poste', 'parada', 'cerca', 'carro', 'bus', 'bicicleta', 'puesto', 'fuente', 'bolsas']);
const CENTRO = '{ x: 360, y: 960, t }';
const POSES = {
  caminar: ['d2.caminar(u, { guinada: 60 })', 'camina; con enojo: 1, pisa fuerte'],
  gatear: ['d2.gatear(u)', 'gatea (bebé)', 'bebe'],
  sentar: ["d2.sentar({ guinada: 40, brazos: 'regazo' })", "sentado; brazos: 'regazo' | 'mesa' | 'libre'"],
  poseSubirEscalera: ['d2.poseSubirEscalera(u, { guinada: 60 })', 'sube escalones'],
  poseAbdominal: ['d2.poseAbdominal(u, { guinada: 90 })', 'hace abdominales en el suelo'],
  poseSentadilla: ['d2.poseSentadilla(u, { guinada: 40 })', 'hace sentadillas; mancuernas: true'],
  poseLagartija: ['d2.poseLagartija(u, { guinada: 90 })', 'hace lagartijas'],
  poseAcostado: ['d2.poseAcostado({ dormido: true, guinada: 90, t })', 'acostado; dormido, inquieto o con celular'],
  poseEstirar: ['d2.poseEstirar(u, { guinada: 0 })', 'se estira'],
};
const PIEZAS = {
  billete: ['d2.billete(360, 640, 2)', 'billete de cerca'], fajo: ['d2.fajo(8, 360, 640, 2)', 'fajo de billetes'],
  cajeroDePie: ["d2.cajeroDePie(360, 1000, .8, { saldo: '$380' })", 'cajero automático entero'],
  tarjeta: ['d2.g(360, 640, 1.5, d2.tarjeta(1))', 'tarjeta bancaria que gira: 0 a 1'], celular: ["d2.g(360, 640, 1.2, d2.celular(''))", 'celular grande, con lo que quieras en la pantalla'],
  hoja: ["d2.g(360, 600, 1, d2.hoja('Lista', [{ t: 'Uno' }, { t: 'Dos' }]))", 'hoja de papel con título y renglones'], calendario: ["d2.g(360, 600, 1, d2.calendario('7', 'Lunes'))", 'hoja de calendario'],
  reloj: ['d2.g(360, 600, 2.5, d2.reloj(3, 15))', 'reloj redondo: hora y minuto'], sello: ["d2.g(360, 600, 1, d2.sello('APROBADO'))", 'sello de texto'],
  boligrafo: ['d2.g(360, 640, 4, d2.boligrafo)', 'bolígrafo de cerca'], cintaMetrica: ['d2.g(360, 640, 3, d2.cintaMetrica(.3))', 'cinta métrica alrededor de la cintura'],
};
const opciones = (f) => (f.toString().match(/^[^(]*\([^,)]*,\s*\{([^}]*)\}/)?.[1] || '').split(',').map((x) => x.split(/[=:]/)[0].trim()).filter((x) => x && /^\w+$/.test(x));

export function lista2d() {
  const lista = [];
  const suma = (grupo, nombre, descripcion, linea, mas = {}) => lista.push({ pieza: `libreria/2d_${grupo}`, nombre, llamada: linea, descripcion, dimension: '2d', grupo, ...mas });
  for (const [k, f] of Object.entries(d2.FICHAS)) {
    const pose = f.tipo === 'persona' ? 'd2.caminar(u, { guinada: 40 })' : f.tipo === 'ave' ? 'd2.volar(u)' : 'd2.trotar(u)';
    suma(f.tipo === 'persona' ? 'persona' : 'animal', k, f.tipo === 'persona' ? 'persona articulada: camina, se sienta, se acuesta' : 'animal articulado', `d2.cuerpo(${k}2d, ${pose}, ${CENTRO})`, { crea: `const ${k}2d = d2.crear('${k}');` });
  }
  for (const [k, [pose, que, quien = 'hombre']] of Object.entries(POSES)) suma('pose', k, que, `d2.cuerpo(${quien}2d, ${pose}, ${CENTRO})`, { crea: `const ${quien}2d = d2.crear('${quien}');` });
  for (const [k, f] of Object.entries(LUGARES)) suma('lugar', k, 'lugar entero; hora: amanecer dia atardecer noche; clima: despejado nublado lluvia tormenta nieve niebla', `d2.fondoFijo({ lugar: '${k}', hora: '${f.hora}' })`);
  for (const [k, f] of Object.entries(OBJETOS)) {
    const ops = opciones(f);
    suma('objeto', k, `objeto en metros dentro de un lugar${ops.length ? `; opciones: ${ops.join(' ')}` : ''}`, `d2.fondoFijo({ lugar: '${DE_CALLE.has(k) ? 'parque' : 'sala'}', mas: [{ tipo: '${k}', x: 0, z: 5 }] })`, { retrato: objeto(k, {}, 0) });
  }
  for (const [k, [linea, que]] of Object.entries(PIEZAS)) suma('cerca', k, que, linea);
  return lista;
}
/** El SVG de una ficha en el segundo u, con la misma línea que recibirá el agente: si ella falla, la ficha no entra. */
export function dibujar2d(e, u = 0.3) {
  const svg = new Function('d2', 'u', 't', `${e.crea || ''}\nreturn ${e.llamada};`)(d2, u, u); // eslint-disable-line no-new-func
  if (typeof svg !== 'string' || !svg || /NaN|undefined|Infinity/.test(svg)) throw new Error('la línea no da un dibujo válido');
  return svg;
}
export const DEFS = d2.DEFS_ESCENA;
/** La letra de los rótulos, la misma que usan los videos. */
export const letra = () => fs.readFileSync(new URL('../base/web/f.woff2', import.meta.url)).toString('base64');
