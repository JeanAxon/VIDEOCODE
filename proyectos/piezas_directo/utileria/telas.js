// Tela suelta que cae con peso: prendas cosidas de dos hojas, trapos, sábanas, mantas y cortinas, con canto y dobladillo.
// En las manos (modo directo): cuelga(p, u, tunica, centro, ancho) o, tras gente(), pende(p, 'D', trapo). Solas, .poner(t) las deja colgadas con un soplo de aire.
import * as T from 'three';
import { enMetros, tejer, telaDe } from './tejidos.js';
import { coser, caidaDe, superficieDe, curva, RELOJ } from './caida.js';
import { BULTOS } from './telas_bultos.js';
import { trazo } from './pliegues.js';

const lim = (x) => Math.min(1, Math.max(0, x)), espejo = (l) => l.map(([x, y]) => [-x, y]).reverse();
/** Lienzo del patrón en metros (y hacia arriba), con las costuras y el pespunte del dobladillo ya puestos. */
function pintarPatron(sup, patron, color, dob, pintar) {
  const [x0, y0, x1, y1] = sup.caja, K = Math.min(2048 / Math.max(x1 - x0, y1 - y0), 2600), c = document.createElement('canvas'); c.width = Math.round((x1 - x0) * K); c.height = Math.round((y1 - y0) * K);
  const x = c.getContext('2d'); x.fillStyle = color; x.fillRect(0, 0, c.width, c.height); x.setTransform(K, 0, 0, -K, -x0 * K, y1 * K); pintar?.(x, sup.caja);
  for (const { p } of patron.bordes) {
    const linea = (d) => { x.beginPath(); p.forEach(([a, b], i) => { const q = p[Math.max(0, i - 1)], s = p[Math.min(p.length - 1, i + 1)], l = Math.hypot(s[0] - q[0], s[1] - q[1]) || 1; x[i ? 'lineTo' : 'moveTo'](a - (s[1] - q[1]) / l * d, b + (s[0] - q[0]) / l * d); }); };
    x.setLineDash([]); linea(dob + .001); x.strokeStyle = 'rgba(40,24,10,.20)'; x.lineWidth = .003; x.stroke(); // el escalón del doblez
    x.setLineDash([.0065, .0035]); linea(dob - .004); x.strokeStyle = 'rgba(30,18,8,.34)'; x.lineWidth = .0021; x.stroke(); x.translate(0, .0006); x.strokeStyle = 'rgba(255,255,255,.34)'; x.lineWidth = .0012; x.stroke(); x.translate(0, -.0006); x.setLineDash([]);
  }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
}
/**
 * Cualquier prenda a partir de su patrón (ver coser en caida.js). tela: algodon | lana | lino | seda. agarres: puntos por donde se coge.
 * → { grupo, tela, agarres, viva, sujetar(u, manos, capsulas), poner(t) }
 */
export function prendaDe(hojas, { tela = 'algodon', color = '#f0e3c4', pintar = null, agarres = [[0, 0]], paso = .024, niveles = 1, alto = null, sucia = 0, ...o } = {}) {
  const F = telaDe(tela), patron = coser(hojas, { paso }), sup = superficieDe(patron, { grueso: F.grueso, dob: F.dobladillo, niveles }), caida = caidaDe(patron, { cae: F.cae, aire: F.aire, grueso: F.grueso, agarres, ...o });
  const map = pintarPatron(sup, patron, color, F.dobladillo, (x, caja) => { pintar?.(x, caja); if (sucia) { const [a, b, c, d] = caja; x.fillStyle = '#7a5a30'; x.globalAlpha = .16 * sucia; for (let i = 0; i < 22; i++) { x.beginPath(); x.ellipse(a + (c - a) * ((i * .379) % 1), b + (d - b) * ((i * .617) % 1), .015 + i % 5 * .009, .01 + i % 4 * .008, i, 0, 7); x.fill(); } x.globalAlpha = 1; } });
  const grupo = new T.Group(), malla = new T.Mesh(sup.geometria, tejer(tela, '#ffffff', { map, vertexColors: true, side: T.FrontSide })); malla.castShadow = malla.receiveShadow = true; malla.frustumCulled = false; grupo.add(malla);
  const Y0 = Math.max(...patron.pos.map((q) => q[1])) - Math.min(...patron.pos.map((q) => q[1])), cima = alto ?? Y0 + .04, base = agarres.map(([x, y]) => [x * .96, cima + y - Math.max(...agarres.map((q) => q[1])), 0]);
  const pieza = { grupo, tela: malla, viva: true, patron, agarres: base,
    /** manos: un punto del mundo por agarre (null = suelto). La prenda queda en el mundo: su grupo va en el origen. */
    /** quieta: el sitio del grupo lo pone quien la usa (cortina, sábana); si no, las manos van en metros del mundo. */
    sujetar(u, manos, capsulas = [], quieta = false) { if (!quieta) { grupo.position.set(0, 0, 0); grupo.quaternion.identity(); grupo.scale.setScalar(1); } const p = caida.caer(u, manos, capsulas); if (p) sup.poner(p); return pieza; },
    poner(t = 0) { const p = caida.caer(t, base); if (p) sup.poner(p); return pieza; } };
  const antes = RELOJ.plano, hay = RELOJ.hay; RELOJ.plano = `nace ${malla.id}`; pieza.poner(0); RELOJ.plano = antes; RELOJ.hay = hay; return pieza;
}

/** Dobleces pintados de una prenda suelta, en metros de su patrón: [puntos, ancho, fuerza]. Se suman a los que hace la caída. */
const doblar = (x, k, lista) => { for (const [l, a, f] of lista) trazo(x, l.map(([p, q]) => [p * k, q * k]), a * k, { fuerza: .36 * f, luz: .4, sombra: '58,46,40' }); };
const DE_TUNICA = [[[[.19, -.06], [.12, -.18], [.02, -.25]], .012, .9], [[[-.18, -.07], [-.10, -.22], [-.01, -.31]], -.012, .9], [[[.17, -.16], [.13, -.38], [.15, -.60]], .013, .8], [[[-.15, -.20], [-.12, -.44], [-.16, -.66]], -.013, .8], [[[.05, -.96], [.04, -.72], [.06, -.48]], .015, .9], [[[-.08, -.96], [-.06, -.76], [-.07, -.54]], -.015, .9], [[[.22, -.95], [.19, -.78], [.17, -.64]], .013, .8], [[[-.22, -.95], [-.20, -.80], [-.18, -.70]], -.013, .8], [[[.39, -.09], [.33, -.15], [.25, -.17]], .009, .8], [[[-.39, -.10], [-.32, -.17], [-.24, -.19]], -.009, .8]];
const DE_CALZON = [[[[.17, -.03], [.15, -.11], [.17, -.20]], .008, .9], [[[-.17, -.03], [-.14, -.12], [-.16, -.22]], -.008, .9], [[[.05, -.20], [.11, -.17], [.19, -.18]], .008, .9], [[[-.04, -.21], [-.10, -.17], [-.18, -.16]], -.008, .9], [[[.05, -.03], [.03, -.09], [.04, -.15]], .007, .7]];

/* ---------- patrones, en metros y con la cintura o los hombros arriba */
const hojasTunica = (k = 1, largo = 1) => {
  const e = (l) => l.map(([x, y]) => [x * k, y * k]), hombro = [[.42, -.055], [.105, 0]], bajo = [[.30, -.98 * largo]], lado = curva([.215, -.27], [.225, -.45], [.265, -.75], [.30, -.98 * largo]);
  return [.095, .025].map((cuello) => [
    { p: e(curva([.105, 0], [.075, -cuello * .72], [0, -cuello], [-.075, -cuello * .72], [-.105, 0])) }, { p: e(espejo(hombro)), cose: true }, { p: e([[-.42, -.055], [-.405, -.285]]) }, { p: e([[-.405, -.285], [-.215, -.27]]), cose: true },
    { p: e(espejo(lado).reverse()), cose: true }, { p: e([[-.30, -.98 * largo], ...bajo]) }, { p: e(lado.slice().reverse()), cose: true }, { p: e([[.215, -.27], [.405, -.285]]), cose: true }, { p: e([[.405, -.285], [.42, -.055]]) }, { p: e(hombro), cose: true }]);
};
/** Túnica antigua de lana fina o lino, para sostenerla por los hombros con las dos manos. familia: tunica */
export function crearTunica({ color = '#efe3c6', franja = '#9c2f46', tela = 'lino', talla = 1, sucia = 0, ...o } = {}) {
  const raya = (x, [a, b, c, d]) => { x.fillStyle = franja; for (const s of [-1, 1]) x.fillRect(s * .135 * talla - .021 * talla, b, .042 * talla, d - b); x.fillRect(a, b + .06, c - a, .016); x.fillRect(a + .045 * talla, -.29 * talla, .018, .29 * talla); x.fillRect(c - .063 * talla, -.29 * talla, .018, .29 * talla); doblar(x, talla, DE_TUNICA); };
  return prendaDe(hojasTunica(talla), { tela, color, sucia, pintar: raya, agarres: [[.20 * talla, -.012 * talla], [-.20 * talla, -.012 * talla]], paso: .027, ...o });
}
/** Calzones de lunares, para tender o sostener de una o dos manos. familia: calzones */
export function crearCalzones({ color = '#fbf7ee', lunar = '#e8384f', tela = 'algodon', ...o } = {}) {
  const hoja = () => { const L = [[.215, 0], [.245, -.27]], T_ = curva([.03, -.225], [.015, -.205], [-.015, -.205], [-.03, -.225]); return [{ p: [[.215, 0], [-.215, 0]] }, { p: espejo(L).reverse(), cose: true }, { p: [[-.245, -.27], [-.05, -.315]] }, { p: [[-.05, -.315], [-.03, -.225], ...T_.slice().reverse().slice(1, -1), [.03, -.225], [.05, -.315]], cose: true }, { p: [[.05, -.315], [.245, -.27]] }, { p: L.slice().reverse(), cose: true }]; };
  return prendaDe([hoja(), hoja()], { tela, color, agarres: [[.19, -.012], [-.19, -.012]], paso: .017, ...o, pintar: (x, [a, b, c, d]) => { x.fillStyle = lunar; for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) { x.beginPath(); x.arc(a + .03 + i * .056 + (j % 2) * .028, d - .06 - j * .043, .0115, 0, 7); x.fill(); } x.fillRect(a, d - .028, c - a, .028); doblar(x, 1, DE_CALZON); } });
}
const cuadro = (a, b) => [[{ p: [[a / 2, 0], [-a / 2, 0]] }, { p: [[-a / 2, 0], [-a / 2, -b]] }, { p: [[-a / 2, -b], [a / 2, -b]] }, { p: [[a / 2, -b], [a / 2, 0]] }]];
/** Trapo de cocina a cuadros que cuelga de un pellizco. por: 'centro' o 'esquina'. familia: trapo */
export function crearTrapoColgado({ color = '#e06a2c', fondo = '#fff6e6', tela = 'algodon', ancho = .40, largo = .52, por = 'esquina', ...o } = {}) {
  return prendaDe(cuadro(ancho, largo), { tela, color: fondo, agarres: [por === 'centro' ? [0, -.03] : [ancho * .44, -.03]], coge: .03, paso: .017, ...o, pintar: (x, [a, b, c, d]) => { x.fillStyle = color; x.globalAlpha = .55; for (let i = 0; a + i * .08 < c; i++) x.fillRect(a + i * .08, b, .04, d - b); for (let j = 0; b + j * .08 < d; j++) x.fillRect(a, b + j * .08, c - a, .04); x.globalAlpha = 1; } });
}
/** Cortina con sus pliegues, colgada de una barra a `alto` metros. abre: 0 cerrada a 1 recogida. familia: cortina */
export function crearCortina({ color = '#c8553d', tela = 'lino', ancho = 1.5, alto = 2.1, abre = .35, barra = true, ...o } = {}) {
  const n = 9, sitio = (i) => (i / (n - 1) - .5) * ancho * .96, r = prendaDe(cuadro(ancho, alto - .06), { tela, color, paso: .05, niveles: 2, coge: .03, brisa: .5, reposo: 2.4, agarres: Array.from({ length: n }, (_, i) => [sitio(i), -.012]), ...o }), k = 1 - .62 * abre;
  const manos = r.agarres.map((_, i) => [sitio(i) * k, alto, (i % 2 ? 1 : -1) * .035]); r.poner = (t = 0) => r.sujetar(t, manos, [], true); RELOJ.plano = `cortina ${r.tela.id}`; r.poner(0); RELOJ.plano = 0;
  if (barra) { const m = new T.MeshStandardMaterial({ color: '#8a6a3c', roughness: .4, metalness: .5 }), b = new T.Mesh(new T.CylinderGeometry(.013, .013, ancho * k + .3, 20).rotateZ(Math.PI / 2), m); b.position.y = alto + .035; r.grupo.add(b); for (const [x, y] of manos) { const a = new T.Mesh(new T.TorusGeometry(.022, .003, 8, 24).rotateY(Math.PI / 2), m); a.position.set(x, y + .026, 0); r.grupo.add(a); } }
  return r;
}
/** Altura de unas cajas [x, z, ancho, fondo, alto] con el canto redondeado: sirve de apoyo para sábanas y mantas. */
export const sobreCajas = (cajas, piso = 0, canto = .03) => {
  const l = cajas.map(([cx, cz, a, f, h]) => [cx, cz, a / 2 + .038, f / 2 + .038, h + .028]); // un dedo de más: rr() sobresale 1,2 cm por lado
  /** Lo que entra en la caja sale por la cara más cercana: arriba descansa y por los lados cuelga. */
  const saca = (p, k) => { for (const [cx, cz, a, f, h] of l) { const x = p[k] - cx, z = p[k + 2] - cz, dx = a - Math.abs(x), dz = f - Math.abs(z), dy = h - p[k + 1]; if (dx <= 0 || dz <= 0 || dy <= 0) continue; const m = Math.min(dx, dz), qx = canto - dx, qy = canto - dy, qz = canto - dz;
    if (dy < canto && m < canto) { const u = dx < dz ? qx : qz, d = Math.hypot(u, qy); if (d > canto) { const e = canto / d - 1; if (dx < dz) p[k] += Math.sign(x) * u * e; else p[k + 2] += Math.sign(z) * u * e; p[k + 1] += qy * e; } } // canto redondo
    else if (dy <= m) p[k + 1] = h; else if (dx < dz) p[k] = cx + Math.sign(x) * a; else p[k + 2] = cz + Math.sign(z) * f; } };
  return Object.assign((x, y, z) => { let m = piso; for (const [cx, cz, a, f, h] of l) if (Math.abs(x - cx) < a && Math.abs(z - cz) < f) m = Math.max(m, h); return m; }, { saca, piso });
};
/** Sábana o manta tendida sobre algo: apoyo(x, y, z) da la altura (sobreCajas). Cae desde arriba y ahí se queda. Una sobre otra: a la de encima, la caja 20 cm más ancha y 2 más alta. familia: sabana */
export function crearSabana({ color = '#eef0ea', tela = 'algodon', ancho = 1.5, largo = 1.7, apoyo = sobreCajas([[0, 0, .9, 1.2, .45]]), desde = .55, en = [0, 0], raya = null, ...o } = {}) {
  return prendaDe(cuadro(ancho, largo), { tela, color, paso: .042, niveles: 2, agarres: [], brisa: 0, reposo: 1.7, tope: apoyo, arranque: (x, y) => [en[0] + x, desde + .02 * Math.sin(x * 9 + y * 5), en[1] - y - largo / 2], ...o, pintar: raya ? (x, [a, b, c]) => { x.fillStyle = raya; for (const y of [.12, .2]) { x.fillRect(a, b + y, c - a, .035); } } : null });
}
/** Manta gruesa de lana con dos rayas, tendida sobre una cama o un asiento. familia: manta */
export const crearManta = (o = {}) => crearSabana({ color: '#8f3f36', raya: '#e8d3a8', tela: 'lana', ancho: 1.35, largo: 1.2, ...o });

/* ---------- ropa amontonada: la caída se calculó una vez (hornear_bultos.mjs) y aquí solo se viste */
const PRENDAS = { tunica: () => coser(hojasTunica(1, .9), { paso: .04 }), camisa: () => coser(hojasTunica(.86, .62), { paso: .036 }), trapo: () => coser(cuadro(.62, .8), { paso: .036 }) };
export const patronDe = (n) => PRENDAS[n](); const patrones = {}, leer = (b64) => { const s = atob(b64), d = new Uint8Array(s.length); for (let i = 0; i < d.length; i++) d[i] = s.charCodeAt(i); return Float64Array.from(new Int16Array(d.buffer), (v) => v / 16000); };
function vestida(caso, color, franja, tela, mapas) {
  const { prenda, p } = BULTOS[caso], patron = (patrones[prenda] ||= patronDe(prenda)), F = telaDe(tela), sup = superficieDe(patron, { grueso: F.grueso, dob: F.dobladillo, hondo: .62 }), k = `${prenda} ${color} ${franja} ${tela}`; sup.poner(leer(p));
  const m = mapas[k] ||= tejer(tela, '#ffffff', { vertexColors: true, side: T.FrontSide, map: pintarPatron(sup, patron, color, F.dobladillo, (x, [a, b, c, d]) => { x.fillStyle = franja; if (prenda === 'trapo') for (let i = 0; a + i * .12 < c; i++) x.fillRect(a + i * .12, b, .035, d - b); else { for (const s of [-1, 1]) x.fillRect(s * .115 - .02, b, .04, d - b); x.fillRect(a, b + .05, c - a, .02); doblar(x, prenda === 'camisa' ? .86 : 1, DE_TUNICA); } }) });
  const o = new T.Mesh(sup.geometria, m); o.castShadow = o.receiveShadow = true; return o;
}
/** Prenda hecha bola, para golpear, remojar o cargar con las dos manos. semilla: 1 a 3, la forma. familia: ropa */
export function crearBulto({ color = '#efe3c6', franja = '#9c2f46', semilla = 1, tela = 'lino' } = {}) { const g = new T.Group(); g.add(vestida(`bola${(Math.round(semilla) - 1 + 3) % 3 + 1}`, color, franja, tela, {})); return g; }
const NUCLEO = [.50, .62]; // radio y alto del relleno del montón
export const alturaNucleo = (x, z) => { const r = Math.hypot(x, z * 1.15) / NUCLEO[0]; return r < 1 ? NUCLEO[1] * (1 - r * r) ** .8 : 0; };
/** Montón de ropa sucia, prenda sobre prenda; crecer(k de 0 a 1) lo va llenando. familia: ropa */
export function crearMonteRopa({ prendas = 14 } = {}) {
  const grupo = new T.Group(), tonos = [['#e8dcc0', '#a8324a', 'lino'], ['#5f7fa8', '#e8dcc0', 'algodon'], ['#a8563a', '#3a2a20', 'lana'], ['#7a8a58', '#e8dcc0', 'lana'], ['#c9a050', '#7a3020', 'lino'], ['#8a6a8e', '#e8dcc0', 'algodon']], mapas = {};
  const casos = Object.keys(BULTOS).filter((k) => k.startsWith('monte')).slice(0, prendas), piezas = casos.map((k, i) => { const o = vestida(k, ...tonos[i % 6], mapas); grupo.add(o); return o; });
  const g = new T.SphereGeometry(1, 60, 40), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), z = a.getZ(i), r = Math.hypot(x, z) || 1, l = 1 - Math.max(0, a.getY(i)); a.setXYZ(i, x * NUCLEO[0] * .96, 0, z * NUCLEO[0] * .96 / 1.15); a.setY(i, Math.max(0, alturaNucleo(a.getX(i), a.getZ(i)) - .02 + .012 * Math.sin(Math.atan2(z, x) * 7 + l * 9))); } g.computeVertexNormals();
  const relleno = new T.Mesh(g, enMetros(new T.Mesh(g, tejer('lana', '#5a4a44'))).material); relleno.castShadow = relleno.receiveShadow = true; grupo.add(relleno);
  const crecer = (k = 1) => { relleno.scale.y = Math.max(.01, lim(k * 1.2)); piezas.forEach((o, i) => { const q = lim(k * piezas.length - i); o.visible = q > 0; o.position.y = (1 - q) ** 2 * .7 - (1 - relleno.scale.y) * NUCLEO[1] * .8; }); }; crecer(); return { grupo, crecer };
}
