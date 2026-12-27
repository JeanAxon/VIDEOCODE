// Tomas de los beats 01 a 05. Los momentos salen siempre de la palabra dicha (v.s), nunca de un segundo escrito a mano.
import { actor, boligrafo, borroso, caido, calendario, cam, caminar, celular, cuerpo, fondoFijo, golpe, hoja, lim, llevar, manoEscribe, mezclar, mz, primerPlano, sentar, sostiene, sv } from '@libreria/personajes2d/index.js';
import { escenario } from '@libreria/escenarios2d/index.js';
import { vaso } from './_reuso/tres_cocos/utileria/recetas.js';
import { CASA, CREMA, HIJOS, LAMPARA, andres, andresCano, casaEntera, casaPartida, esposo, lugarTrozo, mama, mamaBaston, mamaCansada, mesaDeMadera, sillaFrente, trozoDe } from './montaje.js';

const ORDEN = ['andres', 'rosa', 'luis', 'marta'];
const en = (x, y, e, c, r = 0) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(1)}) scale(${e})">${c}</g>`;
const velo = (o, c = '#070A1C') => `<rect x="-400" y="-400" width="1600" height="2200" fill="${c}" opacity="${o.toFixed(3)}"/>`;
const opaco = (o, c) => (o <= 0 ? '' : o >= 1 ? c : `<g opacity="${o.toFixed(3)}">${c}</g>`);
const ambiental = (c) => `<g data-vc-ambiente="decorado">${c}</g>`;

/** Altura de la cadera de una persona en su pose (unidades de persona). */
const cadera = (p, pose) => -Number(p.dibuja(pose).match(/translate\(0 (-?[\d.]+)\)/)[1]);
/** Brazo `l` cuya muñeca llega al punto (px, py) del cuadro. `en` = { x, y, e, cad } de quien lo mueve. */
const llega = (l, { x, y, e, cad }, px, py, z = 80, mano = {}) => ({ meta: [(px - x) / e, (py - y) / e + cad, z], polo: [l, 0.5, -0.2], mundo: true, mano: { cierre: 0.5, abre: 0.1, ...mano } });

// ---------------------------------------------------------------- Beat 01
const BARRIO = { lugar: 'barrio', hora: 'dia', suelo: { tipo: 'pasto', sendero: 0, hasta: 13 }, camara: { alto: 1.6, horizonte: 540, foco: 1000 }, cosas: [{ tipo: 'arbol', x: -5.6, z: 17, alto: 460, semilla: 3 }, { tipo: 'arbol', x: 5.8, z: 18, alto: 520, semilla: 8 }] };
const SILLA_MAMA = 0.76; // la silla de casa, a la medida de mamá
const HX = [84, 246, 474, 636], HE = 0.47, HY = 942;
const TX = [142, 312, 408, 578], TY = 690, TE = 0.6; // dónde queda cada trozo cuando su dueño lo agarra
// Por dónde lo agarra: borde de fuera del trozo (unidades del trozo). Las tiras de los extremos tienen alero y pared.
const ASAS = [[[-74, -8], [-37, 92]], [[-66, -52], [-66, 66]], [[66, -52], [66, 66]], [[74, -8], [37, 92]]];

/** El trozo del hijo `i`: baja de la casa a sus manos y se mueve con cada tirón. */
function trozoEn(i, t, { rompe, tira }) {
  const l = i < 2 ? -1 : 1, baja = sv(t, tira - 0.34, tira + 0.08), agarrado = sv(t, tira + 0.02, tira + 0.2), tiron = agarrado * (0.5 + 0.5 * Math.sin((t - tira) * 9 + i * 0.9));
  const e = mz(0.86, TE, baja), x = mz(360 + 0.86 * (lugarTrozo(i) + (i - 1.5) * 24 * golpe(t, rompe, 0.36)), TX[i], baja) + l * 11 * tiron, y = mz(486, TY, baja) - 4 * tiron, giro = l * (3 * baja + 5 * tiron);
  const a = giro * Math.PI / 180, asa = ([u, v]) => [x + e * (u * Math.cos(a) - v * Math.sin(a)), y + e * (u * Math.sin(a) + v * Math.cos(a))];
  return { l, x, y, e, giro, tiron, asas: ASAS[i].map(asa) };
}
function hijoTirando(n, i, t, { entra, rompe, tira }) {
  const p = HIJOS[n], T = trozoEn(i, t, { rompe, tira }), lado = T.l, afuera = lado < 0 ? -90 - i * 60 : 810 + (3 - i) * 60;
  const llegada = sv(t, entra + (i % 2) * 0.04, entra + 0.5 + (i % 2) * 0.04), x = mz(afuera, HX[i], llegada), jala = sv(t, tira - 0.3, tira + 0.06);
  const parado = { guinada: 0, brazos: [caido(-1), caido(1)], cabeza: { gira: 0, cabecea: -8, ceja: 0.8, boca: 'abierta', ojo: 1.1 } };
  const G = -lado * 34, cad = cadera(p, { guinada: G }), base = { x, y: HY, e: HE, cad };
  // La mano del lado del trozo toma la parte baja y la otra la alta: los brazos no se cruzan.
  const agarra = (l) => { const [px, py] = T.asas[l === lado ? 0 : 1]; return llega(l, base, px + lado * 13, py, 120, { dir: [-lado, 0, 0.15], pulgar: [0, -1, 0.2], cierre: 0.8 }); };
  const jalando = { guinada: G * jala, ladeo: lado * (9 + 6 * T.tiron) * jala, brazos: [-1, 1].map((l) => (jala <= 0 ? caido(l) : jala >= 1 ? agarra(l) : llevar(l, caido(l), agarra(l), jala))), cabeza: { gira: lado * 8, cabecea: 0, ceja: -0.6, boca: ['seria', 'dientes', jala * (0.5 + 0.5 * T.tiron)] } };
  const pose = llegada < 1 ? mezclar(caminar(t * 2.2 + i * 0.3, { guinada: -lado * 60 }), parado, sv(llegada, 0.75, 1)) : jala > 0 ? jalando : parado;
  return actor(n, cuerpo(p, pose, { x, y: HY, e: HE, t, fase: i }));
}
function gancho(t, v) {
  const falta = v.s('faltes'), entra = v.s('cuatro') - 0.18, rompe = Math.min(v.s('hijos'), 2.7), tira = v.s('repartir');
  const vive = 1 - sv(t, falta - 0.05, falta + 0.5), raja = golpe(t, rompe, 0.36), tinte = sv(t, rompe, rompe + 0.3), suelta = tira - 0.34;
  const sacude = Math.sin(t * 70) * 7 * sv(t, rompe - 0.02, rompe) * (1 - sv(t, rompe + 0.05, rompe + 0.4));
  const casita = t < rompe ? casaEntera({ x: 0, y: 0 }) : t < suelta ? casaPartida({ x: 0, y: 0, hueco: 24 * raja, k: tinte, id: 'gancho' })
    : '';
  const trozos = ORDEN.map((_, i) => { const T = trozoEn(i, t, { rompe, tira }); return en(T.x, T.y, T.e, trozoDe(i, { id: `jalon_${i}` }), T.giro); }).join('');
  const sentada = sentar({ guinada: 0, brazos: 'regazo', cabeza: { gira: Math.sin(t * 2) * 7, cabecea: 2, ceja: 0.3, boca: 'sonrisa', ojo: t > 0.55 && t < 0.68 ? 0.1 : 1 } });
  const z = mz(1.62, 1, sv(t, falta - 0.25, entra + 0.35));
  return cam(fondoFijo(BARRIO) + (casita ? en(360 + sacude, 486, 0.86, actor('casa', casita)) : actor('casa', trozos))
    + ORDEN.map((n, i) => (t > entra - 0.05 ? hijoTirando(n, i, t, { entra, rompe, tira }) : '')).join('')
    + actor('silla', en(360, 965, 0.5 * SILLA_MAMA, sillaFrente()))
    + (vive > 0 ? opaco(vive, en(0, -26 * (1 - vive), 1, actor('mama', cuerpo(mama, sentada, { x: 360, y: 962, e: 0.5, t, sombra: vive > 0.6 })))) : ''), z, 360, 760, 0, mz(-150, -52, sv(t, falta - 0.25, entra + 0.35)));
}

const SALA = { lugar: 'sala', suelo: { tipo: 'cuarto', pared: CREMA, piso: '#C9A577', alfombra: '#8FB0A8' }, camara: { alto: 1.45, horizonte: 560, foco: 1000 }, cosas: [{ tipo: 'sofa', x: 0.9, z: 4.3, color: '#C98F4E' }, { tipo: 'cuadro', x: -0.55, z: 4.55, alto: 190 }, { tipo: 'estante', x: -1.35, z: 4.45 }, { tipo: 'lampara', x: -0.4, z: 4.4 }] };

function soloUno(t, v) {
  const cuida = v.s('cuidó'), A = { x: 246, y: 1150, e: 1, cad: cadera(andres, { guinada: 20 }) }, M = { x: 452, y: 1150, e: 1, cad: cadera(mama, { guinada: -16 }) }, paso = Math.sin(t * 3) * 3;
  const mira = sv(t, cuida, cuida + 0.35);
  const ella = { guinada: -16, brazos: [llega(-1, M, 424, 806 + paso, 130, { dir: [0.9, 0, 0.3], pulgar: [0, -1, 0.2], cierre: 0.35 }), caido(1)], cabeza: { gira: -12, cabecea: -6, ceja: 0.4, boca: 'sonrisa' } };
  // Una sola mano, la de su lado, bajo el codo de ella; el otro brazo descansa.
  const el = { guinada: 20, incl: 3, brazos: [caido(-1), llega(1, A, 350, 776 + paso, 110, { dir: [0.85, 0.35, 0.3], pulgar: [0.2, -1, 0.3], cierre: 0.4 })], cabeza: { gira: mz(16, 2, mira), cabecea: mz(10, 4, mira), ceja: 0.45, boca: 'sonrisa' } };
  return cam(borroso(fondoFijo(SALA, 0.12), 6) + actor('mama', cuerpo(mama, ella, { ...M, t, sombra: false })) + actor('andres', cuerpo(andres, el, { ...A, t, fase: 1, sombra: false })), 1 + 0.07 * sv(t, 0, 2.6), 350, 560);
}
function diezAnos(t, v) {
  const largo = Math.max(0.35, Math.min(0.75, v.dur - 0.35)), p = lim(t / largo), n = Math.min(10, 1 + Math.floor(p * 9.999)), pasa = n < 10 ? (p * 9.999) % 1 : 0, llega10 = golpe(t, largo * 0.92, 0.3);
  return borroso(fondoFijo(SALA, 0.25), 14) + en(360, 480, 1.02 + 0.1 * llega10, actor('calendario', calendario(String(n), 'AÑOS', undefined, pasa)), Math.sin(t * 9) * 1.2 * (1 - llega10));
}

// ---------------------------------------------------------------- Beat 02
function hojaVacia(t, v) {
  const cae = golpe(t, 0, 0.4), pluma = golpe(t, v.s('dejaste') - 0.05, 0.5);
  return cam(mesaDeMadera + en(360, mz(1500, 500, cae), 0.98, `<rect x="-268" y="-300" width="560" height="640" rx="8" fill="#1A0E08" opacity=".35"/>` + actor('hoja', hoja('TESTAMENTO', [], 560, 640)), mz(14, -3, cae))
    + en(mz(1050, 560, pluma), mz(420, 560, pluma), 2.5, boligrafo, mz(-250, -62, pluma)), 1 + 0.1 * sv(t, 0.3, v.dur), 360, 520);
}
function partesIguales(t, v) {
  const abre = golpe(t, 0.05, 0.4), igual = v.s('iguales');
  return mesaDeMadera + actor('casa', casaPartida({ hueco: 22 * abre, k: sv(t, 0, 0.25), id: 'cenital', mueve: (i) => { const q = lim((t - igual - i * 0.09) / 0.3); return { dy: -26 * Math.sin(q * Math.PI), r: 0 }; } }));
}
const COCINA_BORROSA = { lugar: 'cocina', suelo: { tipo: 'cuarto', pared: CREMA, piso: '#C9A577', ventana: { x: 0, cortina: '#F1C46A' } }, camara: { alto: 1.45, horizonte: 560, foco: 1000 }, cosas: [{ tipo: 'reloj', x: -1.2, z: 4.55 }] };
function cansado(t, v) {
  const sube = golpe(t, 0, 0.4), y = mz(900, 668, sube), baja = sv(t, 0.1, 0.55), cierra = t > 1.0 && t < 1.14 ? 0.1 : 1, E = 1.5, e = 0.86;
  const A = { x: 360, y: 1352, e: E, cad: cadera(andres, {}) }, ASA = 50; // media anchura del trozo por donde lo toma
  const mano = (l) => llega(l, A, 360 + l * (ASA * e + 46), y + 66, 190, { dir: [-l * 0.9, -0.35, 0.2], pulgar: [-l * 0.3, -0.5, 1], cierre: 0.45 });
  const pose = { guinada: 0, brazos: [mano(-1), mano(1)], cabeza: { gira: 4, cabecea: mz(-2, 20, baja), ceja: 0.9, parpado: 0.45, ojo: 0.9 * cierra, my: 0.4 * baja, boca: 'seria' } };
  // El trozo va delante del pecho; sus propias manos se repiten encima, recortadas, para que lo agarren por los bordes.
  const suyo = cuerpo(andres, pose, { ...A, t, sombra: false }), X = ASA * e;
  const dedos = [-1, 1].map((l) => `<rect x="${(l < 0 ? 360 - X - 90 : 360 + X - 34).toFixed(1)}" y="${(y - 20).toFixed(1)}" width="124" height="150"/>`).join('');
  return borroso(fondoFijo(COCINA_BORROSA, 0.25), 14) + cam(actor('andres', suyo) + actor('trozo', en(360, y, e, trozoDe(0, { id: 'mano' })))
    + `<clipPath id="manos_trozo">${dedos}</clipPath><g clip-path="url(#manos_trozo)">${suyo}</g>`, 1 + 0.05 * sv(t, 0, 2), 360, 480);
}
function noCrece(t, v) {
  const intento = Math.max(0, Math.sin(lim((t - 0.35) / 0.5) * Math.PI)) + Math.max(0, Math.sin(lim((t - 1.25) / 0.5) * Math.PI));
  const lugares = [[128, 250, -14], [598, 280, 11], [112, 515, 9], [612, 545, -9], [150, 765, -7], [580, 790, 13]];
  const hojas = lugares.map(([x, y, r], i) => { const c = golpe(t, i * 0.2, 0.45); return c <= 0 ? '' : en(mz(x + (i % 2 ? 90 : -90), x, c), mz(-260, y, c), 0.46, calendario(String(i + 1), 'AÑOS'), mz(r + (i % 2 ? 70 : -70), r, c)); }).join('');
  return mesaDeMadera + `<g data-vc-ambiente="hojas">${hojas}</g>` + en(360, 500, 1.42 * (1 + 0.035 * intento), actor('trozo', trozoDe(0, { id: 'mesa' })), Math.sin(t * 40) * 0.7 * intento);
}

// ---------------------------------------------------------------- Beat 03
const COCINA_DIA = { lugar: 'cocina', suelo: { tipo: 'cuarto', pared: CREMA, piso: '#C9A577', ventana: { x: 0, cortina: '#F1C46A' } }, camara: { alto: 1.45, horizonte: 505, foco: 950 } };
function cruzaCocina(t, v) {
  const x = mz(-0.95, 0.35, lim(t / Math.max(1.2, v.dur)));
  return escenario({ ...COCINA_DIA, cosas: [{ tipo: 'nevera', x: 1.5, z: 4.4 }, { tipo: 'reloj', x: -1.2, z: 4.55 }, { tipo: 'mesa', x: -0.35, z: 4.05, ancho: 130, color: '#A9683A' }, LAMPARA],
    personas: [{ svg: actor('silla', en(0, 0, SILLA_MAMA, sillaFrente())), x: 0.78, z: 3.75 }, { svg: actor('mama', mama.dibuja({ ...caminar(t * 1.05, { guinada: 62 }), cabeza: { gira: -22, cabecea: 2, boca: 'sonrisa', ceja: 0.2 } })), x, z: 3.1 }] }, 0);
}
function susto(t) {
  const cae = sv(t, 0.08, 0.75), T = Math.sin(t * 50) * 3 * (1 - cae);
  return cam(borroso(escenarioFijoCocina(), 6) + primerPlano(mama, { gira: mz(6, -14, cae), cabecea: -10, ojo: 1.35, ceja: 1, boca: ['media', 'abierta', sv(t, 0, 0.14)] }, { x: 360 + T, y: mz(470, 500, cae), e: 2, giro: mz(0, 8, cae), nombre: 'mama' }), 1.42, 360, 500, mz(0, 40, cae), 0, mz(0, -19, cae));
}
const escenarioFijoCocina = () => fondoFijo({ ...COCINA_DIA, cosas: [{ tipo: 'reloj', x: -1.2, z: 4.55 }, LAMPARA] }, 0.12);
function sillaVolcada(t) {
  const vibra = Math.sin(t * 60) * 1.6 * (Math.sin(t * 9) > 0 ? 1 : 0), mece = 7 * Math.exp(-t * 4) * Math.cos(t * 13), luz = 0.6 + 0.4 * Math.sin(t * 9);
  const piso = fondoFijo({ ...COCINA_DIA, camara: { alto: 1.45, horizonte: -130, foco: 1250 }, cosas: [] });
  // La silla descansa sobre su costado: el borde del asiento (25 cm) queda en el piso.
  const silla = `<ellipse cx="300" cy="672" rx="280" ry="24" fill="#2A170C" opacity=".45" data-vc-apoyo="silla"/>` + en(92, 672, 0.92, `<g transform="rotate(${(90 + mece).toFixed(2)}) translate(-118 0)">${sillaFrente()}</g>`);
  return cam(piso + actor('silla', silla) + `<ellipse cx="520" cy="772" rx="190" ry="70" fill="#8FD3FF" opacity="${(0.32 * luz).toFixed(2)}"/>`
    + actor('celular', `<g transform="translate(${(520 + vibra).toFixed(1)} 772) scale(1 .5) rotate(58)"><g transform="scale(.42)"><rect x="-150" y="-280" width="300" height="600" rx="38" fill="#05060D"/>${celular(`<circle cy="-60" r="70" fill="#35A862"/><rect x="-90" y="70" width="180" height="26" rx="13" fill="#FFFFFF"/><rect x="-60" y="120" width="120" height="20" rx="10" fill="#C9E6FF"/>`, '#4C8FD8')}</g></g>`), 1 + 0.08 * sv(t, 0, 1.6), 380, 640);
}
const CUARTO = { lugar: 'dormitorio', hora: 'noche', suelo: { tipo: 'cuarto', pared: CREMA, piso: '#C9A577', alfombra: '#5E86C4', ventana: { x: -1.05, w: 0.9, cortina: '#7A5BC4' } }, camara: { alto: 1.45, horizonte: 440, foco: 1200 }, cosas: [{ tipo: 'cama', x: 0.1, z: 4.1, ancho: 200, escala: 0.82, color: '#8C6BC8' }, { tipo: 'lampara', x: 1.3, z: 4.35 }] };
const retrato = () => `<g data-vc-ambiente="retrato"><rect x="-84" y="-104" width="168" height="208" rx="6" fill="#8A5230" stroke="#0B0D18" stroke-width="5"/><clipPath id="retrato_esposo"><rect x="-68" y="-88" width="136" height="176"/></clipPath><g clip-path="url(#retrato_esposo)"><rect x="-68" y="-88" width="136" height="176" fill="#8FB7C4"/>${primerPlano(esposo, { gira: -8, boca: 'sonrisa', ceja: 0.3 }, { x: 0, y: -4, e: 0.62 })}</g></g>`;
function viudaSola(t, v) {
  const sola = v.s('sola'), aleja = sv(t, sola - 0.55, sola + 0.35), apaga = sv(t, sola, sola + 0.12), baja = sv(t, 1.0, 1.5);
  const pose = sentar({ guinada: 14, brazos: 'regazo', cabeza: { gira: mz(38, 14, baja), cabecea: mz(-16, 14, baja), ceja: 1, boca: 'seria', parpado: 0.25 } });
  const cuarto = fondoFijo(CUARTO), M = { x: 285, y: 862, e: 0.72 };
  const escena = cuarto + en(505, 330, 1, actor('retrato', retrato())) + velo(0.62 * apaga);
  return cam(escena + actor('mama', cuerpo(mama, pose, { ...M, t })) + velo(0.24 * apaga), mz(1.22, 0.62, aleja), 360, mz(560, 520, aleja));
}

// ---------------------------------------------------------------- Beat 04
function llegaCarro(t, v) {
  const x = mz(-5.2, -0.15, golpe(t, 0, 0.95)), sale = sv(t, 0.8, 1.15), saluda = sv(t, 1.05, 1.3), A = { x: 470, y: 720, e: 0.4 };
  const cad = cadera(andres, {}), pose = { guinada: 0, brazos: [caido(-1), saluda > 0 ? llevar(1, caido(1), { meta: [120, -330 + Math.sin(t * 16) * 8, 40], polo: [1, 0.4, 0], mano: { dir: [0.1 + Math.sin(t * 16) * 0.3, -1, 0], pulgar: [-1, 0, 0], cierre: 0.05, abre: 0.6 } }, saluda) : caido(1)], cabeza: { gira: -12, ceja: 0.4, boca: 'sonrisa' } };
  const base = { ...BARRIO, camara: { alto: 1.6, horizonte: 540, foco: 1000 } };
  const persona = sale > 0 ? [{ svg: actor('andres', `<g transform="translate(0 ${(330 * (1 - sale)).toFixed(1)})">${andres.dibuja(pose)}</g>`), x: 0.95, z: 8.6 }] : [];
  return cam(escenario({ ...base, cosas: [...BARRIO.cosas, { ...CASA, x: 0, z: 16.4 }, { tipo: 'carro', x, z: 7.6, color: '#E9EDF3', avanza: x }], personas: persona }, 0), mz(1, 1.22, sv(t, 0.7, v.dur)), 420, 640);
}
function abrazo(t) {
  const junta = sv(t, 0, 0.42), A = { x: mz(170, 268, junta), y: 1150, e: 1, cad: cadera(andres, { guinada: 24 }) }, M = { x: 446, y: 1150, e: 1, cad: cadera(mamaBaston, { guinada: -24 }) };
  const frente = fondoFijo({ ...BARRIO, camara: { alto: 1.5, horizonte: 560, foco: 1000 }, cosas: [{ ...CASA, x: 0.55, z: 5.6 }] });
  const mece = Math.sin(t * 3.2) * 1.5 * junta, cierra = mz(1, 0.12, sv(t, 0.35, 0.55));
  // Abrazo de lado: las cabezas quedan una junto a la otra y se ven las dos caras.
  const ella = { guinada: -24, ladeo: -5 * junta, brazos: [llevar(-1, caido(-1), llega(-1, M, 330, 758, 130, { dir: [-0.9, -0.3, 0.2], pulgar: [0, -1, 0.3], cierre: 0.1, abre: 0.2 }), junta), caido(1)], cabeza: { gira: 0, cabecea: -4, ladea: -8 * junta, ojo: cierra, ceja: 0.6, boca: 'sonrisa' } };
  const el = { guinada: 24, ladeo: 4 * junta, brazos: [caido(-1), llega(1, A, mz(330, 476, junta), mz(760, 716, junta), -40, { dir: [0.9, 0.3, 0.2], pulgar: [0, -1, 0.2], cierre: 0.2 })], cabeza: { gira: 0, cabecea: 8, ladea: 6 * junta, ceja: 0.5, boca: 'sonrisa' } };
  // El brazo pasa por detrás de ella; solo su mano se repite encima, sobre el hombro.
  const suyo = cuerpo(andres, el, { ...A, t, fase: 1, sombra: false });
  return cam(borroso(frente, 2) + actor('andres', suyo) + actor('mama', cuerpo(mamaBaston, ella, { ...M, t, sombra: false })) + (junta > 0.9 ? `<clipPath id="mano_abrazo"><rect x="484" y="670" width="90" height="100"/></clipPath><g clip-path="url(#mano_abrazo)">${suyo}</g>` : ''), 1.02 + 0.06 * sv(t, 0, 1.6), 370, 600, 0, 0, mece * 0.4);
}
const VISITAS = { lugar: 'dormitorio', hora: 'dia', suelo: { tipo: 'cuarto', pared: CREMA, piso: '#C9A577', alfombra: '#C97B5A', ventana: { x: -1.0, w: 0.9, cortina: '#8FB0A8' } }, camara: { alto: 1.45, horizonte: 440, foco: 1200 }, cosas: [{ tipo: 'cama', x: 0, z: 4.1, ancho: 215, escala: 0.95, color: '#5B9BD5' }] };
function visitas(t, v) {
  const dos = v.s('dos'), entra = sv(t, dos - 0.22, dos + 0.2), bota = Math.exp(-t * 6) * Math.sin(t * 22) * 9;
  const pose = sentar({ guinada: 14, brazos: 'regazo', cabeza: { gira: Math.sin(t * 2.6 - 0.8) * 34, cabecea: -6, ceja: 0.5, boca: 'calma' } });
  const marca = golpe(t, dos, 0.3);
  return cam(fondoFijo(VISITAS) + actor('andres', cuerpo(andres, pose, { x: 262, y: 868 + bota, e: 0.66, t }))
    + en(548, 335, 0.44, actor('calendario', calendario('2', 'MESES')) + (marca > 0 ? `<ellipse cy="33" rx="${(165 * marca).toFixed(1)}" ry="${(136 * marca).toFixed(1)}" fill="none" stroke="#E23B3B" stroke-width="14"/>` : '')), mz(1, 2.15, entra), mz(360, 548, entra), mz(560, 340, entra), mz(0, -188, entra), mz(0, 130, entra));
}
/** El mismo paseo por la sala: en 04 con ánimo; en 05 (`cansada`) más lento y encorvado. */
function paseo(t, { cansada = false } = {}) {
  const ritmo = cansada ? 0.42 : 0.8, vel = cansada ? 0.09 : 0.26, G = 38, ella = cansada ? mamaCansada : mamaBaston;
  const A = { x: 252, y: 985, e: 0.76 }, M = { x: 430, y: 985, e: 0.76 }, pasoA = caminar(t * ritmo, { guinada: G }), pasoM = caminar(t * ritmo + 0.5, { guinada: G });
  const cA = cadera(andres, pasoA), cM = cadera(ella, pasoM);
  const poseM = { ...pasoM, brazos: [llega(-1, { ...M, cad: cM }, 350, 698, 110, { dir: [-0.9, 0, 0.3], pulgar: [0, -1, 0.2], cierre: 0.35 }), { flex: 26 + Math.sin(t * ritmo * 6.283) * 8, abd: 10, giro: 0, dobla: 24, mano: { cierre: 0.9 } }], cabeza: cansada ? { gira: -10, cabecea: 20, ceja: 1, boca: 'seria', parpado: 0.4 } : { gira: -34, cabecea: -6, ceja: 0.4, boca: 'sonrisa' } };
  const poseA = { ...pasoA, brazos: [llega(-1, { ...A, cad: cA }, 314, 728, 110, { dir: [0.9, 0, 0.2], pulgar: [0, -1, 0.2], cierre: 0.55 }), llega(1, { ...A, cad: cA }, 362, 690, 40, { dir: [0.9, 0.2, 0], pulgar: [0, -1, 0.3], cierre: 0.45 })], cabeza: cansada ? { gira: -4, cabecea: 14, ceja: 1, boca: 'seria' } : { gira: -12, cabecea: 8, ceja: 0.4, boca: 'sonrisa' } };
  return escenario({ ...SALA, camara: { ...SALA.camara, horizonte: 545, foco: 1000, x: -0.25 + t * vel } }, 0) + actor('mama', cuerpo(ella, poseM, { ...M, t })) + actor('andres', cuerpo(andres, poseA, { ...A, t, fase: 1 }));
}

// ---------------------------------------------------------------- Beat 05
function mesesAnos(t, v) {
  const anos = v.s('años'), p = lim(t / Math.max(0.3, anos)), q = lim((t - anos) / 0.75), enAnos = t >= anos, canas = sv(t, anos, anos + 0.8);
  const n = enAnos ? Math.min(10, 1 + Math.floor(q * 9.99)) : Math.min(11, 2 + Math.floor(p * 9.99)), pasa = enAnos ? (q < 1 ? (q * 9.99) % 1 : 0) : (p * 9.99) % 1;
  const vuelan = Array.from({ length: 12 }, (_, i) => { const s = i < 4 ? i * anos / 4 : anos + (i - 4) * 0.09, d = i < 4 ? 1.1 : 0.7, k = lim((t - s) / d); if (k <= 0 || k >= 1) return ''; const a = i < 4 ? 1.2 + i * 0.25 : -2.6 + i * 0.52, r = (i < 4 ? 620 : 860) * k; return en(195 + Math.cos(a) * r * 0.9, 410 + Math.sin(a) * r + (i < 4 ? 0 : 260 * k * k), 0.4, calendario(String((i % 11) + 1), i < 4 ? 'MESES' : 'AÑOS'), (i % 2 ? 1 : -1) * 260 * k); }).join('');
  const pose = { guinada: -10, incl: mz(2, 9, canas), brazos: [caido(-1), caido(1)], cabeza: { gira: mz(-30, -12, canas), cabecea: mz(0, 12, canas), ceja: mz(0.3, 1, canas), parpado: 0.45 * canas, boca: ['calma', 'seria', canas] } };
  const pon = { x: 530, y: 1560, e: 1.5, sombra: false };
  return borroso(fondoFijo(SALA, 0.2), 14) + actor('andres', cuerpo(andres, pose, pon) + opaco(canas, cuerpo(andresCano, pose, pon)))
    + ambiental(vuelan) + en(188, 420, 0.6, actor('calendario', calendario(String(n), enAnos ? 'AÑOS' : 'MESES', undefined, pasa)), Math.sin(t * 20) * 1.5);
}
const OFICINA = { lugar: 'oficina', suelo: { tipo: 'cuarto', pared: '#C9D6EA', piso: '#7F8AA8', ventana: { x: -0.9, w: 1.2, cortina: null } }, camara: { alto: 1.45, horizonte: 480, foco: 1000 } };
const credencial = hoja('EMPLEADO', [{ t: 'ANDRÉS', y: 158, fs: 46 }], 350, 200);
const CRED = { x: 543, y: 620, e: 0.28 }; // de pie sobre el tablero: su borde de abajo toca la mesa
function dejaTrabajo(t, v) {
  const suelta = 0.62, seVa = sv(t, suelta + 0.25, suelta + 1.2), z = 4, k = 1000 / z / 471, aleja = sv(t, suelta + 0.1, suelta + 0.75), X = mz(0.72, 1.9, seVa);
  const cad = cadera(andresCano, { guinada: 0 }), base = { x: 360 + 0.72 * 250, y: 480 + 1450 / z, e: k, cad }, baja = sv(t, 0, 0.5);
  const mano = llega(-1, base, CRED.x - 4, mz(570, CRED.y - 22, baja), 120, { dir: [0.1, 1, 0.1], pulgar: [0.2, 0, 1], cierre: 0.5 });
  if (t < suelta) mano.objeto = { svg: `<g transform="translate(0 ${(100 * CRED.e / k - 6).toFixed(1)}) scale(${(CRED.e / k).toFixed(3)})">${actor('credencial', credencial)}</g>`, agarre: 'pinza', plano: 'camara' };
  const quieto = { guinada: 0, brazos: [mano, caido(1)], cabeza: { gira: 0, cabecea: 24, ceja: 1, boca: 'seria', parpado: 0.3 } };
  const pose = seVa <= 0 ? quieto : mezclar(quieto, { ...caminar(t * 1.2, { guinada: 72 }), cabeza: { cabecea: 16, ceja: 1, boca: 'seria' } }, sv(seVa, 0, 0.2));
  return cam(escenario({ ...OFICINA, cosas: [{ tipo: 'escritorio', x: 0, z: 3.6, espejo: true }, { tipo: 'estante', x: -1.5, z: 4.45, semilla: 7 }, { tipo: 'reloj', x: 0.3, z: 4.55 }], personas: [{ svg: actor('andres', andresCano.dibuja(pose)), x: X, z }] }, 0)
    + (t >= suelta ? en(CRED.x, CRED.y, CRED.e, actor('credencial', credencial)) : ''), mz(2.35, 1.12, aleja), mz(520, 420, aleja), 590, mz(-150, -40, aleja), mz(-20, 0, aleja));
}
const LISTA = { x: 208, y: 300, e: 0.64 }, FILAS = [{ t: 'BAÑO 7:00', y: 190, fs: 48 }, { t: 'MEDICINAS 8:00', y: 290, fs: 48 }];
const marca = (y, p) => (p <= 0 ? '' : `<path d="M198 ${y - 14}L214 ${y + 2}L244 ${y - 40}" pathLength="1" stroke-dasharray="1" stroke-dashoffset="${(1 - p).toFixed(3)}" fill="none" stroke="#1FA35C" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>`);
function rutina(t, v) {
  const med = v.s('medicinas'), abre = sv(t, med - 0.45, med + 0.1), m1 = sv(t, v.s('bañarte') + 0.12, v.s('bañarte') + 0.5), m2 = sv(t, med + 0.35, med + 0.6);
  const A = { x: 262, y: 985, e: 0.66 }, M = { x: 530, y: 955, e: 0.66 }, G = 40, cA = cadera(andresCano, { guinada: G }), ofrece = sv(t, med - 0.15, med + 0.3);
  const lista = en(LISTA.x, LISTA.y, LISTA.e, actor('lista', hoja('CADA DÍA', FILAS, 545, 390)) + marca(-195 + 190, m1) + marca(-195 + 290, m2));
  const agarre = { svg: `<g transform="translate(0 34) scale(.36)">${actor('vaso', vaso(0.75, t, 0.4))}</g>`, agarre: 'puno', plano: 'camara' };
  const poseA = { guinada: G, incl: 8, brazos: [caido(-1), { ...llega(1, { ...A, cad: cA }, mz(350, 410, ofrece), 742, 90, { dir: [0.95, -0.1, 0.2], pulgar: [0, -1, 0.2], cierre: 0.6 }), objeto: agarre }], cabeza: { gira: 10, cabecea: 14, ceja: 0.6, boca: 'calma' } };
  const cM = cadera(mamaCansada, sentar({ guinada: -14 }));
  const poseM = { ...sentar({ guinada: -14, brazos: 'regazo', cabeza: { gira: -28, cabecea: -8, ceja: 0.7, boca: ['seria', 'sonrisa', ofrece] } }) };
  poseM.brazos = [ofrece > 0 ? llevar(-1, poseM.brazos[0], llega(-1, { ...M, cad: cM }, 462, 762, 120, { dir: [-0.9, -0.1, 0.3], pulgar: [0, -1, 0.2], cierre: 0.3 }), ofrece, 20) : poseM.brazos[0], poseM.brazos[1]];
  const cuarto = fondoFijo({ ...SALA, camara: { alto: 1.45, horizonte: 535, foco: 1000 }, cosas: [{ tipo: 'sofa', x: 0.8, z: 3.75, ancho: 175, color: '#C98F4E' }, { tipo: 'lampara', x: 1.35, z: 4.4 }] });
  const punta = m1 < 0.42 ? [198 + 16 * m1 / 0.42, -19 + 16 * m1 / 0.42] : [214 + 30 * (m1 - 0.42) / 0.58, -3 - 42 * (m1 - 0.42) / 0.58];
  const escribe = abre < 0.6 ? manoEscribe(andresCano, LISTA.x + punta[0] * LISTA.e, LISTA.y + punta[1] * LISTA.e + 700 * sv(abre, 0, 0.6), t, { activo: 0, e: 1.25 }) : '';
  return cam(cuarto + lista + actor('mama', cuerpo(mama, poseM, { ...M, t })) + (abre > 0.05 ? actor('andres', cuerpo(andresCano, poseA, { ...A, t, fase: 1 })) : '') + escribe, mz(1.75, 1, abre), mz(205, 360, abre), mz(300, 560, abre), mz(150, 0, abre), mz(170, 0, abre));
}

export const PLANOS_01_05 = {
  beat_01: [{ en: 'inicio', svg: gancho }, { en: 'uno', svg: soloUno }, { en: 'diez', svg: diezAnos }],
  beat_02: [{ en: 'inicio', svg: hojaVacia }, { en: 'partes', svg: partesIguales }, { en: 'años', svg: cansado }, { en: 'agrandan', svg: noCrece }],
  beat_03: [{ en: 'inicio', svg: cruzaCocina }, { en: 'caída', svg: susto }, { en: 'cocina', svg: sillaVolcada }, { en: 'viuda', svg: viudaSola }],
  beat_04: [{ en: 'inicio', svg: llegaCarro }, { en: 'muda', svg: abrazo }, { en: 'visitas', svg: visitas }, { en: 'volvías', svg: (t) => paseo(t) }],
  beat_05: [{ en: 'inicio', svg: (t) => paseo(t, { cansada: true }) }, { en: 'meses', svg: mesesAnos }, { en: 'Entonces', svg: dejaTrabajo }, { en: 'bañarte', svg: rutina }],
};
