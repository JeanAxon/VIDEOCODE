// Puente con lo que ya existe en VIDEOCODE: personajes de cuerpo entero, piezas 3D de otros videos y dibujo 2D.
// pz = @libreria/piezas3d · d2 = @libreria/personajes2d · lugar2d = @libreria/escenarios2d
import * as pz from '@libreria/piezas3d/index.js';
import * as d2 from '@libreria/personajes2d/index.js';
import { escenario as lugar2d } from '@libreria/escenarios2d/index.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

let MUNDO = null; // null: los dos de medio cuerpo · 'm': mundo en metros · { svg }: plano 2D
let S2, C2, luces2, PARTIDA = null;
const PIEZAS = [], GENTE = [], PENDIENTES = [];

function iniciarMetros() {
  S2 = new T.Scene(); S2.background = new T.Color(VIDEO.fondo);
  S2.environment = new T.PMREMGenerator(R).fromScene(new RoomEnvironment(), .04).texture;
  C2 = new T.PerspectiveCamera(30, W / H, .03, 80);
  luces2 = pz.crearLuces(S2); R.localClippingEnabled = true;
}
/** Algunas piezas retratan a otras (fotos en la pared): antes de crearlas, prestar(taller) de su montaje.js. */
const prestar = (taller) => Object.assign(taller, { render: R, entorno: S2.environment });
/** Mete una pieza (o lo que devuelve su función crear) en el mundo en metros. Solo se ve si el plano la nombra en mundo(). */
const pieza = (p, pos, giro = 0, escala = 1) => {
  const o = p.marco || p.grupo || p.g || p;
  if (pos) o.position.set(...pos);
  if (giro) o.rotation.y = giro;
  if (escala !== 1) o.scale.setScalar(escala);
  S2.add(o); o.visible = false; PIEZAS.push(o); return p;
};
/** Persona entera, en metros: persona('ella' | 'el' | 'amiga' | 'vecino', { alto: 1.7 }), o persona('suegra', { crear: crearPersona, ropa: 'sueter' }) con el de otro video. */
function persona(tipo, { crear = pz.crearPersona, alto, ...opciones } = {}) {
  const p = crear(tipo, opciones); p.grupo.updateMatrixWorld(true);
  const mide = p.cabeza.getWorldPosition(v3(0, 0, 0)).y + p.ficha.R * (p.ficha.esc || 1) * 1.15; // coronilla
  p.grupo.scale.setScalar(p.grupo.scale.y * (alto || (p.ficha.infantil || tipo === 'nino' ? 1.2 : /^(el|vecino|hermano|papa|medico|desconocido)$/.test(tipo) ? 1.75 : 1.65)) / mide);
  p.nombre = tipo;
  p.marco = new T.Group(); p.marco.add(p.grupo); GENTE.push(p); return pieza(p);
}
/** Abre un plano en metros. luz: atardecer manana banco sol noche oscuro (o { modo, de, a, lamp }). fondo: color o textura. ver: lo que sale. */
function mundo({ luz = 'manana', fondo = VIDEO.fondo, ver = [] } = {}) {
  MUNDO = 'm'; S2.environmentIntensity = luces2.poner(luz);
  S2.background = fondo.isTexture ? fondo : new T.Color(fondo);
  for (const p of ver) (p.marco || p.grupo || p.g || p).visible = true;
}
/** Plano 2D entero (lienzo de 720 × 1280): devuelve el SVG del segundo u. */
const dibujo = (svg) => { MUNDO = { svg }; };

// Todo vuelve a su sitio antes de cada fotograma: así cada uno se dibuja solo, en cualquier orden.
function restaurar() {
  MUNDO = null;
  if (!PARTIDA) { PARTIDA = []; const guarda = (o) => PARTIDA.push([o, o.parent, o.visible, o.position.clone(), o.quaternion.clone(), o.scale.clone()]);
    const cuerpos = new Set(GENTE.map((p) => p.marco)); // el cuerpo se posa entero en cada plano; tocar sus partes le borraría dientes y párpados
    for (const r of PIEZAS) if (cuerpos.has(r)) guarda(r); else r.traverse(guarda); }
  for (const [o, padre, v, p, q, e] of PARTIDA) { if (o.parent !== padre) padre.add(o); o.visible = v; o.position.copy(p); o.quaternion.copy(q); o.scale.copy(e); }
}

/* ---------- actuación en metros */
const CARA = {
  calma: { ceja: .15, boca: .25, ancho: .085, abre: 1.04, linea: 1 },
  feliz: { ceja: .5, boca: 1, ancho: .115, abre: 1.04, abajo: .25, linea: 1 },
  risa: { ceja: .7, boca: 1, ancho: .115, abreBoca: .065, dientes: 1, abre: .6, abajo: .7 },
  enojo: { enojo: 1, ceja: -.75, boca: -.75, ancho: .085, linea: 1, abre: .92, abajo: .3 },
  triste: { ceja: .5, pena: 1.15, boca: -.85, ancho: .07, linea: 1, abre: .92, mira: [0, -.3] },
  susto: { ceja: 1.2, pena: .5, abre: 1.3, boca: -.1, ancho: .06, abreBoca: .06, dientes: .3 },
  duda: { cejaI: .9, cejaD: -.5, enojo: .15, boca: -.2, ladeo: .7, ancho: .075, linea: 1, abreI: 1.12, abreD: .86 },
  picaro: { cejaI: .8, cejaD: -.3, boca: .85, ladeo: 1, ancho: .095, linea: 1, abre: .86, abajo: .35 },
  dormido: { abre: 0, boca: .15, ancho: .08, linea: 1 },
};
/** Cara con la boca al ritmo de la voz: cara('enojo', habla(t)). */
const cara = (nombre, voz = 0, extras = {}) => { const c = CARA[nombre]; if (!c) throw new Error(`cara «${nombre}»: hay ${Object.keys(CARA).join(', ')}`); const b = Math.min(.07, Math.max(c.abreBoca || 0, voz * .2)); return { ...c, ...(b ? { abreBoca: b, linea: 0, dientes: c.dientes ?? .7 } : {}), ...extras }; };
const parpadeos = (u, fase) => [0, 1, 2, 3, 4, 5].map((i) => .9 + fase + i * 2.6);
/**
 * Actuación por momentos: gente(p, u, [{ en: [x, z], giro, cara, manoI, manoD, inclina, cabeza }, { t: .6, cara: ... }]).
 * Cada momento hereda el anterior. sienta: altura del asiento. Las manos sin `loc` van en metros del mundo.
 */
function gente(p, u, claves, o = {}) {
  let v = { en: [0, 0], giro: 0, sienta: null };
  const lista = claves.map((c) => {
    const { en, sienta, ...r } = c; v = { en: en || v.en, giro: c.giro ?? v.giro, sienta: sienta === undefined ? v.sienta : sienta };
    const [x, z] = v.en, sn = Math.sin(v.giro), cs = Math.cos(v.giro), F = p.ficha, e = p.grupo.scale.y, s = v.sienta !== null, ad = e * (s ? F.pierna[0] * .92 : .02), an = e * (s ? .16 : F.cadera * 1.1), y = s ? v.sienta + .17 * e : p.alto * e;
    return { pos: [x, y, z], giro: v.giro, ceñida: s, piso: .004 + y - y / e, pies: [-1, 1].map((q) => [x + cs * q * an + sn * ad, F.tobillo * e, z - sn * q * an + cs * ad, v.giro + q * .1, 0]), rodillas: [-1, 1].map((q) => s ? [sn + cs * q * .1, .8, cs - sn * q * .1] : [sn + cs * q * .12, .25, cs - sn * q * .12]), ...r };
  });
  return pz.actuar(p, u, lista, { parpadea: parpadeos(u, GENTE.indexOf(p) * .7), fase: GENTE.indexOf(p) * .37, ...o });
}
/** Camina de un punto a otro [x, z] entre los segundos t0 y t1. */
function camina(p, u, { de, a, t0 = 0, t1 = 2, ...r }, c = CARA.calma) {
  const e = p.grupo.scale.y, y = p.alto * e;
  return p.posar({ piso: .004 + y - y / e, ...pz.caminar(u, { de, a, t0, t1, alto: y, tobillo: p.ficha.tobillo * e, paso: e, separa: .12 * e, F: p.ficha, ...r }), cara: { ...c } });
}
/** Acostado: en = [x, altura de la superficie, z] de los pies; la cabeza queda hacia -z (gira con `giro`). postura: arriba | abajo | lado. */
function acostado(p, u, { en = [0, 0, 0], giro = 0, postura = 'arriba', encoge = 0 } = {}, claves = [{}]) {
  const rueda = { arriba: 0, lado: Math.PI / 2, abajo: Math.PI }[postura], M = p.marco, F = p.ficha, e = p.grupo.scale.y;
  const q = (x, y) => new T.Quaternion().setFromEuler(new T.Euler(x, y, 0));
  M.quaternion.copy(q(0, giro)).multiply(q(-Math.PI / 2, 0)).multiply(q(0, rueda));
  M.position.set(en[0], en[1] + e * (postura === 'lado' ? F.hombro[0] + .05 : .19), en[2]); M.updateMatrixWorld(true);
  const pie = (l) => M.localToWorld(v3(l * F.cadera * e, e * (F.tobillo + encoge * .5), -encoge * .15 * e)).toArray();
  pz.actuar(p, u, claves.map((c) => ({ pos: [0, p.alto * e, 0], giro: 0, rodillas: [[-.05, 0, 1], [.05, 0, 1]], ...c })), { luego: (r) => ({ ...r, pies: [pie(-1), pie(1)], piso: null }) });
}

/* ---------- 2D */
let letra2d = '';
const svgEntero = (svg, w = 720, h = 1280) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w * 1.5}" height="${h * 1.5}"><style>@font-face{font-family:'Bricolage Grotesque';src:url(${letra2d});font-weight:800}</style>${d2.DEFS_ESCENA}${svg}</svg>`;
const imagen = async (svg, w, h) => { const i = new Image(); i.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgEntero(svg, w, h))}`; await i.decode().catch(() => { throw new Error('dibujo 2D con SVG roto (etiqueta sin cerrar o número NaN)'); }); return i; };
async function cargarLetra2d() { const b = new Uint8Array(await (await fetch('f.woff2')).arrayBuffer()); let s = ''; for (const x of b) s += String.fromCharCode(x); letra2d = `data:font/woff2;base64,${btoa(s)}`; }
/** Dibujo 2D fijo como textura: fondo de mundo({ fondo }) o mapa de un plano 3D (cuadro, pantalla, cartel). Se crea en escenario(). */
function lamina(svg, w = 720, h = 1280) {
  const c = document.createElement('canvas'); c.width = w * 1.5; c.height = h * 1.5; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  PENDIENTES.push(imagen(svg, w, h).then((i) => { const x = c.getContext('2d'), m = c.width * .035; x.drawImage(i, -m, -m, c.width + 2 * m, c.height + 2 * m); /* el desenfoque deja el borde transparente: queda fuera */ t.needsUpdate = true; })); return t;
}
/** Fondo de un lugar 2D (ver catálogo), desenfocado para que la persona 3D destaque. */
const fondo2d = (ficha, desenfoque = 6) => lamina(desenfoque ? d2.borroso(d2.fondoFijo(ficha), desenfoque) : d2.fondoFijo(ficha));
