// Parte 06: la mitad sin consejos. El muro desde abajo → las dos esperando y la puerta que se cierra → dos cocinas en espejo.
import * as THREE from 'three';
import { alturaDe, casa, V } from '../utileria/casa.js';
import { cara, entre } from '../utileria/caras.js';
import { MESON } from '../utileria/cocina_casa.js';
import { amoldar, asentar, superficie } from '../utileria/contacto.js';
import { enCintura, manoSobre, POSES } from '../utileria/manos.js';
import { crearMuroPantallas, MURO } from '../utileria/muro_pantallas.js';
import { crearMuslo, crearMuslos } from '../utileria/muslos.js';
import { apagar, crearFrente } from '../utileria/prop_b05.js';
import { crearChorro, crearEspejo, crearPuerta } from '../utileria/prop_b06.js';
import { subtitulo } from '../utileria/subtitulos.js';
import { anclas, sube } from '../utileria/tiempos.js';
import { aMundo, lerp, mezclaMano, parpadea, pulso } from '../utileria/vida.js';
const A = anclas('beat_06'); const T = { mitad: A('mitad'), dejaron: A('dejaron'), sin: A('sin'), ningun: A('ningún'), consejo: A('consejo'), unos: A('unos'), suegra: A('suegra'), y: A('y'), otros: A('otros'), dejaron2: A('dejaron', 2), sin2: A('sin', 2), como2: A('como', 2), tu: A('tú', 2) };
const CORTE1 = T.sin - 0.08; const CORTE2 = T.unos - 0.08; const Y0 = 100;
/** Las que siguen encendidas: 158 cocinaron sin consejo y 142 esperan. La suegra es de las encendidas. */
const SIN_CONSEJO = 158; const PARED = 0.42; const ESPEJO = 1.42;
export default {
  id: 'beat_06',
  actualizar(ctx, t) {
    const C = casa(ctx); const { suegra: s, nuera: n } = C;
    if (t < CORTE1) { // el muro desde el suelo: una parte se queda en espera
      C.limpio({ suegra: false, nuera: false, pollo: false, ensalada: false, llave: false }); C.plano({ tipo: 'PG', nombre: 'muro_desde_abajo' }); const muro = C.tener('muro', () => Object.assign(crearMuroPantallas({ renderizador: C.base.renderizador, reflejos: C.reflejos }), { fuera: true })); C.cocina.visible = C.piso.visible = false; muro.grupo.position.set(0, Y0, 0);
      const k = sube(t, T.mitad - 0.05, 0.70); muro.poner({ t, encendida: (i, c, f) => sube(t, -0.05 + 0.012 * f, 0.18), gris: (i, c, f) => (i < SIN_CONSEJO ? 0 : Math.min(1, Math.max(0, k * 13 - (f - MURO.fil / 2) - 0.10 * Math.abs(c - 7) - 0.2))) });
      const a = sube(t, 0, CORTE1); C.cam([-0.10 + 0.2 * a, Y0 - 5.5, 12.5 - 0.35 * a], [0, Y0 - 0.55, 0], 50, 12, { nitida: 40, radio: 0.5 }); subtitulo('beat_06', t); return;
    }
    if (t < CORTE2) { // esperan instrucciones; la puerta se cierra y se encogen de hombros
      C.limpio({ pollo: false, ensalada: false, llave: false, prueba: 1 }); C.plano({ tipo: 'PM', nombre: 'puerta' }); C.tener('frente05', crearFrente); const X = 0.55; const alza = sube(t, T.ningun + 0.05, 0.28) * (1 - 0.35 * sube(t, T.consejo + 0.40, 0.4)); const cierra = sube(t, T.consejo + 0.45, 0.68); const mira = sube(t, T.sin + 0.35, 0.25) * (1 - sube(t, T.consejo + 0.1, 0.25));
      const puertaVe = sube(t, T.consejo + 0.38, 0.25); /* oyen la puerta y la miran cerrarse */ const posar = (p, x, sn, base, fase, extra) => { const q = { pos: [x, alturaDe(p, extra) + 0.035 * alza, -0.08], giro: -sn * 0.10, inclina: 0.06 - 0.06 * alza, cabeza: [0.02 - 0.06 * alza, sn * 0.30 * mira + 0.20 * puertaVe, sn * 0.14 * alza], cara: parpadea(entre(cara('neutra', { ceja: 0.45, abre: 1.05, mira: [sn * 0.4 * mira, 0] }), cara('duda', { pena: 0.8, ceja: 0.6, cejaI: 0.3, boca: -0.6, mira: [0.50 * puertaVe, 0] }), alza), t, fase) }; p.posar(q);
        const mano = (l) => { const quieta = { loc: true, en: [l * 0.15, 0.20, 0.345], dedos: [-l * 0.85, -0.05, 0.35], palma: [0, -0.25, -1], pose: 'relajada', codo: [l * 0.9, -0.4, -0.3] }; const abre = { loc: true, en: [l * (0.335 + 0.02 * base), 0.315, 0.30], dedos: [l * 0.62, 0.25, 0.70], palma: [l * 0.10, 0.96, -0.12], pose: POSES.plana, codo: [l * 0.35, -0.9, -0.35] }; return l > 0 ? { ...quieta, en: [0.115, 0.215, 0.375], ...(alza > 0 ? mezclaMano({ ...quieta, en: [0.115, 0.215, 0.375] }, abre, alza, 0) : {}) } : mezclaMano({ ...quieta, en: [-0.115, 0.215, 0.315] }, abre, alza, 0); }; p.posar({ ...q, manoI: mano(1), manoD: mano(-1) }); };
      posar(s, X - 0.44, 1, 0, 0.5, 0.045); posar(n, X + 0.44, -1, 1, 1.5, 0); C.ojos();
      const puerta = C.tener('puerta06', () => crearPuerta({ w: 0.98, h: 2.9 })); puerta.grupo.position.set(X, 0.86, 2.06); puerta.abrir(1 - cierra); const a = sube(t, CORTE1, 1.9); C.cam([X, 2.34, 5.15 + 0.12 * a], [X, 2.10, 0], 33, 5.1, { nitida: 1.6, rango: 3, radio: 4 }); subtitulo('beat_06', t); return;
    }
    // dos cocinas en espejo: ella lo lava orgullosa; del otro lado, directo a la charola
    C.limpio({ pollo: false, ensalada: false, llave: false, prueba: 1 }); C.plano({ tipo: 'PG', nombre: 'espejo' }); const E = C.tener('espejo06', () => { const f = crearFrente(); return crearEspejo(C, [C.cocina, C.llave, f], { w: PARED, m: ESPEJO }); }); C.cocina.visible = false;
    const cruza = sube(t, T.y + 0.02, 0.38); const echa = sube(t, T.dejaron2 - 0.02, 0.30); const ríe = sube(t, T.sin2 + 0.10, 0.30); const bufa = pulso(t, T.suegra + 0.02, 0.55);
    // izquierda: la suegra lava un muslo bajo el chorro
    const xs = -0.12; const lava = C.tener('muslo06', () => crearMuslo({ largo: 0.29, forma: 0 })); lava.position.set(-0.175 + 0.012 * Math.sin(t * 7), 1.70, 0.60); lava.rotation.set(0.25 * Math.sin(t * 3.4), 0.10, 0.05, 'YXZ'); lava.updateMatrixWorld(true);
    const ps = { pos: [xs, alturaDe(s, 0.045), -0.10], lado: 0.018 * Math.sin(t * 3.5), inclina: 0.13, giro: 0.02, cabeza: [0.02 + 0.10 * cruza, 0.10 - 0.05 * cruza, 0.05], cara: parpadea(cara('orgullo', { abre: 0.62, mira: [0, -0.15] }), t, 0.8) }; s.posar(ps); const sl = superficie([lava]);
    const talla = (sn, x) => amoldar(s, sn, manoSobre(s, sn, lava.localToWorld(V(x, 0.12, -0.03)), [sn * 0.18, 0.92, -0.30], { hacia: [-sn * 0.30, -0.05, 1], codo: [sn * 0.9, -0.5, -0.25], pose: POSES.sobre }), sl); s.posar({ ...ps, manoD: talla(-1, -0.30), manoI: talla(1, 0.27) });
    const agua = C.tener('chorro06', crearChorro); const boca = V(-0.180, 2.080, 0.580); const toca = V(-0.180, 1.70 + 0.045, 0.585); agua.poner(t, boca, toca, 1);
    // derecha: la nuera suelta el muslo en su charola, con la llave cerrada
    const xn = 1.00; const zc = 0.60; const m = C.tener('muslos06', () => crearMuslos({ escala: 0.76 })); m.grupo.position.set(0.875, MESON, zc); const suelto = m.piezas[4]; const casaDe = [0.075, 0.108, 0.070]; const cae = sube(t, T.dejaron2 + 0.14, 0.16) ** 2; const enMano = [0.02, 0.475, -0.02]; suelto.position.set(...lerp(enMano, casaDe, cae)); suelto.rotation.set(0.30, 0.10, lerp([1.45], [0.03], cae)[0], 'YXZ'); m.grupo.updateMatrixWorld(true);
    const pn = { pos: [xn, alturaDe(n), -0.10], inclina: 0.10 - 0.04 * ríe, giro: -0.02, cabeza: [0.16 * (1 - ríe) - 0.05 * bufa, -0.42 * (1 - cruza) + 0.02, 0.10 * ríe], cara: parpadea(entre(entre(cara('duda', { mira: [-0.45, 0], boca: -0.5 }), cara('neutra', { mira: [0, -0.4] }), cruza), cara('burla', { mira: [0, 0.02], ladeo: 1.6, ceja: 0.10 + 0.45 * pulso(t, T.tu - 0.04, 0.42) }), ríe), t, 1.2) }; const asiente = pulso(t, T.tu - 0.02, 0.40); pn.cabeza[0] += 0.10 * asiente; pn.cabeza[2] += 0.06 * sube(t, T.tu, 0.35); pn.lado = 0.03 * sube(t, T.como2 - 0.05, 0.35); if (bufa) Object.assign(pn.cara, { inflar: 1.4 * bufa, ceja: 0.7 * bufa, mira: [-0.1, 0.5 * bufa] }); n.posar(pn);
    // agarra el hueso por arriba; al soltarlo la mano se queda abierta un instante y luego va a la cintura
    suelto.position.set(...enMano); suelto.rotation.set(0.30, 0.10, 1.45, 'YXZ'); suelto.updateMatrixWorld(true); const hueso = suelto.localToWorld(V(0.345, 0.02, 0)); const toma = asentar(n, -1, manoSobre(n, -1, hueso.clone().add(V(-0.012, 0, 0)), [-1, 0, -0.15], { hacia: [0.05, 0.05, 1], codo: [-0.7, -0.6, -0.3], pose: POSES.tubo }), superficie([suelto])); suelto.position.set(...lerp(enMano, casaDe, cae)); suelto.rotation.set(0.30, 0.10, lerp([1.45], [0.03], cae)[0], 'YXZ'); m.grupo.updateMatrixWorld(true);
    const abierta = { ...toma, en: [toma.en[0] - 0.05, toma.en[1] + 0.03, toma.en[2]], pose: POSES.plana, palma: [0.6, -0.8, 0] }; n.posar({ ...pn, manoD: mezclaMano(mezclaMano(toma, abierta, echa, 0.02), aMundo(n, pn, enCintura(n, -1)), ríe, 0), manoI: enCintura(n, 1) }); C.ojos();
    // la luz pasa de un lado al otro de la pared
    apagar(C, 0.62, { resto: 0.03, luna: 0.35 }); C.extras.noche05.grupo.visible = false; const foco = C.tener('foco06', () => { const g = new THREE.Group(); const l = new THREE.SpotLight('#fff1d6', 30, 9, 0.30, 0.45, 1.4); g.add(l, l.target); return { grupo: g, l }; }); const fx = lerp([-0.25], [1.15], cruza)[0]; foco.l.position.set(fx, 3.7, 4.2); foco.l.target.position.set(fx, 1.9, 0); foco.l.target.updateMatrixWorld();
    const cx = lerp([0.14], [0.84], cruza)[0]; C.apoyados.push(['charola_nuera', m.grupo, [E.grupo]]); C.cam([cx, 2.52, 4.35], [cx, 1.80, 0.1], 42, 4.3, { nitida: 1.8, rango: 4, radio: 3 }); subtitulo('beat_06', t);
  },
};
