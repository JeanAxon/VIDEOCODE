// Parte 05: la trampa. La científica cierra el bote y pide silencio → diamantina sobre los muslos → la cocina a oscuras enseña el rastro.
import * as THREE from 'three';
import { alturaDe, casa, OJOS, V } from '../utileria/casa.js';
import { cara, entre } from '../utileria/caras.js';
import { MESON, TARJA } from '../utileria/cocina_casa.js';
import { asentar, superficie } from '../utileria/contacto.js';
import { crearLluviaDiamantina } from '../utileria/diamantina.js';
import { manoSobre, muñecaEn, POSES } from '../utileria/manos.js';
import { crearMuslos } from '../utileria/muslos.js';
import { pasarBata } from '../utileria/prop_b04.js';
import { agarrarBote, apagar, BOTE, cientifica, crearBote, crearDormilona, crearFrente, crearPunto, crearRastro, pisar } from '../utileria/prop_b05.js';
import { subtitulo } from '../utileria/subtitulos.js';
import { anclas, sube } from '../utileria/tiempos.js';
import { lerp, mezclaMano, parpadea, pulso } from '../utileria/vida.js';
const A = anclas('beat_05'); const T = { que: A('que'), trampa: A('trampa'), le: A('le'), bacteria: A('bacteria'), inof: A('inofensiva'), para: A('para'), por: A('por'), cocina: A('cocina') };
const CORTE1 = T.le - 0.10; const CORTE2 = T.para - 0.08; const X = 0.55;
/** Dónde nacen las dormilonas, medido desde el centro de la charola. */
const NACEN = [[-0.20, 0.075], [0.05, 0.075], [0.205, 0.02], [-0.215, -0.065], [0.02, -0.09], [-0.075, 0.105]];
export default {
  id: 'beat_05',
  actualizar(ctx, t) {
    const C = casa(ctx); const charola = (x, z) => { const m = C.tener('muslos', () => crearMuslos()); m.grupo.position.set(x, MESON, z); m.grupo.updateMatrixWorld(true); return m; };
    const bote = () => C.tener('bote05', crearBote);
    if (t < CORTE1) { // cómplice: mira a los lados, cierra el bote, «shh», y le queda el punto
      C.limpio({ suegra: false, nuera: false, pollo: false, ensalada: false, llave: false, prueba: 1 }); C.plano({ tipo: 'PM', nombre: 'complice' }); const p = cientifica(C); const b = bote();
      const izq = sube(t, 0.18, 0.22) * (1 - sube(t, 0.62, 0.25)); const der = sube(t, 0.62, 0.25) * (1 - sube(t, T.que - 0.10, 0.25)); const lado = der - izq; const shh = sube(t, T.que - 0.14, 0.34) * (1 - sube(t, T.trampa - 0.12, 0.34)); const pega = sube(t, T.trampa - 0.05, 0.10); const guiño = sube(t, T.trampa + 0.10, 0.18);
      const celebra = pulso(t, T.trampa + 0.24, 0.62); const pose = { pos: [X + 0.022 * lado, alturaDe(p, 0.045) + 0.010 * celebra * Math.sin(t * 26), -0.10], lado: -0.04 * lado, inclina: 0.05 + 0.07 * shh, cabeza: [0.05 + 0.05 * shh, 0.34 * lado, 0.07 * shh + 0.05 * guiño], cara: parpadea(entre(entre(cara('duda', { mira: [0.55 * lado, 0], cejaI: 0.3 }), cara('susto', { abre: 0.95, ceja: 0.7 }), shh), cara('burla', { abre: 0.62, abajo: 0.7, mira: [0, 0] }), guiño), t, 0.9) };
      p.posar(pose); b.grupo.position.set(X - 0.135 + 0.022 * lado, 1.845 + 0.022 * celebra * Math.sin(t * 26), 0.40); b.grupo.rotation.set(0.10, 0.25, 0.05); const manoD = agarrarBote(p, -1, b.grupo);
      const giro = 0.35 * Math.sin(t * 9) * (1 - sube(t, 0.95, 0.2)); const tapa = b.grupo.localToWorld(V(0, BOTE.H * 0.985, 0)); const enTapa = asentar(p, 1, manoSobre(p, 1, tapa, [0.05, 1, 0.08], { hacia: [-0.75 + giro, -0.05, 0.62], codo: [0.9, -0.4, 0], pose: POSES.sobre }), superficie([b.grupo]));
      const sup = superficie([p.cubrebocas]); const fr = p.direccion([0, 0, 1]).normalize(); const guia = p.punto([0, -0.215, 0.30]); const h = sup(guia, fr, 0.45); if (Number.isFinite(h)) guia.addScaledVector(fr, h);
      const D = p.direccion([-0.16, 0.98, 0.05]).normalize(); const pal = p.direccion([-0.50, 0, -0.86]).normalize(); const calla = asentar(p, 1, { en: muñecaEn(p, 1, guia, [0.026, -0.010, 0.140], D, pal), dedos: D.toArray(), palma: pal.toArray(), pose: 'uno', codo: [0.75, -0.75, 0.1] }, superficie([p.cabeza]), { N: fr });
      p.posar({ ...pose, manoD, manoI: mezclaMano(enTapa, calla, shh, 0.03) }); p.brilloOjos(OJOS);
      const pt = C.tener('punto05', crearPunto); pt.visible = pega > 0.01; pt.scale.setScalar(Math.max(0.01, 1.15 * pega)); pt.position.copy(guia).addScaledVector(fr, 0.002); pt.lookAt(pt.position.clone().add(fr));
      const z = 2.52 - 0.32 * sube(t, T.que - 0.2, 1.6); C.cam([X, 2.30, z], [X, 2.09, 0], 38, z - 0.35, { nitida: 0.8, rango: 2.2, radio: 6 }); pasarBata(C, 1 + sube(t, 0, 0.3)); subtitulo('beat_05', t, { y: 1015 }); /* más arriba pisa el bote */ return;
    }
    if (t < CORTE2) { // como sal: cada grano es una bacteria dormilona
      C.limpio({ suegra: false, nuera: false, pollo: false, ensalada: false, llave: false, prueba: 1 }); C.plano({ tipo: 'PD', nombre: 'espolvorea' }); const p = cientifica(C); const x = 0.95; const m = charola(x, 0.66); const b = bote(); const q = Math.sin(t * 15); const alza = sube(t, T.bacteria + 0.05, 0.4);
      const pose = { pos: [x + 0.12 + 0.012 * Math.sin(t * 5), alturaDe(p, 0.045) + 0.004 * q * (1 - alza), -0.16], lado: 0.025 * Math.sin(t * 5), inclina: 0.18 - 0.05 * alza, cabeza: [0.35, 0, 0], cara: cara('neutra', { mira: [0, -0.5] }) }; p.posar(pose); b.grupo.rotation.set(0.22, 0, -2.45 + 0.10 * q); b.grupo.position.set(x - 0.18 + 0.07 * Math.sin(t * 5), 2.10 + 0.012 * q + 0.10 * alza, 0.60);
      p.posar({ ...pose, manoD: agarrarBote(p, -1, b.grupo, { codo: [-0.9, 0.35, -0.2] }), manoI: { loc: true, en: [0.34, -0.02, 0.05], dedos: [0, -1, 0.15], palma: [-1, 0, 0], pose: 'relajada', codo: [1, -0.3, -0.2] } });
      const ll = C.tener('lluvia05', () => crearLluviaDiamantina({ alto: 0.52, radio: 0.05, abre: 0.17, n: 700, talla: 0.0056 })); ll.grupo.position.copy(b.grupo.localToWorld(V(0, BOTE.H * 0.99, 0))); ll.poner(t, 0.9 * (1 - 0.8 * alza) * sube(t, CORTE1 + 0.05, 0.25), 0);
      const sup = superficie(m.piezas); const D = C.tener('dormilonas', () => { const lista = NACEN.map((_, i) => crearDormilona(0.088, i)); const g = new THREE.Group(); lista.forEach((d) => g.add(d.grupo)); return { grupo: g, lista }; });
      D.lista.forEach((d, i) => { const k = sube(t, CORTE1 + 0.40 + i * 0.17, 0.24); const { p: pt, n } = pisar(sup, x + NACEN[i][0], 0.66 + NACEN[i][1], 1.62); d.apoyar(pt, n.lerp(V(0, 1, 0), 0.4), V(0.25 * Math.sin(i * 2.3), 0, 1)); d.grupo.visible = k > 0.01; d.grupo.scale.setScalar(d.base * Math.max(0.01, k * (1 + 0.35 * Math.sin(Math.PI * k)))); d.poner(t + i, 0.55, pulso(t, T.inof - 0.10 + 0.06 * i, 0.75)); });
      const a = sube(t, CORTE1, CORTE2 - CORTE1); C.cam(lerp([x + 0.03, 2.34, 2.46], [x + 0.01, 2.26, 2.16], a), lerp([x - 0.01, 1.74, 0.60], [x - 0.01, 1.66, 0.60], a), 37, null, { nitida: 0.42, rango: 1.4, radio: 7 }); subtitulo('beat_05', t, { y: 1125 }); /* en su sitio tapa los muslos y las dormilonas */ return;
    }
    // a oscuras se enciende el camino; con luz no hay nada, y entran tan tranquilas
    const oscuro = sube(t, CORTE2 + 0.02, 0.16) * (1 - sube(t, T.cocina - 0.04, 0.12)); const ande = sube(t, T.cocina + 0.02, 0.7); const quien = ande > 0; C.limpio({ suegra: quien, nuera: quien, pollo: false, ensalada: true, prueba: 1 }); C.plano({ tipo: 'PG', nombre: 'rastro' }); C.tener('frente05', crearFrente); charola(1.00, 0.95); C.ensalada.grupo.position.x = C.tabla.position.x = -1.12; C.ensalada.grupo.position.z = C.tabla.position.z = 0.95;
    const y = MESON + 0.006; const f = MESON - TARJA.hondo + 0.02; const r = C.tener('rastro05', () => crearRastro([[1.14, 1.545, 1.03, 0.10], [0.90, 1.53, 1.00, 0.11], [1.02, 1.50, 0.82, 0.09], [0.53, y, 1.04, 0.10], [0.42, y, 0.86, 0.08], [0.30, y + 0.014, 0.98, 0.09], [0.06, f, 0.74, 0.12], [-0.16, f, 0.62, 0.11], [-0.40, f, 0.76, 0.10], [-0.70, y + 0.012, 0.88, 0.09], [-0.84, y, 1.02, 0.08]]));
    r.poner(t, sube(t, CORTE2 + 0.14, T.por - CORTE2 + 0.05), oscuro);
    if (quien) {
      const { suegra: s, nuera: n } = C; const paso = 0.02 * Math.abs(Math.sin(t * 9)) * (1 - ande); const v = Math.sin(t * 9) * (1 - ande); const cuelga = (sn, k) => ({ loc: true, en: [sn * 0.36, -0.02, 0.05 + 0.12 * sn * k], dedos: [0, -1, 0.15], palma: [-sn, 0, 0], pose: 'relajada', codo: [sn, -0.3, -0.3] });
      s.posar({ pos: [-1.95 + 1.15 * ande, alturaDe(s, 0.045) + paso, -0.32], giro: 1.1 * (1 - ande) + 0.15, cabeza: [-0.10, 0.1, 0.05], cara: parpadea(cara('orgullo', { abre: 0.7 }), t, 0.3), manoI: cuelga(1, v), manoD: cuelga(-1, v) });
      n.posar({ pos: [1.95 - 1.40 * ande, alturaDe(n) + paso, -0.32], giro: -1.1 * (1 - ande) - 0.1, cabeza: [0, -0.15, -0.04], cara: parpadea(cara('neutra', { boca: 0.6 }), t, 1.1), manoI: cuelga(1, -v), manoD: cuelga(-1, -v) }); C.ojos();
    }
    apagar(C, oscuro, { luna: 0.55, frente: 0.32 }); C.cam([1.62, 4.70, 5.00], [-0.04, 1.50, 0.62], 47, null, { nitida: 2.6, rango: 4, radio: 3 }); subtitulo('beat_05', t);
  },
};
