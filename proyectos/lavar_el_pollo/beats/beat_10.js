// Parte 10: empate. Jalan el mismo trapo y caen iguales → los muslos sin lavar al horno → la ensalada que no se salvó.
import { alturaDe, casa } from '../utileria/casa.js';
import { MESON } from '../utileria/cocina_casa.js';
import { cara, entre } from '../utileria/caras.js';
import { enCintura } from '../utileria/manos.js';
import { crearMuslos } from '../utileria/muslos.js';
import { crearPlatoEnsalada } from '../utileria/platos.js';
import { agarraTela, enCubierta, penumbra, sinHilo } from '../utileria/prop_b09.js';
import { alDia, crearFiloAgarrado, crearHorno, pies, piernasDe, sobreRodilla, vestirFalda } from '../utileria/prop_b10.js';
import { subtitulo } from '../utileria/subtitulos.js';
import { anclas, sube } from '../utileria/tiempos.js';
import { crearTrapo } from '../utileria/trapo.js';
import { aMundo, lerp, mezclaMano, parpadea, pulso } from '../utileria/vida.js';
import { agarrarCanto, indiceEn } from '../utileria/_reuso/estatura_hijos_pareja/utileria/agarres.js';
const A = anclas('beat_10'); const T = { dif: A('diferencia'), tan: A('tan'), que: A('que'), sigue: A('sigue'), lavar: A('lavar'), es: A('es', 2), pelea: A('pelea'), ganadora: A('ganadora'), dejarlo: A('Dejarlo'), buena: A('buena'), idea: A('idea'), pero: A('pero'), no: A('no'), basto: A('bastó'), salvar: A('salvar') };
const suelta = T.ganadora + 0.10; const cae = (t) => { const k = Math.min(1, Math.max(0, (t - suelta) / 0.36)); return k * k; };
/** Quién va ganando: +1 la suegra (izquierda del cuadro), −1 la nuera. Cada palabra fuerte es un tirón; en «sigue» quedan clavadas. */
const TIRON = [[0, 0], [T.dif - 0.06, 0], [T.dif + 0.20, 1], [T.tan - 0.10, 0.85], [T.tan + 0.18, -1], [T.que - 0.04, -0.85], [T.que + 0.18, 0.9], [T.pelea, 0.75], [T.pelea + 0.20, -0.7], [T.sigue + 0.02, 0], [9, 0]];
const ventaja = (t) => { let i = 0; while (t > TIRON[i + 1][0]) i += 1; const [a, x] = TIRON[i]; const [b, y] = TIRON[i + 1]; return x + (y - x) * sube(t, a, b - a); };
const clavadas = (t) => sube(t, T.sigue, 0.25) * (1 - sube(t, suelta - 0.02, 0.06));
/** `m`: +1 la suegra (izquierda del cuadro, +X), −1 la nuera. Las dos hacen exactamente lo mismo, en espejo. */
function jalan(C, p, m, t) {
  const k = cae(t); const quieta = 1 - sube(t, suelta, 0.1); const u = ventaja(t); const mia = m * u; const cl = clavadas(t); const tiembla = cl * 0.010 * Math.sin(t * 34 + m); const golpe = suelta + 0.36; const rebota = 0.055 * pulso(t, golpe, 0.22) + 0.018 * pulso(t, golpe + 0.22, 0.16); const alza = pulso(t, suelta - 0.02, 0.55); const sacudon = pulso(t, golpe - 0.03, 0.30);
  const gira = sube(t, suelta - 0.02, 0.30); const giro = m * -(Math.PI / 2 + 0.25 + 0.92 * gira); /* gira antes de tocar el piso: los pies de las dos no se encuentran */ const sentada = [m * 0.82, 0.155 + rebota, -0.20]; const atras = (0.040 * mia + 0.015 * cl) * quieta; const pos = lerp([m * (0.70 + atras) + tiembla, alturaDe(p, -0.045 - 0.035 * Math.max(0, mia) - 0.045 * cl), -0.20], sentada, k);
  const patina = -0.05 * Math.max(0, -mia) * quieta; const P0 = pies([m * (0.70 + patina), 0, -0.20], giro, { delante: 0.15 }); const P1 = pies(sentada, giro, { delante: 1.04, y: 0.10, punta: -0.95, sep: 0.15 }); const P = P0.map((a, i) => lerp(a, P1[i], k)); const rodillas = [-1, 1].map((q) => [m * -0.6 + 0.13 * q * k * Math.cos(giro), 0.9, 0.1 * q * (1 - k) - 0.5 * k - 0.13 * q * k * Math.sin(giro)]);
  const punta = (q) => agarraTela(p, q, [m * (q * m > 0 ? 0.43 : 0.20) + 0.10 * u + tiembla, 1.63 + (q * m > 0 ? 0.015 : 0), q * m > 0 ? -0.33 : -0.37], [-m * 0.80, -0.12, q * m > 0 ? -0.60 : 0.10], [0, -1, 0.05], [m * 0.02, -0.55, q * m * 1.1]);
  const L = { pos, giro }; const aire = (q) => aMundo(p, L, { loc: true, en: [q * 0.44, 0.62 + 0.18 * alza, 0.34], dedos: [q * 0.35, 0.75, 0.5], palma: [0, -0.4, 0.9], pose: 'abierta', codo: [q * 0.8, -0.5, 0] });
  const pierna = piernasDe(p, L, P, rodillas); const rodilla = (q) => sobreRodilla(p, q, L, pierna, m > 0 ? 0.030 : 0.004);
  const suelto = sube(t, suelta - 0.02, 0.12); const posa = sube(t, suelta + 0.42, 0.30); const mano = (q) => mezclaMano(mezclaMano(punta(q), aire(q), suelto), rodilla(q), posa, 0.05);
  const rabia = entre(cara('furia', { abreBoca: 0.03 + 0.03 * cl, dientes: 1.4, abre: 0.55 - 0.20 * cl }), mia > 0 ? cara('maldad', { abre: 0.6 }) : cara('susto', { abreBoca: 0.05 }), Math.abs(mia) * (mia > 0 ? 0.65 : 0.60)); const resopla = pulso(t, T.dejarlo - 0.36, 0.34);
  p.posar({ pos, giro, inclina: -0.20 - (0.055 * mia + 0.045 * cl) * quieta + 0.10 * k + 0.16 * sacudon, lado: 0.02 * Math.sin(t * 9 + m) * quieta, cabeza: lerp([0.16 - 0.10 * mia, 0, 0.05 * mia], [0.02 + 0.26 * sacudon + 0.06 * resopla, m * 0.36 * posa, m * 0.05], k), cara: parpadea(entre(entre(rabia, cara('susto'), sube(t, suelta - 0.02, 0.10)), cara('golpe', { mira: [m * 0.42, 0], abre: 0.9, abreBoca: 0.040 - 0.03 * resopla }), posa), t, m > 0 ? 1.55 : 0.75), pies: P, rodillas, manoI: mano(1), manoD: mano(-1) });
  if (m > 0) vestirFalda(C, { pos, pierna, vuelo: pulso(t, suelta + 0.10, 0.42), bote: Math.exp(-Math.max(0, t - golpe) * 9) * Math.sin(Math.max(0, t - golpe) * 26) });
}
export default {
  id: 'beat_10',
  actualizar(ctx, t) {
    const C = casa(ctx); const { suegra: s, nuera: n } = C;
    if (t < T.dejarlo - 0.06) { // cuerpo entero, de lado: tiran igual y caen igual
      C.limpio({ dentro: true, sinFondo: true, pollo: false, ensalada: false, prueba: 1 }); C.plano({ tipo: 'PG', nombre: 'tirones' }); jalan(C, s, 1, t); jalan(C, n, -1, t); C.ojos(); const u = 0.10 * ventaja(t);
      const trapo = C.tener('trapo10', () => sinHilo(crearTrapo({ largo: 1.0, ancho: 0.8 }))); const v = Math.min(1, Math.max(0, (t - suelta) / 0.42)); const junto = 0.45 - 0.13 * sube(t, suelta, 0.14) - 0.12 * v; const y = 1.63 + 0.25 * Math.sin(Math.PI * Math.min(1, v * 1.6)) * (v < 0.625 ? 1 : 0) - 1.30 * v * v; trapo.grupo.position.set(0, 0, 0);
      if (v < 1) trapo.tensar([junto + u, y, -0.35], [-junto + u, y + 0.10 * Math.sin(v * 5) * (1 - v), -0.35], { tiembla: (0.4 + 0.5 * Math.abs(u) * 10 + 1.4 * clavadas(t)) * (1 - v), t, cuelga: 0.03 - 0.025 * clavadas(t) - 0.16 * Math.sin(Math.PI * Math.min(1, v * 1.3)) }); else { trapo.grupo.position.set(0, 0.006, -0.10); trapo.tapar([{ x: -0.12, z: 0.05, r: 0.17, h: 0.09 }, { x: 0.15, z: -0.08, r: 0.15, h: 0.07 }]); }
      const baja = sube(t, suelta + 0.05, 0.45); C.cam([0, 1.75 - 0.35 * baja, -6.25 + 0.55 * baja], [0, 1.40 - 0.40 * baja, 0], 43, 5.5, { nitida: 1.6, rango: 5, radio: 3 }); subtitulo('beat_10', t, baja > 0.5 ? { y: 300 } : {}); return;
    }
    if (t < T.pero - 0.06) { // desde dentro del horno: entran los muslos sin lavar; atrás, la llave cerrada
      C.limpio({ dentro: true, sinFondo: true, pollo: false, ensalada: false, prueba: 0.4 }); C.plano({ tipo: 'PM', nombre: 'horno' }); C.tener('horno', crearHorno); const mete = 0.55 * sube(t, T.dejarlo - 0.04, 0.42) + 0.45 * sube(t, T.lavar - 0.08, 0.42); const reojo = sube(t, T.es - 0.06, 0.22) * (1 - sube(t, T.idea + 0.22, 0.20)); const si = 0.17 * (pulso(t, T.buena, 0.30) + pulso(t, T.idea + 0.02, 0.30)); const siS = 0.13 * pulso(t, T.idea + 0.06, 0.40);
      const m = C.tener('muslos10', () => { const x = crearMuslos(); x.filo = crearFiloAgarrado(x.grupo, 0.366, 0.067); return x; }); const z = -1.06 - 0.16 * mete; m.grupo.position.set(-0.47, 1.545, z); m.piezas[2].position.x = 0.175; m.grupo.updateMatrixWorld(true); const canto = (q) => agarrarCanto(n, q, [-0.47 - q * 0.366, 1.612, z + 0.10], { dedos: [q * 0.30, -0.05, -0.95], palma: [q * 0.80, 0.55, 0.20], codo: [-q * 0.8, -0.8, 0.2] });
      const manos = { manoI: canto(1), manoD: canto(-1) }; for (const q of Object.values(manos)) q.en = q.en.toArray?.() || q.en;
      n.posar({ pos: [-0.62, alturaDe(n), -0.52], giro: Math.PI, inclina: 0.10 + 0.10 * mete, cabeza: [0.06 + si - 0.04 * reojo, 0.04 - 0.36 * reojo, 0.05], cara: parpadea(cara('orgullo', { abre: 0.72, ceja: 0.55 + 0.25 * reojo, mira: lerp([0, -0.22], [-0.40, -0.02], reojo) }), t, 1.2), ...manos }); alDia(n.grupo); C.apoyados.push(['muslos', m.filo[0], [n.grupo]], ['muslos_izquierda', m.filo[1], [n.grupo]]); /* no va sobre la mesa: la sostienen las dos manos por el filo */ s.posar({ pos: [0.26, alturaDe(s, 0.045), -0.24], giro: Math.PI + 0.22, inclina: 0.05 * mete, lado: 0.03 * reojo, cabeza: [0.02 + siS + 0.10 * (1 - reojo) * mete, 0.10 + 0.16 * reojo, 0.06], cara: parpadea(entre(cara('duda', { enojo: 0.35, mira: lerp([0.35, -0.30], [0.45, 0.02], reojo), abre: 0.7 }), cara('orgullo', { abre: 0.62, mira: [0.20, -0.12] }), 0.75 * sube(t, T.idea + 0.02, 0.25)), t, 0.5), manoI: enCintura(s, 1), manoD: enCintura(s, -1) }); C.ojos();
      C.cam([-0.25, 2.05, -3.50], [-0.25, 2.00, 0], 56, 2.7, { nitida: 1.3, rango: 5, radio: 3 }); subtitulo('beat_10', t, { y: 1130 }); return;
    }
    // su plato delante, ella detrás: el enfoque salta de la sonrisa a la ensalada
    C.limpio({ suegra: false, pollo: false, ensalada: false, llave: false, prueba: 1 }); penumbra(C, ctx); C.plano({ tipo: 'OTS', nombre: 'su_plato' }); const X = 0.95; const foco = sube(t, T.no, 0.35); const pena = sube(t, T.basto, 0.40); const toca = sube(t, T.basto + 0.10, 0.40); const empuja = 0.10 * sube(t, T.salvar + 0.02, 0.16) + 0.38 * sube(t, T.salvar + 0.28, 0.32) + 0.52 * sube(t, T.salvar + 0.68, 0.46); /* a empujoncitos */ const traga = pulso(t, T.basto + 0.02, 0.30); const alzaOjos = sube(t, T.salvar + 0.92, 0.24); const px = X - 0.02 + 0.40 * empuja;
    const p = C.tener('plato9_nuera', () => crearPlatoEnsalada({ duena: 'nuera', R: 0.24, semilla: 3 })); p.grupo.position.set(px, MESON, 0.66); p.grupo.rotation.y = 0.6; p.brillar(1, { t }); C.apoyados.push(['plato_nuera', p.grupo, [C.cocina]]); const cx = X - 0.03 + 0.16 * empuja;
    const dedo = indiceEn(n, [px - 0.243, MESON + 0.052, 0.66], { dedos: [0.80, -0.30, 0.50], palma: [0.15, -0.85, -0.5], codo: [-1, 0.1, 0.1] });
    n.posar({ pos: [cx, alturaDe(n), -0.04], giro: 0, inclina: 0.10 + 0.08 * empuja, lado: -0.05 * empuja, cabeza: lerp([-0.02 - 0.05 * pulso(t, T.pero, 0.5), 0.05 * Math.sin(t * 5), 0.06], [0.20 + 0.06 * traga - 0.10 * alzaOjos, -0.16, -0.08 - 0.05 * alzaOjos], pena), cara: parpadea(entre(cara('orgullo', { abre: 0.80, mira: lerp([0, 0], [0, -0.42], sube(t, T.no + 0.02, 0.16)) }), cara('verguenza', { mira: lerp(lerp([0, -0.42], [0.20, -0.42], empuja), [0, 0.04], alzaOjos), abre: 0.56 + 0.22 * alzaOjos }), pena), t, 0.8), manoD: mezclaMano(enCubierta(-1, X - 0.30, 0.10), dedo, toca, 0.06), manoI: enCubierta(1, cx + 0.27, 0.10) }); C.ojos();
    C.cam([X, 2.35, 3.10], [X, 2.05, 0], 36, 3.02 - 0.50 * foco, { nitida: 0.16, rango: 0.9, radio: 7 }); subtitulo('beat_10', t);
  },
};
