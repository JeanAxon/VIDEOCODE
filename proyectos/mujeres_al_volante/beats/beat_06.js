// Beat 06 · «Ella le pregunta cuándo le ha prestado el carro sin quejarse. Seguro en tu casa también pasa. Primero no la dejas manejar y luego le reclamas la práctica.»
// Única mirada a cámara de todo el video: ella, en «Seguro en tu casa también pasa».
import * as THREE from 'three';
import { armarBeat } from '../utileria/montaje.js';
import { llaves } from '../utileria/objetos.js';
import { calle } from '../utileria/lugar.js';
import { cabina, lucesCabina, sentado, manoVolante } from '../utileria/cabina.js';
import { cinturon } from '../utileria/cinturon.js';
import { miraHacia } from '../utileria/laboratorio.js';
import { decorado, persona, entrar, posarEl, gesto } from '../utileria/escena.js';
import { palabras, sube, curva } from '../utileria/animar.js';
import { poses, viva, abrir, mecerLlaves, mecerPelo, camina } from '../utileria/accion.js';

const w = palabras('beat_06');

const LEJOS = -0.17; // el asiento, a la medida de él

/* 1 · ella pide; el brazo de él sube solo y él se da cuenta después */
const SUBE = w('prestado') + 0.04;
const EL1 = [
  { giro: 0.56, inclina: 0.03, punto: [-0.05, 2.17, 0.36], dedos: [0.55, -0.05, 0.80], palma: [0.1, -1, 0], codo: [0.35, -1, -0.2], cara: gesto('descaro', { cabeza: [-0.04, 0.10, 0.04], abreBoca: 0.010, mira: [0.24, -0.06] }) },
  { t: w('pregunta') + 0.10, d: 0.24, cara: gesto('descaro', { cabeza: [0.06, 0.06, -0.02], abreBoca: 0.0, boca: 0.7, mira: [0.16, -0.26] }) },
  { t: w('cuándo') + 0.16, d: 0.26, cara: gesto('descaro', { cabeza: [-0.06, 0.12, 0.08], abreBoca: 0.012, mira: [0.26, -0.02] }) },
  { t: SUBE - 0.16, d: 0.15, punto: [-0.05, 2.12, 0.37] },
  { t: SUBE, d: 0.52, q: 0.5, giro: 0.50, inclina: -0.03, punto: [-0.06, 2.78, 0.30], dedos: [0.55, 0.25, 0.75], palma: [0.2, -0.9, 0.35], codo: [0.9, -0.3, 0.2] },
  { t: w('carro') + 0.02, d: 0.28, cara: gesto('susto', { cabeza: [-0.30, 0.02, -0.06], abre: 1.02, ceja: 0.9, pena: 0.35, boca: -0.1, abreBoca: 0.035, mira: [0.10, 0.34] }) },
  { t: w('quejarse') + 0.24, d: 0.30, cara: gesto('verguenza', { cabeza: [-0.06, 0.14, -0.04], abre: 0.95, pena: 0.8, ceja: 0.35, boca: -0.35, mira: [0.26, 0.0] }) },
];
const PIDE = { dedos: [-0.72, 0.12, 0.62], palma: [0, 1, 0.1], pose: ['relajada', 'ofrecer', 1], codo: [-0.1, -1, 0.1] };
const ELLA1 = [
  { giro: -0.62, inclina: 0.0, cara: gesto('hartazgo', { cabeza: [0.0, 0.02, 0.02], enojo: 0.5, abre: 0.80, mira: [-0.28, 0.02] }), manoD: { ...PIDE, en: [0.21, 1.55, 0.38], dedos: [-0.55, -0.35, 0.75], palma: [0.45, 0.85, 0.1], pose: ['relajada', 'ofrecer', 0] } },
  { t: w('Ella') + 0.05, d: 0.36, q: 0.6, inclina: 0.05, manoD: { ...PIDE, en: [0.02, 1.76, 0.52] }, cara: gesto('hartazgo', { cabeza: [-0.04, 0.0, 0.10], cejaI: 0.8, enojo: 0.35, abre: 0.88, boca: -0.3, mira: [-0.28, 0.06] }) },
  { t: w('cuándo') + 0.02, d: 0.14, manoD: { ...PIDE, en: [0.02, 1.80, 0.52] } }, { t: w('cuándo') + 0.17, d: 0.16, manoD: { ...PIDE, en: [0.02, 1.75, 0.53] } },
  { t: SUBE + 0.12, d: 0.36, cara: gesto('hartazgo', { cabeza: [-0.14, 0.04, 0.05], cejaI: 0.9, enojo: 0.2, abre: 0.98, boca: -0.30, mira: [-0.24, 0.26] }) },
  { t: w('sin') - 0.06, d: 0.24, cara: gesto('hartazgo', { cabeza: [-0.12, 0.02, 0.05], cejaI: 0.7, enojo: 0.35, abre: 0.85, boca: -0.35, mira: [-0.26, 0.20] }) },
  { t: w('quejarse') + 0.10, d: 0.30, q: 0.5, inclina: 0.01, cara: gesto('hartazgo', { cabeza: [-0.02, 0.0, 0.14], cejaI: 1.1, enojo: 0.1, abre: 0.80, boca: -0.10, ladeo: 0.45, mira: [-0.28, 0.02] }), manoD: { ...PIDE, en: [0.12, 1.70, 0.50], dedos: [-0.60, 0.05, 0.75] } },
];
/* 2 · gira y nos sostiene la mirada; detrás, él baja el brazo al verse descubierto */
const GIRA = w('Seguro') + 0.04; const ojosEn = (t) => sube(t, GIRA - 0.03, 0.22); // los ojos llegan antes que la cabeza
const QUIETA = { cejaD: -0.10, abreI: 1.0, abreD: 0.80, abajo: 0.25, ancho: 0.092, aprieta: 0.15 };
const ELLA2 = [
  { giro: -0.60, inclina: 0.0, cara: gesto('hartazgo', { cabeza: [-0.02, -0.18, 0.02], cejaI: 0.6, enojo: 0.2, abre: 0.86, boca: -0.25 }) },
  { t: GIRA, d: 0.38, q: 0.5, giro: -0.35, inclina: 0.02, cara: gesto('neutra', { cabeza: [0.0, 0.24, 0.02], ...QUIETA, cejaI: 0.30, abreD: 0.92, boca: 0.0, ladeo: 0.1 }) },
  { t: w('casa') - 0.06, d: 0.26, q: 0.7, cara: gesto('neutra', { cabeza: [0.03, 0.24, 0.12], ...QUIETA, cejaI: 1.45, boca: 0.45, ladeo: 0.65 }) },
  { t: w('pasa') + 0.02, d: 0.15, cara: gesto('neutra', { cabeza: [0.10, 0.24, 0.12], ...QUIETA, cejaI: 1.45, boca: 0.45, ladeo: 0.65 }) }, { t: w('pasa') + 0.18, d: 0.22, cara: gesto('neutra', { cabeza: [0.02, 0.24, 0.13], ...QUIETA, cejaI: 1.35, boca: 0.50, ladeo: 0.70 }) },
];
const EL2 = [
  { giro: 0.62, inclina: 0, punto: [-0.14, 2.72, -0.55], dedos: [0.55, 0.25, 0.75], palma: [0.2, -0.9, 0.35], codo: [0.9, -0.3, 0.2], cara: gesto('verguenza', { cabeza: [0.02, 0.10, 0], abre: 0.95, pena: 0.7, mira: [0.22, 0.05] }) },
  { t: 4.44, d: 0.18, punto: [-0.14, 2.76, -0.55], cara: gesto('verguenza', { cabeza: [-0.12, 0.06, 0], abre: 1.0, pena: 0.7, ceja: 0.4, mira: [0.10, 0.28] }) },
  { t: 4.64, d: 0.50, punto: [-0.16, 2.20, -0.42], dedos: [0.55, -0.05, 0.80], palma: [0.1, -1, 0], codo: [0.35, -1, -0.2], cara: gesto('verguenza', { cabeza: [0.16, 0.02, 0.05], abre: 0.80, pena: 0.9, mira: [0.02, -0.28] }) },
];
/* 3 · los pies: estira, no llega, lo intenta otra vez, corre el asiento y pisa */
const CORRE = 6.94; const PISA = CORRE + 0.24; // z del pie que pisa, por tramos
const pieEn = (t) => { const K = [[0.60, 0.115, 0.05], [0.71, 0.155, 0.12], [0.63, 0.125, 0.06], [0.74, 0.165, 0.14], [0.72, 0.155, 0.08], [0.805, 0.185, -0.45], [0.838, 0.160, -0.34]]; const T = [[5.98, 0.34], [6.38, 0.18], [6.56, 0.24], [6.86, 0.12], [CORRE + 0.02, 0.24], [PISA + 0.04, 0.12]]; let r = K[0]; T.forEach(([a, d], i) => { const k = curva((t - a) / d); r = r.map((v, j) => v + (K[i + 1][j] - v) * k); }); const tiembla = 0.006 * Math.sin(t * 44) * Math.max(sube(t, 6.24, 0.08) - sube(t, 6.36, 0.06), sube(t, 6.72, 0.06) - sube(t, 6.86, 0.06), 0); return [r[0] + tiembla, r[1], r[2]]; };
const corre = (t) => LEJOS * (1 - sube(t, CORRE, 0.22)) + 0.012 * Math.exp(-Math.max(0, t - PISA) * 16) * Math.sin(Math.max(0, t - PISA) * 40);
/* 4 · ya alcanzó; se lo reclama a él, que está fuera de cuadro */
const ELLA4 = [
  { inclina: -0.06, cara: gesto('neutra', { cabeza: [0.20, -0.06, 0.0], abre: 0.80, ceja: 0.2, pena: 0.3, boca: 0.1, mira: [0.0, -0.28] }) },
  { t: 7.72, d: 0.18, inclina: -0.08, cara: gesto('neutra', { cabeza: [0.10, -0.26, 0.0], abre: 0.86, ceja: 0.15, boca: -0.1, aprieta: 0.3, mira: [-0.30, -0.12] }) },
  { t: 7.88, d: 0.32, q: 0.5, inclina: -0.10, cara: gesto('hartazgo', { cabeza: [0.02, -0.72, 0.08], enojo: 0.35, pena: 0.55, ceja: 0.05, cejaI: 0.35, abre: 0.88, boca: -0.55, mira: [-0.24, 0.02] }) },
  { t: 8.54, d: 0.22, q: 0.5, cara: gesto('hartazgo', { cabeza: [-0.05, -0.70, 0.17], enojo: 0.15, pena: 0.55, ceja: 0.15, cejaI: 0.95, abre: 0.84, boca: -0.65, aprieta: 0.8, mira: [-0.26, 0.0] }) },
];

export const beat06 = armarBeat({
  id: 'beat_06', ambiente: 0.16, rotulos: [],
  construir(ctx, { grupo }) {
    const noche = decorado(); const tarde = new THREE.Group(); grupo.add(noche, tarde); const el = persona('el'); const ella = persona('ella'); const ll = llaves(0.88);
    const c = cabina().ver({ puertaI: false }).encender(0).ponerLlave(false); const ca = calle({ cielo: 'tarde' }); ca.position.y = -0.42; ca.avanzar(3); const cinto = cinturon(ella, 'conductora'); tarde.add(c, ca, cinto); tarde.luces = lucesCabina(tarde, 'tarde', {}); const pies = new THREE.PointLight('#ffd9a0', 2.8, 2.4, 1.4); pies.position.set(1.15, 0.75, 1.15); tarde.add(pies);
    return { sets: { noche, tarde }, actores: [el, ella, ll], el, ella, ll, c, cinto, marcas: { rostros: [el, ella] } };
  },
  planos: [
    { tipo: 'PM', en: 'Ella', ambiente: 0.16, cuadros: [['b06_p1', 'el brazo sube solo', 2.3]], montar(e, camara, t) { // ella pide con la palma abierta; el brazo de él sube solo y él se lo mira
      const { el, ella, ll } = e; entrar(e, 'noche', [el, ella, ll]);
      posarEl(el, { ...viva(poses(t, EL1), t, { ojos: [0.66, 2.58] }), pos: [-0.46, el.alto, 0], llaves: ll, encara: -0.5 }); mecerLlaves(ll, t, 0, (s) => { const p = poses(s, EL1); return [p.punto[0] + 0.10 * Math.sin(Math.min(1, Math.max(0, (s - SUBE) / 0.4)) * Math.PI), 0, p.punto[2]]; }, { x0: [0.03, 0], tope: 0.45, topeZ: 0.3 });
      ella.posar({ pos: [0.56, ella.alto, 0], ...abrir(viva(poses(t, ELLA1), t, { ojos: [1.30, 2.86], fase: 0.4 })) }); mecerPelo(ella, t, 0, (s) => { const p = poses(s, ELLA1); return [p.cara.cabeza[1] - 0.5 * p.cara.cabeza[2], 0, p.inclina]; }, { k: 1.5 });
      const k = sube(t, SUBE - 0.10, 0.75); camara(camina([0.04, 1.96, 3.75], [0.04, 1.62, 4.05], k), camina([0.02, 1.92, 0], [0.02, 2.05, 0], k), 35);
    } },
    { tipo: 'PP', en: 'Seguro', cuadros: [['b06_p2', 'nos mira', 4.35]], montar(e, camara, t) { // la única mirada al espectador: ceja en alto, «¿a que sí?»; detrás, él sigue con el brazo arriba
      const { el, ella, ll } = e; entrar(e, 'noche', [el, ella, ll]); const cam = [0.04, 2.14, 2.80 - 0.14 * curva((t - 3.3) / 1.7)];
      const q = viva(poses(t, ELLA2), t, { ojos: [3.42] }); const Q = (mira) => { const p = abrir(q); ella.posar({ pos: [0.26, ella.alto, 0.55], ...p, cara: { ...p.cara, mira } }); }; Q([0, 0]); const m = miraHacia(ella, cam); const k = ojosEn(t); Q([-0.30 + (m[0] + 0.30) * k, 0.02 + (m[1] - 0.02) * k]); mecerPelo(ella, t, 3.26, (s) => { const p = poses(s, ELLA2); return [p.giro + p.cara.cabeza[1] - 0.5 * p.cara.cabeza[2], 0, 0]; }, { k: 1.4 });
      posarEl(el, { ...viva(poses(t, EL2), t, { ojos: [4.02, 5.10], fase: 0.3 }), pos: [-0.50, el.alto, -0.85], llaves: ll, encara: -0.5 }); mecerLlaves(ll, t, 3.26, (s) => { const p = poses(s, EL2); return [p.punto[0] + 0.12 * p.punto[1], 0, p.punto[2]]; }, { x0: [0.02, 0], tope: 0.4, topeZ: 0.3 }); camara(cam, [0.05, 2.06, 0.3], 36);
    } },
    { tipo: 'PG', en: 'Primero', ambiente: 0.30, cuadros: [['b06_p3', 'no llega a los pedales', 6.72]], montar(e, camara, t) { // una tarde, carro apagado: estira la punta y no llega; la cámara baja de su cara a los pies
      const { ella, c } = e; entrar(e, 'tarde', [ella]); const z = corre(t); c.mover({ corre: z }); const s = sentado(ella, 'conductora', { dz: z }); const [pz, py, pp] = pieEn(t); const v = (z - LEJOS) / -LEJOS; s.pies = [[0.385 + 0.085 * v, py, pz, 0, pp], [0.60, 0.115, 0.54 + 0.20 * v, 0.10, 0.05]]; s.rodillas = [[-0.22, 1, 0.35], [0.22, 1, 0.35]]; s.ceñida = true;
      const est = sube(t, 5.98, 0.3); const p = abrir(viva(poses(t, [{ inclina: s.inclina, cara: gesto('hartazgo', { cabeza: [0.02, 0.05, 0], abre: 0.9, mira: [0, 0] }) }, { t: 5.52, d: 0.30, cara: gesto('verguenza', { cabeza: [0.30, 0.05, 0] }) }]), t)); ella.posar({ ...s, ...p, inclina: s.inclina - 0.05 * est * (1 - v), manoI: manoVolante(ella, 'I'), manoD: manoVolante(ella, 'D') }); e.cinto.visible = false; mecerPelo(ella, t, 5.38, (u) => [0, 0, 0.10 * sube(u, CORRE, 0.22)]);
      const k = curva((t - 5.60) / 0.62); camara(camina([3.30, 1.36, 1.24], [2.25, 0.80, 0.42], k), camina([0.46, 0.50, 0.43], [0.46, 0.19, 0.855], k), 57.5 - 16.5 * k);
    } },
    { tipo: 'PP', en: 'reclamas', antes: -0.12, ambiente: 0.30, cuadros: [['b06_p4', 'le reclama', 8.3]], montar(e, camara, t) { // ya alcanzó; lo mira a él, que está fuera de cuadro
      const { ella, c } = e; entrar(e, 'tarde', [ella]); c.mover({ corre: 0 }); ella.posar({ ...sentado(ella, 'conductora'), ...abrir(viva(poses(t, ELLA4), t, { ojos: [7.92] })), manoI: manoVolante(ella, 'I'), manoD: manoVolante(ella, 'D') }); e.cinto.visible = false;
      mecerPelo(ella, t, 7.62, (s) => { const p = poses(s, ELLA4); return [p.cara.cabeza[1] - 0.4 * p.cara.cabeza[2], 0, 0]; }, { k: 1.3 }); const k = curva((t - 7.7) / 1.0); camara(camina([0.25, 1.62, 2.32], [0.25, 1.62, 2.18], k), [0.42, 1.52, 0.1], 34);
    } },
  ],
});
