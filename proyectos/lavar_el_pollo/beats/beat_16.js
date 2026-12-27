// Parte 16: tregua. La suegra entrega el pollo sin lavar y se queda con la ensalada → cierra la llave → «perdón, mamá».
import * as THREE from 'three';
import { alturaDe, casa, V } from '../utileria/casa.js';
import { cara, entre } from '../utileria/caras.js';
import { matAgua } from '../utileria/cocina_casa.js';
import { PUESTA } from '../utileria/gancho.js';
import { muñecaEn, POSES } from '../utileria/manos.js';
import { aguaLibre, debajo, enPaso, FONDO, paso, polloEnCharola } from '../utileria/prop_b15.js';
import { crearRetratoMama } from '../utileria/retrato_mama.js';
import { subtitulo } from '../utileria/subtitulos.js';
import { lerp, mezclaMano, parpadea, pulso } from '../utileria/vida.js';
import { anclas, sube } from '../utileria/tiempos.js';
const A = anclas('beat_16'); const T = { pollo: A('pollo'), razon: A('razón'), tu: A('tú'), lo: A('lo', 2), seguro: A('seguro'), lavarlo: A('lavarlo'), aunque: A('aunque'), asi: A('así'), mama: A('mamá') };
const RETRATO = [-1.12, 2.50, -2.33];
/** Palma pegada al costado de la ensaladera: `a` = hacia dónde queda del centro. */
const enBol = (p, s, B, a, dedos, codo, y = 0.045) => { const d = V(Math.sin(a), 0, Math.cos(a)); const N = d.clone().setY(-0.55).normalize(); return { en: muñecaEn(p, s, B.clone().addScaledVector(d, 0.176).add(V(0, y, 0)), [0, -0.0235, 0.075], dedos, N.clone().negate().toArray()), dedos, palma: N.negate().toArray(), pose: POSES.frota, codo }; };
export default {
  id: 'beat_16',
  actualizar(ctx, t) {
    const C = casa(ctx); const { suegra: s, nuera: n } = C;
    if (t < T.lo - 0.05) { // frente a frente: gana el pollo y solo el pollo
      C.limpio({ pollo: false, ensalada: false, llave: false }); C.plano({ tipo: 'PM', nombre: 'entrega' }); const da = sube(t, 0.05, 0.72); const suelta = sube(t, T.razon - 0.12, 0.26); const crece = sube(t, T.razon, 0.32); const pide = sube(t, T.razon + 0.32, 0.34); const quita = sube(t, T.tu - 0.06, 0.26);
      const tiron = pulso(t, 0.34, 0.26); const insiste = pulso(t, T.tu + 0.24, 0.22) + pulso(t, T.tu + 0.50, 0.22); const X = -0.07 + 0.19 * da - 0.035 * tiron; const Y = 1.70 + 0.05 * crece; const ch = polloEnCharola(C, 0.45); ch.grupo.position.set(X, Y, -0.02); ch.grupo.rotation.set(0, -Math.PI / 2 + 0.22, 0); const B = V(-0.70 - 0.10 * quita, 1.58 + 0.05 * quita, 0.47); const bol = C.tener('bol15', () => C.ensalada.grupo.clone()); bol.position.copy(B); bol.rotation.y = -0.25 * quita;
      s.posar({ pos: [-0.68 - 0.05 * quita, alturaDe(s, 0.045), -0.12], giro: 1.20 - 0.22 * quita, inclina: 0.05 * (1 - quita) + 0.03 * tiron, lado: 0.05 * quita, cabeza: [0.10 - 0.08 * quita + 0.05 * da * (1 - quita), 0.12 * quita + 0.09 * quita * Math.sin((t - T.tu) * 13), 0.04], cara: parpadea(entre(cara('verguenza', { rubor: 0.5, mira: [0.10, -0.40] }), cara('furia', { abreBoca: 0.02, dientes: 0.2, enojo: 0.7, mira: [0.30, -0.10] }), quita), t, 1.9), manoD: debajo(s, -1, [B.x + 0.02, B.y, B.z], [0.62, 0, 0.78], [-1, -0.7, 0]), manoI: mezclaMano(debajo(s, 1, [X - 0.12, Y, -0.16], [0.95, 0, 0.15], [0.2, -1, -0.5]), enBol(s, 1, B, 1.75, [0.05, 0.10, 0.99], [0.6, -0.7, -0.5]), suelta, 0.02) });
      const agarra = (q, z) => debajo(n, q, [X + 0.11, Y, z], [-0.98, 0, 0.05], [0.4, -1, q * 0.3]); n.posar({ pos: [0.70, alturaDe(n), -0.12], giro: -1.20, inclina: 0.04 - 0.09 * crece + 0.12 * pide, cabeza: [0.06 * tiron - 0.20 * crece + 0.10 * pide + 0.05 * insiste, 0, -0.04 * crece - 0.05 * tiron], cara: parpadea(entre(cara('neutra', { boca: 0.6, mira: [0, -0.35] }), cara('orgullo', { abre: 0.62, mira: [-0.05, -0.15 * pide] }), crece), t, 0.7), manoD: debajo(n, -1, lerp([X + 0.11, Y, -0.20], [X + 0.03, Y, -0.04], pide), [-0.98, 0, 0.05], [0.4, -1, -0.3]), manoI: ((m) => ({ ...m, en: [m.en[0], m.en[1], m.en[2] + 0.24 * Math.sin(Math.PI * pide)] }))(mezclaMano(agarra(1, 0.16), { en: [0.06 - 0.05 * quita - 0.05 * insiste, 2.15 + 0.02 * insiste, 0.43], dedos: [-0.95, 0.05, 0.22], palma: [0.05, -0.75, 0.66], pose: 'relajada', codo: [0.4, -0.35, 0.9] }, pide, 0.06)) }); C.ojos();
      C.cam([-0.02, 2.36, 4.10 - 0.08 * t], [-0.02, 2.03, 0], 44, 4.0, { nitida: 1.0 }); subtitulo('beat_16', t, { y: 1130 }); return;
    }
    if (t < T.aunque - 0.04) { // la mano cierra la llave y cae la última gota
      C.limpio({ pollo: false, ensalada: false, nuera: false }); C.plano({ tipo: 'PD', nombre: 'cierra_llave' }); const g = sube(t, T.lo + 0.08, 0.95); const caudal = Math.max(0, 1 - sube(t, T.lo + 0.10, 1.0)); const aprieta = pulso(t, 3.46, 0.26); const a = 0.45 - 0.95 * g - 0.10 * aprieta; paso(C).girar(a); const agua = aguaLibre(C); agua.mover(t, caudal); if (caudal < 0.02) agua.grupo.visible = false;
      const gota = C.tener('gota16', () => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 20), matAgua(0.20, 0.92, 0.6, 0)); m.renderOrder = 7; return m; }); const u = t - T.lavarlo - 0.05; const nace = sube(t, T.lo + 1.0, 0.25); const y = PUESTA.boca[1] - 0.030 - Math.max(0, u) ** 2 * 4.2; const e = Math.max(1e-4, 0.0155 * nace); gota.position.set(PUESTA.boca[0], y, PUESTA.boca[2]); gota.scale.set(e, e * (u > 0 ? 1.45 : 1.2), e); gota.visible = nace > 0.02 && y > FONDO + 0.02;
      s.posar({ pos: [0.03, alturaDe(s, 0.045), -0.08], giro: 0.10, inclina: 0.14 + 0.03 * aprieta, lado: 0.03 * g, cabeza: ((c) => [c[0] + 0.05 * aprieta + 0.14 * sube(t, T.lavarlo + 0.06, 0.28), c[1], c[2]])(lerp([0.20, 0.16, 0.03 + 0.05 * g], [0.12, -0.18, -0.05], sube(t, T.seguro + 0.5, 0.3))), cara: parpadea(entre(cara('duda', { mira: [0.30, -0.45] }), cara('verguenza', { rubor: 0.2, boca: -0.4, mira: [-0.35, -0.30] }), sube(t, T.seguro + 0.5, 0.3)), t, 0.4), manoI: enPaso(s, 1, a) }); C.ojos();
      const z = sube(t, T.lo, 1.5); C.cam([0.0, 2.38, 2.14 - 0.12 * z], [0.03, 1.90, 0.36], 45, 1.74, { nitida: 0.75 }); subtitulo('beat_16', t, { y: 1130 }); return;
    }
    // «perdón, mamá»: encoge los hombros ante el retrato, y el retrato frunce el ceño
    C.limpio({ pollo: false, ensalada: false, llave: false, nuera: false }); C.plano({ tipo: 'PM', nombre: 'perdon_mama' }); const r = C.tener('retrato', () => crearRetratoMama({ renderizador: C.base.renderizador, reflejos: C.reflejos })); r.grupo.position.set(...RETRATO); const k = sube(t, T.asi - 0.05, 0.32); const enoja = sube(t, T.mama - 0.10, 0.28); const lleva = sube(t, T.mama + 0.30, 0.22); const baja = sube(t, T.mama - 0.02, 0.30); r.poner({ ceño: enoja, mira: [0.35 * k + 0.55 * lleva, -0.15 + 0.15 * lleva] });
    const palma = (q) => ({ loc: true, en: [q * (0.17 + 0.04 * k - 0.03 * baja), 0.33 + 0.12 * k - 0.05 * baja, 0.35], dedos: [q * (0.25 + 0.30 * k), 0.24, 0.85], palma: [-q * 0.10, 1, 0.12], pose: POSES.plana, codo: [q * 0.8, -1, -0.3] });
    s.posar({ pos: [-0.46, alturaDe(s) + 0.02 * k - 0.02 * baja, -1.18], giro: -0.42, inclina: -0.02 + 0.07 * baja, lado: 0.03 * k, cabeza: [-0.10 + 0.24 * baja, -0.40 + 0.22 * lleva, 0.16 * k + 0.04 * Math.sin(t * 5) * k], cara: parpadea(entre(cara('verguenza', { mira: [-0.40, 0.10], rubor: 0.6 }), cara('golpe', { mira: [-0.42 + 0.30 * lleva, 0.16], pena: 1.35, abre: 0.92 - 0.14 * baja, boca: -1.05, abreBoca: 0.030 * (1 - 0.8 * baja) + 0.012 * Math.sin(t * 17) * (1 - baja), luz: 0.5, rubor: 0.8 }), k), t, 0.8), manoI: palma(1), manoD: palma(-1) }); C.ojos();
    const z = sube(t, T.mama - 0.25, 0.6); C.cam([-0.66 - 0.03 * z, 1.94, 1.40 - 0.24 * z], [-0.72 - 0.04 * z + 0.26 * sube(t, T.mama + 0.40, 0.60), 2.26, -1.5], 42, 3.1, { nitida: 1.5, rango: 5, radio: 3 }); subtitulo('beat_16', t, { y: 1130 });
  },
};
