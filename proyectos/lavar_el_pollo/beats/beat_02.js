// Parte 02: la razón de la suegra. Lava de frente, contenta → su cara de asco → su orgullo → el retrato de su mamá.
import { alturaDe, casa, puntoMano, V } from '../utileria/casa.js';
import { cabezaDe, cara, entre } from '../utileria/caras.js';
import { antebrazo } from '../utileria/manos.js';
import { amoldar, superficie } from '../utileria/contacto.js';
import { crearAguaRosada, crearHiloBaboso } from '../utileria/prop_b02.js';
import { crearRetratoMama } from '../utileria/retrato_mama.js';
import { subtitulo } from '../utileria/subtitulos.js';
import { golpes, lerp, mezclaMano, parpadea } from '../utileria/vida.js';
import { anclas, sube } from '../utileria/tiempos.js';
const A = anclas('beat_02'); const T = { sangre: A('sangre'), baboso: A('baboso'), dice: A('dice'), asi: A('así'), hacia: A('hacía'), mama: A('mamá'), nadie: A('y', 2), asiente: A('nadie'), enfermo: A('enfermó') };
const RETRATO = [-1.12, 2.50, -2.33]; const PULGAR = { d: [[1.45, 1.35, 0.8, 0.02], [1.48, 1.38, 0.8, 0], [1.50, 1.38, 0.8, -0.02], [1.52, 1.38, 0.8, -0.06]], p: [[0.92, 0.02, 0.38], [0.99, 0.10, 0.05]] };
const retrato = (C) => { const r = C.tener('retrato', () => crearRetratoMama({ renderizador: C.base.renderizador, reflejos: C.reflejos })); r.grupo.position.set(...RETRATO); return r; };
/** La mano que talla la pechuga: ajuste medido, palma y yemas sobre la piel. */
const LAVA = { en: [0.017, 1.883, 0.499], dedos: [-0.165, 0.36, 0.918], palma: [-0.66, -0.732, 0.169], codo: [0.9, -0.5, -0.2], pose: { d: [[0.8, 0.12, 0.07, 0.13], [0.85, 0.08, 0.05, 0.03], [0.7, 0.25, 0.15, -0.07], [0.5, 0.25, 0.15, -0.19]], p: [[0.84, -0.30, 0.42], [0.62, -0.46, 0.62]] } };
const ASCO = T.baboso - 0.16; const CAE = T.baboso + 0.50; // se revienta el hilo
export default {
  id: 'beat_02',
  actualizar(ctx, t) {
    const C = casa(ctx); const { suegra: s, nuera: n, pollo } = C;
    if (t < T.dice) { // de frente, tallando; con «lo baboso», corte a su cara de asco
      const asco = t >= ASCO; C.limpio({ nuera: false }); if (asco) C.plano({ tipo: 'PP', nombre: 'asco' }); else C.plano({ tipo: 'PM', nombre: 'lava' });
      C.agua.mover(t); C.tener('rosada', crearAguaRosada).mover(t, 0.35 + 0.65 * sube(t, T.sangre - 0.1, 0.45)); const k = sube(t, ASCO + 0.02, 0.28); const f = t * 8.2 + 1.57; const calma = 1 - sube(t, T.baboso - 0.35, 0.3); const talla = Math.sin(f) * calma;
      const m = amoldar(s, 1, { ...LAVA, en: [LAVA.en[0] + 0.055 * talla, LAVA.en[1], LAVA.en[2] + 0.03 * Math.cos(f) * calma] }, superficie([pollo.grupo]));
      // la mano se aleja floja, con los dedos colgando; la cabeza se echa atrás, lejos del pollo, y se sacude al reventar el hilo
      const sacude = t > CAE ? Math.sin((t - CAE) * 34) * Math.exp(-(t - CAE) * 5.5) : 0; const tiembla = 0.022 * Math.sin(t * 38) * k; const alza = { en: [-0.12 + 0.035 * sacude, 2.225 + 0.02 * Math.abs(sacude), 0.52], dedos: [-0.32 + 0.25 * sacude, -0.22, 0.90], palma: [-0.10, -0.99, -0.05], pose: 'relajada', codo: [1, 0.1, -0.35] }; const mano = mezclaMano(m, alza, k);
      s.posar({ ...C.SUEGRA, giro: C.SUEGRA.giro + 0.16 * k, inclina: 0.16 + 0.02 * talla - 0.26 * k, cabeza: lerp([0.14, 0.12 + 0.03 * Math.sin(t * 5), 0.03], [-0.24, 0.62 + tiembla + 0.10 * sacude, -0.22], k), cara: entre(cara('orgullo', { mira: [0, -0.32], abre: 0.70 }), cara('asco', { mira: [-0.42, -0.22] }), k), manoI: mano });
      if (k > 0.05) { const real = { ...mano, en: antebrazo(s, 1).muñeca.toArray() }; const h = C.tener('hilo', crearHiloBaboso); const r = sube(t, CAE, 0.12); const arriba = [[0.030, -0.022, 0.150], [0.008, -0.022, 0.158], [-0.016, -0.022, 0.150]].map((q) => puntoMano(s, 1, real, q)); const abajo = [[0.00, 0.60], [0.05, 0.56], [-0.05, 0.57]].map(([x, z], i) => pollo.tocar(V(x, 2.4, z), V(0, -1, 0)).punto.lerp(arriba[i].clone().add(V(-0.05 * sacude, -0.075 - 0.02 * i, 0)), r)); h.poner(abajo, arriba, t); }
      C.ojos(); if (asco) C.cam([1.35, 2.46 - 0.02 * k, 1.50], [-0.23, 2.13, 0.255], 54 - 2 * k, 2.1, { nitida: 1.2 }); else C.cam([0.62 - 0.10 * t / ASCO, 2.66, 2.12], [-0.18, 1.955, 0.32], 46, 2.0, { nitida: 1.2 }); subtitulo('beat_02', t, { y: 1130 }); return;
    }
    if (t < T.nadie) { // orgullo: se palmea el pecho y señala a su mamá
      C.limpio({ nuera: false, pollo: false, agua: false, enTarja: true, ensalada: false, llave: false }); C.plano({ tipo: 'PM', nombre: 'orgullo' }); retrato(C).poner({}); const k = sube(t, T.dice, 0.35); const q = sube(t, T.mama - 0.24, 0.30); const X = V(-0.50, 0.42, -0.78).normalize(); const Z = V(0.10, 0.95, 0.25); Z.addScaledVector(X, -Z.dot(X)).normalize(); const Y = Z.clone().cross(X); const pose = { pos: [-0.31, alturaDe(s, 0.045), -0.05], giro: -0.10 }; const pecho = golpes(t, [T.asi, T.hacia], 0.24); const seña = golpes(t, [T.mama + 0.08, T.mama + 0.30], 0.2); const ini = { en: [-0.66, 1.50, 0.10], dedos: [-0.1, -0.9, 0.3], palma: [0.8, 0, -0.2], pose: PULGAR, codo: [-0.7, -0.9, -0.1] }; const fin = { en: [-0.68 - 0.02 * seña, 1.93 + 0.015 * seña, 0.30 - 0.03 * seña], dedos: Z.toArray(), palma: Y.clone().negate().toArray(), pose: PULGAR, codo: [-0.7, -0.9, -0.1] };
      s.posar({ ...pose, inclina: -0.03 - 0.02 * k, cabeza: lerp(cabezaDe('orgullo'), [-0.12, -0.28, 0.10], q).map((v, i) => v + (i === 0 ? 0.07 * pecho : 0)), cara: parpadea(cara('orgullo', { abre: 0.40 + 0.22 * q, mira: [-0.35 * q, 0] }), t, 0.9), manoI: { loc: true, en: [0.15, 0.40 + 0.06 * k, 0.264 + 0.035 * pecho], dedos: [-0.95, 0.30, 0.02], palma: [0, 0.05, -1], pose: 'relajada', codo: [0.9, -0.6, -0.1] }, manoD: q < 0.02 ? null : { ...fin, en: lerp(ini.en, fin.en, q), dedos: lerp(ini.dedos, fin.dedos, q), palma: lerp(ini.palma, fin.palma, q) } }); C.ojos();
      C.cam([-0.62, 2.42, 2.25], [-0.55, 2.22, 0], 42, 2.1, { nitida: 1.1, rango: 5, radio: 3.5 }); subtitulo('beat_02', t); return;
    }
    // el retrato asiente; por abajo se asoma la nuera, pone los ojos en blanco y al final baja la vista (a su celular, parte 03)
    C.limpio({ suegra: false, pollo: false, ensalada: false, llave: false, agua: false }); C.plano({ tipo: 'PP', nombre: 'retrato' }); const u = t - T.asiente; const r = retrato(C); r.poner({ asiente: 0.5 - 0.5 * Math.cos(Math.max(0, u) * 9), cierra: u > -0.05 && u < 0.13 ? 1 : 0 }); const k = sube(t, T.nadie + 0.12, 0.35); const ruge = sube(t, T.asiente + 0.25, 0.22); const baja = sube(t, T.enfermo + 0.50, 0.26); const a = sube(t, T.asiente + 0.25, 0.60) * 2.6;
    const mira = lerp(lerp([0, 0.45], [-0.42 * Math.cos(a), 0.40 + 0.26 * Math.sin(a)], ruge), [-0.10, -0.42], baja); n.posar({ pos: [-1.12, alturaDe(n) - 1.25 + 0.525 * k - 0.04 * baja, -1.29] /* más atrás, la cola se metía en el mueble */, cabeza: [-0.05 + 0.24 * baja, 0.10 * (1 - baja), 0.10 * ruge * (1 - baja)], cara: entre(entre(cara('duda', { mira }), cara('burla', { ceja: 0.6, abre: 0.95, abajo: 0, mira }), ruge), cara('duda', { mira }), baja) }); C.ojos();
    C.cam([-1.12, 2.30, 1.95], [-1.12, 2.08, -2.3], 21, 3.9, { nitida: 1.4, rango: 5, radio: 3 }); subtitulo('beat_02', t, { y: 622 });
  },
};
