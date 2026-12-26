// Beat 03 · «Su cuerpo no fabricaba suficiente hormona de crecimiento. Entonces le tocaba una inyección cada noche y aprendió a ponérsela él mismo.»
// ESTADO: animado. El aplicador va siempre CERRADO y con tapa: nunca aguja, piel descubierta ni gesto de pinchar.
import { armarBeat } from '../utileria/montaje.js';
import { palabras, curva, sube, pulso } from '../utileria/animar.js';
import { cuartoPuerta, dormitorio } from '../utileria/lugares.js';
import { marcasLapiz, estuche, aplicador } from '../utileria/objetos.js';
import { persona, entrar, pies, mano, cara, marcasDe } from '../utileria/escena.js';
import * as THREE from 'three';
import { manoCon, sujetar, lim, mez, V3, lienzo } from '../utileria/base3d.js';
import { secuencia, viva, mezCara, mezDedos } from '../utileria/mover.js';

const w = palabras('beat_03'); const RAYAS = [1.225, 1.250, 1.270, 1.288]; const M = 1.8;
const enCama = (p) => ({ pos: [-0.22, 0.87, 0.46], giro: 0.95, pies: pies(p, [0.142, 0.841, 0.95, 0.24, 0.25], [0.258, 0.679, 0.95, 0.24, 0.25]), rodillas: [[0.8, 0.7, 0.6], [0.8, 0.7, 0.6]] }); // sentado al borde: los pies le cuelgan

/** Sentado de verdad: la cadera hunde el colchón y las suelas pisan el piso. */
const enBorde = (p) => ({ pos: [-0.38, 0.815, 0.36], giro: 0.95, pies: pies(p, [0.10, 0.84, 0.95], [0.22, 0.67, 0.95]), rodillas: [[0.8, 0.7, 0.6], [0.8, 0.7, 0.6]] });

/** Deja la noche en su sitio después del paso de las lunas: cada plano fija lo suyo y no depende del anterior. */
const nocheQuieta = (s) => { s.luces.relleno.intensity = 0.6 * 0.62; s.cielo.material.color.setScalar(1); s.luna.position.set(0.50, 3.60, -3.6); };

export const beat03 = armarBeat({
  id: 'beat_03', ambiente: 0.16, rotulos: [],
  construir(ctx, { grupo }) {
    const sets = { puerta: cuartoPuerta({ noche: true }), cama: dormitorio() }; grupo.add(...Object.values(sets)); const [messi, mama] = ['messi_11', 'mama'].map((q) => persona(q)); const est = estuche(); const apl = aplicador(); const rayas = RAYAS.map((h, i) => marcasLapiz([h], { x: 0.42, semilla: i * 3 })); sets.puerta.puerta.hoja.add(...rayas);
    /* roce: sombra de contacto de la mano en la madera */ const roce = new THREE.Mesh(new THREE.PlaneGeometry(0.30, 0.40), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: lienzo(128, 160, (c) => { c.clearRect(0, 0, 128, 160); c.filter = 'blur(9px)'; c.fillStyle = 'rgba(20,8,4,.62)'; c.beginPath(); c.ellipse(64, 100, 28, 34, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(64, 52, 26, 30, 0, 0, 7); c.fill(); }) })); sets.puerta.add(roce);
    return { sets, messi, mama, est, apl, rayas, roce, actores: [messi, mama, est, apl], marcas: marcasDe([messi, mama]) };
  },
  planos: [
    { tipo: 'PD', en: 'Su', ambiente: 0.14, montar(e, camara, t) {
      const { messi } = e; entrar(e, 'puerta', [messi]).cinta.hasta(1.92).marca(null); const NACE = [-1, w('cuerpo'), w('suficiente'), w('hormona')]; e.rayas.forEach((r, i) => { const k = sube(t, NACE[i], 0.30); r.visible = k > 0.01; r.children[0].scale.x = Math.max(0.01, k); });
      /* palma en la puerta, yemas en el borde de las rayas: sube con cada raya, las recorre y cae */ const A = RAYAS[0] * M; const alto = (i) => RAYAS[i] * M; const y = [[NACE[1], 1], [NACE[2], 2], [NACE[3], 3]].reduce((q, [de, i]) => mez(q, alto(i), sube(t, de + 0.05, 0.34)), A) - 0.085 * sube(t, w('de') - 0.28, 0.30) * (1 - sube(t, w('crecimiento') + 0.05, 0.34)); const cae = sube(t, 2.70, 0.42);
      messi.posar(viva({ pos: [1.00, messi.alto, 0.42], giro: Math.PI + 0.42, inclina: 0.05 * cae, cabeza: [mez(-0.08, 0.20, cae) + (y - A) * -0.6, 0.12, 0], manoI: mano([mez(0.700, 0.735, cae), y - 0.150 - 0.10 * cae, mez(0.108, 0.115, cae)], [-0.60, 0.74, -0.31], [-0.20, -0.22, -0.95], 'abierta', [0.9, -0.9, 0.3]), cara: cara('inseguro') }, t, { cuanto: 0.5 }));
      { const m = messi.brazos[1].mano; m.updateWorldMatrix(true, true); const c = m.interior.localToWorld(V3(0, -0.02, 0.085)); e.roce.position.set(c.x + 0.018, c.y - 0.030, 0.052); e.roce.rotation.z = 0.68; }
      const z = curva(t / 3.1); camara([0.16, 2.47 + 0.04 * z, 3.10 - 0.14 * z], [0.58, 2.15 + 0.03 * z, 0], 34);
    } },
    { tipo: 'PM', en: 'Entonces', montar(e, camara, t) {
      const { messi, mama, est } = e; const s = entrar(e, 'cama', [messi, mama, est]); const t0 = w('Entonces') - 0.06; s.lampara.position.set(0.62, 1.95, 0.10);
      const p = curva((t - t0) / 0.62); const E = [s.mesita.x - 0.05 + 0.16 * (1 - p), s.mesita.y + 0.34 * (1 - p) ** 1.2, s.mesita.z + 0.20 * (1 - p)]; est.position.set(...E); est.rotation.set(0, 0.25, 0.05 * (1 - p));
      const cuerpo = { pos: [1.36, mama.alto, 0.08], giro: -0.95, inclina: mez(0.03, 0.16, p), pies: pies(mama, [1.26, 0.18, -0.9], [1.44, -0.04, -0.6]) }; const deja = { ...cuerpo, cabeza: [0.20, 0.12, 0], cara: cara('carino', { mira: [0.05, -0.25] }), manoD: manoCon(mama, 'D', 'asa', [E[0], E[1] + est.asa, E[2]], [-0.25, -0.30, -0.92], [-0.08, -0.95, 0.30], [-0.5, -0.4, -0.3]) }; const mira = { ...deja, cabeza: [0.12, 0.05, 0], cara: cara('carino', { mira: [-0.15, -0.12] }) }; const animo = { ...mira, cabeza: [0.20, 0.02, -0.07], cara: cara('carino', { boca: 0.7, mira: [-0.15, -0.14] }) };
      mama.posar(viva(secuencia(mama, t, deja, [[w('tocaba') + 0.05, 0.4, mira], [w('y') - 0.05, 0.4, animo]]), t, { fase: 2, ojos: [3.95, 5.3] }));
      const n0 = { ...enBorde(messi), cabeza: [0.16, 0.10, 0], cara: cara('inseguro', { mira: [0.1, -0.25] }) }; const n1 = { ...n0, cabeza: [0.02, 0.10, 0], cara: cara('inseguro', { mira: [0.30, 0.02] }) }; const n2 = { ...n0, cabeza: [-0.10, -0.35, 0], cara: cara('valiente', { mira: [0.28, 0] }) }; messi.posar(viva(secuencia(messi, t, n0, [[t0 + 0.50, 0.4, n1], [w('cada') - 0.05, 0.5, n2]]), t, { ojos: [3.7, 4.95] }));
      /* pasan las noches: la luna cruza la ventana tres veces y entre una y otra clarea */ const C = w('cada') - 0.08; const u = t < C ? 0 : (t - C) / 0.36; const n = Math.min(3, Math.floor(u)); const f = n >= 3 ? 0.62 + 0.03 * (t - C - 1.08) : u - n; const x0 = 0.62; const luz = t < C || n >= 3 ? 0 : Math.max(0, Math.cos(2 * Math.PI * f)) ** 3 * (n || f > 0.5 ? 1 : 0); const lx = t < C ? x0 + 0.03 * (t - t0) : n ? f : mez(x0 + 0.05, 1, f); s.luna.position.set(0.20 - 1.25 + 2.5 * lx, 3.18 + 0.48 * Math.sin(Math.PI * lim(lx)), -3.6); s.cielo.material.color.setScalar(1 + 0.75 * luz); s.luces.relleno.intensity = 0.6 * 0.62 * (1 + 0.7 * luz);
      camara([0.45, 2.10, 8.9], [0.45, 1.90, 0], 34, { sube: 320 });
    } },
    { tipo: 'PD', en: 'aprendió', montar(e, camara, t) {
      const { messi, mama, apl, est } = e; const s = entrar(e, 'cama', [messi, mama, apl, est]); s.lampara.position.set(0.62, 1.95, 0.10); nocheQuieta(s); est.position.copy(s.mesita); est.position.x += 0.02; est.rotation.set(0, 0, 0); // el botiquín detrás dice qué es la pluma
      const t0 = w('aprendió') - 0.06; const baja = curva((t - t0) / 0.46); const cierra = sube(t, t0 + 0.44, 0.22); const alza = sube(t, t0 + 0.66, 0.36);
      /* la mano del niño, de canto y con el pulgar arriba, se cierra alrededor de la pluma; la mamá la trae tomada por la tapa y la suelta cuando él cierra los dedos */
      const D = [0.90, 0.40, -0.15]; const P = [0.47, 1.52 + 0.05 * alza, 0.55]; const toma = manoCon(messi, 'I', 'pluma', P, D, [0.10, 0.12, 1], [-0.2, -1, 0.1]);
      messi.posar({ ...enCama(messi), giro: 0.9, cabeza: [0.2, 0.2, 0], cara: cara('valiente'), manoI: { ...toma, en: [toma.en[0], toma.en[1] - 0.05 * (1 - baja), toma.en[2]], pose: mezDedos('ofrecer', 'pluma', cierra) } });
      const arr = { en: [0.78, 1.80, 0.64], dedos: [-0.92, -0.38, 0.05], palma: [0.05, 0.05, 1], codo: [0.2, -1, -0.3], pose: 'pluma' };
      sujetar(messi, 'I', apl, 'pluma'); const qN = apl.quaternion.clone(); const pN = apl.position.clone();
      const fin = { ...manoCon(mama, 'D', 'plumaTapa', pN.toArray(), [-0.90, -0.40, 0.05], [0.05, 0, 1], [0.4, -0.6, -0.4]) }; /* suelta la pluma y vuelve al asa del botiquín */ const lejos = manoCon(mama, 'D', 'asa', [est.position.x, est.position.y + est.asa, est.position.z], [-0.55, -0.45, -0.70], [-0.20, -0.85, 0.40], [0.4, 0.1, -0.5]);
      const cuerpo = { pos: [1.62, mama.alto, 0.52], giro: -1.35, inclina: 0.22, cabeza: [0.2, 0, 0], cara: cara('carino') }; const a = { ...cuerpo, manoD: manoCon(mama, 'D', 'plumaTapa', [0.70, 1.70, 0.66], arr.dedos, arr.palma, arr.codo) };
      mama.posar(secuencia(mama, t, a, [[t0 + 0.02, 0.44, { ...cuerpo, pos: [1.40, mama.alto, 0.50], manoD: fin }], [t0 + 0.56, 0.32, { ...cuerpo, pos: [1.46, mama.alto, 0.22], inclina: 0.42, manoD: lejos }, { arco: 0.10 }]]));
      if (cierra < 1) { sujetar(mama, 'D', apl, 'plumaTapa'); apl.position.lerp(pN, cierra); apl.quaternion.slerp(qN, cierra); }
      camara([0.58, 2.16, 2.85], [0.62, 1.57, 0.6], 30);
    } },
    { tipo: 'PP', en: 'él', montar(e, camara, t) {
      const { messi } = e; const s = entrar(e, 'cama', [messi]); s.lampara.position.set(0.95, 2.15, 1.75); nocheQuieta(s); const t0 = w('él') - 0.06; const aire = pulso(t, t0, 0.62); const si = pulso(t, w('mismo') + 0.10, 0.36); const firme = sube(t, w('mismo') + 0.02, 0.30); const base = { ...enCama(messi), giro: 0.55 };
      messi.posar({ ...base, cabeza: [-0.05, -0.30, 0] }); const c = messi.punto([0, 0, 0]); camara([c.x + 0.25, c.y + 0.02, c.z + 2.35], [c.x + 0.02, c.y - 0.16, c.z], 30);
      messi.posar(viva({ ...base, pos: [base.pos[0], base.pos[1] + 0.030 * aire, base.pos[2]], inclina: -0.05 * aire, cabeza: [mez(0.06, -0.05, firme) - 0.05 * aire + 0.13 * si, mez(-0.22, -0.30, firme), 0], cara: mezCara(messi, cara('inseguro', { mira: [0.05, mez(-0.20, 0.02, firme)], abre: 0.92 }), cara('valiente', { boca: 0.22, mira: [0.05, 0.02] }), firme) }, t, { cuanto: 0.4, ojos: [t0 + 0.10] }));
    } },
  ],
});
