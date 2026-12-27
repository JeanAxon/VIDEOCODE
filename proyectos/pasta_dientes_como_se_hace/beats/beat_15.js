// Beat 15 · El mismo mordisco: encuadre gemelo del beat 1, hoy → muerde → se congela y no duele → te mira y abre la tienda → la suegra ronca y le deja el tubo.
import { V3, mez, lim } from '@libreria/piezas3d/index.js';
import { palabra, duracionDe, S } from '../utileria/mundo.js';
import { GESTOS, mezclar } from '../utileria/actuaciones.js';
import { actuar as moverse, CAIDA, DE_PIE, ALTO } from '../utileria/epocas.js';
import { orientar } from '../utileria/aseo_objetos.js';
import { campamento, enCuerpo, TIENDA } from '../utileria/campamento.js';
import { planos as gemelos } from './beat_01.js';

const ID = 'beat_15'; const P = (x, n) => palabra(ID, x, n); const FIN = duracionDe(ID);
const T = { trece: P('Trece'), mil: P('mil'), despues: P('después'), muerde: P('muerdes'), otra: P('otra'), jabali: P('jabalí'), y: P('y'), no: P('no'), duele: P('duele'), cuenta: P('Cuéntaselo'), quien: P('quien'), casa: P('casa'), se: P('se'), acuesta: P('acuesta'), sin: P('sin'), lavarse: P('lavarse'), dientes: P('dientes') };
const { x: TX, z: TZ } = TIENDA; const YO = [TX - 0.62, 0, TZ + 0.30]; const MANO = [TX - 0.250, 0.500, TZ - 0.47]; /* palma de la suegra */
export const planos = [
  { ...gemelos[0], t: 0 },
  { ...gemelos[1], t: T.muerde - 0.10 },
  { ...gemelos[2], t: T.jabali - 0.04, de: [[0.25, 1.32, 2.45], [0.02, 1.22, 0.12]], a: [[0.18, 1.30, 2.05], [0.02, 1.23, 0.14]] },
  { t: T.cuenta - 0.06, tipo: 'PM_A_CAMARA', de: [[TX - 0.22, 1.46, TZ + 4.35], [TX - 0.33, 1.02, TZ + 0.1]], a: [[TX - 0.20, 1.42, TZ + 4.10], [TX - 0.30, 1.02, TZ + 0.1]], fov: 33 },
  { t: T.se - 0.04, tipo: 'PP_REMATE', de: [[TX + 0.03, 1.12, TZ + 1.25], [TX - 0.01, 0.610, TZ - 0.72]], a: [[TX + 0.01, 1.08, TZ + 1.05], [TX - 0.02, 0.600, TZ - 0.72]], fov: 34 },
];
const ESPERA = { ...GESTOS.concentrado, boca: -0.45, abreBoca: 0.0, ladeo: 0.35, ancho: 0.095, ceja: 0.75, abre: 1.0, abreI: 0.0, abreD: 1.18, abajo: 0.3, pena: 0.9, enojo: 0.1, aprieta: 0.6 };
const ALIVIO = { ...GESTOS.sonrisa, boca: 1.0, abreBoca: 0.060, ceja: 0.95, abre: 0.95 };
/** Mismo arco que en el beat 1, con otro final. */
function comer(p, t) {
  const sube = S(t, 0.42, T.muerde - 0.02); const baja = S(t, T.muerde + 0.56, T.muerde + 0.92); const golpe = S(t, T.jabali - 0.06, T.jabali + 0.08); const espera = S(t, T.y - 0.30, T.y - 0.08); const bien = S(t, T.duele - 0.04, T.duele + 0.22); const quieto = golpe * (1 - bien);
  const abre = 0.155 * S(t, 0.75, T.muerde) * (1 - S(t, T.muerde + 0.18, T.muerde + 0.32)); const mastica = Math.max(S(t, T.muerde + 0.62, T.muerde + 0.78) * (1 - golpe), S(t, T.duele + 0.30, T.duele + 0.45)); const m = Math.sin((t - T.muerde) * 12); const tira = S(t, T.muerde + 0.30, T.muerde + 0.52) * (1 - baja);
  const come = { ...GESTOS.feliz, boca: 0.85 * (1 - S(t, 0.6, T.muerde)) + mastica * 0.65, abreBoca: abre + mastica * 0.018 * Math.max(0, m), ladeo: mastica * 0.35 * Math.sin((t - T.muerde) * 6), ceja: 0.45 - 0.3 * mastica, abre: mez(1.05, 0.62, Math.max(tira, mastica * 0.9)), abajo: 0.25 + 0.35 * mastica, mira: [-0.22 * (1 - sube), -0.10] };
  const busca = 0.55 * Math.sin((t - T.y) * 6.2); const luce = mezclar(ALIVIO, { ...come, boca: 0.95 }, S(t, T.duele + 0.34, T.duele + 0.50)); const g = mezclar(mezclar(mezclar(come, 'susto', golpe), { ...ESPERA, mira: [busca, 0.06] }, espera), luce, bien); const respira = 0.008 * Math.sin(t * 2.4) * (1 - quieto); const brinco = bien * Math.exp(-(t - T.duele) * 4) * Math.abs(Math.sin((t - T.duele) * 11));
  p.posar({ inclina: [mez(0.04 + 0.10 * sube * (1 - baja), -0.13, quieto) + respira - 0.02 * bien, 0.03 * bien * Math.sin(t * 6)], gira: [mez(-0.02 + 0.03 * mastica - 0.16 * tira, -0.06 + 0.10 * espera, quieto) - 0.05 * brinco, mez(-0.10 * (1 - sube), 0.05 + 0.05 * busca * espera, quieto), 0.02 * mastica * m + 0.05 * bien * Math.sin(t * 6)], gesto: g, arrugas: false, alza: 0.045 * quieto * espera + 0.02 * golpe * (1 - espera) + 0.02 * brinco, pieAlza: 0.06 * quieto,
    pierna: { boca: sube * (1 - baja), lejos: 0.03 * tira, G: [mez(mez(-0.36, -0.13, sube), mez(-0.33, -0.215, bien), golpe), mez(mez(mez(0.66, 0.84, S(t, 0, 0.35)), 0.74, sube), 0.80 + 0.02 * bien, golpe) + 0.012 * Math.sin(t * 3) * (1 - quieto), mez(0.34, 0.37, sube)], A: [mez(-0.22, -0.30, golpe), 0.95, mez(0.18, 0.40, golpe)], F: [mez(0.35, mez(0.85, -0.55, baja), sube * (1 - golpe)), 0, 1], mordida: t > T.muerde + 0.32 }, izq: { mejilla: 0.80 * espera * (1 - S(t, T.duele - 0.02, T.duele + 0.30)) } }); return g;
}
export default { id: ID, duracion: FIN, perezoso: true, preparar() { campamento(); }, actualizar(ctx, t) {
  const K = campamento(); const { m, p, e, tienda, suegra } = K; const cam = m.base.camara; let k = 0; while (k < 4 && t >= planos[k + 1].t) k += 1; K.entrar(); m.camara(t, planos, FIN); K.acomodar(t); const ronca = Math.sin(t * 5.2);
  if (k < 3) { const g = comer(p, t); K.mangas.seguir(); e.dientes('blanco', 0.5); e.hilera(g, false); tienda.abrir(0); suegra.raiz.visible = K.cama.visible = false; K.humo(t); m.marcarBoca(true);
  } else if (k === 3) {
    /* de pie junto a la tienda: te mira, señala con la pierna y baja el cierre */
    const ab = S(t, T.casa - 0.22, T.se - 0.02); tienda.abrir(ab); K.cama.visible = true; K.cama.respira(ronca); K.dormir(ronca, lim(0.5 + 0.5 * ronca), MANO); p.raiz.position.set(YO[0], ALTO, YO[2]); const sen = S(t, T.cuenta + 0.10, T.cuenta + 0.42); const agarra = S(t, T.quien - 0.10, T.casa - 0.24); const va = 0.03 * Math.sin((t - T.cuenta) * 13) * sen * (1 - agarra); const mir = S(t, T.quien + 0.06, T.casa - 0.05); const g = mezclar({ ...GESTOS.sonrisa, abreBoca: 0.05 + 0.03 * Math.max(0, Math.sin(t * 15)) * (1 - mir), ceja: 0.9 }, { ...GESTOS.feliz, ceja: 0.9, mira: [0.55, -0.15] }, mir);
    const c = enCuerpo(p); const yz = tienda.cierre(ab); const Q = c.L([TX, yz - 0.03, TZ + 0.045]); const h = { a: CAIDA[1], b: { tipo: 'yemas', punta: Q, dedos: [0.72, -0.20, -0.62], palma: [-0.35, -0.55, -0.72], codo: [0.7, -0.8, 0.1] }, k: agarra, arco: 0.10 };
    moverse(p, { patas: DE_PIE, inclina: [0.02 + 0.10 * ab, -0.05 * agarra], gira: [0.04 * mir, 0.40 * mir, 0.06 * Math.sin(t * 5) * (1 - mir)], gesto: g, alza: 0.012 * sen, der: CAIDA[0], izq: h }); p.posar({ patas: DE_PIE, inclina: [0.02 + 0.10 * ab, -0.05 * agarra], gira: [0.04 * mir, 0.40 * mir, 0.06 * Math.sin(t * 5) * (1 - mir)], gesto: g, alza: 0.012 * sen, pierna: { boca: 0, G: [mez(-0.34, -0.16, sen), mez(0.62, 0.70, sen) + va, mez(0.30, 0.36, sen)], A: [mez(-0.10, 0.86, sen), mez(0.95, 0.42, sen) + va * 2, mez(0.25, 0.22, sen)], F: [0.1, 0.1, 1], P: [mez(1, 0.05, sen), mez(0, -1, sen), mez(-0.15, -0.35, sen)], mordida: true, codo: [-0.9, -0.7, 0.0] }, izq: { libre: { en: p.brazos[1].mano.position.toArray(), dedos: V3(...mezD(CAIDA[1].dedos, h.b.dedos, agarra)).toArray(), palma: V3(...mezD(CAIDA[1].palma, h.b.palma, agarra)).toArray(), codo: [0.7, -0.8, -0.2], pose: agarra > 0.72 ? 'pinza' : 'relajada' } } }); K.mangas.seguir(); e.dientes('blanco', 0.5); e.hilera(g, false); m.marcarBoca(true);
  } else {
    /* dentro: ronca, sale la nube verde y el brazo de él le deja el tubo en la palma */
    tienda.abrir(1); K.cama.visible = true; K.cama.respira(ronca); const v = K.dormir(ronca, lim(0.5 + 0.5 * ronca), MANO); const deja = S(t, T.lavarse + 0.05, T.dientes + 0.02); const suelta = S(t, T.dientes + 0.16, T.dientes + 0.46); const Y = V3(0.84, 0.12, 0.50).normalize(); const fin = V3(MANO[0] + 0.105, MANO[1] + 0.070, MANO[2] + 0.050); const Q = V3(TX - 0.62, 0.86, TZ + 0.12).lerp(fin, deja); Q.y += 0.07 * Math.sin(Math.PI * deja); orientar(K.pasta, Q, Y, [-0.10, 0.80, 0.60]); K.pasta.poner({}); K.pasta.tapa.visible = true;
    const b = v.enCabeza([0, -0.24, 0.40]); e.soplo.poner(lim((t - T.lavarse + 0.12) / 1.9), cam, { en: b.toArray(), dir: [0.13, 0.10, 0.50], abre: 0.075, tam: 0.034, tonos: ['#a9cf4a', '#7da832'], sem: 6, escalona: 1.0 });
    p.raiz.position.set(TX - 0.86, 0.02, TZ + 0.10); p.raiz.rotation.y = 1.35; const c = enCuerpo(p); const cola = Q.clone().addScaledVector(Y, -0.075).add(V3(-0.02, 0.10 * suelta, 0.05 * suelta)); if (suelta > 0) cola.lerp(V3(TX - 0.52, 0.78, TZ - 0.10), suelta * 0.8); const g = mezclar({ ...GESTOS.feliz, mira: [0, -0.3] }, ALIVIO, suelta);
    moverse(p, { patas: DE_PIE, inclina: [0.22, 0], gira: [0.10, 0, 0], gesto: g, der: CAIDA[0], izq: { tipo: 'yemas', punta: c.L(cola.toArray()), dedos: c.D([0.80, -0.50, -0.10]), palma: c.D([0.05, -0.75, -0.60]), codo: c.D([-0.3, 0.2, 1]) } }); K.mangas.seguir(); m.marcarBoca(false);
  }
  m.subtitulo(ID, t);
} };
const mezD = (a, b, k) => a.map((q, i) => mez(q, b[i], k));
