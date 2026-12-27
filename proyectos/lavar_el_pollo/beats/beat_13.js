// Parte 13: lo que sí las mata. El calor llega al centro del pollo → la ensalada pasa de largo por la lumbre → el tenedor viene a tu boca.
import * as THREE from 'three';
import { alturaDe, casa, V } from '../utileria/casa.js';
import { cara, entre } from '../utileria/caras.js';
import { enCintura, manoSobre, muñecaEn, POSES } from '../utileria/manos.js';
import { amoldar, superficie } from '../utileria/contacto.js';
import { crearEnsalada, crearHoja } from '../utileria/ensalada.js';
import { crearTenedor } from '../utileria/tenedor.js';
import { crearDespedida, crearHornoCocina, crearHornoDentro } from '../utileria/prop_b13.js';
import { crearCortina, crearFeliz, enPaso } from '../utileria/prop_b12.js';
import { despejarFrente } from '../utileria/prop_b14.js';
import { subtitulo } from '../utileria/subtitulos.js';
import { parpadea } from '../utileria/vida.js';
import { anclas, sube } from '../utileria/tiempos.js';
const A = anclas('beat_13'); const T = { mata: A('mata'), cocinar: A('cocinar'), dentro: A('dentro'), pero: A('Pero'), nunca: A('nunca'), por: A('por', 2), fuego: A('fuego'), y: A('y'), comes: A('comes'), asi: A('así') };
/** Ensalada para llevar, con su bacteria encima. */
function crearLlevada() { const e = crearEnsalada({ R: 0.23 }); const b = crearDespedida({ largo: 0.20, semilla: 3, brillo: 0.6 }); b.apoyar(V(-0.02, 0.255, 0.07), V(-0.1, 1, 0.35), V(-0.55, 0.1, 1)); e.grupo.add(b.grupo); return { ...e, b }; }
function crearBocado() { const grupo = new THREE.Group(); const te = crearTenedor({ L: 0.56 }); te.grupo.traverse((m) => { if (m.isMesh) { m.material = m.material.clone(); m.material.metalness = 0.35; m.material.roughness = 0.24; m.material.color.set('#dfe5ea'); m.material.clearcoat = 0.8; } }); grupo.add(te.grupo); const plato = new THREE.Group(); plato.position.set(0, 0.006, 0.165); plato.rotation.x = 0.80; grupo.add(plato); const h = crearHoja(4.2, 0.24, 0.088); h.position.set(0, -0.055, -0.012); h.rotation.set(0.02, 0, 0.08); plato.add(h); const b = crearFeliz({ largo: 0.100, semilla: 2, brillo: 0.5, boca_arriba: true }); b.apoyar(V(0.0, 0.085, 0.040), V(0, 0.10, 1), V(0, 1, 0)); plato.add(b.grupo); return { grupo, b, h, te }; }
/** Puño derecho alrededor del mango: el pulgar mira hacia los dientes y los dedos se cierran por delante. */
const PUNO = { d: [[1.05, 1.35, 0.85, 0.04], [1.08, 1.38, 0.85, 0.0], [1.12, 1.40, 0.88, -0.04], [1.16, 1.42, 0.90, -0.09]], p: [[0.72, -0.60, 0.36], [0.05, -0.72, 0.69]] };
function agarraMango(p, H, eje) { const palma = V(-0.75, 0, 0.80); palma.addScaledVector(eje, -palma.dot(eje)).normalize(); const d = palma.clone().cross(eje).normalize(); if (d.x < 0) d.negate(); return { en: muñecaEn(p, -1, H.toArray(), [0, -0.036, 0.072], d.toArray(), palma.toArray()), dedos: d.toArray(), palma: palma.toArray(), pose: PUNO, codo: [-0.9, -0.5, -0.1] }; }
export default {
  id: 'beat_13',
  actualizar(ctx, t) {
    const C = casa(ctx); const { nuera: n } = C;
    if (t < T.pero - 0.05) {
      C.limpio({ pollo: false, ensalada: false, suegra: false, nuera: false, llave: false, sinFondo: true }); C.cocina.visible = C.piso.visible = false; C.plano({ tipo: 'PD', nombre: 'horno_por_dentro' }); C.luz.forEach(({ o }) => { o.intensity *= 0.62; o.color.lerp(new THREE.Color('#ffc890'), 0.4); }); ctx.escena.environmentIntensity = 0.30;
      const h = C.tener('horno13', crearHornoDentro); h.grupo.position.set(0, 1.9, 0); h.grupo.updateMatrixWorld(true); const k = 0.10 + 0.14 * sube(t, 0.1, 0.6) + 0.66 * Math.min(1, Math.max(0, (t - T.mata) / (T.dentro + 0.22 - T.mata))) ** 1.6 + 0.10 * sube(t, T.dentro + 0.22, 0.35); h.poner(t, k);
      const c = h.P.enCorte(h.centro.x, h.centro.y); const z = sube(t, 0.3, 2.2); C.cam([0.06 + (0.22 * c.x - 0.06) * z, 2.42 - 0.12 * z, 2.95 - 0.36 * z], [0.05 + (0.22 * c.x - 0.05) * z, 1.88 + (c.y + 0.04 - 1.88) * z, 0], 40, null, { nitida: 0.9 + 9 * enPaso(t), rango: 2 }); C.tener('cortina13', crearCortina).poner(C.base.camara, t); subtitulo('beat_13', t); return;
    }
    if (t < T.y - 0.03) { // sin detenerse, por delante de la lumbre
      C.limpio({ pollo: false, ensalada: false, suegra: false, llave: false }); despejarFrente(C); C.plano({ tipo: 'PM', nombre: 'pasa_de_largo' }); const ho = C.tener('hornoCocina13', crearHornoCocina); ho.grupo.position.set(0.16, 0, -1.655); ho.mover(t); C.apoyados.push(['horno', ho.grupo, [C.piso]]);
      const x = -0.98 + 0.52 * (t - T.pero); const paso = Math.sin((t - T.pero) * 7.4); const lugar = { pos: [x, alturaDe(n, 0.012 * Math.abs(paso)), -0.86], giro: Math.PI / 2 - 0.22, inclina: 0.03, lado: 0.02 * paso, cabeza: [-0.02, -0.25, 0.03 * paso], cara: parpadea(cara('neutra', { boca: 0.55, abre: 0.9, mira: [0.1, 0] }), t, 0.8) };
      const e = C.tener('llevada13', crearLlevada); const g = e.grupo; const ex = x + 0.50; const ez = -0.74; g.position.set(ex, 1.56 + 0.010 * Math.abs(paso), ez); g.rotation.y = 0; g.updateMatrixWorld(true); const boca = superficie([g.children[0]]); n.posar(lugar); const lado = (s) => { const k = -s; const N = V(-0.30, -0.42, 0.86 * k).normalize(); return amoldar(n, s, manoSobre(n, s, [ex - 0.055, g.position.y + 0.105, ez + 0.185 * k], N.toArray(), { hacia: [1, 0.05, 0.28 * k], codo: [-0.35, -0.9, 0.5 * k], pose: POSES.sobre }), boca, { max: 0.4 }); };
      n.posar({ ...lugar, manoD: lado(-1), manoI: lado(1) }); C.ojos(); e.b.saluda(t, sube(t, T.por - 0.15, 0.28));
      const z = sube(t, T.pero, 1.8); C.cam([0.04 + 0.02 * z, 1.86, 2.55 - 0.45 * z], [0.02 + 0.05 * z, 1.72 + 0.02 * z, -0.9], 43, 3.05 - 0.5 * z, { nitida: 1.2 }); subtitulo('beat_13', t); return;
    }
    // aquí viene el avioncito: el tenedor crece hasta llenar la pantalla
    C.limpio({ pollo: false, ensalada: false, suegra: false, llave: false }); C.plano({ tipo: 'POV', nombre: 'a_tu_boca' }); const q = Math.min(1, Math.max(0, (t - T.y) / (6.36 - T.y))); const v = q * q * (0.35 + 0.65 * q); const lugar = { pos: [0.44, alturaDe(n), -0.16], inclina: 0.06 + 0.05 * q, cabeza: [0.02, 0.04, 0.10], cara: parpadea(entre(cara('orgullo', { abre: 0.8, mira: [0, 0] }), cara('riendose'), sube(t, T.y, 0.3)), t, 1.6) };
    const b = C.tener('bocado13', crearBocado); b.grupo.position.set(0.50, 1.90 + 0.012 * Math.sin(t * 5), 0.72 + 0.10 * q); b.grupo.rotation.set(-0.74, 0.05, 0.03 * Math.sin(t * 4)); b.grupo.updateMatrixWorld(true); b.b.mover(t * 0.6); const eje = V(0, 0, 1).applyQuaternion(b.grupo.quaternion); const H = b.grupo.localToWorld(V(0, 0.014, -0.215)); n.posar(lugar); n.posar({ ...lugar, manoD: agarraMango(n, H, eje), manoI: enCintura(n, 1) }); C.ojos();
    const o = b.b.grupo.getWorldPosition(V(0, 0, 0)); const d = 1.22 - 1.02 * v; C.cam([o.x + 0.01, o.y + 0.10 * (1 - v), o.z + d], [o.x, o.y + 0.13 * (1 - q), o.z], 42, null, { nitida: 0.25 + 0.2 * (1 - q), rango: 1.3, radio: 6 }); subtitulo('beat_13', t);
  },
};
