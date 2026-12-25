// 21 · La puerta del segundo 0: esa vez fue suerte. La próxima vez él estará lejos, y lo que la salva es la palabra clave.
import { armarBeat } from '../utileria/montaje.js';
import { palabras, sube, gesto, viaje, caminar, mezclar, onda } from '../utileria/animar.js';
import { posarConTelefono, enPie, PECHO, CARAS } from '../utileria/elenco.js';
import { sostener, MOSTRAR } from '../utileria/telefono.js';
import { pellizcar } from '../utileria/agarres.js';
import { V3, mez, lim } from '../utileria/malla.js';
import { planoCon, construirCon, hijoConPan, puerta, brillo, COLORES, ELLA, X, Z } from '../utileria/actores.js';
import { mitades } from '../utileria/mitades.js';
import { boca, habla } from '../utileria/llamada.js';
import { lejos, ASA } from '../utileria/lejos.js';
import { entraHijo, SONRISA } from './beat_01.js';

const w = palabras('beat_21'); const HIJO = w('hijo'); const LA = w('La'); const PIDE = w('puede'); const DICE = w('palabra') - 0.06; const OYE = w('clave') + 0.06;
const CAM = [0.10, 2.32, 4.30]; const LIMITE = Z - 2.75; // más allá de aquí la calle es un telón: se camina en perspectiva sobre él
const alFondo = ([x, y, z, ...r]) => { if (z >= LIMITE) return [x, y, z, ...r]; const k = (CAM[2] - LIMITE) / (CAM[2] - z); return [CAM[0] + (x - CAM[0]) * k, CAM[1] + (y - CAM[1]) * k, LIMITE, ...r]; };
export function crear(e) {
  const plano = planoCon(e); const M = e.madre; const H = e.hijo;
  return armarBeat({
    id: 'beat_21', construir: construirCon(e), ambiente: 0.34,
    rotulos: [{ texto: 'TU HIJO LLORA|AL TELÉFONO', de: 0, a: HIJO - 0.10, y: 128, px: 62, ...COLORES.azul }, { texto: 'LA PRÓXIMA VEZ', de: LA + 0.05, a: PIDE - 0.10, y: 132, px: 62, ...COLORES.amarillo }, { texto: 'LA PALABRA CLAVE', de: DICE - 0.10, y: 104, px: 56, ...COLORES.amarillo }],
    planos: [
      plano({ tipo: 'PP', en: 'Esta' }, (camara, t) => { // el mismo cuadro del segundo 0
        e.lado('dia', { madre: true, celular: true }); e.pantalla.reloj(7 + t); const a = sube(t, 0.05, 0.35); const abre = sube(t, w('tu') - 0.10, 0.6); puerta(e, abre); e.casa.manija(sube(t, w('salvó') - 0.04, 0.24) * (1 - sube(t, w('tu') + 0.2, 0.3)));
        posarConTelefono(M, t, { pos: ELLA, giro: 0.12, cabeza: [0.02, 0.04, 0.03], cara: { ...CARAS.susto, abre: mez(0.98, 1.14, a), abreBoca: 0.034, ceja: mez(0.6, 0.9, a) }, manoI: PECHO }, { oreja: e.celular, parpadea: [0.72] }); brillo(M, { reflejo: 1.1 });
        camara(...viaje(t, [[0, [-0.02, 2.22, 3.25], [-0.20, 2.03, -1.3], 34], [HIJO, [-0.05, 2.23, 2.95], [-0.20, 2.05, -1.3], 34]]));
      }),
      plano({ tipo: 'PG', en: 'hijo' }, (camara, t) => {
        e.lado('dia', { madre: true, celular: true, hijo: true }); puerta(e, sube(t, w('tu') - 0.10, 0.6)); e.pantalla.reloj(7 + t); const k = gesto(t, w('entrara') - 0.05, 0.55, 0.5); const al = sube(t, w('puerta') - 0.15, 0.5); const pan = gesto(t, w('puerta') + 0.05, 0.42, 1.0);
        hijoConPan(e, t, { giro: -0.05, cabeza: [0.02 - 0.05 * pan, -0.26, 0.03 + 0.07 * pan], cara: { ...SONRISA, ceja: 0.35 + 0.4 * pan, mira: [-0.30, 0] } }, { paso: entraHijo(e, t - HIJO + 0.42), alza: pan, parpadea: [2.75] });
        posarConTelefono(M, t, { pos: ELLA, giro: mez(-0.05, 0.62, k), inclina: 0.03 * al, cabeza: [mez(0.03, -0.04, al), mez(0, 0.40, k), 0.04 + 0.10 * al], cara: mezclar({ ...CARAS.susto, abre: 1.12, ceja: 0.9 }, { boca: 0.75, ancho: 0.080, abre: 0.78, ceja: 0.45, pena: 0.95, abajo: 0.3, abreBoca: 0.022, dientes: 1, mira: [0.18, 0.02], luz: 0.6 }, al), manoI: PECHO }, { oreja: e.celular, parpadea: [2.3] }); brillo(M, { reflejo: 1.1 + 0.6 * al });
        camara(...viaje(t, [[HIJO, [0.08, 2.35, 4.60], [0.15, 1.72, -2.2], 34], [LA, [0.10, 2.32, 4.15], [0.17, 1.76, -2.2], 34]]));
      }),
      plano({ tipo: 'PG', en: 'La' }, (camara, t) => {
        const L = lejos(e); e.lado('dia', { madre: true, hijo: true }); e.bolsa.visible = false; puerta(e, 1); const s = t - LA; const dice = 1 - sube(t, w('va') + 0.05, 0.5); const ad = lim(gesto(t, LA + 0.10, 0.42, 0.5)) * (1 - sube(t, w('te') - 0.02, 0.45)); const pena = sube(t, w('lejos') - 0.1, 0.5);
        const alto = H.alto * L.k0; const c = caminar(s, { de: [X - 0.10, Z - 0.35], a: [X - 0.75, Z - 8.4], t0: -0.55, t1: 2.35, alto, giro: Math.PI + 0.07, F: H.ficha }); const P = alFondo(c.pos); const pies = c.pies.map(alFondo); const k = c.pos[2] < LIMITE ? (CAM[2] - LIMITE) / (CAM[2] - c.pos[2]) : 1; H.grupo.scale.setScalar(L.k0 * k);
        const saluda = 1 - sube(t, w('va') - 0.05, 0.35); const o = Math.sin(s * 11) * saluda; const Fh = H.ficha; const mI = mezclar(c.manoI, { loc: true, en: [0.52, 0.94, 0.05], dedos: [0.12 + 0.28 * o, 1, 0], palma: [0, 0, -1], pose: 'abierta', codo: [0.6, -1, -0.2] }, saluda);
        H.posar({ pos: P, giro: c.giro, pies, tuerce: c.tuerce, cabeza: [0, 0.75 * dice, 0], cara: { boca: 0.8, ancho: 0.080, linea: 1, abre: 0.9, ceja: 0.35, mira: [0.3 * dice, 0] }, manoI: mI, manoD: { loc: true, en: [-0.36, -0.02, -0.20], dedos: [0, -0.92, -0.35], palma: [0.35, 0.1, -0.9], pose: 'puño', codo: [-0.5, -0.2, -1] } }); brillo(H); void Fh;
        const mano = H.grupo.localToWorld(V3(-0.33, -0.13, -0.24)); const suelo = CAM[1] * (1 - k); const h = (mano.y - suelo) / k; const dz = Math.sqrt(Math.max(0, ASA * ASA - h * h)); const m = L.maleta; m.visible = true; m.scale.setScalar(k); m.rotation.set(-Math.atan2(dz, h), 0, 0); m.position.set(mano.x, suelo, mano.z + dz * k);
        posarConTelefono(M, t, { pos: [ELLA[0] - 0.08, ELLA[1] - 0.2], giro: mez(1.95, 1.60, pena), inclina: 0.02, cabeza: [-0.02, mez(0.10, -0.45, pena), 0.05 + 0.05 * pena], cara: { boca: 0.6, ancho: 0.074, linea: 1, abre: 0.92, ceja: 0.4, pena: 0.8, mira: [mez(0.2, 0.1, pena), 0], luz: 0.5 }, manoI: { loc: true, en: [0.36, 0.06, 0.12], dedos: [0, -1, 0.2], palma: [-1, 0, 0.1], pose: 'relajada', codo: [0.5, -0.3, -1] }, manoD: mezclar({ ...PECHO, en: [-0.08, 0.50, 0.28], dedos: [0.85, 0.42, 0.1] }, { loc: true, en: [-0.40, 0.84, 0.50], dedos: [-0.05, 1, 0.12 + 0.26 * Math.sin(s * 9.5)], palma: [0.1, 0, 1], pose: 'abierta', codo: [-0.6, -1, -0.1] }, ad) }, { parpadea: [4.9] }); brillo(M);
        camara(CAM, [0.17, 1.78, -2.2], 34);
      }),
      plano({ tipo: 'PM', en: 'puede' }, (camara, t) => {
        const m = mitades(e); const L = lejos(e); const oye = sube(t, OYE, 0.45); const tira = sube(t, DICE - 0.32, 0.36);
        m.pintar(0, (cam) => { e.lado('dia', { madre: true, celular: true }); e.pantalla.reloj(3 + t - PIDE); const pregunta = habla(t, PIDE - 0.02, DICE - 0.08, 0.034);
          posarConTelefono(M, t, { pos: [0, -1.3], giro: -0.10, inclina: 0.02, cabeza: [mez(0.04, -0.04, oye), -0.04, mez(0.07, 0.02, oye)], cara: mezclar({ ceja: 0.30, cejaD: 0.35, enojo: 0.05, ancho: 0.056, abre: 0.98, mira: [-0.22, -0.10], luz: 0.35, ...boca(pregunta, { boca: 0.10 }) }, { boca: 0.95, ancho: 0.088, abre: 0.74, ceja: 0.45, pena: 0.35, abajo: 0.35, abreBoca: 0.026, dientes: 1, arriba: 0.3, linea: 0, mira: [-0.08, 0], luz: 0.6 }, oye), manoI: PECHO }, { parpadea: [OYE - 0.05], manos: () => ({ manoD: sostener(M, -1, e.celular, { centro: [-0.60, 2.24, -0.66], mira: [0.36, 0.06, 1], arriba: [0.08, 1, -0.06], angulo: 1.15, baja: 0.075, q: [0.010, -0.052, 0.098], pose: MOSTRAR, codo: [-0.7, -1, 0.1] }) }) }); brillo(M, { reflejo: 1.2 + 0.4 * oye });
          cam(...viaje(t, [[PIDE - 0.06, [-0.10, 2.66, 4.15], [-0.14, 2.60, -1.3], 34], [w.fin, [-0.10, 2.66, 3.75], [-0.14, 2.59, -1.3], 34]])); });
        m.pintar(1, (cam) => { e.lado('nada', { hijo: true }); e.bolsa.visible = false; L.bus.visible = true; L.bus.corre(t); const C = L.cuello; const di = habla(t, DICE + 0.06, OYE + 0.30, 0.040); const son = sube(t, OYE + 0.2, 0.4);
          posarConTelefono(H, t, { pos: [0, 0.05], giro: 0.10, cabeza: [0.03 - 0.10 * tira, 0.05 + 0.10 * tira, 0.03], cara: { ceja: 0.45, abre: mez(1.0, 0.92, son), ancho: mez(0.064, 0.080, son), mira: [0.10, 0.02], luz: 0.4, ...boca(Math.max(di, 0.012 * son), { boca: mez(0.35, 0.9, son), dientes: 1 }) } }, { oreja: e.suyoHijo || (e.suyoHijo = e.extra(e.suyo.clone())), fase: 0.6, parpadea: [PIDE + 0.25], manos: () => { C.abrir(tira); const p = C.sitio(0.66, 0.98, 0); const agarra = pellizcar(H, 1, p, { dedos: [-0.62, 0.55, -0.30], palma: [-0.30, -0.25, -0.92], codo: [0.9, -1, 0.1] }); return { manoI: agarra }; } }); e.suyoHijo.visible = true; brillo(H);
          H.grupo.position.y += 0; cam(...viaje(t, [[PIDE - 0.06, [0.14, 2.10, 6.7], [0.05, 2.02, 0], 34], [w.fin, [0.12, 2.10, 6.1], [0.05, 2.00, 0], 34]])); });
        e.lado('nada'); m.poner(camara([0, 2, 5], [0, 2, 0]), 0.40);
      }),
    ],
  });
}
void onda; void enPie;
