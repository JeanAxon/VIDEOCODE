// 06 · «Ella saca al niño de la cocina. El susto la manda por una jarra de agua como te mandaría a ti.» Primero él; después, el error que cualquiera cometería.
import * as THREE from 'three';
import { beat, toma, CARAS, pasos, actua, acerca, conJarra, desvio, suave, golpe, mez, amortigua, dice } from '../utileria/escena.js';
import { manoEn, manosJarra, manoVertical } from '../utileria/agarres.js';

const O = Math.PI / 2, id = 'beat_06', SUELTA = 0.40, LLENA = 3.10; // LLENA: el grifo del guion
export default beat(id, (C) => {
  const { A, carmen, nieto, W, P } = C, cara = (n) => (n === 'prisa' ? CARAS(A).prisa : A.cara(n));
  const base = (t, o) => ({ t, estufa: 1, sarten: { quema: 0.65 + 0.2 * suave(0, 5.6, t), hervor: 1 }, fuego: { intensidad: 0.95, humo: 0.5, brillo: 1.6, salto: 0.10 * Math.max(0, Math.sin(t * 5)) }, ...o });
  const tiembla = (t) => 0.86 + 0.14 * Math.sin(t * 25);
  return { caras: () => [carmen, nieto], planos: [
    [0, { tipo: 'PG' }, (t, u) => { // A: suelta el salero en la mesa y se lanza hacia él
      C.situar('mesa'); const q = pasos(carmen, u, [[-0.04, [-3.22, -2.28], -1.35], [0.17, [-3.26, -2.26], -0.05], [0.38, [-3.32, -2.16], 1.05], [0.46, [-3.32, -2.16], 1.05], [0.80, [-3.30, -1.78], 0.85]], { primero: 1 }), S = W(P.salero), s = Math.sin(q.giro), c0 = Math.cos(q.giro), k = suave(0.12, SUELTA, u);
      const en = mez([q.en[0] + s * 0.30 - c0 * 0.13, 1.09, q.en[1] + c0 * 0.30 + s * 0.13], S, k); en[1] += 0.03 * Math.sin(Math.PI * k); C.preparar(base(t, { centro: 'mesa', salero: { en, giro: 0.3 }, naranja: { en: W(-3.95, 1.5, -2.6), fuerza: 0.8 * tiembla(t) } }));
      A.sienta(nieto, u + 6, { ...C.casa.sitio(P.nieto), cara: cara('susto'), luego: [{ t: 6.30, d: 0.3, cara: cara('susto'), inclina: 0.20, cabeza: [0, -0.2, 0] }] }); nieto.mirar?.(mez(C.aceite(), W(-3.2, 1.35, -1.9), suave(0.2, 0.4, u)), { k: 1 });
      const m = manoVertical(carmen, 'D', en, q.giro), va = suave(SUELTA + 0.02, SUELTA + 0.20, u), cu = { ...q, cara: cara('susto'), ve: C.aceite(), inclina: 0.06 + 0.14 * k }, mas = [{ t: 0.10, d: 0.2, cara: cara('prisa'), ve: nieto }];
      if (va < 1) { actua(carmen, u, cu, mas); actua(carmen, u, { ...cu, manoD: acerca(carmen, 'D', m, 1 - va, 0.03) }, mas); } else actua(carmen, u, { ...cu, manoI: { loc: true, en: [0.16, 0.40, 0.44], dedos: [0, 0.2, 1], palma: [-0.6, -0.8, 0], pose: 'abierta' } }, mas);
      if (u < SUELTA && k < 0.98) { const d = desvio(carmen, 'D', m); C.salero.grupo.position.set(en[0] + d[0], en[1] + d[1], en[2] + d[2]); }
      const c = toma(u, [[0, [-1.70, 1.44, -0.16], [-2.88, 1.14, -2.08], 50], [0.8, [-1.62, 1.43, -0.08], [-3.00, 1.16, -2.00], 50]], { pulso: 0.008 }); C.camaraEn(c.de, c.a, c.fov, carmen);
    }],
    [0.74, { tipo: 'PM' }, (t, u) => { // B: detrás de ellos, sin corte: lo saca con el cuerpo entre él y el fuego; él ya está en el pasillo, ella frena, le pide que no entre y el susto la hace volverse
      C.situar('puerta'); const G = 1.20, Y = 0.735, anda = (n, t0, dt, [x, z], [x1, z1]) => Array.from({ length: n + 1 }, (_, i) => [t0 + dt * i, [x + (x1 - x) * i / n, z + (z1 - z) * i / n], O]);
      const n = pasos(nieto, u, [...anda(9, -0.12, 0.15, [-1.72, -0.74], [0.64, -0.82]), [1.40, [0.66, -0.84], 0], [1.57, [0.64, -0.86], -O]], { alza: 0.07 }), s = Math.sin(n.giro), c0 = Math.cos(n.giro), tel = [n.en[0] + s * 0.185, Y, n.en[1] + c0 * 0.185], dedo = (l, y) => [tel[0] + s * 0.004 + c0 * l, y, tel[2] + c0 * 0.004 - s * l];
      C.preparar(base(t, { centro: 'puerta', telefono: { en: tel, giro: n.giro, ladea: [-0.12, 0] }, naranja: { en: W(-1.9, 1.5, -1.9), fuerza: 0.5 * suave(G + 0.45, G + 0.7, u) * tiembla(t) } }));
      A.gente(nieto, u + 1, [{ ...n, cara: cara('susto'), ve: mez(W(-3.4, 1.35, 0.5), W(-0.42, 1.40, -1.24), suave(0.7, 1.3, u)), inclina: 0.10 * (1 - suave(1.1, 1.4, u)), manoI: A.asir(nieto, 'I', dedo(0.040, Y - 0.01), { giro: n.giro, pose: 'celular' }), manoD: A.asir(nieto, 'D', dedo(-0.040, Y - 0.03), { giro: n.giro, pose: 'celular' }) }, { t: 1 + G + 0.35, d: 0.3, cara: cara('preocupado'), inclina: 0.06 }]);
      const q = pasos(carmen, u, [...anda(7, -0.10, 0.145, [-2.18, -0.98], [-0.46, -1.16]), [G + 0.40, [-0.42, -1.24], 1.10], [G + 0.66, [-0.52, -1.27], -0.10], [G + 0.86, [-0.72, -1.30], -1.20], [G + 1.15, [-1.10, -1.42], -1.60]]), alto = { loc: true, en: [-0.21, 0.46, 0.40], dedos: [0, 1, 0.12], palma: [0, -0.10, 1], pose: 'abierta', codo: [-0.7, -0.7, 0] };
      const h = nieto.torso.localToWorld(new THREE.Vector3(0, nieto.ficha.cuello * 0.70, -0.11)).toArray(), toca = (l, dy, dz) => manoEn(carmen, l, [h[0], h[1] + dy, h[2] + dz], { dedos: [0.55, 0.45, l === 'I' ? 0.35 : -0.35], palma: [1, 0.12, 0], q: [0, -0.022, 0.07], pose: 'apoyada' });
      actua(carmen, u, { ...q, cara: cara('prisa'), ve: nieto, inclina: 0.12, manoI: toca('I', 0, -0.06), manoD: toca('D', -0.05, 0.07) }, [{ t: 0.78, d: 0.24, manoI: null, manoD: alto, inclina: 0.10 }, { t: G + 0.42, d: 0.20, cara: cara('susto'), ve: W(-2.9, 1.35, -1.9), manoI: null, manoD: null, inclina: 0.08 }, { t: G + 0.76, d: 0.25, cara: cara('susto'), ve: W(-2.9, 1.3, -2.4), manoI: null, manoD: null, inclina: 0.18 }]);
      const c = toma(u, [[0, [-3.80, 1.46, -0.40], [-1.60, 1.00, -1.00], 50], [1.15, [-2.16, 1.36, -0.58], [-0.24, 1.08, -1.08], 49], [G + 0.4, [-2.12, 1.34, -0.64], [-0.20, 1.10, -1.10], 48], [G + 0.8, [-2.62, 1.35, -0.72], [-0.44, 1.10, -1.27], 54], [2.34, [-2.98, 1.35, -0.78], [-0.86, 1.10, -1.34], 54]], { pulso: 0.006 }); C.camaraEn(c.de, c.a, c.fov, carmen);
    }],
    [LLENA, { tipo: 'PD' }, (t, u) => { // C: el chorro llena la jarra y rebasa
      C.situar('fregadero'); const q = C.lugar('carmenFregadero'), nivel = 0.04 + 0.96 * suave(0.02, 0.74, u) ** 0.85, jr = -2.72; q.en = C.piso([-2.90, -5.02]); q.giro = -2.72;
      const tiemb = 0.0016 * Math.sin(u * 47), J = W(P.jarraLlave); C.preparar(base(t, { centro: 'fregadero', personas: ['carmen'], llave: 1, jarra: { en: [J[0] + tiemb, J[1], J[2]], giro: jr, nivel, ola: 0.10 * Math.sin(u * 19) }, naranja: { en: W(-3.95, 1.35, -4.75), fuerza: 0.7 * tiembla(t) } }));
      const m = manosJarra(carmen, C.jarra, q.giro, { soloAsa: true }); actua(carmen, u + 1, { ...q, cara: cara('susto'), ve: W(-3.2, 1.05, -5.58), inclina: 0.22, manoD: m.manoD, brazos: false });
      const c = toma(u, [[0, [-3.98, 1.30, -4.92], [-3.19, 1.04, -5.55], 38], [1.0, [-3.90, 1.26, -4.96], [-3.18, 1.05, -5.55], 34]], { pulso: 0.006 }); C.camaraEn(c.de, c.a, c.fov, W ? [-3.2, 1.0, -5.6] : null);
    }],
    [3.96, { tipo: 'PM' }, (t, u) => { // D: se vuelve con la jarra llena, frena y te mira
      C.situar(); const q = pasos(carmen, u, [[-0.06, [-3.10, -4.96], -2.20], [0.24, [-3.28, -4.82], -1.25], [0.48, [-3.52, -4.62], -0.92], [0.72, [-3.72, -4.46], -0.80], [1.12, [-3.72, -4.46], -0.80], [1.42, [-3.86, -4.34], -1.30]]), F = 0.72;
      C.preparar(base(t, { personas: ['carmen'], naranja: { en: W(-4.45, 1.25, -4.0), fuerza: 0.8 * tiembla(t) } }));
      conJarra(u, q, { d: 0.29, y: 1.00 + 0.012 * Math.sin(u * 9), gira: 0.6 * (1 - suave(1.12, 1.42, u)), ola: 0.30 * Math.sin(u * 14) * (1 - suave(F, F + 0.1, u)) + 0.8 * amortigua(u, F - 0.04, { hz: 2.4, dura: 0.3 }) }, { cara: cara('susto'), ve: C.aceite(), inclina: 0.10 }, [{ t: F - 0.10, d: 0.24, cara: cara('prisa'), ve: 'camara', inclina: 0.02, cabeza: [0, 0, 0.06], hombros: 0.02 }, { t: 1.12, d: 0.2, cara: cara('susto'), ve: C.aceite(), inclina: 0.10 }]);
      const c = toma(u, [[0, [-4.70, 1.42, -3.36], [-3.42, 1.15, -4.70], 47], [0.72, [-4.62, 1.42, -3.46], [-3.72, 1.20, -4.46], 44], [1.10, [-4.62, 1.42, -3.46], [-3.74, 1.21, -4.44], 43], [1.42, [-4.72, 1.42, -3.42], [-3.90, 1.20, -4.38], 46]], { pulso: 0.006, golpe: 0.4 * golpe(u, F, 0.04, 0.02, 0.2) }); C.camaraEn(c.de, c.a, c.fov, carmen);
    }],
  ] };
});
