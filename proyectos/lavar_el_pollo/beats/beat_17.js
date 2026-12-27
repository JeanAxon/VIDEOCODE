// Parte 17: nadie cambia en un domingo. De puntitas con el pollo → un hilito de agua → tallar el fregadero con agua caliente y jabón.
import { alturaDe, casa, V } from '../utileria/casa.js';
import { cara, entre } from '../utileria/caras.js';
import { crearFibra, FIBRA } from '../utileria/fibra.js';
import { crearJabon, JABON } from '../utileria/jabon.js';
import { manoSobre } from '../utileria/manos.js';
import { aguaLibre, debajo, enMesa, enPaso, FONDO, giraY, paso, polloEnCharola } from '../utileria/prop_b15.js';
import { brazosCruzados, crearArrastre, crearColadera, crearEspumaTarja, crearVapor } from '../utileria/prop_b17.js';
import { subtitulo } from '../utileria/subtitulos.js';
import { lerp, mezclaMano, parpadea, pulso } from '../utileria/vida.js';
import { anclas, sube } from '../utileria/tiempos.js';
const A = anclas('beat_17'); const T = { seguir: A('seguir'), lavando: A('lavando'), la: A('la'), todos: A('todos'), modos: A('modos'), que: A('que'), poquito: A('poquito'), llave: A('llave'), y: A('y'), talle: A('talle'), freg: A('fregadero'), agua: A('agua'), cal: A('caliente'), jabon: A('jabón') };
/** «Poquito»: índice y pulgar casi juntos. */
const POCO = { d: [[0.50, 0.74, 0.62, 0.10], [1.15, 1.25, 0.70, 0], [1.22, 1.30, 0.75, -0.03], [1.28, 1.35, 0.78, -0.06]], p: [[0.42, -0.62, 0.66], [0.16, -0.26, 0.95]] }; const MUCHO = { d: [[-0.22, 0.10, 0.05, 0.12], POCO.d[1], POCO.d[2], POCO.d[3]], p: [[0.62, -0.74, 0.26], [0.42, -0.62, 0.66]] };
const PASO_L = 0.14;
export default {
  id: 'beat_17',
  actualizar(ctx, t) {
    const C = casa(ctx); const { suegra: s, nuera: n } = C;
    if (t < T.que - 0.04) { // desde la puerta: la nuera delante, la suegra de puntitas al fondo
      C.limpio({ dentro: true, sinFondo: true, pollo: false, ensalada: false }); C.plano({ tipo: 'PG', nombre: 'puntitas' }); const llega = (1 - Math.min(1, t / 0.42)) ** 3; const fin = T.seguir + 0.10; const tiembla = 0.005 * Math.sin(t * 46) * sube(t, T.seguir + 0.14, 0.08) * (1 - sube(t, T.lavando + 0.10, 0.35)); const u = Math.min(t, fin) / fin * 3.4; const hiela = sube(t, fin - 0.04, 0.16); const mira = sube(t, fin + 0.05, 0.24); const X = 1.12 - PASO_L * u; const Z = -0.28; const g = -Math.PI / 2 - 0.42; const f = V(...giraY([0, 0, 1], g)); const l = V(...giraY([1, 0, 0], g));
      const pie = (i) => { const w = u + i; const b = 2 * Math.floor(w / 2) - i; const q = w - 2 * Math.floor(w / 2); const e = q < 1 ? 0 : (q - 1) ** 2 * (3 - 2 * (q - 1)); const c = b + 2 * e + 0.35; const lado = (i ? 1 : -1) * 0.115; return [1.12 - PASO_L * c + l.x * lado, 0.155 + (q > 1 ? 0.06 * Math.sin(Math.PI * (q - 1)) : 0), Z + l.z * lado, g, 0.62]; };
      const alza = 0.105 + 0.012 * Math.sin(u * Math.PI) * (1 - hiela); const pos = [X, alturaDe(s) + alza, Z]; const ch = polloEnCharola(C); const c = V(X, 1.70 + alza + 0.03 * hiela + tiembla, Z).addScaledVector(f, 0.565); ch.grupo.position.copy(c); ch.grupo.rotation.set(0, g + 0.15, 0); const h = (q) => debajo(s, q, c.clone().addScaledVector(l, q * 0.20).addScaledVector(f, -0.10).toArray(), f.toArray(), giraY([q * 0.7, -0.9, -0.3], g));
      s.posar({ pos, giro: g, inclina: 0.16 - 0.14 * hiela, cabeza: lerp([0.16, 0, 0], [-0.04, -0.85, 0.06], mira), cara: entre(entre(cara('maldad', { abreBoca: 0.01, mira: [0, 0] }), cara('susto', { mira: [-0.45, 0] }), hiela), cara('risa_nerviosa', { mira: [-0.40, 0] }), sube(t, T.todos - 0.05, 0.3)), manoI: h(1), manoD: h(-1), pies: [pie(0), pie(1)] });
      const susp = sube(t, T.todos - 0.12, 0.26) * (1 - sube(t, T.modos + 0.12, 0.26)); const rie = sube(t, T.modos + 0.10, 0.28); const jaja = rie * 0.018 * Math.sin(t * 22); n.posar({ pos: [-0.24, alturaDe(n) + jaja * 0.5 + 0.018 * pulso(t, T.todos - 0.20, 0.5), -2.30], giro: Math.PI - 0.42, inclina: -0.02, cabeza: lerp(lerp([0.0 + 0.04 * sube(t, T.seguir, 0.3), -0.55 + 0.10 * sube(t, 0.25, 0.4), 0.03 * Math.sin(t * 3)], [0.16, 0.10, 0.05], susp), [-0.05 + jaja, 0.38, 0.10], rie), cara: entre(entre(parpadea(cara('burla', { ladeo: 0.6, boca: 0.2, abre: 0.72, mira: [-0.45, 0] }), t, 0.5), cara('alivio', { boca: -0.1 }), susp), cara('riendose', { mira: [0.05, 0] }), rie), ...brazosCruzados(n) }); C.ojos();
      C.cam([0.02, 2.02, -4.95], [0.05 + 1.0 * llega, 1.74, -0.3], 46, 3.2, { nitida: 1.9, rango: 6, radio: 2.5 }); subtitulo('beat_17', t, { y: 1130 }); return;
    }
    if (t < T.y - 0.02) { // de gordo a hilito mientras los dedos dicen «poquito»
      C.limpio({ pollo: false, ensalada: false }); C.plano({ tipo: 'PD', nombre: 'hilito' }); const k = sube(t, T.poquito - 0.12, 0.72); aguaLibre(C).mover(t, 1.9 - 1.72 * k); const a = 0.55 - 0.85 * k; paso(C).girar(a);
      s.posar({ pos: [-0.25, alturaDe(s, 0.045), -0.08], giro: 0.24, inclina: 0.15, cabeza: [0.08 + 0.12 * sube(t, T.la, 0.3), 0.20 - 0.14 * sube(t, T.la, 0.3), 0.05 + 0.06 * k], cara: parpadea(cara('duda', { mira: [0.42 - 0.62 * sube(t, T.la, 0.25), -0.12 - 0.28 * sube(t, T.la, 0.25)], boca: -0.6 }), t, 0.5), manoI: enPaso(s, 1, a, [0.05, -0.7, -0.7]) });
      const q = Math.round((k - 0.18 * pulso(t, T.llave + 0.02, 0.26)) * 10) / 10; const insiste = pulso(t, T.poquito + 0.05, 0.22) + pulso(t, T.llave, 0.22); n.posar({ pos: [0.61, alturaDe(n), -0.16], giro: -0.24, inclina: 0.10, cabeza: [0.06 + 0.05 * insiste, -0.18, -0.10], cara: parpadea(entre(cara('duda', { mira: [-0.35, -0.10] }), cara('burla', { ladeo: 0.5, abre: 0.72, mira: [-0.40, -0.12] }), k), t, 1.3), manoD: { en: [0.375, 1.83 - 0.02 * insiste + 0.012 * Math.sin(t * 6), 0.44], dedos: [-0.24, 0.96, 0.08], palma: [-0.69, -0.22, -0.69], pose: [MUCHO, POCO, q], codo: [-0.2, -0.95, -0.1] } }); C.ojos();
      C.cam([0.16, 2.26, 2.34 - 0.08 * k], [0.16, 1.99, 0.45], 47, 1.9, { nitida: 0.8 }); subtitulo('beat_17', t, { y: 1130 }); return;
    }
    // el fregadero desde arriba: fibra, vapor y espuma; lo violeta se va por la coladera
    C.limpio({ pollo: false, ensalada: false }); C.plano({ tipo: 'PD', nombre: 'tallar' }); paso(C).girar(0); aguaLibre(C).mover(t, 0.30); const fx = -0.30 + 0.115 * Math.sin(t * 8.5); const fz = 0.665 + 0.030 * Math.cos(t * 8.5); const fib = C.tener('fibra17', crearFibra); fib.grupo.position.set(fx, FONDO + 0.006, fz); fib.grupo.rotation.y = 0.18 * Math.sin(t * 8.5 + 0.6);
    s.posar({ pos: [-0.66, alturaDe(s, 0.045), -0.07], giro: 0.42, inclina: 0.62, lado: 0.16, cabeza: [-0.10, 0.10, 0.05 + 0.02 * Math.sin(t * 8.5)], cara: cara('neutra', { enojo: 0.35, boca: 0.1, mira: [0.2, -0.45] }), manoI: { ...manoSobre(s, 1, [fx, FONDO + 0.006 + FIBRA.h, fz - 0.01], [0, 1, 0], { hacia: [0.12, 0, 0.99], codo: [0.6, 0.85, -0.25] }), estira: 1.12 }, manoD: enMesa(-0.76, 0.33, [0.1, 0, 1], [-0.8, 0.1, -0.5]) });
const e = C.tener('espuma17', crearEspumaTarja); e.poner(t, 0.12 + 0.88 * sube(t, T.y, 1.5), { nace: [(fx + 0.27) * 0.8, 0.03], asienta: 0.35 * sube(t, T.cal + 0.1, 0.9) }); C.tener('coladera17', crearColadera); e.grupo.position.set(-0.27, FONDO + 0.002, 0.60); C.tener('vapor17', crearVapor).poner(t, 0.25 + 0.75 * sube(t, T.agua - 0.1, 0.5)); C.tener('arrastre17', crearArrastre).poner(t, sube(t, T.agua + 0.05, 1.15));
    const da = sube(t, T.jabon - 0.22, 0.34); const P = lerp([0.62, 1.62, 0.40], [0.17, 1.60, 0.52], da); if (da > 0.01) { const j = C.tener('jabon15', crearJabon); j.grupo.position.set(P[0], P[1] + JABON.h / 2, P[2]); j.grupo.rotation.y = 0.5; } n.posar({ pos: [0.62, alturaDe(n), -0.14], giro: -0.35, inclina: 0.16, cabeza: [0.22, -0.20, 0], cara: cara('riendose', { mira: [-0.3, -0.3] }), manoD: mezclaMano(enMesa(0.62, 0.32, [0, 0, 1], [-0.5, -0.5, -0.6]), debajo(n, -1, P, [-0.78, 0, 0.62], [-0.3, -0.9, -0.4]), da, 0.04) }); C.ojos();
    const z = sube(t, T.y, 1.9); C.cam([0.0, 3.14 - 0.12 * z, 1.86 - 0.06 * z], [-0.14, 1.36, 0.54], 42, 2.0, { nitida: 0.9 }); subtitulo('beat_17', t, { y: 1130 });
  },
};
