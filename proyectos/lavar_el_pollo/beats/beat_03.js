// Parte 03: lo que leyó la nuera. Detrás del celular → dentro de su nube → la misma pelea, tres domingos.
import { alturaDe, casa, V } from '../utileria/casa.js';
import { cara, entre } from '../utileria/caras.js';
import { crearCelular } from '../utileria/celular.js';
import { CELULAR_EN_MANO, POSES, enCintura, muñecaEn, sujetarCelular } from '../utileria/manos.js';
import { crearNubeIdea } from '../utileria/nube_idea.js';
import { crearPalomitas, crearSalon, LAMPARA, RELOJ } from '../utileria/prop_b03.js';
import { subtitulo } from '../utileria/subtitulos.js';
import { golpes, lerp, mezclaMano, parpadea, pulso } from '../utileria/vida.js';
import { conIndice, escalaDe } from '../utileria/_reuso/estatura_hijos_pareja/utileria/agarres.js';
import { aCuerpo, acomodar, amoldar, asentar, deCabeza } from '../utileria/contacto.js';
import { anclas, sube } from '../utileria/tiempos.js';
const A = anclas('beat_03'); const T = { leiste: A('leíste'), que: A('que'), al: A('al'), nube: A('las'), bact: A('bacterias'), brincan: A('brincan'), cocina: A('cocina'), por: A('por', 2), eso: A('eso'), domingo: A('domingo'), se: A('se'), pelean: A('pelean'), por3: A('por', 3), mismo: A('mismo'), frente: A('frente'), freg: A('fregadero') };
/** Encuadre de cuerpo entero desde dentro de la cocina. Lo reutiliza la parte 04 para encogerlo hasta ser una pantallita. */
export const ENTERO = { pos: [0, 1.95, -4.75], mira: [0, 1.66, 0], fov: 43 };
/** Dedo que señala en la pelea: los brazos van a distinta hondura para no cruzarse, y el dedo de la suegra sube un poco para no romper la muñeca. */
const DEDO = { s: { punta: [-0.10, 2.00, -0.27], dedos: [-0.93, 0.26, -0.20], codo: [0.4, -0.85, -0.4] }, n: { punta: [0.12, 1.84, -0.42], dedos: [0.93, 0.02, -0.20], codo: [-0.4, -0.7, -0.5] } };
const senala = (p, q, dx = 0) => { const d = DEDO[q]; const palma = [0, -1, -0.1]; return { en: conIndice([d.punta[0] + dx, d.punta[1], d.punta[2]], d.dedos, palma, { escala: escalaDe(p), lado: q === 's' ? 1 : -1 }).toArray(), dedos: d.dedos, palma, pose: 'uno', codo: d.codo }; };
/** Del dedo a la cintura en coordenadas del cuerpo: al girar, el brazo va con él y pasa por fuera del costado. `L`: dónde estaba el cuerpo al señalar. */
const guarda = (p, s, L, m, k) => { if (k >= 1) return enCintura(p, s); const r = mezclaMano(aCuerpo(p, L, m), enCintura(p, s), k); return { ...r, en: [r.en[0] + s * 0.13 * Math.sin(Math.PI * k), r.en[1], r.en[2]] }; };
const NUBE = () => crearNubeIdea({ modo: 'llena', ancho: 0.62, alto: 0.42 });
const MARCO = () => crearNubeIdea({ modo: 'marco', ancho: 0.4775, alto: 0.849 });
const VOCES = [T.eso, T.domingo + 0.05, T.se, T.pelean + 0.08, T.por3, T.mismo, T.frente + 0.08];
/** Dónde está cada una. Vista desde dentro de la cocina, +X queda a la IZQUIERDA del cuadro: la suegra siempre ahí, como en la 01. */
const SITIO = (C, k) => ({ s: { pos: [0.52 + 0.02 * k + 0.07 * Math.sin(Math.PI * k), alturaDe(C.suegra), -0.18], giro: -Math.PI / 2 - 0.25 - (Math.PI - 0.5) * k }, n: { pos: [-0.52 - 0.02 * k - 0.07 * Math.sin(Math.PI * k), alturaDe(C.nuera), -0.18], giro: Math.PI / 2 + 0.25 + (Math.PI - 0.5) * k } });
/** La pelea de siempre. `espalda` 0–1: se dan la espalda. */
export function pelea(C, t, espalda = 0) {
  const { suegra: s, nuera: n } = C; const k = espalda; const f = 1 - k; const js = golpes(t, VOCES.filter((_, i) => i % 2 === 0), 0.26) * f; const jn = golpes(t, VOCES.filter((_, i) => i % 2), 0.26) * f; const voz = Math.abs(Math.sin(t * 9.5)); const L = SITIO(C, k); const resopla = 0.02 * Math.sin(t * 4) * k; const L0 = SITIO(C, 0); const va = Math.min(1, k * 1.5); C.ensalada.grupo.position.z = C.tabla.position.z = 0.62; /* lejos del brazo de la suegra */ const orgullosa = { boca: -0.5, enojo: 0.5, abre: 0.25 };
  s.posar({ ...L.s, inclina: (0.13 + 0.04 * js - 0.02 * jn) * f, cabeza: [-0.05 - 0.15 * k + resopla, 0, 0], cara: entre(cara('furia', { abreBoca: 0.03 + 0.07 * js + 0.02 * voz }), cara('orgullo', orgullosa), k), manoI: enCintura(s, 1), manoD: guarda(s, -1, L0.s, senala(s, 's', -0.045 * js), va) });
  n.posar({ ...L.n, inclina: (0.15 + 0.04 * jn - 0.02 * js) * f, cabeza: [0.02 - 0.18 * k - resopla, 0, 0], cara: entre(cara('furia', { abreBoca: 0.03 + 0.07 * jn + 0.02 * (1 - voz) }), cara('orgullo', orgullosa), k), manoD: enCintura(n, -1), manoI: guarda(n, 1, L0.n, senala(n, 'n', 0.045 * jn), va) }); C.ojos();
}
export default {
  id: 'beat_03',
  actualizar(ctx, t) {
    const C = casa(ctx); const { suegra: s, nuera: n } = C;
    if (t < T.nube) { // por detrás del celular: lee, se asusta, y la idea le crece encima
      C.limpio({ suegra: false, pollo: false, ensalada: false, llave: false }); C.plano({ tipo: 'PM', nombre: 'celular' }); const llena = sube(t, T.al - 0.06, T.nube - T.al + 0.06); const X = 0.10; const susto = sube(t, T.leiste - 0.04, 0.26); const lee = 0.10 * Math.sin(t * 13) * (1 - llena); const gesto = { pos: [X, alturaDe(n), -0.20], inclina: 0.05 - 0.05 * susto, cabeza: [0.20 - 0.08 * susto, -0.05, 0.05], cara: entre(cara('duda', { mira: [-0.10 + lee, -0.44] }), cara('susto', { mira: [-0.10 + lee, -0.42], abreBoca: 0.05 + 0.02 * Math.sin(t * 9) }), susto) };
      const cel = C.tener('celular', () => crearCelular({ pantalla: 'articulo' })); cel.grupo.scale.setScalar(CELULAR_EN_MANO.escalaCel); cel.grupo.position.set(X - 0.13, 1.97 + 0.05 * sube(t, 0, 0.3) - 0.05 + 0.006 * Math.sin(t * 5), 0.37); cel.grupo.rotation.set(-0.10, Math.PI, 0.10, 'YXZ'); cel.alumbrar(2.4); const D = sujetarCelular(n, cel.grupo);
      n.posar({ ...gesto, manoD: D }); const q = [0.262, -0.185]; const zq = n.zCara(...q); const mejilla = n.punto([q[0], q[1], zq]); const N = n.direccion([0.62, -0.12, 0.77]); const Pm = N.clone().negate(); const arr = n.direccion([0.42, 0.90, -0.10]); arr.addScaledVector(N, -arr.dot(N)).normalize();
      const toca = acomodar({ en: muñecaEn(n, 1, mejilla, [0, -0.0225, 0.085], arr, Pm), dedos: arr.toArray(), palma: Pm.toArray(), pose: POSES.sobre, codo: [0.35, -1, 0.3] }, [-0.25, 0.25], [[0.5, 0.05, 0.03, 0.13], [0.5, 0.05, 0.03, 0.03], [0.5, 0.05, 0.03, -0.07], [0.5, 0.05, 0.03, -0.19]]); const antes = { en: [X + 0.38, 1.42, 0.20], dedos: [-0.3, 0.35, 0.85], palma: [-0.75, -0.3, -0.2], pose: 'relajada', codo: [0.7, -0.9, -0.1] };
      n.posar({ ...gesto, manoD: D, manoI: (() => { const k = sube(t, T.leiste - 0.10, 0.30); return asentar(n, 1, mezclaMano(antes, k < 0.02 ? toca : amoldar(n, 1, toca, deCabeza(n)), k), deCabeza(n), { soloFuera: true, N }); })() }); C.ojos();
      const nube = C.tener('nube', NUBE); nube.grupo.position.set(0.25 - 0.12 * llena, 2.99 + 0.06 * llena, 0.12 + 0.20 * llena); nube.grupo.scale.setScalar(1 + 0.45 * llena); /* crece sobre el pelo, sin velar la cara */
      nube.poner({ sale: sube(t, 0.10, 0.62), estela: sube(t, 0, 0.42) * (1 - sube(llena, 0.05, 0.5)), cola: n.punto([0.10, 0.40, 0.05]).toArray(), t });
      C.cam([0.10, 2.36, 2.55], [0.10, 2.38, -0.1], 36, 2.55, { nitida: 0.9 }); if (llena > 0.02) C.tener('marco', MARCO).poner({ t, abre: 0, cae: Math.min(0.999, llena ** 1.5) }).aLente(C.base.camara); /* la nube baja como masa y la cámara entra en ella */ if (llena < 0.5) subtitulo('beat_03', t, { y: 1190 }); else subtitulo('beat_03', t); return;
    }
    if (t < T.por) { // dentro de la nube: el blanco se abre hasta quedar de borde
      C.limpio({ nuera: false }); C.plano({ tipo: 'PG', nombre: 'nube' }); C.agua.mover(t); C.tener('salon', crearSalon); const f = t * 8.2; const abre = sube(t, T.nube - 0.10, 0.50); s.posar({ ...C.SUEGRA, inclina: C.SUEGRA.inclina + 0.02 * Math.sin(f), cabeza: [0.05, 0.12 * Math.sin(t * 3.2), 0.06 * Math.sin(t * 3.2 + 1)], cara: parpadea(cara('orgullo', { abre: 0.35 }), t, 0.4), manoI: C.agarra(0.020 * Math.sin(f), 0.010 * Math.cos(f)) }); s.brilloOjos({ luz: 1 });
      const pal = C.tener('palomitas', () => { const coco = s.punto([0.02, 0.43, 0.02]); return crearPalomitas([0.10, 1.95, 0.72], [[0.62, 1.42, 0.55, 0, 0.30], [LAMPARA[0] + 0.12, LAMPARA[1] + 0.21, LAMPARA[2] + 0.12, 0.60], [RELOJ[0], RELOJ[1] + 0.28, RELOJ[2] + 0.12, 0.72], [coco.x, coco.y, coco.z, 0.88, 0.25], [0.95, 1.42, 0.62, 0.66], [-1.05, 1.42, 0.50, 0.80], [-1.03, 3.10, -2.18, 0.95], [0.04, 2.20, -2.15, 1.05], [1.15, 3.62, -2.12, 0.92], [0.05, 1.72, -1.95, 1.18], [-0.95, 1.42, 1.15, 1.25]]); });
      pal.mover(t, T.bact, T.cocina); C.cam([0.05, 3.15, 4.55], [0.02, 2.62, -0.6], 46, 4.6, { nitida: 1.6, rango: 5, radio: 4 });
      C.tener('marco', MARCO).poner({ t, abre }).aLente(C.base.camara); subtitulo('beat_03', t); return;
    }
    // cuerpo entero: tres domingos
    const k = t < T.domingo || t > T.frente ? 0 : t < T.pelean ? 1 : 2; C.limpio({ dentro: true, sinFondo: true, pollo: false, enTarja: true, ensalada: true, sol: [null, '#ffc987', '#c8dcff'][k] }); C.plano({ tipo: 'PG', nombre: `domingo_${k + 1}` }); C.vestir([null, '#c9822a', '#9c3a2c'][k], [null, '#d2604c', '#d9a23a'][k]); pelea(C, t, sube(t, T.freg - 0.05, 0.42));
    if (t < T.domingo) { // la nube seguía sobre la nuera: el dedo de la suegra la revienta
      const llega = sube(t, T.por - 0.06, 0.20); const e = Math.min(1, Math.max(0, (t - T.por - 0.12) / (T.domingo - T.por - 0.16))) ** 0.8; const punta = [0.02 - 0.05 * llega, 2.54 + 0.22 * llega + 0.03 * pulso(t, T.por + 0.12, 0.2), 0.18]; const D = [-0.35, 0.92, 0.08]; const P = [-0.2, 0, -1]; const L = SITIO(C, 0); const baja = sube(t, T.eso + 0.16, 0.26);
      s.posar({ ...L.s, inclina: 0.10 - 0.02 * baja, cabeza: [-0.20 + 0.15 * baja, 0, 0], cara: cara('furia', { mira: [0, 0.35 * (1 - baja)], abreBoca: 0.03 + 0.06 * baja }), manoI: (() => { const r = mezclaMano(aCuerpo(s, L.s, { en: conIndice(punta, D, P, { escala: escalaDe(s), lado: -1 }).toArray(), dedos: D, palma: P, pose: 'uno', codo: [-0.3, -0.5, 0.8] }), enCintura(s, 1), baja); r.en[0] += 0.12 * Math.sin(Math.PI * baja); return r; })(), manoD: guarda(s, -1, L.s, senala(s, 's'), 1 - baja) }); /* deshace la nube con el brazo del fondo: el de delante le tapaba la cara */ 
      const pasmo = 1 - sube(t, T.eso + 0.10, 0.25); n.posar({ ...L.n, inclina: 0.15 * (1 - pasmo), cabeza: lerp([0.02, 0, 0], [-0.25, 0, 0], pasmo), cara: entre('furia', cara('susto', { mira: [0, 0.4] }), pasmo), manoD: enCintura(n, -1), manoI: guarda(n, 1, L.n, senala(n, 'n'), pasmo) }); C.ojos();
      const nube = C.tener('nube', NUBE); nube.grupo.scale.setScalar(1.25); nube.grupo.position.set(-0.14, 2.93, 0.05); nube.poner({ sale: 1, estela: 1 - sube(t, T.por + 0.12, 0.25), cola: n.punto([0, 0.44, 0.05]).toArray(), revienta: e, pincha: punta, t });
    }
    C.cam(ENTERO.pos, ENTERO.mira, ENTERO.fov, 4.7, { nitida: 1.6, rango: 5, radio: 3 }); subtitulo('beat_03', t);
  },
};
