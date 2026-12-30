// Órdenes → escenas (Flash 3D, 0 tokens): proyectos/<id>/planos.json se convierte en motor/escenas.js e historia.json.
// El agente decide quién, dónde, qué hace, con qué cara y cómo se ve; aquí se calculan sitios, giros, caminos, puertas, manos,
// asientos, ángulos de cámara sin tapar y la continuidad entre planos. Formato y ejemplos: .agents/skills/vc-directo/ORDENES.md
import fs from 'node:fs';
import { FOTOGRAFIAS } from '../motor/fotografias.js';
import path from 'node:path';
import { CUARTOS, MUEBLES, NODOS, USOS, aCasa, cuartoEn, ruta, sitio } from '../libreria/casa3d/planta.js';
import { EMOCIONES } from '../libreria/personajes3d/emociones.js';
import { CUERPOS, FICHAS } from '../libreria/personajes3d/fichas.js';
import { DATOS_EJERCICIO, nombreDeEjercicio } from '../libreria/personajes3d/ejercicios_datos.js';
import { reutilizar } from './modo_rapido.mjs';
import { arreglar, conElenco } from './directo_arreglar.mjs';
import { nombresOcupados } from './directo_escenas.mjs';
import { controlar, filas, limpia, lista } from '../.agents/skills/vc-directo/base/web/historia.js';
import { buscarPalabra, elegirDetras } from '../.agents/skills/vc-directo/base/web/frases.js';
import { aLento } from '../.agents/skills/vc-directo/base/web/tiempo.js';
import { tocarCarro, PUNTOS_CARRO } from '../libreria/piezas3d/carro_puntos.js';
import { fusionar, leerStoryboard } from './directo_storyboard.mjs';
import { abarca, acomodarCortes, pareceSalto, suavizarSalto, variarMovimiento } from './directo_cortes.mjs';

const TAMANOS = ['detalle', 'primer', 'medio', 'amplio'], MOVS = ['acercar', 'alejar', 'orbitar', 'grua', 'quieta', 'golpe', 'seguir', 'hombro', 'barrido', 'ojos'], EXTRAS = ['pulso', 'abajo', 'temblor'];
const LUCES = ['atardecer', 'manana', 'banco', 'sol', 'noche', 'oscuro'], CICLO = ['acercar', 'orbitar', 'alejar', 'acercar', 'grua'];
const AGUA = { fregadero: 'llaveCocina', lavabo: 'llaveLavabo', pileta: 'llavePileta' };
const ABRE = ['puerta_entrada', 'puerta_patio', 'puerta_dormitorio', 'puerta_dormitorio2', 'puerta_bano', 'puerta_lavadero', 'puerta_reja', 'refri', 'congelador', 'alacena', 'cajon', 'horno', 'hornilla', 'llaveCocina', 'llaveLavabo', 'llaveDucha', 'mampara', 'inodoro',
  'lavadora', 'girando', 'llavePileta', 'closet', 'closet2', 'tocador', 'laptop', 'cobija', 'cobija2', 'tv', 'silla1', 'silla2', 'silla3', 'silla4', 'sillaEstudio', 'cortinas', 'lamparas'];
const ALTOS = ['refri', 'encimeraLado', 'librero', 'librero2', 'closet', 'closet2', 'ducha', 'lamparaPie', 'planta', 'toallero']; // tapan a una persona
const CLAVES = { plano: ['en', 'cuenta', 'con', 'partida', 'corte', 'linea', 'se_ve', 'cuarto', 'lugar', 'hora', 'luz', 'casa', 'gente', 'salen', 'cosas', 'camara', 'a', 'mov', 'titulo', 'fuente', 'causa', 'une', 'cambia', 'estado', 'js', 'fov', 'lejos', 'pon', 'foto', 'lenta', 'temblor', 'enfoque', 'astro'], persona: ['asiento', 'en', 'junto', 'giro', 'camina', 'ritmo', 'llega', 'hace', 'cara', 'habla', 've', 'gesto', 'lado', 'luego', 'tiene', 'usa', 'ropa', 'pose', 'postura', 'visible', 'lanza', 'patea', 'batea', 'cae', 'ejercicio', 'rayos', 'maneja', 'mano', 'bebe'],
  animal: ['en', 'junto', 'sobre', 'x', 'z', 'camina', 'ritmo', 'llega', 'hace', 'cara', 'habla', 've', 'giro', 't', 'poner'] };
const PELUDOS = ['perro', 'gato', 'zorro', 'conejo', 'oso'], INSECTOS = ['hormiga', 'cucaracha', 'mariquita', 'escarabajo', 'arana', 'mariposa', 'abeja', 'mosca'], NATURALEZA = '../../../piezas_directo/utileria/naturaleza.js';
export const ANIMALES = [...PELUDOS, ...INSECTOS];
const HACEN = { peludo: ['quieto', 'sentado', 'tumbado', 'dormido', 'olfatea', 'salta'], insecto: ['quieto', 'vuela', 'muerto', 'patalea', 'dormido', 'erguido'] }, SIENTEN = ['neutro', 'alegre', 'tierno', 'triste', 'enojado', 'sorpresa', 'sueno'], mayus = (x) => x[0].toUpperCase() + x.slice(1);
/** Objetos de la librería, con sus otros nombres. Se leen del texto: el módulo necesita navegador. */
const OBJETOS = (() => { const x = fs.readFileSync(new URL('../libreria/objetos3d/index.js', import.meta.url), 'utf8'); return { todos: [...x.matchAll(/(\w+): \{ dibuja/g)].map((m) => m[1]), otros: [...x.matchAll(/otros: '([^']+)'/g)].flatMap((m) => m[1].split(' ')) }; })();
const plano = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]|crear/g, ''), hayObjeto = (n) => [...OBJETOS.todos, ...OBJETOS.otros].some((x) => plano(x) === plano(n));

/** Una pieza del catálogo por su nombre («crearBarco», «perro_baltico/crearBarco» o «perro_baltico/escenarios.js/crearBarco»). Devuelve { ficha } o { error }. */
export function buscarPieza(pedida, catalogo) {
  const partes = String(pedida).split('/'), nombre = partes.pop(), de = partes.join('/'), con = catalogo.filter((e) => e.dimension === '3d' && !e.crea), iguales = con.filter((e) => e.nombre === nombre && (!de || e.pieza === de || e.pieza.startsWith(`${de}/`))), buenas = iguales.filter((e) => e.estado !== 'defectuosa');
  if (!buenas.length) {
    if (iguales.length) return { error: `«${pedida}» está marcada como defectuosa: ${iguales[0].motivo || 'no se usa'}` };
    const k = plano(nombre), cerca = con.filter((e) => e.estado !== 'defectuosa' && k.length > 2 && (plano(e.nombre).includes(k) || (plano(e.nombre).length > 3 && k.includes(plano(e.nombre))) || plano(e.familia || '') === k)).slice(0, 6); return { error: `no hay pieza «${pedida}» en el catálogo. ${cerca.length ? `Parecidas: ${cerca.map((e) => `${e.video}/${e.nombre}`).join(' ')}` : 'Búscala con --paso=piezas --buscar=<palabra>'}` };
  }
  const nota = (e) => (e.video === 'piezas_directo' ? 4 : 0) + (e.preferida ? 2 : 0) + (e.estado === 'recomendada' ? 1 : 0), l = [...buenas].sort((a, b) => nota(b) - nota(a)); if (l[1] && nota(l[0]) === nota(l[1])) return { error: `hay varias «${pedida}»: di cuál con ${l.filter((e) => nota(e) === nota(l[0])).slice(0, 6).map((e) => `${e.pieza}/${e.nombre}`).join(' o ')}` };
  return { ficha: l[0] };
}
/** Lugares terminados que se piden por su nombre: los de la biblioteca, ya vestidos. */
export const LISTOS = JSON.parse(fs.readFileSync(new URL('../.agents/skills/vc-directo/catalogo/lugares.json', import.meta.url), 'utf8'));
/** Fotografía que sale sola según el lugar; en los demás, la del video o la luz de siempre. */
export const FOTO_DE = { oficina: 'dinero', notaria: 'dinero', banco: 'dinero', cajeros: 'dinero', boveda: 'dinero', bolsa: 'dinero', fachada_banco: 'dinero', consultorio: 'clinica', hospital: 'clinica', farmacia: 'clinica', cafe: 'hogar', oscuro: 'intriga', bodega: 'intriga', taller: 'taller', prado: 'campo', rio: 'campo', sembrado: 'campo', patio_antiguo: 'epoca', lavanderia_romana: 'epoca', castillo: 'epoca', corte_suelo: 'campo' };
/** Nombre y lado de la luz de cada fotografía, de motor/fotografias.js. Vacío: el motor de ese video es anterior y no las usa. */
export const fotosDe = (piezas) => (piezas.includes('FOTO_PLANO') ? Object.fromEntries(Object.entries(FOTOGRAFIAS).map(([n, L]) => [n, L.lado])) : {});
/** ¿El motor de ese video ya mueve la cámara con peso y sabe ir a cámara lenta? Los anteriores se montan como siempre. */
/** Lugares con cielo de verdad, donde se puede pedir la luna o el sol. */
export const CON_ASTRO = ['playa', 'muelle', 'mar_abierto', 'avenida', 'prado', 'rio'];
const FASES = { llena: .5, creciente: .17, media: .27, menguante: .83 };
/** ¿El motor de ese video sabe poner la luna y el sol? Los anteriores al 2026-12-30, no. */
export const astrosDe = (director) => director.includes('ponerAstro');
/** "luna", "luna creciente", "sol" o { que, fase, rumbo, alto, tamano } → lo que recibe el lugar. Sin sitio pedido, junto a la persona, donde mira la cámara. */
export function astroDe(x, hora, { az = 0, el = 4, fov = 30 } = {}, lado = 1) {
  const q = typeof x === 'string' ? { que: x.split(' ')[0], fase: x.split(' ')[1] } : { ...x }, noche = hora === 'noche';
  for (const k of Object.keys(q)) if (!['que', 'fase', 'rumbo', 'alto', 'tamano'].includes(k)) throw new Error(`astro: no entiendo "${k}". Lleva: que fase rumbo alto tamano`);
  if (!['luna', 'sol'].includes(q.que)) throw new Error(`astro «${q.que}» no existe. Hay: ${Object.keys(FASES).map((f) => `"luna ${f}"`).join(' ')} "sol" "no"`);
  if ((q.que === 'luna') !== noche) throw new Error(q.que === 'luna' ? 'la luna pide "hora": "noche"' : 'el sol pide "hora": "dia" o "atardecer"');
  if (q.que === 'sol' && q.fase !== undefined) throw new Error('el sol no tiene fases');
  if (typeof q.fase === 'string' && FASES[q.fase] === undefined) throw new Error(`no hay luna «${q.fase}». Hay: ${Object.keys(FASES).join(' ')}`);
  for (const k of ['rumbo', 'alto', 'tamano']) if (q[k] !== undefined && typeof q[k] !== 'number') throw new Error(`astro: "${k}" va en grados`);
  return { ...(q.que === 'sol' && { sol: true, ...(hora === 'dia' && { color: '#fff4dc' }) }), ...(q.que === 'luna' && { fase: typeof q.fase === 'number' ? q.fase : FASES[q.fase || 'llena'] }), rumbo: q.rumbo ?? Math.round(-az + lado * fov * .15), alto: q.alto ?? Math.round(Math.max(5, Math.min(hora === 'atardecer' ? 6 : 16, fov * .3 - el))), tamano: q.tamano ?? Number((Math.min(fov, 50) * (noche ? .078 : hora === 'dia' ? .045 : .07)).toFixed(1)) };
}
export const cineDe = (director) => (director.includes('function ralentizar(') ? (director.includes("j.que === 'ejercicio'") ? 3 : director.includes('function remate(') ? 2 : 1) : 0); // 2: además, barrido, ojos, pulso, abajo, temblor y enfoque; 3: además, ejercicios
const LUGAR = ['listo', 'opciones', 'fondo', 'suelo', 'js', 'sitios', 'luz'];
const RAD = Math.PI / 180, js = (codigo) => ({ __js: codigo }), dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), hacia = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]);
/** Hacia dónde mira un vehículo que va de un punto a otro (el carro mira a +X); marcha atrás, al revés. */
const rumboDe = (q) => { const [[a, b], [c, d]] = q.rueda; return Math.atan2(-(d - b), c - a) + (q.atras ? Math.PI : 0); };
/** De qué lado del carro está quien lo toca: 1 si es su +Z. */
const ladoDelCarro = (p, v) => ((p[0] - v.en[0]) * Math.sin(v.giro) + (p[1] - v.en[1]) * Math.cos(v.giro) >= 0 ? 1 : -1);
/** Cómo se mira un carro, a quien lo maneja y a quien lo toca: nunca desde dentro ni con un poste del techo delante de la cara. null: no hay carro. */
function camaraDeCarro(n, tam, personas, sitio, cosas, p) {
  const q = personas.find((x) => x.quien === n), alPublico = (l) => l.sort((x, y) => Math.cos(y * RAD) - Math.cos(x * RAD))[0], en180 = (g) => Math.round(((g + 540) % 360 + 360) % 360 - 180), pon = (az, el, d, fov) => ({ az: en180(az), el, fov: p.fov || fov, d: p.lejos || Number((d * Math.tan(fov * RAD / 2) / Math.tan((p.fov || fov) * RAD / 2)).toFixed(2)) });
  const carro = q?.maneja || (!q && esCarro(cosas[n]) ? n : null), v = carro && sitio(carro);
  if (v && (!q || tam === 'amplio')) { const F = 90 + v.giro / RAD, d = { detalle: 4.2, primer: 5, medio: 6.4, amplio: 8 }[tam]; return { a: [carro], ...pon(alPublico([F - 42, F + 42]), 9, d, 44) }; }
  if (v) return pon(90 + v.giro / RAD + 5, 3, { detalle: 1.7, primer: 2.1, medio: 3 }[tam], 30); // por el parabrisas, desde el cofre
  const m = q?.mano?.find((x) => esCarro(cosas[x.a]) && x.normal), c = m && sitio(m.a); if (!c) return null;
  const cara = q.giro / RAD, F = 90 + c.giro / RAD, corto = ['detalle', 'primer'].includes(tam);
  if (Math.abs(m.normal[2]) > .5) return pon([cara + 94, cara - 94].sort((x, y) => Math.cos((y - F) * RAD) - Math.cos((x - F) * RAD))[1], 9, tam === 'amplio' ? 4.6 : corto ? 2.6 : 3.4, 32); // puerta o ventana: de perfil y desde atrás del carro, que delante está el espejo
  const hacia = m.punto[0] < -.6 ? F + 180 : F, falta = ((hacia - cara + 540) % 360 + 360) % 360 - 180; return pon(cara + Math.sign(falta) * Math.min(32, Math.abs(falta)), 20, tam === 'amplio' ? 5.2 : 4, corto ? 26 : 34); // él detrás del carro y la cámara al otro lado, por encima de la chapa
}
/** Sitio junto al carro: detrás de él si lo que toca queda arriba (así mira al público), del lado de la cámara si es la puerta. */
function junto(m, v, c) { const k = tallaCarro(c), P = m.punto || 'cofre', atras = Math.cos(v.giro) >= 0 ? -1 : 1, lado = ['puerta', 'ventana', 'faro'].includes(P) ? -atras : atras, q = tocarCarro(P, { giro: v.giro, lado }); return { en: q.pie.map((x, i) => Number((v.en[i] + x * k).toFixed(3))), giro: q.giro }; }
const redondo = (v) => (typeof v === 'number' ? Number(v.toFixed(3)) : v);
/** Como JSON, pero los trozos de código van sin comillas. */
export const escribir = (v) => (v && v.__js ? v.__js : Array.isArray(v) ? `[${v.map(escribir).join(', ')}]` : v && typeof v === 'object' ? `{ ${Object.entries(v).filter(([, x]) => x !== undefined).map(([k, x]) => `${/^[A-Za-z_$][\w$]*$/.test(k) ? k : `'${k}'`}: ${escribir(x)}`).join(', ')} }` : JSON.stringify(redondo(v)));

/** Rectángulo de un mueble en el suelo, con holgura. */
const pisa = ([x, z], m, holgura) => { const g = m.giro, a = (x - m.x) * Math.cos(g) - (z - m.z) * Math.sin(g), b = (x - m.x) * Math.sin(g) + (z - m.z) * Math.cos(g); return Math.abs(a) < m.w / 2 + holgura && Math.abs(b) < m.d / 2 + holgura; };
const chocaMueble = (p, holgura = .25, cuales = Object.keys(MUEBLES)) => cuales.find((k) => !MUEBLES[k].libre && pisa(p, MUEBLES[k], holgura));
const cortaMueble = (a, b, holgura, cuales) => { const n = Math.ceil(dist(a, b) / .08); for (let i = 1; i < n; i += 1) { const m = chocaMueble([a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n], holgura, cuales); if (m) return m; } return null; };
const dentro = ([x, z], k, m = .3) => { const [a, b, c, d] = CUARTOS[k]; return x > a + m && x < c - m && z > b + m && z < d - m; };

/** Camino entre dos lugares, cada uno un sitio con nombre o un punto [x, z] de la casa. */
function camino(de, a) {
  const nombre = (q) => (typeof q === 'string' ? q : cuartoEn(...q)), pto = (q) => Array.isArray(q);
  if (pto(de) && pto(a) && !cortaMueble(de, a, .2) && nombre(de) === nombre(a)) return { de, por: [], a, puertas: [] };
  if (!nombre(de) || !nombre(a)) throw new Error('el camino sale de la casa: usa «calle», «porche» o «patio»');
  const r = ruta(nombre(de), nombre(a)); let l = [r.de, ...r.por, r.a];
  if (pto(de)) l = [de, ...l]; if (pto(a)) l = [...l, a];
  for (let i = 1; i < l.length - 1;) if (dist(l[i], l[i - 1]) < .3 || (cuartoEn(...l[i - 1]) === cuartoEn(...l[i + 1]) && !cortaMueble(l[i - 1], l[i + 1], .22))) l.splice(i, 1); else i += 1; // sin rodeos
  l = l.flatMap((q, i) => { // las esquinas cerradas se redondean: así no cruza las piernas al girar
    if (!i || i === l.length - 1) return [q]; const A = l[i - 1], B = l[i + 1], g = Math.abs(((Math.atan2(B[0] - q[0], B[1] - q[1]) - Math.atan2(q[0] - A[0], q[1] - A[1])) * 180 / Math.PI + 540) % 360 - 180); if (g < 35) return [q];
    const hacia1 = (P) => { const k = Math.min(.4, .5 / dist(P, q)); return [q[0] + (P[0] - q[0]) * k, q[1] + (P[1] - q[1]) * k].map((x) => Number(x.toFixed(2))); }, [a1, b1] = [hacia1(A), hacia1(B)]; return cortaMueble(a1, b1, .15) || cuartoEn(...a1) !== cuartoEn(...b1) ? [q] : [a1, b1];
  });
  return { de: l[0], por: l.slice(1, -1), a: l.at(-1), puertas: r.puertas, ...(!pto(a) && r.giro1 !== undefined && { giro1: r.giro1 }) };
}

/** Punto fijo del cuarto desde donde mirar a quien camina: despejado, de cara a él y ni encima ni lejos. */
function puestoDeCamara(c, cuarto) {
  const l = [c.de, ...c.por, c.a], tramos = l.slice(1).flatMap((b, i) => [0, .5, 1].map((k) => [l[i][0] + (b[0] - l[i][0]) * k, l[i][1] + (b[1] - l[i][1]) * k])), ruta1 = tramos.filter((x) => dentro(x, cuarto, -.1)); if (!ruta1.length) return null;
  const [x0, z0, x1, z1] = CUARTOS[cuarto], altos = ALTOS.filter((k) => MUEBLES[k].cuarto === cuarto); let mejor = null;
  for (let x = x0 + .3; x < x1 - .25; x += .3) for (let z = z0 + .3; z < z1 - .25; z += .3) {
    const p = [x, z]; if (chocaMueble(p, .15, altos)) continue; const d = ruta1.map((q) => dist(p, q)), min = Math.min(...d); if (min < 1.1) continue;
    const g = hacia(c.por.at(-1) || c.de, c.a), v = hacia(c.a, p), fin = dist(p, c.a), tapan = ruta1.filter((q) => cortaMueble(q, p, .15, altos)).length;
    const nota = Math.abs(fin - 2.4) + tapan * 1.5 + (1 - Math.cos(v - g - .6)) * .9 + (Math.max(...d) > 5 ? .5 : 0); if (!mejor || nota < mejor.nota) mejor = { nota, p, fin };
  }
  return mejor && { pos: mejor.p, fov: Math.round(Math.max(36, Math.min(62, 2 * Math.atan(1.12 / mejor.fin) / RAD))) };
}

const GENTE_DICHA = /^(hombres?|mujer(es)?|señor(a|es|as)?|hij[oa]s?|niñ[oa]s?|abuel[oa]s?|madre|padre|mamá|papá|espos[oa]|vecin[oa]s?|herman[oa]s?|amig[oa]s?|médic[oa]s?|doctor(a|es)?|policías?|ladr(ón|ones)|estafador(a|es)?|vendedor(a|es)?|comerciantes?|client(a|es?)|jef[ae]s?|abogad[oa]s?|jue(z|za|ces)|emplead[oa]s?|cajer[oa]|soldados?|rey|reina|emperador)$/;
/** La historia manda: cada plano dice qué debe entender quien mira y con qué se ve; y lo que nombra la voz no se despacha con una excusa. */
function contar(o, { voz, F, historia, nombres, reparto, mal, avisa }) {
  o.planos.forEach((p, i) => {
    const con = lista(p.con), h = historia[i], hay = h ? [...h.objetos, ...Object.keys(h.personas)] : [];
    if (typeof p.cuenta !== 'string' || p.cuenta.trim().split(/\s+/).length < 4) mal(`plano ${i + 1}: falta "cuenta": qué debe entender aquí quien mira sin sonido (una frase, no lo que se ve)`);
    if (!con.length) mal(`plano ${i + 1}: falta "con": qué personas o cosas lo enseñan. Si no existe la que hace falta, créala en "cosas" (billete tarjeta placa carpeta hoja frasco llevan tu texto) o constrúyela; no la cambies por lo que ya hay`);
    for (const n of con) if (!nombres.includes(n) && !/^casa\./.test(n)) mal(`plano ${i + 1}: "con" nombra «${n}», que no está en reparto ni cosas`); else if (h && !hay.includes(n) && !/^casa\./.test(n)) mal(`plano ${i + 1}: lo cuenta «${n}», pero no sale en el plano: ponlo delante de la cámara`);
  });
  const igual = (a, b) => lista(a?.con).length && [...lista(a.con)].sort().join() === [...lista(b?.con)].sort().join(), cosasDe = (p) => lista(p.con).filter((n) => !reparto[n]);
  o.planos.forEach((p, i) => { if (i > 1 && igual(p, o.planos[i - 1]) && igual(p, o.planos[i - 2])) avisa(`planos ${i - 1} a ${i + 1}: los tres cuentan con lo mismo (${lista(p.con).join(', ')}); ¿qué hay de nuevo para quien mira?`); });
  { // el escenario también cuenta: fondos lisos y un solo cuarto dejan la historia sin lugar
    const L = o.lugares || {}, usa = new Set(), lisos = new Set(); for (const p of o.planos) for (const x of [p, p.partida]) if (x?.lugar && L[x.lugar]) { usa.add(x.lugar); if (!L[x.lugar].base && !lista(L[x.lugar].js).length && typeof L[x.lugar].fondo !== 'object') lisos.add(x.lugar); } else if (x?.cuarto) usa.add(x.cuarto);
    for (const n of lisos) mal(`lugar «${n}»: es solo un color. Usa uno listo (${Object.keys(LISTOS).join(' ')}) o construye el lugar del que habla la frase ("js": ["crearGuarida()"])`);
    if (o.planos.length > 7 && usa.size < 3) avisa(`${o.planos.length} planos y solo ${usa.size} lugar(es): ¿de qué lugares habla el guion?`);
  }
  if (o.planos.length > 5 && o.planos.filter((p) => cosasDe(p).length).length < o.planos.length / 3) avisa('casi todo se cuenta con caras: menos de un tercio de los planos enseña un objeto que explique la frase');
  const nombra = o.nombra || {}, figurado = []; for (const [k, v] of Object.entries(nombra)) { if (!String(v).startsWith('-')) { for (const n of lista(v)) if (!nombres.includes(n) && !/^casa\./.test(n)) mal(`nombra «${k}»: «${n}» no está en reparto ni cosas`); continue; }
    if (GENTE_DICHA.test(k.toLowerCase())) mal(`nombra «${k}»: de quien se habla hay que verlo, aunque solo llame por teléfono ("partida" enseña a los dos)`); else if (!/^-figurado\b/.test(v)) mal(`nombra «${k}»: «${v}» no vale. Di qué lo enseña; solo si es una forma de hablar, "-figurado: por qué"`); else figurado.push(k); }
  if (figurado.length > 2) mal(`nombra: ${figurado.length} palabras «figuradas» (${figurado.join(', ')}); como mucho 2`);
  if (voz && F) { const dichas = new Set(voz.lines.flatMap((l) => l.words).map((w) => limpia(w[0]))), sabidas = new Set(Object.keys(nombra).map(limpia)); for (const w of dichas) if (GENTE_DICHA.test(w) && !sabidas.has(w)) mal(`la voz habla de «${w}» y "nombra" no dice quién es en "reparto"`); }
}

/**
 * Dos en un cuadro vertical: a los lados solo cabe medio metro, así que no se retrocede hasta que quepan (quedaban diminutos): la cámara gira y los pone uno más cerca que otro.
 * abre: metros de cada uno al centro. Devuelve la distancia, los giros que sirven y si aun así están demasiado separados.
 */
export function encuadreDeDos(abre, tam, juegan = false) {
  if (juegan) { const g = 58; return { d: Number(Math.max(5.4, (abre * Math.cos(g * RAD) + .72) / (.268 * .5625) + abre * Math.sin(g * RAD) * .5).toFixed(2)), giros: [g, g + 6, g - 6], lejos: false }; } // una jugada se ve entera: los dos y el vuelo
  const base = { detalle: 1.9, primer: 2.5, medio: 3.5, amplio: 5.4 }[tam], tope = { detalle: 2.4, primer: 3.1, medio: 4.2, amplio: 6.2 }[tam], medio = .268 * .5625, hombro = .27;
  const giro = (d) => Math.acos(Math.min(1, Math.max(.05, d * medio - hombro) / Math.max(.05, abre))) / RAD; let d = base; while (d < tope - .05 && giro(d) > 40) d += .1;
  const g = Math.min(64, giro(d)); return { d: Number(Math.max(d, abre * Math.sin(g * RAD) + 1.7).toFixed(2)), giros: [Math.max(32, g + 3), Math.max(40, g + 12), Math.max(26, g - 5)], lejos: giro(d) > 70 };
}

/** Cómo vive el cuerpo mientras escucha, según lo que siente: [cuánto se inclina, cuánto baja la cabeza, cuánto la ladea]. */
const ANIMO = { triste: [.07, .10, .05], decepcion: [.06, .10, .06], cansado: [.08, .10, .04], llanto: [.08, .10, .03], verguenza: [.05, .12, .07], preocupado: [.06, .05, .05], miedo: [-.05, 0, .03], susto: [-.07, -.03, .02], sorpresa: [-.06, -.03, .03], asco: [-.07, .02, .08], enojo: [.09, .04, 0], determinado: [.07, .03, 0], malvado: [.08, .06, .05], duda: [-.03, .02, .11], picaro: [.05, .03, .09], feliz: [.04, -.03, .06], risa: [-.06, -.06, .05], orgulloso: [-.05, -.05, .02], alivio: [-.04, -.05, .04], esperanza: [.05, -.05, .05], tierno: [.05, .02, .09] };
/** Gesto que nace de lo que siente o de que está hablando. Cada uno sale dos veces como mucho en todo el video. */
const GESTO_DE = { habla: ['explicar', 'ofrecer'], preocupado: ['pensar', 'limpiarse la frente'], duda: ['pensar'], susto: ['manos a la cabeza'], enojo: ['brazos cruzados'], orgulloso: ['brazos cruzados'], feliz: ['asentir'], alivio: ['asentir'], determinado: ['asentir'], asco: ['rechazar'], cansado: ['limpiarse la frente'], decepcion: ['negar'] };
/**
 * Nadie se queda como estatua, pero tampoco se balancea: quien no tiene orden mira a quien habla o a lo que lleva en la mano, hace a lo sumo un gesto que nace de lo que siente
 * y después solo cambia despacio de postura, cada uno a su ritmo.
 */
function darVida(personas, { dur, i, puntos, gestos, cuentaGestos }) {
  const habla = personas.find((x) => x.habla);
  personas.forEach((x, n) => {
    const { vivo } = x; delete x.vivo; if (x.juega || x.camina || x.seSienta || x.acostado) return;
    const otro = habla && habla !== x ? habla : personas.find((q) => q !== x && q !== undefined); if (x.ve === undefined && otro && !x.toca && dist(puntos.get(x.quien).en, puntos.get(otro.quien).en) > .5) x.ve = otro.quien;
    if (dur < 1.2) return; const sentado = Boolean(x.sitio || x.asiento), quien = [...x.quien].reduce((s, c) => s + c.charCodeAt(0), 0), luego = x.luego || [];
    if (vivo && !x.tiene && !x.toca && dur > 2) { // un gesto con motivo, y solo si no se le pidió otra cosa
      const g = [...(x.habla ? GESTO_DE.habla : []), ...(GESTO_DE[x.cara] || [])].find((q) => (!gestos || gestos.includes(q)) && (cuentaGestos.get(q) || 0) < 2); if (g && (x.habla || (i + n) % 2 === 0)) { cuentaGestos.set(g, (cuentaGestos.get(g) || 0) + 1); x.luego = [{ t: x.habla ? .35 : .7, gesto: g }]; return; }
    }
    if (luego.some((q) => q.gesto)) return;
    const [a0, b, c] = ANIMO[x.cara] || [.05, .03, .05], a = Math.sign(a0) * (sentado ? .05 : Math.max(.11, Math.abs(a0) * 1.5)), lado = (quien + i) % 2 ? 1 : -1; let t = (luego.at(-1)?.t ?? 0); if (typeof t !== 'number') return; t += .25 + (quien % 5) * .09; const vida = [];
    for (let k = 0; t < dur - .5; k += 1, t += 1.35 + ((quien + k * 3) % 4) * .1) vida.push({ t: Number(t.toFixed(2)), d: .95, ...(k % 2 ? { inclina: Number((-a * .45).toFixed(3)), cabeza: [0, 0, 0] } : { inclina: Number(a.toFixed(3)), cabeza: [b, 0, c * lado] }), ...(sentado ? { lado: (k % 2 ? -.09 : .10) * lado } : { peso: (k % 2 ? -.9 : .9) * lado }) });
    if (vida.length) x.luego = [...luego, ...vida];
  });
}

/** Los lugares del video, con lo que ponen los listos: basta nombrar uno en un plano, o { "listo": "consultorio", "js": ["crearLoMio()"] } para meter dentro lo propio. */
function conListos(o, conCasa, errores) {
  const l = {}; for (const [n, q] of Object.entries(o.lugares || {})) l[n] = typeof q === 'string' ? { listo: q } : q;
  for (const p of o.planos || []) for (const x of [p, p.partida]) if (x?.lugar && !l[x.lugar] && LISTOS[x.lugar] && !(conCasa && ['calle', 'porche', 'patio'].includes(x.lugar))) l[x.lugar] = { listo: x.lugar };
  for (const [n, q] of Object.entries(l)) {
    for (const k of Object.keys(q)) if (!LUGAR.includes(k)) errores.push(`lugar «${n}»: no entiendo "${k}". Lleva: ${LUGAR.join(' ')}`);
    if (!q.listo) continue; const b = LISTOS[q.listo]; if (!b) { errores.push(`lugar «${n}»: no hay listo «${q.listo}». Hay: ${Object.keys(LISTOS).join(' ')}`); continue; }
    l[n] = { ...q, base: b, fondo: q.fondo || b.fondo, luz: q.luz || b.luz, suelo: q.suelo || b.suelo, sitios: { ...b.sitios, ...q.sitios } };
  }
  return l;
}

/** Una orden que el programa no esperaba se dice como las demás, con su plano, y no tapa el resto de errores. */
const compilar1De = (compilar, errores) => (p, i, mitad = '') => { const antes = errores.length; try { compilar(p, i, mitad); } catch (e) { if (errores.length === antes) errores.push(`plano ${i + 1}${mitad}: algo de este plano no tiene la forma esperada (${e.message}); compáralo con el ejemplo de ORDENES.md`); } };

/** Convierte las órdenes. Devuelve { escenas, historia, errores, avisos }: todos los errores de una vez. */
export function montar(ordenes, { voz = null, previo = '', gestos = null, pulidas = [], catalogo = [], id = '', fotos = {}, cine = false, astros = true, subtitulos = false, ocupados = null, conductor = true } = {}) {
  const errores = [], avisos = [], conCasa = Boolean(ordenes.casa), reparto = ordenes.reparto || {}, cosas = ordenes.cosas || {}, animales = Object.fromEntries(Object.entries(reparto).filter(([, f]) => f?.animal)), reusa = new Set(), traidas = new Map(), lugares = conListos(ordenes, conCasa, errores), o = { ...ordenes, lugares }, partes = new Map(); // partes: de qué parte de la voz son las palabras de un plano, aunque su corte se corra
  const propias = [...new Set(lista(ordenes.importa).filter((x) => /['"]\.\.\/\.\.\/utileria\//.test(x)).flatMap((x) => (/\{([^}]*)\}/.exec(x)?.[1] || '').split(',').map((q) => q.trim().split(/\s+as\s+/).pop()).filter(Boolean)))].filter((n) => !pulidas.includes(n));
  const esRapida = (codigo) => propias.some((n) => new RegExp(`\\b${n}\\s*\\(`).test(codigo || '')), horasDe = new Map();
  const nombres = [...Object.keys(reparto), ...Object.keys(cosas)];
  /** Código que construye una pieza del catálogo: anota qué importar y qué copiar al video. */
  const traer = (q, quien) => {
    const { ficha, error } = buscarPieza(q.pieza, catalogo); if (!ficha) { errores.push(`${quien}: ${error}`); return 'null'; }
    const [video, ...resto] = ficha.pieza.split('/'), archivo = resto.join('/'), alias = `pz_${video}_${ficha.nombre}`.replace(/\W/g, '_'), arg = new RegExp(`^${ficha.nombre}\\((.*?)\\)(\\.\\w+)?$`).exec(ficha.llamada)?.[1] || '';
    if (video !== 'piezas_directo' && video !== id) reusa.add(ficha.pieza);
    traidas.set(alias, `import { ${ficha.nombre} as ${alias} } from '${video === 'piezas_directo' ? `../../../piezas_directo/utileria/${archivo}` : video === id ? `../../utileria/${archivo}` : `../../utileria/_reuso/${video}/utileria/${archivo}`}';`); return `${alias}(${q.opciones ? escribir(q.opciones) : arg})`;
  };
  for (const [n, c] of Object.entries(cosas)) { const tipo = typeof c === 'string' ? c : c.objeto; if (c?.pieza) c.codigo = traer(c, `cosas.${n}`); else if (tipo && !['pelota', 'bate', 'carro'].includes(tipo) && !hayObjeto(tipo)) errores.push(`cosas.${n}: no hay objeto «${tipo}». Hay: carro pelota bate ${OBJETOS.todos.join(' ')}. Si es una pieza del catálogo: { "pieza": "crear…" }`); if (tipo === 'bate' && c.para && (!reparto[c.para] || animales[c.para])) errores.push(`cosas.${n}: "para" es la persona que batea`); }
  const delMotor = ocupados?.motor || new Set(), v1 = (n) => (delMotor.has(n) ? `ELENCO.${n}` : n), propio = (codigo) => (delMotor.size && typeof codigo === 'string' ? conElenco(codigo, delMotor) : codigo); // un nombre que ya usa el motor no se declara: vive en ELENCO
  for (const n of ocupados?.codigo || []) if (delMotor.has(n) || !new RegExp(`\\blet\\b[^;\\n]*(?<![\\w$])${n}(?![\\w$])`).test(lista(ordenes.codigo).join('\n'))) errores.push(`«${n}» está en "cosas" o "reparto" y otra vez en "codigo": quítalo de "codigo", ya existe con ese nombre`);
  for (const n of [...nombres, ...Object.keys(lugares)]) if (!/^[a-zñáéíóú][\wñáéíóú]*$/i.test(n) || (ocupados ? ['casa', 'at', 'add', 't', 'u'] : ['casa', 'pz', 'd2', 'w', 'm', 'cara', 'gente', 'persona', 'pieza', 'mundo', 'cam', 'dos']).includes(n)) errores.push(`«${n}» no sirve como nombre: una palabra, sin espacios, que no use el motor`);
  for (const [n, f] of Object.entries(animales)) { if (![...PELUDOS, ...INSECTOS].includes(f.animal)) errores.push(`reparto.${n}: no hay animal «${f.animal}». Hay: ${[...PELUDOS, ...INSECTOS].join(' ')}`); }
  for (const [n, f] of Object.entries(reparto)) if (!animales[n]) { const base = lista(f)[0]; if (typeof base === 'string' && !FICHAS[base]) errores.push(`reparto.${n}: no existe «${base}». Hay: ${Object.keys(FICHAS).join(' ')}`); else if (typeof base === 'object' && base.base && !CUERPOS[base.base] && !FICHAS[base.base]) errores.push(`reparto.${n}: base «${base.base}» no existe. Hay: ${Object.keys(CUERPOS).join(' ')}`); }
  if (!Array.isArray(o.planos) || !o.planos.length) return { errores: [...errores, 'faltan los "planos"'], avisos };
  if (Array.isArray(o.planos)) o.planos.forEach((p, i) => partes.set(i, lista(p.en)[0]));
  if (cine && voz) try {
    const { ens, movidos, cortos } = acomodarCortes(o.planos, voz, o.nombra); o.planos = o.planos.map((p, i) => (movidos.includes(i) ? { ...p, en: ens[i] } : p));
    if (movidos.length) avisos.push(`cortes: ${movidos.length} plano(s) empiezan en la palabra de al lado para que ninguno dure un parpadeo (${movidos.map((i) => i + 1).join(', ')}); no hay que hacer nada`);
    for (const i of cortos) avisos.push(`plano ${i + 1}: dura menos de 1 s y no hay sitio para alargarlo: únelo con el anterior o el siguiente`);
  } catch { /* una palabra mal escrita la explica filas(), justo debajo */ }
  const F = (() => { try { return filas({ planos: o.planos }, voz); } catch (e) { errores.push(e.message.replace('historia.json', 'planos.json')); return null; } })();
  const donde = new Map(); // dónde quedó cada persona, por lugar: { lugar, sitio|en, giro, cara, ropa }
  if (o.foto !== undefined && !fotos[o.foto]) errores.push(`foto «${o.foto}» no existe. Hay: ${Object.keys(fotos).join(' ') || 'ninguna: este video se creó antes de las fotografías'}`);
  const pones = new Map(), luzDe = new Map(), estadoCasa = {}, dondeCosas = new Map(); let lugar = null, hora = 'dia', luz = 'manana', azAntes = null, tamAntes = '', elegida = o.foto; const usados = [], soles = new Map(), cielos = new Map(), movidas = [], vistos = []; let cuadro = null;
  const dueno = new Map(); // quién tiene cada cosa ahora
  const planos = [], historia = [], cuentaGestos = new Map();

  const compilar = (p, i, mitad = '') => {
    const mal = (que) => errores.push(`plano ${i + 1}${mitad}: ${que}`), avisa2 = (que) => avisos.push(`plano ${i + 1}: ${que}`), ini = F?.[i].ini, dur = F && ini !== null ? Math.max(.8, F[i].fin - ini) : 2.5, parte = partes.get(i);
    const uno = (v, valen, que) => { if (v !== undefined && !valen.includes(v)) { mal(`${que} «${v}» no existe. Hay: ${valen.join(' ')}`); return false; } return true; };
    for (const k of Object.keys(p)) if (!CLAVES.plano.includes(k) && !(mitad && k === 'principal')) mal(`no entiendo "${k}". Un plano lleva: ${CLAVES.plano.join(' ')}`);
    const tiempo = (v, real = false) => { // segundos del plano, o la palabra en que ocurre
      if (v === undefined || typeof v === 'number') return v; const [q, w, vez = 1] = Array.isArray(v) ? v : [parte, v], k = limpia(w);
      if (voz && !(voz.lines[q - 1]?.words.filter((x) => limpia(x[0]) === k)[vez - 1])) mal(`la voz no dice «${w}» en la parte ${q}`);
      const dicho = `at(${q}, '${k}'${vez > 1 ? `, ${vez}` : ''}) - (t - u)`; return js(real || !lenta ? dicho : `aLento(${dicho}, L)`); // en cámara lenta la palabra sigue mandando
    };
    let lenta = null; if (p.lenta !== undefined) { // "cae" | ["cae", "suelo"] | true | { t, hasta, k }
      const x = p.lenta, l = x === true ? { t: 0 } : typeof x === 'object' && !Array.isArray(x) ? x : { t: lista(x)[0], hasta: lista(x)[1] };
      if (!cine) mal('este video se creó antes de la cámara lenta: quita "lenta"'); else if (mitad || p.partida) mal('"lenta" no va con pantalla partida');
      else if (l.k !== undefined && !(l.k >= .1 && l.k < 1)) mal('"lenta": k es la velocidad, de 0.1 a 0.9 (0.3 si falta)');
      else if (Object.values(p.gente || {}).some((q) => q.habla)) mal('"lenta" con alguien que habla: la boca iría a otro ritmo que la voz. Quita "habla" o pon la cámara lenta en otro plano');
      else lenta = { t: tiempo(l.t ?? 0, true), ...(l.hasta !== undefined && { hasta: tiempo(l.hasta, true) }), ...(l.k && { k: l.k }) };
    }
    const antes = lugar, mudos = errores.length; lugar = p.cuarto || p.lugar || lugar; const enCasa = conCasa && !(lugares[lugar] && !p.cuarto) && Boolean(CUARTOS[lugar] || ['calle', 'porche', 'patio'].includes(lugar));
    if (!lugar) mal('falta "cuarto" (de la casa) o "lugar" (de "lugares")'); else if (!enCasa && !lugares[lugar]) mal(`no hay lugar «${lugar}». Hay: ${[...(conCasa ? Object.keys(CUARTOS) : []), ...new Set([...Object.keys(lugares), ...Object.keys(LISTOS)])].join(' ')}`);
    hora = p.hora || hora; uno(hora, ['dia', 'atardecer', 'noche'], 'hora'); luz = p.luz || (!p.hora && luzDe.get(lugar)) || (!enCasa && !p.hora && lugares[lugar]?.luz) || { dia: 'manana', atardecer: 'atardecer', noche: 'noche' }[hora]; luzDe.set(lugar, luz); /* cada lugar guarda su luz */ uno(luz, LUCES, 'luz');
    if (p.foto !== undefined) { if (!Object.keys(fotos).length) mal('este video se creó antes de las fotografías: quita "foto"'); else if (uno(p.foto, Object.keys(fotos), 'foto')) elegida = p.foto; }
    const nombreFoto = Object.keys(fotos).length && (elegida || (enCasa ? 'hogar' : FOTO_DE[lugares[lugar]?.listo || lugar]));
    if (!enCasa && lugar) { if (!horasDe.has(lugar)) horasDe.set(lugar, []); if (!horasDe.get(lugar).includes(hora)) horasDe.get(lugar).push(hora); }
    for (const [k, v] of Object.entries(p.casa || {})) if (uno(k, ABRE, 'de la casa,')) estadoCasa[k] = Array.isArray(v) || typeof v === 'object' ? v : k !== 'cobija' && k !== 'cobija2' && (estadoCasa[k] || 0) !== v ? [Array.isArray(estadoCasa[k]) ? estadoCasa[k][1] : estadoCasa[k] || 0, v] : v;
    const cambian = Object.keys(p.casa || {}), estado = { ...estadoCasa };

    /* ---------- personas: las que ya estaban en el lugar siguen ahí aunque no se nombren */
    const G = { ...(p.gente || {}) }; for (const [n, d] of donde) if (d.lugar === lugar && antes === lugar && !(n in G)) G[n] = {};
    for (const n of lista(p.salen)) { delete G[n]; donde.delete(n); }
    const a0 = lista(p.a), bichos = [], personas = [], tabla = {}, puntos = new Map(), cambia = { ...(p.cambia || {}) };
    const mirarA = (x, q) => { if (x === undefined || x === 'camara' || Array.isArray(x)) return x; if (x === null) return x; if (!nombres.includes(x) && !/^casa\./.test(x)) mal(`${q} mira a «${x}», que no está en reparto ni cosas`); return x; };
    const enQueSitio = (c) => { const q = p.cosas?.[c] || {}, v = dondeCosas.get(c)?.lugar === lugar ? dondeCosas.get(c).v : {}, e = q.rueda?.[0] || q.en || v.en; return e && { en: e.length === 3 ? [e[0], e[2]] : e, giro: q.rueda ? rumboDe(q) : q.giro !== undefined ? q.giro * RAD : v.giro || 0 }; };
    const orden = Object.entries(G).sort(([, a], [, b]) => Boolean(a.junto) - Boolean(b.junto));
    for (const [n, q] of orden) {
      if (!reparto[n]) { mal(`«${n}» no está en "reparto"`); continue; }
      const animal = animales[n]?.animal, claves = CLAVES[animal ? 'animal' : 'persona']; for (const k of Object.keys(q)) if (!claves.includes(k)) mal(`${n}: no entiendo "${k}". ${animal ? 'Un animal' : 'Una persona'} lleva: ${claves.join(' ')}`);
      const d = donde.get(n), aqui = d?.lugar === lugar ? d : null, r = { quien: n }; let en = null, giro, asiento, base = null; // base: el sitio con nombre
      const situar = (x) => { // sitio con nombre o punto
        if (Array.isArray(x)) { en = x; if (enCasa) { const m = chocaMueble(x, .12); if (m) mal(`${n} queda dentro de «${m}»`); else if (!cuartoEn(...x) && CUARTOS[lugar]) mal(`${n}: [${x}] cae fuera de la casa`); } return; }
        if (!enCasa) { const s = lugares[lugar]?.sitios?.[x]; if (!s) mal(`${n}: en «${lugar}» no hay sitio «${x}». ${lugares[lugar]?.sitios ? `Hay: ${Object.keys(lugares[lugar].sitios).join(' ')}, o` : 'Usa'} [x, z]`); else { en = [s[0], s[1]]; giro = s[2]; asiento = s[3]; } return; }
        if (animal && USOS[x] && USOS[x].tipo !== 'pararse') { mal(`${n}: un animal no usa el sitio «${x}»; dale "sobre": "${USOS[x].mueble || x}", un cuarto o [x, z]`); return; }
        if (USOS[x]) { base = x; const s = sitio(x); en = s.tipo === 'acostarse' ? [s.en[0] - Math.sin(s.giro) * .8, s.en[1] - Math.cos(s.giro) * .8] : s.en; giro = s.giro; if (CUARTOS[lugar] && cuartoEn(...sitio(x).en) !== lugar) mal(`${n}: «${x}» está en ${cuartoEn(...s.en)}, no en ${lugar}`); } else if (NODOS[x]) en = NODOS[x]; else mal(`${n}: no hay sitio «${x}». Hay: ${Object.keys(USOS).join(' ')}`);
      };
      if (q.camina !== undefined) {
        const [de, a] = typeof q.camina === 'string' ? (q.camina.includes('>') ? q.camina.split('>').map((x) => x.trim()) : [null, q.camina]) : Array.isArray(q.camina[0]) || typeof q.camina[0] === 'string' ? q.camina : [null, q.camina];
        const sale = de || aqui?.sitio || aqui?.en; if (!sale) { mal(`${n} camina, pero no se sabe desde dónde: "camina": "porche>sofa"`); continue; }
        try {
          if (enCasa) { for (const x of [sale, a]) if (typeof x === 'string' && !USOS[x] && !NODOS[x] && !CUARTOS[x]) throw new Error(`no hay sitio «${x}». Hay: ${[...Object.keys(CUARTOS), 'calle', 'porche', 'patio', ...Object.keys(USOS)].join(' ')}`); } else if (![sale, a].every((x) => Array.isArray(x) || lugares[lugar]?.sitios?.[x])) throw new Error('fuera de la casa se camina entre puntos: [[x, z], [x, z]]');
          const enPunto = (x) => (Array.isArray(x) ? x : lugares[lugar].sitios[x].slice(0, 2)), c = enCasa ? camino(sale, a) : { de: enPunto(sale), por: [], a: enPunto(a), puertas: [] }; for (const x of c.puertas) estado[x] = 1; if (typeof a === 'string' && /^silla\d|^escritorio$/.test(a)) estado[MUEBLES[a] ? a : 'sillaEstudio'] = estadoCasa[MUEBLES[a] ? a : 'sillaEstudio'] = 1;
          const largo = [c.de, ...c.por, c.a].reduce((s, x, k, l) => s + (k ? dist(l[k - 1], x) : 0), 0), quiere = { paseo: .95, normal: 1.35, prisa: 1.8, trote: 2.6, corre: 4 }[q.ritmo || 'normal'];
          if (voz && !animal && !q.llega && largo / quiere > dur + .4) avisos.push(`plano ${i + 1}: ${n} necesita ${(largo / quiere).toFixed(1)} s para ${largo.toFixed(1)} m y el plano dura ${dur.toFixed(1)}: acorta el camino («sala>sofa»), súbele el ritmo o empieza antes`);
          r.camina = { de: c.de, por: c.por, a: c.a, ritmo: q.ritmo || 'normal', ...(q.llega !== undefined && { t1: tiempo(q.llega) }), ...(c.giro1 !== undefined && Math.cos(c.giro1 - hacia(c.por.at(-1) || c.de, c.a)) > .5 && { giro1: c.giro1 }) }; /* un giro grande al llegar cruza las piernas: lo resuelve el corte */
          en = c.a; giro = c.giro1 ?? hacia(c.por.at(-1) || c.de, c.a); r.desde = c.de; if (enCasa && typeof a === 'string' && USOS[a]) base = a;
          r.sentara = base && USOS[base].tipo === 'sentarse'; cambia[n] ??= 'camina';
        } catch (e) { mal(`${n}: ${e.message}`); continue; }
      } else if (animal && (q.sobre || (q.en === undefined && !q.junto && aqui?.sobre))) {
        const s = q.sobre || aqui.sobre, m = MUEBLES[s]; if (!enCasa || !m) { mal(`${n} va sobre «${s}», que no es un mueble de la casa; fuera, "en": [x, y, z]`); continue; }
        const [x, z] = q.sobre ? aCasa(s, q.x ?? 0, q.z ?? 0) : aqui.en; en = [x, z]; giro = q.sobre ? m.giro : aqui.giro ?? m.giro; Object.assign(r, { sobre: s, x, z });
      } else if (q.maneja || (aqui?.maneja && !['en', 'junto', 'camina', 'mano', 'sobre'].some((k) => q[k] !== undefined) && q.maneja !== null && enQueSitio(aqui.maneja))) {
        const c = q.maneja || aqui.maneja; if (!conductor) mal('este video se creó antes de "maneja", "mano", "bebe" y "rueda": quítalos'); if (!esCarro(cosas[c])) { mal(`${n} maneja «${c}», que no es un carro: en "cosas", { "objeto": "carro", "opciones": { "color": "#27508c" } }`); continue; }
        const v = enQueSitio(c); if (!v) { mal(`${n} maneja «${c}», que no está en este plano: dale "en" o "rueda"`); continue; } for (const k of ['gesto', 'tiene', 'mano', 'bebe']) if (q[k]) mal(`${n} va con las dos manos al volante: quita "${k}"`); en = v.en; giro = v.giro + Math.PI / 2; r.maneja = c;
      } else if (q.mano && q.en === undefined && !q.junto && esCarro(cosas[lista(q.mano)[0].a])) {
        const m = lista(q.mano)[0], v = enQueSitio(m.a); if (!v) { mal(`${n} toca «${m.a}», que no está en este plano`); continue; } if (!PUNTOS_CARRO[m.punto || 'cofre']) { mal(`en un carro no hay «${m.punto}». Hay: ${Object.keys(PUNTOS_CARRO).join(' ')}`); continue; }
        ({ en, giro } = junto(m, v, cosas[m.a]));
      } else if (q.junto) {
        const v = puntos.get(q.junto); if (!v) { mal(`${n} va junto a «${q.junto}», que no está en este plano`); continue; }
        const g0 = v.giro ?? 0, libre = [0, 35, -35, 65, -65, 90, -90, 120, -120, 150, 180].map((g) => { const a = g0 + g * RAD; return [v.en[0] + Math.sin(a) * .95, v.en[1] + Math.cos(a) * .95]; }).find((x) => (!enCasa || !CUARTOS[lugar] || (dentro(x, lugar) && !chocaMueble(x, .22))) && [...puntos.values()].every((y) => y === v || dist(x, y.en) > .6));
        if (!libre) { mal(`no cabe nadie junto a «${q.junto}»: dale a ${n} un sitio o un punto`); continue; } en = libre; giro = hacia(libre, v.en);
      } else if (q.en !== undefined) situar(q.en);
      else if (aqui) { if (aqui.sitio) situar(aqui.sitio); else { en = aqui.en; giro = aqui.giro; } } else { mal(`${n}: falta "en" (sitio o [x, z]), "junto" o "camina"`); continue; }
      if (!en) continue; if (q.giro !== undefined) giro = q.giro * RAD;
      if (q.mano) { if (!conductor) mal('este video se creó antes de "mano": quítalo'); if (r.camina) mal(`${n} camina: pon "mano" en el plano siguiente`); if (q.gesto) mal(`${n} tiene las manos ocupadas: quita "gesto"`);
        r.mano = lista(q.mano).map((m) => { for (const k of Object.keys(m)) if (!['a', 'punto', 'como', 't', 'hasta', 'lado', 'con'].includes(k)) mal(`${n}: "mano" no lleva "${k}": a punto como t hasta lado con`); if (!cosas[m.a]) mal(`${n} toca «${m.a}», que no está en "cosas"`); if (m.con && !cosas[m.con]) mal(`${n} usa «${m.con}», que no está en "cosas"`); uno(m.como, COMO, `${n}: mano, como`);
          const v = esCarro(cosas[m.a]) && !Array.isArray(m.punto) && enQueSitio(m.a), P = v && PUNTOS_CARRO[m.punto || 'cofre'], lado = P && ladoDelCarro(en, v); if (v && !P) mal(`en un carro no hay «${m.punto}». Hay: ${Object.keys(PUNTOS_CARRO).join(' ')}`);
          return { a: m.a, t: tiempo(m.t ?? .35), ...(m.hasta !== undefined && { hasta: tiempo(m.hasta) }), ...(m.como && { como: m.como }), ...(m.lado && { lado: m.lado }), ...(m.con && { con: m.con }), ...(P ? { punto: P.en.map((x, j) => (j === 2 ? x * lado : x)), normal: P.n.map((x, j) => (j === 2 ? x * lado : x)) } : m.punto && { punto: m.punto }) }; }); }
      if (q.bebe !== undefined) { if (!conductor) mal('este video se creó antes de "bebe": quítalo'); r.bebe = tiempo(typeof q.bebe === 'string' && !cosas[q.bebe] ? q.bebe : typeof q.bebe === 'number' ? q.bebe : .4); }
      puntos.set(n, { en, giro, r }); const uso = base && USOS[base];
      if (animal) { // sin manos ni ropa: sitio, camino, postura, gesto y mirada
        const tipo = PELUDOS.includes(animal) ? 'peludo' : 'insecto', previo2 = d?.animal || {}, anda1 = Boolean(r.camina), hace = q.hace || (anda1 || q.camina ? undefined : aqui ? previo2.hace : undefined), cara = q.cara || previo2.cara || 'neutro', alto = !r.sobre && Array.isArray(q.en) && q.en.length === 3 ? q.en[1] : q.en === undefined && !q.junto && !anda1 && !r.sobre ? aqui?.alto || 0 : 0;
        if (hace) uno(hace, HACEN[tipo], `${n}: hace`); uno(cara, SIENTEN, `${n}: cara`); if (anda1 && hace && hace !== 'vuela') mal(`${n} no puede estar «${hace}» mientras camina`);
        if (Array.isArray(q.en) && q.en.length === 3) { en = [q.en[0], q.en[2]]; puntos.get(n).en = en; }
        bichos.push(Object.assign(r, { cosa: n, animal, en: [en[0], alto, en[1]], cara, ...(hace && { hace, ...(aqui && q.hace && q.hace !== previo2.hace && { entra: true }) }), ...(q.habla && { habla: true }), ...(q.ve !== undefined && { ve: mirarA(q.ve, n) }), ...(q.t !== undefined && { t: tiempo(q.t) }), ...(q.poner && { poner: q.poner }) }));
        donde.set(n, { lugar, en, giro, alto, sobre: r.sobre, animal: { hace: hace === 'salta' ? undefined : hace, cara } }); continue;
      }
      if (!r.camina && !r.maneja) {
        if (uso) { r.sitio = base; if (uso.tipo === 'acostarse') { r.acostado = q.postura || 'arriba'; uno(r.acostado, ['arriba', 'abajo', 'lado'], 'postura'); } } else { r.en = en; const as = q.asiento ?? asiento ?? (q.en === undefined && !q.camina && !q.junto ? d?.asiento : undefined); if (as) r.asiento = as; }
        if (uso?.tipo === 'sentarse') { if (aqui?.sentara) r.seSienta = true; const s = uso.mueble; if (/^silla/.test(s) && !(s in (p.casa || {}))) estado[s] = estadoCasa[s] = aqui?.sentara ? 1 : .35; }
        if (uso?.tipo === 'pararse' && q.usa !== false) {
          if (AGUA[base]) { r.toca = 'agua'; estado[AGUA[base]] = 1; } else if (uso.agarra === 'olla') { r.toca = 'olla'; estado.hornilla = 1; } else if (cambian.includes(uso.agarra) || q.usa) { r.toca = uso.agarra; const v = lista(estado[uso.agarra]).at(-1) ?? 0, [v0] = lista(estado[uso.agarra]); if (v > .7 && v0 <= .7) r.suelta = Number((.25 + .9 * .45).toFixed(2)); else if (v0 > .7) { delete r.toca; } }
        }
      }
      const caraFin = q.cara || aqui?.cara || d?.cara || 'calma'; r.cara = caraFin; uno(caraFin, Object.keys(EMOCIONES), `${n}: cara`); if (q.habla) r.habla = true; if (q.ve !== undefined) r.ve = mirarA(q.ve, n); if (q.pose) r.pose = q.pose;
      const heredada = d?.tiene, suya = heredada && String(heredada).split(' ')[0], lleva0 = q.tiene === undefined ? ((d?.lugar !== lugar && /oreja/.test(heredada || '')) || (suya && dueno.get(suya) !== n) || Object.entries(p.gente || {}).some(([m, x]) => m !== n && String(x?.tiene || '').split(' ')[0] === suya) ? undefined : heredada) : q.tiene; /* al cambiar de lugar la llamada ya terminó, y una cosa solo la tiene uno */ if (lleva0) dueno.set(String(lleva0).split(' ')[0], n); if (lleva0) delete r.seSienta; if (lleva0 && !r.acostado) { const [c, ...mas] = String(lleva0).split(' '), lado = mas.find((x) => /^[ID]$/.test(x)), enseña = mas.includes('enseña') || a0.includes(c), oreja = mas.includes('oreja'); if (!cosas[c]) mal(`${n} tiene «${c}», que no está en "cosas"`); else { r.tiene = { cosa: c, ...(lado && { lado }), ...(enseña && { enseña }), ...(oreja && { oreja }) }; dondeCosas.delete(c); } }
      const luego = lista(q.luego).map((x) => ({ ...x, t: tiempo(x.t ?? .6) })); if (q.gesto) luego.unshift({ t: .3, gesto: q.gesto, ...(q.lado && { lado: q.lado }) });
      for (const x of luego) { if (x.cara) uno(x.cara, Object.keys(EMOCIONES), `${n}: cara`); if (x.gesto) { if (gestos) uno(x.gesto, gestos, `${n}: gesto`); cuentaGestos.set(x.gesto, (cuentaGestos.get(x.gesto) || 0) + 1); if (r.camina || r.seSienta) mal(`${n} no puede hacer «${x.gesto}» mientras ${r.camina ? 'camina' : 'se sienta'}: ponlo en el plano siguiente`); if (r.tiene && ['celebrar', 'encoger hombros', 'manos a la cabeza', 'brazos cruzados', 'aplaudir'].includes(x.gesto)) mal(`${n} tiene algo en la mano: «${x.gesto}» usa las dos`); } if (x.ve !== undefined) x.ve = mirarA(x.ve, n); if (typeof x.a === 'string') mirarA(x.a, n); }
      if (r.maneja) { r.en = en; delete r.tiene; } if (r.mano) { for (const m of r.mano) if (m.con) { dueno.set(m.con, n); dondeCosas.delete(m.con); } if (r.tiene) mal(`${n} tiene «${r.tiene.cosa}» en la mano: para usarlo sobre algo, "mano": { "con": "${r.tiene.cosa}" } y "tiene": null`); } if (r.bebe !== undefined && !r.tiene) mal(`${n} bebe, pero no tiene nada: "tiene": "taza"`);
      r.vivo = !r.maneja && !r.mano && r.bebe === undefined && !r.camina && !r.seSienta && !r.acostado && !luego.length; if (luego.length) r.luego = luego; personas.push(r);
      const ultima = [...luego].reverse().find((x) => x.cara)?.cara || caraFin;
      donde.set(n, { maneja: r.maneja, caido: aqui?.caido, entrena: aqui?.entrena, asiento: r.asiento, lugar, en, giro, sitio: base, cara: ultima, sentara: r.sentara, tiene: r.maneja ? undefined : lleva0 || undefined });
      const ropa = q.ropa || lista(reparto[n])[1]?.ropa || lista(reparto[n])[0]?.ropa || 'la suya';
      const dice = q.hace || (r.camina ? `camina ${typeof q.camina === 'string' ? q.camina : ''}`.trim() : r.maneja ? `maneja ${r.maneja}` : r.mano ? `${r.mano[0].como || 'toca'} ${r.mano[0].a}` : r.bebe !== undefined ? 'bebe' : r.toca ? `usa ${r.toca}` : r.tiene ? `sostiene ${r.tiene.cosa}` : luego.find((x) => x.gesto)?.gesto || `está ${uso?.tipo === 'sentarse' ? 'sentada' : uso?.tipo === 'acostarse' ? 'acostada' : 'de pie'} (${caraFin})`);
      if (q.visible !== false) tabla[n] = { ropa, donde: r.maneja ? `al volante de ${r.maneja}` : base || (q.junto ? `junto a ${q.junto}` : `[${en.map((x) => x.toFixed(1))}]`), hace: dice, ...(luego.find((x) => x.gesto) && { gesto: luego.find((x) => x.gesto).gesto }) };
    }
    // sin giro dicho: hacia la otra persona; si está sola, hacia donde quede la cámara
    for (const [n, x] of puntos) { x.solo = false; if (x.giro === undefined) { const v = [...puntos].find(([k]) => k !== n)?.[1]; x.solo = !v; x.giro = v ? hacia(x.en, v.en) : 0; } if (x.r.en) x.r.giro = x.giro; const d = donde.get(n); if (d) d.giro = d.sitio || p.gente?.[n]?.giro !== undefined ? x.giro : undefined; } // quien llega a un punto se vuelve hacia los demás en el plano siguiente

    /* ---------- deportes, caídas y rayos X */
    const enJuego = new Set(), deQuien = (n) => personas.find((x) => x.quien === n), juega = (x, j) => {
      const e = puntos.get(x.quien); if (x.camina || x.seSienta || x.acostado || x.asiento || (x.sitio && USOS[x.sitio].tipo !== 'pararse')) { mal(`${x.quien} tiene que estar de pie y quieto para «${j.que}»`); return; } if (x.luego?.length || p.gente?.[x.quien]?.tiene) mal(`${x.quien}: con «${j.que}» no lleva "gesto", "luego" ni "tiene"`);
      for (const k of ['sitio', 'toca', 'tiene', 'vivo', 'suelta']) delete x[k]; x.en = e.en; x.giro = e.giro; x.juega = j; if (tabla[x.quien] && !p.gente[x.quien]?.hace) tabla[x.quien].hace = j.que === 'cae' ? 'se cae' : j.que === 'ejercicio' ? DATOS_EJERCICIO[j.cual].dice : j.que; };
    for (const x of [...personas]) {
      const n = x.quien, q = p.gente?.[n] || {}, d = donde.get(n); if (q.rayos !== undefined) { x.rayos = q.rayos === true ? 1 : q.rayos; const l = q.rayos?.organos; if (Array.isArray(l)) for (const k of l) uno(k, ['corazon', 'pulmones', 'vasos'], `${n}: rayos, organos`); }
      if (q.batea && !personas.some((y) => p.gente?.[y.quien]?.lanza?.a === n)) mal(`${n} batea, pero nadie le lanza: { "lanza": { "que": "pelota", "a": "${n}" } } en la otra persona`);
      if (q.cae) { const c = typeof q.cae === 'string' ? { hacia: q.cae } : q.cae; if (uno(c.hacia ||= 'atras', ['atras', 'frente', 'lado'], `${n}: cae`)) { const t = tiempo(c.t ?? Math.min(.5, dur * .2)); juega(x, { que: 'cae', ...c, t, ...(c.levanta !== undefined && { levanta: tiempo(c.levanta) }) }); d.caido = c.levanta === undefined ? c.hacia : undefined; } continue; }
      const sigue = d.entrena?.lugar === lugar && q.ejercicio === undefined && !['en', 'junto', 'camina', 'asiento', 'lanza', 'patea', 'batea', 'cae', 'gesto', 'luego', 'tiene', 'pose'].some((k) => q[k] !== undefined);
      if (q.ejercicio || sigue) { // sigue con la misma rutina, por la repetición que iba, hasta que haga otra cosa o "ejercicio": null
        const c = typeof q.ejercicio === 'string' ? { que: q.ejercicio } : q.ejercicio || {}, cual = sigue ? d.entrena.j.cual : nombreDeEjercicio(c.que), e = puntos.get(n), Q = DATOS_EJERCICIO[cual]; let j;
        if (!(cine === true || cine > 2)) { mal('este video se creó antes de los ejercicios: quita "ejercicio"'); continue; } if (!Q) { mal(`${n}: no hay ejercicio «${c.que}». Hay: ${Object.keys(DATOS_EJERCICIO).join(' ')}`); continue; }
        if (sigue) j = { ...d.entrena.j, t: typeof d.entrena.j.t === 'number' ? Number((d.entrena.j.t - d.entrena.dur).toFixed(2)) : d.entrena.j.t };
        else {
          for (const k of Object.keys(c)) if (!['que', 't', 'reps', 'ritmo', 'cansa', 'con'].includes(k)) mal(`${n}: ejercicio no lleva "${k}": que t reps ritmo cansa con`);
          if (c.con !== undefined && c.con !== null && c.con !== Q.usa && c.con !== Q.admite) mal(`${n}: «${cual}» no se hace con «${c.con}»${Q.admite || Q.usa ? `, sino con "${Q.admite || Q.usa}"` : ''}`);
          for (const [k, a, b] of [['reps', 1, 100], ['ritmo', .3, 2.5], ['cansa', 0, 1]]) if (c[k] !== undefined && !(c[k] >= a && c[k] <= b)) mal(`${n}: ejercicio, "${k}" va de ${a} a ${b}`);
          const con = Q.usa || c.con; j = { que: 'ejercicio', cual, t: tiempo(c.t ?? -.3), ...(c.reps && { reps: c.reps }), ...(c.ritmo && { ritmo: c.ritmo }), ...(c.cansa !== undefined && { cansa: c.cansa }), ...(con && { con }), ...(Q.estera && { estera: true }), ...(Q.estera && enCasa && ['alfombraSala', 'alfombra2'].some((k) => MUEBLES[k] && [-.9, -.45, 0, .45, .9].some((l) => pisa([e.en[0] + Math.sin(e.giro) * l, e.en[1] + Math.cos(e.giro) * l], MUEBLES[k], .34))) && { piso: .018 }) }; /* sobre la alfombra, no debajo */
          if (enCasa) for (const l of Q.estera || cual === 'burpee' ? [-.85, 0, .85] : [0]) { const P = [e.en[0] + Math.sin(e.giro) * l, e.en[1] + Math.cos(e.giro) * l], m = chocaMueble(P, .3) || (CUARTOS[lugar] && cuartoEn(...P) !== cuartoEn(...e.en) ? 'la pared' : null); if (m) { mal(`${n} no tiene sitio para «${cual}»: choca con «${m}». Muévelo o gíralo`); break; } }
        }
        if (q.habla) mal(`${n} no mueve la boca mientras entrena: quita "habla" o hazle hablar en otro plano`);
        juega(x, j); if (x.juega !== j) continue; d.giro = e.giro; d.entrena = { lugar, dur, j }; for (const k of equipoDe(n, j)) enJuego.add(k); continue;
      } d.entrena = undefined;
      for (const que of ['lanza', 'patea']) if (q[que]) {
        const c = q[que], bola = cosas[c.que], a = c.a; if (!bola) { mal(`${n} ${que} «${c.que}», que no está en "cosas" ({ "objeto": "pelota", "opciones": { "tipo": "futbol" } })`); continue; } if (!(Array.isArray(a) && a.length === 3) && !puntos.has(a) && !nombres.includes(a)) { mal(`${n} ${que}: "a" es alguien del plano o [x, y, z]`); continue; }
        const r = deQuien(a), t = tiempo(c.t ?? Number(Math.max(.7, Math.min(1.5, dur * .5)).toFixed(2))); if (r && dist(puntos.get(n).en, puntos.get(a).en) < 1.6) mal(`${n} y ${a} están a menos de 1.6 m: sepáralos para ${que}`); if (voz && typeof t === 'number' && t + .6 > dur) avisa2(`${n} ${que} en ${t} s y el plano dura ${dur.toFixed(1)}: no se ve llegar`);
        juega(x, { que, cosa: c.que, a, t, ...(c.estilo && { estilo: c.estilo }) }); enJuego.add(c.que); dondeCosas.delete(c.que); for (const y of personas) if (y.tiene?.cosa === c.que) { delete y.tiene; } for (const e of donde.values()) if (String(e.tiene || '').split(' ')[0] === c.que) e.tiene = undefined;
        if (!r) continue; const b = p.gente?.[a]?.batea;
        if (b) { const f = typeof b === 'string' ? { con: b } : b; if (!cosas[f.con]) { mal(`${a} batea con «${f.con}», que no está en "cosas" ({ "objeto": "bate", "para": "${a}" })`); continue; } juega(r, { que: 'batea', cosa: c.que, bate: f.con, de: n, ...(f.a && { a: f.a }), ...(f.falla && { falla: true }) }); enJuego.add(f.con); dondeCosas.delete(f.con); }
        else { juega(r, { que: 'atrapa', cosa: c.que, de: n }); if (['futbol', 'basquet'].includes(bola.opciones?.tipo)) { const e = puntos.get(a), g = e.giro + .7; if (!enCasa) dondeCosas.set(c.que, { lugar, v: { en: [e.en[0] + Math.sin(g) * .5, .02, e.en[1] + Math.cos(g) * .5] } }); /* un balón no cabe en una mano: después queda a sus pies */ } else { donde.get(a).tiene = c.que; dueno.set(c.que, a); } }
      }
    }
    for (const x of personas) { const d = donde.get(x.quien), q = p.gente?.[x.quien] || {}; if (!x.juega && d.caido && q.en === undefined && !q.junto && !x.camina) { delete x.luego; juega(x, { que: 'cae', hacia: d.caido, t: -9 }); d.caido = d.caido; } else if (!x.juega) d.caido = undefined; }

    const ruedan = new Map(), presentesRuedan = [], presentesEn = (m, c) => [...dondeCosas].filter(([k, d]) => k !== c && d.lugar === lugar && d.v.sobre === m).length, viajan = [], otros = Object.keys(p.partida?.gente || p.principal || {});
    /* ---------- cosas: se quedan donde se dejaron */
    for (const [c, q] of Object.entries(p.cosas || {})) {
      if (!cosas[c]) { mal(`«${c}» no está en "cosas"`); continue; }
      if (q === null) { dondeCosas.delete(c); continue; } const v = { ...(dondeCosas.get(c)?.v || {}), ...q };
      if (q.viaja) {
        const l = lista(q.viaja), t0 = tiempo(q.t ?? .2); if (l.length !== 2) { mal(`${c}: "viaja" lleva ["de quién", "a quién"]`); continue; }
        for (const n of l) if (n !== 'arriba' && !Array.isArray(n) && !puntos.has(n) && !otros.includes(n) && !cosas[n]) mal(`${c} viaja a «${n}», que no está en este plano`);
        for (const x of personas) if (x.tiene?.cosa === c) { delete x.tiene; const d = donde.get(x.quien); if (d) d.tiene = undefined; }
        const fin = l[1], d = donde.get(fin), dura = q.dura ?? js(`Math.min(1.3, Math.max(.5, ${dur.toFixed(2)} - (${escribir(t0)}) - .25))`), quien = (n) => personas.find((x) => x.quien === n);
        if (quien(l[0]) && !quien(l[0]).tiene) quien(l[0]).tiene = { cosa: c, enseña: true, hasta: t0 }; if (quien(fin) && !quien(fin).tiene && !quien(fin).camina) quien(fin).recibe = js(`${escribir(t0)} + ${escribir(dura)} - .7`); // sale de una mano y otra lo espera
        viajan.push({ cosa: c, viaja: l, t: t0, dura, ...(q.poner && { poner: q.poner }) });
        if (Array.isArray(fin)) dondeCosas.set(c, { lugar, v: { en: fin } }); else { dondeCosas.delete(c); if (d && !d.tiene) { d.tiene = `${c} enseña`; dueno.set(c, fin); } } continue;
      }
      if (q.rueda) { // avanza por el suelo: [[x, z], [x, z]], o solo a dónde si ya estaba
        if (!conductor) mal('este video se creó antes de "rueda": quítalo'); const l = q.rueda.length === 2 && Array.isArray(q.rueda[0]) ? q.rueda : null; if (!l || l.some((x) => !Array.isArray(x) || x.length !== 2 || x.some((y) => typeof y !== 'number'))) { mal(`${c}: "rueda" lleva [[x, z] de salida, [x, z] de llegada]`); continue; }
        const t0 = tiempo(q.t ?? 0), g = rumboDe(q); presentesRuedan.push(c); const y = q.alto ?? (dondeCosas.get(c)?.lugar === lugar ? dondeCosas.get(c).v.en?.[1] : 0) ?? 0; dondeCosas.set(c, { lugar, v: { en: [l[1][0], y, l[1][1]], giro: g } });
        ruedan.set(c, { en: [l[0][0], y, l[0][1]], giro: g, rueda: { a: l[1], t: t0, dura: js(`Math.max(.6, ${dur.toFixed(2)} - (${escribir(t0)}))`), ...(q.frena && { frena: true }), ...(q.lanzado && { lanzado: true }), ...(q.atras && { atras: true }) }, ...(q.poner && { poner: q.poner }) }); continue;
      }
      if (!v.sobre && !v.en && q.poner && personas.some((x) => x.tiene?.cosa === c)) continue; // la lleva alguien: solo se mueve
      if (v.sobre) { if (!enCasa || !MUEBLES[v.sobre]) { mal(`${c} va sobre «${v.sobre}», que no es un mueble de la casa`); continue; } if (q.sobre || q.x !== undefined || q.z !== undefined) { const m = MUEBLES[v.sobre]; let [a, b] = [q.x ?? 0, q.z ?? .2];
        if (q.x === undefined && q.z === undefined) { const s = [...puntos.values()].filter((y) => y.giro !== undefined && dist(y.en, [m.x, m.z]) < 1.6)[0], n = presentesEn(v.sobre, c); if (s) { const l = n % 2 ? -.34 : .34, X = s.en[0] + Math.sin(s.giro) * .42 + Math.cos(s.giro) * l - m.x, Z = s.en[1] + Math.cos(s.giro) * .42 - Math.sin(s.giro) * l - m.z, cl = (h, k) => Math.max(-h / 2 + .12, Math.min(h / 2 - .12, k)); a = cl(m.w, X * Math.cos(m.giro) - Z * Math.sin(m.giro)); b = cl(m.d, X * Math.sin(m.giro) + Z * Math.cos(m.giro)); } } /* a un lado de quien está ahí, sin taparle la cara */ if (Math.abs(a) > m.w / 2 - .04 || Math.abs(b) > m.d / 2 - .04) mal(`${c} se sale de «${v.sobre}» (${m.w} × ${m.d} m)`); const [x, z] = aCasa(v.sobre, a, b); v.x = x; v.z = z; const cerca = [...puntos.values()].filter((y) => dist(y.en, [x, z]) < 1.4).sort((y, w) => dist(y.en, [x, z]) - dist(w.en, [x, z]))[0]; v.giro = q.giro !== undefined ? m.giro + q.giro * RAD : cerca ? Math.round(hacia([x, z], cerca.en) / (Math.PI / 2)) * Math.PI / 2 : m.giro; /* de frente a quien la usa */ } }
      else if (Array.isArray(v.en) && v.en.length === 3) { if (q.giro !== undefined) v.giro = q.giro * RAD; } else if (!v.en && !p.js) mal(`${c}: falta "sobre" (un mueble) o "en": [x, y, z]`);
      if (v.sobre && q.giro === undefined && ['billete', 'tarjeta', 'placa', 'carpeta', 'hoja', 'frasco'].includes(cosas[c]?.objeto || cosas[c]) && (q.sobre || q.x !== undefined)) v.giro += Math.PI; /* lo escrito mira al público, no a quien está sentado */
      dondeCosas.set(c, { lugar, v });
    }
    const enMano = personas.flatMap((x) => [x.tiene?.cosa, ...(x.mano || []).map((m) => m.con)]).filter(Boolean), presentes = [...dondeCosas].filter(([c, d]) => d.lugar === lugar && !enJuego.has(c) && !enMano.includes(c)).map(([c, d]) => ({ cosa: c, ...(ruedan.get(c) || d.v) }));

    /* ---------- cámara */
    const libre = p.camara && typeof p.camara === 'object' ? p.camara : null; if (libre) { if (!conductor) mal('este video se creó antes de la cámara libre: usa palabras'); for (const k of Object.keys(libre)) if (!['desde', 'hasta', 'mira', 'miraHasta', 'fov', 'fovHasta', 'pulso'].includes(k)) mal(`la cámara libre no lleva "${k}": desde hasta mira miraHasta fov fovHasta pulso`); if (!Array.isArray(libre.desde) || !libre.mira) mal('la cámara libre lleva "desde": [x, y, z] y "mira": [x, y, z] o un nombre'); }
    const pedida = String((libre ? '' : p.camara) || '').trim().split(/\s+/).filter(Boolean), num = pedida.filter((x) => /^-?\d+(\.\d+)?$/.test(x)).map(Number), pal = pedida.filter((x) => Number.isNaN(Number(x))), anda = personas.find((x) => x.camina);
    for (const x of pal) uno(x, [...TAMANOS, ...MOVS, ...EXTRAS, 'delante'], 'cámara');
    const cineNuevo = ['barrido', 'ojos', ...EXTRAS].filter((x) => pal.includes(x)).concat(['temblor', 'enfoque'].filter((x) => p[x] !== undefined)); if (cineNuevo.length && cine !== true && !(cine > 1)) mal(`este video se creó antes de «${cineNuevo[0]}»: quítalo`); if (cineNuevo.length && (mitad || p.partida)) mal(`«${cineNuevo[0]}» no va con pantalla partida`);
    let mov = pal.find((x) => MOVS.includes(x)) ; const a = p.a ? lista(p.a) : anda && mov === 'seguir' ? [anda.quien] : personas.length ? (mov === 'hombro' ? personas.map((x) => x.quien).slice(0, 2) : [personas.find((x) => x.habla)?.quien || Object.keys(p.gente || {}).find((n) => puntos.has(n)) || personas[0].quien]) : [...bichos, ...presentes].slice(0, 1).map((x) => x.cosa);
    let tam = pal.find((x) => TAMANOS.includes(x)) || (p.partida || mitad ? 'medio' : anda && a[0] === anda.quien ? 'amplio' : a.length > 1 ? 'medio' : ['medio', 'primer'][i % 2]); if (tam === 'detalle' && a.some((n) => esRapida(cosas[n]?.js))) tam = 'primer'; /* lo hecho deprisa no se mira de cerca */ if (!pal.some((x) => TAMANOS.includes(x)) && personas.some((x) => a.includes(x.quien) && x.juega?.que === 'ejercicio')) tam = 'medio'; mov ||= dur < 1 ? 'quieta' : CICLO[i % CICLO.length]; if (mov === 'orbitar' && enCasa) mov = pal.includes('orbitar') ? 'orbitar' : 'acercar';
    if (mov === 'seguir' && animales[a[0]]) mov = 'quieta'; // a un animal la cámara ya lo acompaña
    for (const n of a) if (!puntos.has(n) && ![...enJuego, ...presentes.map((x) => x.cosa), ...enMano, ...viajan.map((x) => x.cosa)].includes(n) && !/^casa\.muebles\./.test(n)) mal(`la cámara mira a «${n}», que no está en este plano`);
    if (mov === 'hombro' && (a.length !== 2 || a.some((n) => !puntos.has(n) || animales[n]))) mal('«hombro» necesita dos personas: "a": ["desde", "hacia"]'); if (mov === 'ojos' && (a.length !== 2 || !puntos.has(a[0]) || animales[a[0]])) mal('«ojos» necesita de quién son y qué mira: "a": ["ana", "cel"]'); if (p.enfoque !== undefined && a.length !== 2) mal('"enfoque" pasa de uno a otro: "a": ["primero", "después"]'); if (mov === 'seguir' && !personas.find((x) => x.quien === a[0])?.camina) mal('«seguir» es para quien camina');
    let camara = null;
    if (!a.length && !p.js) mal('no hay nadie ni nada que mirar'); else if (a.length) {
      const enSuelo = (x) => (x?.x !== undefined ? [x.x, x.z] : Array.isArray(x?.en) ? [x.en[0], x.en[2]] : null), P = a.map((n) => puntos.get(n)?.en || enSuelo(presentes.find((x) => x.cosa === n))).filter(Boolean), foco = P.length ? P.reduce((s, x) => [s[0] + x[0] / P.length, s[1] + x[1] / P.length], [0, 0]) : [0, 0];
      const lleva = personas.find((x) => x.tiene?.cosa === a[0]), v = puntos.get((animales[a[0]] && a.find((n) => puntos.has(n) && !animales[n])) || a[0]) || (lleva && puntos.get(lleva.quien)), cayendo = v?.r.juega?.que === 'cae', rutina = v?.r.juega?.que === 'ejercicio' ? DATOS_EJERCICIO[v.r.juega.cual] : null, entero = rutina && ['medio', 'amplio'].includes(tam); let frente = v?.r.camina ? hacia(v.r.camina.de, v.r.camina.a) : v?.giro ?? presentes.find((x) => x.cosa === a[0])?.giro ?? 0; if (P.length > 1) { const l = hacia(P[0], P[1]); frente = [l + Math.PI / 2, l - Math.PI / 2].sort((x, y) => Math.cos(y - (v?.giro ?? 0)) - Math.cos(x - (v?.giro ?? 0)) || Math.cos(y) - Math.cos(x))[0]; if (Math.abs(Math.cos(l + Math.PI / 2 - (v?.giro ?? 0))) < .2 && enCasa) { const lejos = (g) => [foco[0] + Math.sin(g) * 2, foco[1] + Math.cos(g) * 2]; frente = [l + Math.PI / 2, l - Math.PI / 2].sort((x, y) => Number(cuartoEn(...lejos(y)) === lugar) - Number(cuartoEn(...lejos(x)) === lugar))[0]; } }
      const fov = p.fov || (enCasa ? { detalle: 32, primer: 36, medio: 46, amplio: 52 }[tam] : 30), abre = Math.max(0, ...P.map((x) => dist(x, foco))), dos = P.length > 1 ? encuadreDeDos(abre, tam, personas.some((x) => a.includes(x.quien) && x.juega && x.juega.que !== 'cae')) : null, d30 = entero ? Math.max(rutina.ve[1], dos?.d || 0) * (tam === 'amplio' ? 1.12 : 1) : dos ? dos.d : { detalle: 1.3, primer: 2, medio: 3.3, amplio: 5.4 }[tam], alcance = d30 * .268 / Math.tan(fov * RAD / 2);
      // hasta dónde puede retroceder la cámara sin salir del cuarto (el arco de sala y cocina cuenta como abierto solo si mira por él)
      const fondo = (g) => { let l = .3; while (l < 12 && dentro([foco[0] + Math.sin(g) * l, foco[1] + Math.cos(g) * l], lugar, .14)) l += .05; return l - .05; };
      const enseñada = v && personas.find((x) => a.includes(x.quien) && x.tiene?.enseña), muestra = Boolean(enseñada), contra = v?.r.sitio && USOS[v.r.sitio].tipo === 'pararse', tapado = muestra && tam === 'primer' && !p.partida && !mitad && avisos.push(`plano ${i + 1}: en "primer" el subtítulo cae sobre lo que enseña ${a[0]}; usa "medio"`), mundo = (rel) => { const g = (frente / RAD + rel) % 360; return g > 180 ? g - 360 : g < -180 ? g + 360 : g; };
      const nota = (rel) => { const g = mundo(rel) * RAD, C = [foco[0] + Math.sin(g) * alcance, foco[1] + Math.cos(g) * alcance]; let s = Math.abs(rel) / 60; if (!enCasa && Math.abs(mundo(rel)) > 70) s += 4; /* el lugar está abierto por delante */ if (enCasa) { if (CUARTOS[lugar]) s += Math.max(0, 1 - fondo(g) / alcance) * 1.6; const m = cortaMueble(foco, C, .1, ALTOS.filter((k) => !chocaMueble(foco, .7, [k]))); if (m) s += 1.5; } for (const [n, x] of puntos) if (!a.includes(n) && dist(x.en, foco) > .05) { const l = Math.max(0, (x.en[0] - foco[0]) * Math.sin(g) + (x.en[1] - foco[1]) * Math.cos(g)), f = Math.hypot(x.en[0] - foco[0] - Math.sin(g) * l, x.en[1] - foco[1] - Math.cos(g) * l); if (l > .1 && l < alcance && f < .45) s += 2; } if (muestra && Math.abs(rel) > 36) s += 4; /* lo que enseña se lee de frente */ for (const x of presentes) if (x.x !== undefined && !a.includes(x.cosa)) { const l = (x.x - foco[0]) * Math.sin(g) + (x.z - foco[1]) * Math.cos(g), f = Math.abs((x.x - foco[0]) * Math.cos(g) - (x.z - foco[1]) * Math.sin(g)); const cuenta = lista(p.con).includes(x.cosa); if (l > .1 && l < alcance && f / (alcance - l) < (cuenta ? .14 : .19)) s += 3; if (cuenta && (l > alcance - .3 || f / (alcance - l) > .24)) s += 5; /* lo que cuenta la historia cabe en el cuadro */ } if (contra && !AGUA[v.r.sitio]) { const m = MUEBLES[USOS[v.r.sitio].mueble], l = Math.sign(USOS[v.r.sitio].local[0]); if (l && (Math.sin(g) * Math.cos(m.giro) - Math.cos(g) * Math.sin(m.giro)) * l < 0) s += 1.2; } /* del lado libre: el otro lo tapa la puerta */ if (azAntes !== null && tam === tamAntes && Math.abs(((mundo(rel) - azAntes + 540) % 360) - 180) < 25) s += .8; return s + .5 * usados.filter((x) => x.tam === tam && Math.abs(((mundo(rel) - x.az + 540) % 360) - 180) < 8).length; };
      if (dos?.lejos && !p.lejos && mov !== 'ojos') avisos.push(`plano ${i + 1}: ${a.join(' y ')} están a ${(abre * 2).toFixed(1)} m y en vertical saldrían pequeños: acércalos ("junto") o usa "partida"`);
      const cerca = dos && Math.sign(Math.sin(hacia(P[0], P[1]) - frente)) * (animales[a[0]] && v && !v.r.animal ? -1 : 1) || 1; // la cámara va del lado del segundo: así se ve la cara del primero
      const giros = dos ? (p.enfoque !== undefined ? [58, 52, 64] : dos.giros).map((g) => g * cerca) : rutina ? (rutina.perfil ? [58, -58, 72, -72, 46, -46] : [28, -28, 45, -45, 12, -12]).filter((g, k, l) => azAntes === null || !l.some((x) => Math.abs(((mundo(x) - azAntes + 540) % 360) - 180) >= 30) || Math.abs(((mundo(g) - azAntes + 540) % 360) - 180) >= 30) : cayendo ? [55, -55, 70, -70] : animales[a[0]] ? [40, -40, 28, -28, 55, -55] : contra ? [65, -65, 80, -80, 50, -50, 100, -100] : [20, -20, 35, -35, 8, -8, 50, -50], az = num.length ? mundo(num[0]) : mundo(giros.sort((x, y) => nota(x) - nota(y))[0]), el = cayendo ? Math.max(12, num[1] ?? 14) : rutina?.estera ? Math.max(4, num[1] ?? [9, 13, 7][i % 3]) : num[1] ?? (/^silla\d|^escritorio$/.test(v?.r.sitio || '') ? [10, 14, 11, 9, 13][i % 5] : a.length > 1 ? [9, 12, 7][i % 3] : [6, 12, 2, 9, -4][i % 5]); if (a.length > 1 && mov === 'grua') mov = 'acercar';
      const hay = enCasa && CUARTOS[lugar] && puntos.has(a[0]) && !anda ? fondo(az * RAD) : Infinity, abierto = p.fov || !Number.isFinite(hay) ? fov : Math.max(fov, Math.min(64, 2 * Math.atan(.268 * d30 / Math.max(.5, hay)) / RAD)), cabe = !animales[a[0]] && Number.isFinite(hay) && d30 * .268 / Math.tan(abierto * RAD / 2) <= hay + .02;
      camara = { a, tam, ...((p.partida || mitad) && (muestra || viajan.length) && { baja: .13 }), az: Math.round(az), el, mov, dur: Number(Math.max(1, dur).toFixed(2)), ...((abierto !== 30 || p.partida || mitad) && { fov: Math.round((p.partida || mitad) && (muestra || viajan.length) ? abierto * 1.4 : abierto) }), ...(cabe && { cabe }), ...((cabe || dos || entero) && { d: Number(Math.min(hay, d30 * .268 / Math.tan(Math.round(abierto) * RAD / 2)).toFixed(2)) }), ...(p.lejos && { d: p.lejos, ...(a.some((n) => animales[n]) && { propia: true }) }), ...(a.some((n) => animales[n]) && Number.isFinite(hay) && { tope: Number(hay.toFixed(2)) }), ...(pal.includes('delante') && { delante: true }), ...(pal.includes('pulso') && { pulso: true }), ...(pal.includes('abajo') && { abajo: true }), ...((pal.includes('temblor') || p.temblor !== undefined) && { temblor: p.temblor === undefined || p.temblor === true ? 0 : tiempo(p.temblor, true) }), ...(p.enfoque !== undefined && { enfoque: p.enfoque === true ? Number((dur * .45).toFixed(2)) : tiempo(p.enfoque, true) }) };
      if (p.enfoque !== undefined && P.length > 1 && Math.abs((P[0][0] - P[1][0]) * Math.sin(az * RAD) + (P[0][1] - P[1][1]) * Math.cos(az * RAD)) < .4) avisos.push(`plano ${i + 1}: ${a.join(' y ')} quedan a la misma distancia de la cámara y el enfoque no se notará: quita el ángulo o gíralo a 55`);
      if (v?.r.camina && enCasa && !animales[a[0]] && mov !== 'seguir' && a.length === 1 && !num.length) { const cual = cuartoEn(...v.r.camina.a), puesto = cual && puestoDeCamara(v.r.camina, cual); if (puesto) Object.assign(camara, puesto, { hasta: v.r.camina.a, az: Math.round(hacia(v.r.camina.a, puesto.pos) / RAD) }); }
      if (libre) { const D = libre.desde || [0, 1, 4], sitio = Array.isArray(libre.mira) ? libre.mira : [foco[0], 1, foco[1]]; camara = { a, tam, az: Math.round(hacia([sitio[0], sitio[2]], [D[0], D[2]]) / RAD), el: 4, mov: 'libre', dur: camara.dur, ...(libre.pulso && { pulso: true }), ...(camara.temblor !== undefined && { temblor: camara.temblor }), libre: Object.fromEntries(Object.entries(libre).filter(([k]) => k !== 'pulso')) }; mov = 'libre'; }
      if (cine && !anda && !mitad && !p.partida && !libre) { // el corte: ni tirón ni siempre el mismo movimiento
        camara.mov = mov = variarMovimiento(mov, movidas, { dur, puede: (x) => (x !== 'orbitar' || !enCasa) && (x !== 'grua' || a.length === 1) });
        const lente = camara.fov || 30, ahora = { lugar, quien: a.join(), az: camara.az, cabe: abarca(camara.d ?? d30 * .268 / Math.tan(lente * RAD / 2), lente) };
        if (cuadro && cuadro.i === i - 1 && cuadro.lugar === lugar && cuadro.quien === ahora.quien && !cayendo && !entero && !['hombro', 'seguir', 'ojos', 'barrido'].includes(mov) && !pal.includes('abajo') && p.enfoque === undefined && !a.some((n) => animales[n])) {
          const solo = a.length === 1 && puntos.has(a[0]) && !muestra && lista(p.con).every((n) => n === a[0]) && !p.titulo, tope = Math.min(1.5, Number.isFinite(hay) ? abarca(hay, lente) : Infinity);
          const rel = (g) => ((g - frente / RAD + 540) % 360 + 360) % 360 - 180, pasa = (g) => (!muestra || Math.abs(rel(g)) <= 36) && (solo || Math.abs(((g - ahora.az + 540) % 360) - 180) <= 22) && /* un cartel o un grupo no se tuerce */ nota(rel(g)) <= Math.max(1.4, nota(rel(ahora.az)) + .3);
          const q = o.planos[i + 1], n2 = String(q?.camara || '').split(/\s+/).filter((x) => /^-?\d+(\.\d+)?$/.test(x)).map(Number), t2 = String(q?.camara || '').split(/\s+/).find((x) => TAMANOS.includes(x)), sigue = q && n2.length && (!(q.lugar || q.cuarto) || (q.cuarto || q.lugar) === lugar) ? { az: mundo(n2[0]), cabe: q.lejos ? abarca(q.lejos, lente) : { detalle: 1.3, primer: 2, medio: 3.3, amplio: 5.4 }[t2 || 'medio'] * .268 } : null;
          const r = p.js?.length ? (suavizarSalto(cuadro, ahora, { tope: 0, limpio: () => false, otro: () => null })) : suavizarSalto(cuadro, ahora, { solo, tope, limpio: pasa, sigue, otro: () => { if (muestra) return null; const l = [...giros, 60, -60, 72, -72].filter((g) => Math.abs(((mundo(g) - cuadro.az + 540) % 360) - 180) >= 30 && nota(g) < 2.2).sort((x, y) => nota(x) - nota(y)); return l.length ? Math.round(mundo(l[0])) : null; } });
          if (!r) avisos.push(`plano ${i + 1}: casi el mismo encuadre que el anterior; cámbiale el tamaño o gíralo 30 grados, o parecerá un tirón`);
          else if (r.cabe) { camara.d = Number((r.cabe / Math.tan(lente * RAD / 2)).toFixed(2)); tam = camara.tam = ['detalle', 'primer', 'medio', 'amplio'].reduce((m, x) => { const n = { detalle: 1.3, primer: 2, medio: 3.3, amplio: 5.4 }, e = (y) => Math.abs(Math.log(n[y] * .268 / r.cabe)); return e(x) < e(m) ? x : m; }); ahora.cabe = r.cabe; }
          else if (r.az !== undefined) ahora.az = camara.az = r.az;
        }
        // el mismo encuadre por tercera vez en el video: se gira lo justo para que sea otro, si ese ángulo queda igual de limpio
        const veces = (g) => vistos.filter((x) => x.tam === tam && Math.abs(((x.az - g + 540) % 360) - 180) <= 5 && Math.abs(x.el - camara.el) <= 5).length;
        const suelta = a.length === 1 && puntos.has(a[0]) && !animales[a[0]] && !muestra; // un grupo solo se gira un poco; con un cartel u objeto que mirar, nada: girar lo saca del cuadro
        if (veces(ahora.az) >= 2 && a.every((n) => o.reparto?.[n]) && !p.js?.length && !cayendo && !rutina && !['hombro', 'seguir', 'ojos', 'barrido'].includes(mov) && !pal.includes('abajo') && p.enfoque === undefined) {
          const rel2 = (g) => ((g - frente / RAD + 540) % 360 + 360) % 360 - 180, libre = (suelta ? [22, -22, 34, -34] : [11, -11, 17, -17]).map((g) => Math.round(((ahora.az + g + 540) % 360 + 360) % 360 - 180)).find((g) => veces(g) < 2 && (!muestra || Math.abs(rel2(g)) <= 36) && nota(rel2(g)) <= Math.max(1.4, nota(rel2(ahora.az)) + .3) && !(cuadro && cuadro.i === i - 1 && cuadro.lugar === lugar && cuadro.quien === ahora.quien && pareceSalto(cuadro, { ...ahora, az: g })));
          if (libre !== undefined) ahora.az = camara.az = libre;
        }
        cuadro = { ...ahora, i }; movidas.push(mov);
      } else { cuadro = null; movidas.length = 0; }
      if (conductor && !libre && a.length === 1 && !num.length && !['hombro', 'seguir', 'ojos'].includes(mov) && !pal.includes('abajo')) Object.assign(camara, camaraDeCarro(a[0], tam, personas, enQueSitio, cosas, p) || {}); // con un carro de por medio, el ángulo lo pone él
      vistos.push({ tam, az: camara.az, el: camara.el }); azAntes = camara.az; tamAntes = tam; usados.push({ tam, az });
      if (a.length === 1 && v?.solo && v.r.en && !rutina) { v.r.giro = az * RAD; } // sola y sin giro: tres cuartos hacia la cámara
    }
    // el sol no salta: en un mismo lugar entra siempre del mismo lado, y solo se corrige lo justo si la cámara lo dejaría de frente o detrás
    let foto = null; if (nombreFoto) { foto = { nombre: nombreFoto }; if (camara) { const k = `${lugar} ${hora} ${nombreFoto}`, lado = fotos[nombreFoto], az = camara.az, vuelta = (g) => ((g + 540) % 360) - 180; if (!soles.has(k)) soles.set(k, vuelta(az + (az < -20 ? lado : -lado))); const rel = vuelta(soles.get(k) - az), min = Math.min(35, lado), max = Math.max(95, lado); foto.sol = Math.round(vuelta(az + (rel < 0 ? -1 : 1) * Math.max(min, Math.min(max, Math.abs(rel))))); } }
    const enCielo = `${lugar} ${hora}`; let astro = cielos.get(enCielo); // el astro no se mueve entre planos del mismo lugar y hora
    if (p.astro !== undefined) {
      if (!astros) mal('este video se creó antes de la luna y el sol: quita "astro"'); else if (p.astro === 'no') { astro = null; cielos.delete(enCielo); }
      else if (enCasa || !CON_ASTRO.includes(lugares[lugar]?.listo || lugar)) mal(`en «${lugar}» no se ve el cielo de verdad: "astro" va en ${CON_ASTRO.join(' ')}`);
      else try { astro = astroDe(p.astro, hora, camara || {}, (lugares[lugar]?.listo || lugar) === 'playa' ? -1 : 1 /* a la derecha hay palmeras */); cielos.set(enCielo, astro); if (camara?.mov === 'orbitar') camara.mov = 'acercar'; /* al girar, la cabeza taparía el astro */ } catch (e) { mal(e.message); }
    }
    darVida(personas, { dur: lenta && typeof lenta.t === 'number' && lenta.hasta === undefined ? aLento(dur, lenta) : dur, i, puntos, gestos, cuentaGestos });
    const con = lista(p.con); /* lo que cuenta la historia se promete siempre: `revisar` mira que se vea de verdad */
    if (camara?.mov === 'ojos') for (const x of personas) if (x.quien === camara.a[0] && x.tiene?.cosa === camara.a[1] && x.tiene.enseña) x.tiene = { ...x.tiene, enseña: undefined }; // lo mira ella: no se lo enseña al público
    if (camara?.mov === 'ojos') delete tabla[camara.a[0]]; // quien mira no sale
    if (camara?.mov === 'hombro' && tabla[camara.a[0]]) tabla[camara.a[0]].cara = false; // de quien se ve el hombro no se espera la cara
    for (const n of Object.keys(tabla)) if (camara && !camara.a.includes(n) && !con.includes(n)) delete tabla[n]; // historia.json solo promete a quien mira la cámara
    if (p.pon) { if (enCasa) mal('"pon" mueve un lugar listo (crece, luces…); en la casa se usa "casa"'); else pones.set(lugar, { ...pones.get(lugar), ...p.pon }); }
    const centro = !enCasa ? null : anda ? (CUARTOS[lugar] ? lugar : 'sala') : personas.find((x) => x.sitio)?.sitio || (CUARTOS[lugar] ? lugar : 'sala');
    planos.push({ en: p.en, js: lista(p.js), lenta, orden: { ...(enCasa ? { casa: { centro, hora, estado } } : { lugar: horasDe.get(lugar)?.indexOf(hora) > 0 && lugares[lugar]?.base ? `${lugar}__${hora}` : lugar }), luz, ...(foto && { foto }), ...(astro && { astro }), personas: personas.map(({ desde: _d, sentara: _s, ...x }) => x), cosas: [...bichos.map(({ quien: _q, desde: _d, sentara: _s, ...x }) => x), ...[...enJuego].map((cosa) => ({ cosa, enJuego: true })), ...presentes, ...viajan, ...enMano.filter((c) => !enJuego.has(c) && !viajan.some((x) => x.cosa === c)).map((c) => ({ cosa: c, ...(p.cosas?.[c]?.poner && { poner: p.cosas[c].poner }) }))], ...(camara && { camara }), ...(!enCasa && pones.get(lugar) && { pon: { ...pones.get(lugar) } }), ...(p.titulo && { titulo: lista(p.titulo).map((x) => (typeof x === 'string' ? { texto: x } : { ...x, ...(x.t !== undefined && { t: tiempo(x.t, true) }) })) }), ...(p.fuente && { fuente: p.fuente }), ...((p.partida || mitad) && { filas: (p.corte || 'filas') === 'filas' }) } });
    { const e = pones.get(lugar); if (e) for (const k of Object.keys(e)) if (Array.isArray(e[k])) e[k] = e[k][1]; }
    for (const k of Object.keys(estadoCasa)) if (Array.isArray(estadoCasa[k]) && !/^cobija/.test(k)) estadoCasa[k] = estadoCasa[k][1]; // en el plano siguiente ya está así
    const muebles = [...new Set(personas.filter((x) => x.sitio).map((x) => `casa.muebles.${USOS[x.sitio].mueble}`).filter((x) => lista(Object.values(o.nombra || {}).flat()).includes(x)))];
    historia.push({ en: p.en, se_ve: p.se_ve || Object.entries(tabla).map(([n, x]) => `${n} ${x.hace}`).join('; ') || a.join(', '), lugar, encuadre: camara ? `${tam} ${camara.az} ${camara.el}` : 'propio', personas: tabla, objetos: [...bichos.map((x) => x.cosa).filter((c) => a.includes(c) || con.includes(c)), ...[...enJuego].filter((c) => a.includes(c) || con.includes(c)), ...viajan.map((x) => x.cosa), ...presentes.map((x) => x.cosa).filter((c) => a.includes(c) || con.includes(c) || (p.cosas?.[c] && !['primer', 'detalle'].includes(tam) && Object.values(o.nombra || {}).flat().includes(c))), ...personas.filter((x) => x.tiene && (a.includes(x.quien) || a.includes(x.tiene.cosa) || con.includes(x.tiene.cosa))).map((x) => x.tiene.cosa), ...muebles], ...(p.estado && { estado: p.estado }), ...(p.causa && { causa: p.causa }), ...(p.une && { une: p.une }), ...(Object.keys(cambia).length && { cambia }) });
    void mudos;
  };
  let ladoA = null, ladoB = null; const foto = () => ({ lugar, hora, luz, azAntes, tamAntes, elegida }), pone = (q) => { ({ lugar, hora, luz, azAntes, tamAntes, elegida } = q); };
  const compilar1 = compilar1De(compilar, errores);
  o.planos.forEach((p, i) => {
    compilar1(p, i); if (!p.partida) { ladoB = null; return; }
    const mal = (que) => errores.push(`plano ${i + 1}: ${que}`), corte = p.corte || 'filas', linea = p.linea ?? .5, x = p.partida && typeof p.partida === 'object' ? { gente: {}, ...p.partida } : p.partida; if (!['filas', 'columnas'].includes(corte)) mal(`"corte" es filas (uno arriba y otro abajo) o columnas, no «${corte}»`); if (lista(linea).some((q) => typeof q !== 'number' || q < .15 || q > .85)) mal('"linea" va de 0.15 a 0.85, o [desde, hasta] si se mueve');
    if (!x || typeof x !== 'object' || (!Object.keys(x.gente).length && !x.cosas && !lista(x.js).length)) { mal('"partida" es la otra mitad y lleva su propia gente o sus cosas: { "cuarto" o "lugar", "gente", "cosas", "camara" }'); return; } for (const n of Object.keys(p.gente || {})) if (x.gente[n]) mal(`${n} sale en las dos mitades`);
    ladoA = foto(); pone(ladoB || { lugar: null, hora: 'dia', luz: 'manana', azAntes: null, tamAntes: '', elegida: o.foto });
    const viaja = Object.fromEntries(Object.entries(p.cosas || {}).filter(([, q]) => q?.viaja)); compilar1({ corte, ...x, en: p.en, cosas: { ...(x.cosas || {}), ...viaja }, principal: p.gente || Object.fromEntries([...donde].filter(([, d]) => d.lugar === ladoA.lugar).map(([n]) => [n, {}])), con: lista(p.con).filter((n) => x.gente[n] || x.cosas?.[n]) }, i, ' (la otra mitad)');
    ladoB = foto(); pone(ladoA); if (planos.length < 2 || !planos.at(-2)?.orden) return; const b = planos.pop(), h = historia.pop(), q = planos.at(-1), f = historia.at(-1); q.orden.partida = { corte, linea, otra: b.orden };
    f.personas = { ...f.personas, ...h.personas }; f.objetos = [...new Set([...f.objetos, ...h.objetos])]; f.cambia = { ...f.cambia, ...h.cambia }; f.tambien = h.lugar; f.se_ve = `${f.se_ve} | ${h.se_ve}`; f.encuadre = `${f.encuadre} partida`;
  });
  contar(o, { voz, F, historia, nombres, reparto, mal: (q) => errores.push(q), avisa: (q) => avisos.push(q) });
  for (const [g, n] of cuentaGestos) if (n > 2) avisos.push(`gesto «${g}» ${n} veces: cambia alguno`);
  let detras = null; if (o.subtitulos && !subtitulos) errores.push('"subtitulos": este video se creó antes de los subtítulos nuevos: quítalo'); else if (subtitulos) detras = detrasDe(o, { voz, F, planos, cosas, mal: (q) => errores.push(q) });
  if (errores.length) return { errores, avisos, historia: { nombra: o.nombra || {}, planos: historia } };

  /* ---------- código */
  const importa = [], uso = (n, de) => importa.push(`import { ${n} } from '${de}';`), dentroDe = [], M = '../../../piezas_directo/utileria/materiales.js';
  if (conCasa) { uso('crearCasa', '@libreria/casa3d/index.js'); dentroDe.push(`ELENCO.casa = casa = pieza(crearCasa(${escribir({ tema: 'calida', ...o.casa, estudio: true })}));`); }
  for (const [n, { animal, ...op }] of Object.entries(animales)) { const f = `crear${mayus(animal)}`; uso(f, NATURALEZA); dentroDe.push(`ELENCO.${n} = ${v1(n) === n ? `${n} = ` : ''}pieza(${f}(${escribir(op)}));`); }
  for (const [n, f] of Object.entries(reparto)) if (!animales[n]) { const [a, b] = lista(f); dentroDe.push(`ELENCO.${n} = ${v1(n) === n ? `${n} = ` : ''}persona(${escribir(typeof a === 'object' ? { nombre: n, ...a } : a)}${b ? `, ${escribir(b)}` : ''});${typeof a === 'string' ? ` ELENCO.${n}.nombre = '${n}';` : ''}`); }
  const deJuego = (c) => ({ pelota: () => `pz.crearPelota(${escribir(c.opciones || {})})`, carro: () => `(() => { const v = pz.crearCarro(${escribir({ cristales: .1, ...(c.opciones || {}) })}); v.grupo.scale.setScalar(${tallaCarro(c)}); return v; })()`, bate: () => `pz.crearBate(${c.para ? `{ para: ${v1(c.para)} }` : ''})` }[typeof c === 'string' ? c : c.objeto]?.());
  if (Object.values(cosas).some((c) => (typeof c === 'string' || c.objeto) && !deJuego(c))) uso('crearObjeto', '@libreria/objetos3d/index.js');
  for (const [n, c] of Object.entries(cosas)) dentroDe.push(`ELENCO.${n} = ${v1(n) === n ? `${n} = ` : ''}pieza(${esRapida(c.js) ? `rapida(${propio(c.js)})` : propio(c.js) || c.codigo || deJuego(c) || `crearObjeto('${typeof c === 'string' ? c : c.objeto}'${c.opciones ? `, ${escribir(c.opciones)}` : ''})`});`);
  const equipo = new Map(); for (const q of planos) for (const O of [q.orden, q.orden.partida?.otra]) for (const x of O?.personas || []) if (x.juega?.que === 'ejercicio') for (const k of equipoDe(x.quien, x.juega)) equipo.set(k, x.quien);
  for (const [k, n] of equipo) dentroDe.push(`ELENCO.${k} = pieza(${EQUIPO[k.slice(n.length + 1)](v1(n))});`);
  if (Object.values(lugares).some((l) => l.suelo)) uso('material', M);
  for (const [n, l] of Object.entries(lugares)) for (const [i, h] of (l.base ? horasDe.get(n) || ['dia'] : ['dia']).entries()) { // un lugar listo que sale de día y de noche se hace dos veces: su ventana cambia
    const partes = [...(l.suelo ? [`pieza(Object.assign(new T.Mesh(new T.CircleGeometry(9, 64).rotateX(-Math.PI / 2), material('${l.suelo}')), { receiveShadow: true }))`] : [])], fondo = l.fondo && typeof l.fondo === 'object' ? { ...(l.base && { hora: h }), ...l.fondo } : l.fondo;
    if (l.base) { const [, f, arg] = /^(\w+)\((.*)\)$/.exec(l.base.js); uso(f, `../../../piezas_directo/utileria/${l.base.de}`); partes.push(`pieza(${f}(${[arg, ...(f === 'crearAmbiente' || l.base.hora || l.opciones ? [escribir({ ...((f === 'crearAmbiente' || l.base.hora) && { hora: h }), ...l.opciones })] : [])].filter(Boolean).join(', ')}))`); }
    partes.push(...lista(l.js).map((x) => (x?.pieza ? `pieza(${traer(x, `lugar «${n}»`)}, ${escribir(x.en || [0, 0, 0])}, ${escribir((x.giro || 0) * RAD)}, ${x.escala || 1})` : `pieza(${esRapida(x) ? `rapida(${propio(x)})` : propio(x)})`))); const rapido = !l.base && lista(l.js).some(esRapida);
    dentroDe.push(`ELENCO._${n}${i ? `__${h}` : ''} = { ${rapido ? 'rapido: true, ' : ''}${l.base?.lejos ? `lejos: ${l.base.lejos}, ` : ''}fondo: ${fondo && typeof fondo === 'object' ? `fondo2d(${escribir(fondo)})` : escribir(fondo || '#cfe0ea')}, ver: [${partes.join(', ')}] };`);
  }
  if (errores.length) return { errores, avisos };
  const bloque = /\/\/ <inventario>[\s\S]*?\/\/ <\/inventario>\n?/.exec(previo)?.[0] || '', variables = [...(conCasa ? ['casa'] : []), ...nombres.filter((n) => !delMotor.has(n) && !ocupados?.codigo.has(n))];
  const clave = (en) => { const [q, w, vez] = lista(en); return `at(${q}${w === undefined ? '' : `, '${limpia(w)}'${vez > 1 ? `, ${vez}` : ''}`})`; };
  const escenas = `// GENERADO por --paso=montar desde proyectos/<id>/planos.json: corrige allí y repite el paso.
${bloque}${[...new Set([...importa, ...traidas.values()])].join('\n')}
${lista(o.importa).join('\n')}
const VIDEO = ${escribir({ fondo: 0x9db4c4, ambiente: [0xaac8e8, 0x40261a], principal: 0xffd9b0, contraluz: [0x2cc4ff, 0xff9a3a], ella: {}, el: {}, foto: {}, ...(detras && { subtitulos: detras }), ...(o.video || {}) })};
${variables.length ? `let ${variables.join(', ')};` : ''}
${propias.length ? "/** Pieza hecha deprisa para este video: el motor la remata (cantos, material, sombra) y `--paso=pulir` la apunta para otra sesión. */\nconst rapida = (p) => { (p.marco || p.grupo || p.g || p).userData.rapida = true; return p; };\n" : ''}${lista(o.codigo).map(propio).join('\n')}
async function escenario() {
  ${dentroDe.join('\n  ')}${lista(o.escenario).length ? `\n  ${lista(o.escenario).map(propio).join('\n  ')}` : ''}
}
function ocultar() {}
function planos({ at, add }) {
${planos.map((p, i) => `  // ${i + 1}. ${historia[i].se_ve.replace(/\s+/g, ' ')}\n  add(${clave(p.en)}, (t, u) => ${p.lenta ? `{ const L = ${escribir(p.lenta)}; [t, u] = ralentizar(t, u, L); ` : ''}escenaDe(t, u, ${escribir(p.orden)}${p.js.length ? `, () => { ${p.js.map(propio).join('\n    ')} }` : ''})${p.lenta ? '; }' : ''});`).join('\n')}
}
`;
  return { escenas, historia: { nombra: o.nombra || {}, planos: historia }, errores, avisos, reusa: [...reusa], nuevas: planos.some((q) => [q.orden, q.orden.partida?.otra].some((x) => x && (x.pon || x.cosas.some((c) => c.animal || c.enJuego) || x.personas.some((y) => y.juega || y.rayos) || lugares[x.lugar?.split('__')[0]]?.base?.lejos))) };
}

/** La gente del canal tiene la cabeza grande: el carro crece lo justo para que quepa sentada. */
const tallaCarro = (c) => (c?.opciones?.tipo === 'suv' ? 1.08 : 1.15), esCarro = (c) => (typeof c === 'string' ? c : c?.objeto) === 'carro', COMO = ['apoya', 'acaricia', 'limpia', 'raspa', 'empuja', 'golpea', 'frota'];
/** Objetos de quien entrena, con su nombre: salen solos. */
function equipoDe(n, j) { return [...(j.con === 'mancuernas' ? ['mancuerna_i', 'mancuerna_d'] : j.con ? [j.con] : []), ...(j.estera ? ['colchoneta'] : [])].map((k) => `${n}_${k}`); }
const EQUIPO = { mancuerna_i: () => 'pz.crearMancuerna()', mancuerna_d: () => 'pz.crearMancuerna()', barra: () => 'pz.crearBarra()', dominadas: (n) => `pz.crearBarraDominadas({ alto: pz.altoDeDominada(${n}) })`, colchoneta: () => 'pz.crearColchoneta()' };

/** Gestos que existen, leídos de la base del video. */
/** Las palabras que van detrás del personaje: las de "subtitulos": { "detras", "fuertes" } o, si no las hay, las que caen en un plano cercano de una sola persona. */
function detrasDe(o, { voz, F, planos, cosas, mal }) {
  const x = o.subtitulos || {}, r = {};
  for (const k of Object.keys(x)) if (!['detras', 'fuertes'].includes(k)) mal(`subtitulos: no existe «${k}»; hay "detras" y "fuertes"`);
  for (const k of ['detras', 'fuertes']) if (x[k]) { if (!Array.isArray(x[k]) || x[k].some((q) => !Array.isArray(q) || !Number.isInteger(q[0]) || typeof q[1] !== 'string')) { mal(`subtitulos.${k} es una lista de [parte, "palabra"], como en "en"`); continue; } for (const q of x[k]) if (voz && !buscarPalabra(voz.lines, q)) mal(`subtitulos.${k}: no está «${q[1]}» en la parte ${q[0]}`); r[k] = x[k]; }
  if (!r.detras && voz && F) { const cerca = planos.flatMap(({ orden: q }, i) => (!q.partida && !q.titulo && q.personas.length === 1 && q.camara?.a.length === 1 && q.camara.a[0] === q.personas[0].quien && ['primer', 'medio'].includes(q.camara.tam) ? [{ ini: F[i].ini, fin: F[i].fin }] : [])); r.detras = elegirDetras(voz, cerca, Object.values(cosas).flatMap((c) => [c?.opciones?.texto, c?.opciones?.nombre].filter(Boolean))); }
  return r;
}
export function gestosDe(texto) { const tabla = /const GESTOS = \{([\s\S]*?)\n\};/.exec(texto)?.[1] || ''; return [...tabla.matchAll(/^ {2}(?:'([^']+)'|([\p{L}\w]+)):/gmu)].map((m) => m[1] || m[2]); }

/** Con errores, lo que de todas formas habrá que completar después: así se corrige en la misma vuelta. */
function loDemas(r, voz) {
  if (!r.historia?.planos.length) return ''; let l = []; try { l = controlar(r.historia, voz).filter((x) => /falta "(?:une|causa)"/.test(x)); } catch { /* lo que falla ya está en la lista de arriba */ }
  return l.length ? `\n  Y ya que estás, esto lo pedirá después:\n  ${l.join('\n  ')}` : '';
}
/** Escribe escenas.js e historia.json. Devuelve cuántos errores hay; con errores no escribe nada. */
export function pasoMontar(carpeta, voz, estimada = null) {
  const ruta0 = path.join(carpeta, 'planos.json'), escenas = path.join(carpeta, 'motor', 'escenas.js'); if (!fs.existsSync(ruta0)) throw new Error('Falta planos.json: formato en .agents/skills/vc-directo/ORDENES.md');
  let ordenes; try { ordenes = JSON.parse(fs.readFileSync(ruta0, 'utf8')); } catch (e) { throw new Error(`planos.json no es JSON válido: ${e.message}`); }
  const previo = fs.existsSync(escenas) ? fs.readFileSync(escenas, 'utf8') : '';
  const catalogo = new URL('../.agents/skills/vc-directo/catalogo/catalogo.json', import.meta.url), id = path.basename(carpeta), fichas = fs.existsSync(catalogo) ? JSON.parse(fs.readFileSync(catalogo, 'utf8')) : [], pulidas = fichas.filter((e) => e.video === id && e.estado === 'recomendada').map((e) => e.nombre);
  const web = path.join(carpeta, 'motor', 'web'), gestos = gestosDe(fs.readFileSync(path.join(web, 'gestos.js'), 'utf8')), fotos = fotosDe(fs.readFileSync(path.join(web, 'piezas.js'), 'utf8'));
  const sb = leerStoryboard(carpeta); let promesas = []; if (sb) ({ ordenes, errores: promesas } = fusionar(ordenes, sb)); // el storyboard manda; aquí solo se cumple
  let arreglos = []; ({ ordenes, arreglos } = arreglar(ordenes, { gestos, lugares: LISTOS, fotos: Object.keys(fotos) }));
  if (arreglos.length) console.log(`[montar] Corregido solo, no hay que tocar nada: ${arreglos.join(' · ')}`);
  const ocupados = nombresOcupados(web, [...Object.keys(ordenes.reparto || {}), ...Object.keys(ordenes.cosas || {})], lista(ordenes.codigo).join('\n'));
  const traidos = (s) => [...String(s || '').matchAll(/^import \{([^}]*)\}/gm)].flatMap((m) => m[1].split(',').map((x) => x.trim().split(/\s+as\s+/).pop())), hacer = () => montar(ordenes, { voz: voz || estimada, ocupados, previo, pulidas, id, catalogo: fichas, subtitulos: fs.existsSync(path.join(carpeta, 'motor', 'web', 'subtitulos.js')), conductor: fs.readFileSync(path.join(carpeta, 'motor', 'web', 'director.js'), 'utf8').includes('function alVolante('), astros: astrosDe(fs.readFileSync(path.join(carpeta, 'motor', 'web', 'director.js'), 'utf8')), cine: cineDe(fs.readFileSync(path.join(carpeta, 'motor', 'web', 'director.js'), 'utf8')), fotos, gestos });
  // una cosa que se llama como la pieza que se importa («carro» y carro()) también vive en ELENCO
  let r = hacer(); r.errores.unshift(...promesas); const chocan = traidos(r.escenas).filter((n) => !ocupados.motor.has(n) && (n in (ordenes.cosas || {}) || n in (ordenes.reparto || {}))); if (chocan.length) { chocan.forEach((n) => ocupados.motor.add(n)); r = hacer(); r.errores.unshift(...promesas); }
  for (const a of r.avisos) console.log(`  aviso · ${a}`);
  if (r.errores.length) { console.error(`[montar] ${r.errores.length} cosa(s) que corregir en planos.json; no se escribió nada:\n  ${r.errores.join('\n  ')}${loDemas(r, voz || estimada)}`); return r.errores.length; }
  if (r.nuevas && !fs.readFileSync(path.join(carpeta, 'motor', 'web', 'director.js'), 'utf8').includes('function jugar(')) { console.error('[montar] Este video se creó antes de las órdenes de animales, deportes, rayos X y campo: escribe esos planos con "js" o hazlos en un video nuevo'); return 1; }
  if (r.reusa.length) for (const x of reutilizar({ id, piezas: r.reusa })) console.log(`  copiada · ${x}`);
  fs.writeFileSync(escenas, r.escenas); fs.writeFileSync(path.join(carpeta, 'historia.json'), `${JSON.stringify(r.historia, null, 1)}\n`);
  console.log(`[montar] ${ordenes.planos.length} planos → motor/escenas.js e historia.json${voz ? '' : ' (aún sin voz: repítelo después para los tiempos)'}`); return 0;
}
