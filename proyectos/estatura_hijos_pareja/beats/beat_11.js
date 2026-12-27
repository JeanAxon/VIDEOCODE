// Beat 11 · «Cada hijo recibe una mezcla distinta…» · todos juegan.
import { armarBeat } from '../utileria/montaje.js';
import { cena, montarEn, TODOS } from '../utileria/mundo.js';
import { posarFamilia, apoyo, EMOCION, MESA } from '../utileria/familia.js';
import { GESTO, SUEGRA_QUIETA } from '../utileria/gestos.js';
import { agarrarCanto } from '../utileria/agarres.js';
import { V3 } from '../utileria/malla.js';
import { FICHA, azar, crearBolsa, crearCajaDomino, crearFicha, esparcir } from '../utileria/prop_b11.js';
import { actua, parpadea, sube, gesto, mez, lim, golpe, pulso, manoEntre, camaraEntre } from '../utileria/movimiento.js';
import * as THREE from 'three';

let B = null; const H = FICHA.h; const C = [0.12, 0.02];
const base = (e) => { e.solo(...TODOS); for (const k of ['platos', 'vasos', 'servilletas', 'fuente', 'cubiertos', 'tenedor']) e[k].visible = false; B.bolsa.guardar(); B.caja.visible = B.fila.visible = B.alta.visible = B.baja.visible = false; };
const tender = (lista) => lista.forEach(([x, y, z, rx, ry, rz], i) => B.bolsa.f[i]?.poner(x, MESA + y, z, rx, ry, rz));
/* mano abierta sobre las fichas: `c` es el centro de la palma; los dedos miran a (dx, dz) */
const sobre = (cx, cz, dx, dz, codo, estira = 1.35) => { const n = Math.hypot(dx, dz); return { en: [cx - (dx / n) * 0.11, MESA + 0.128, cz - (dz / n) * 0.11], dedos: [dx / n, -0.16, dz / n], palma: [0, -1, 0], pose: 'apoyada', codo, estira }; };
const JUEGA = { ceja: 0.45, boca: 0.85, ancho: 0.072, abre: 0.82, abajo: 0.5, mira: [0, -0.35] };

/* 1 · vuelca la caja: cada ficha cae por la boca, rebota y se tiende sobre el mantel */
const CAE = 0.42;
function vuelca(e, camara, t) {
  const g = B.caja; g.visible = true; g.position.set(0.50, 1.60 + 0.012 * golpe(t, 0.16, 0.9, 3.2), -0.40); g.rotation.set(mez(1.35, 1.95, sube(t, -0.12, 0.34)) + 0.05 * golpe(t, 0.20, 0.85, 3.2), 0, 0); g.updateMatrixWorld(true);
  B.cae.forEach(({ k0, aire: [ax, r], sitio }, i) => {
    const k = k0 + (t - 0.7) / CAE; if (k < 0) return; const u = Math.min(1, k); const a = lim((k - 1) / 0.35); const giro = r.map((v) => v + (u - lim(k0)) * 3.2); const llano = (v) => mez(v, Math.round(v / Math.PI / 2) * Math.PI * 2, sube(a, 0, 0.7));
    B.bolsa.f[i].poner(mez(ax, sitio[0], a), MESA + mez(0.50 - 0.40 * u ** 1.7 + r[0] * 0.003, sitio[1], a * a) + 0.03 * Math.sin(Math.PI * a), mez(-0.24 + 0.32 * u, sitio[2], a), llano(giro[0]), mez(giro[1], sitio[4], a), llano(giro[2]));
  });
  const lado = (s) => { const p = g.localToWorld(V3(s * g.l / 2, 0.0, 0.0)); return { en: [p.x + s * 0.050, p.y + 0.015, p.z - 0.115], dedos: [0, -0.10, 1], palma: [-s, 0, 0], pose: 'placa', codo: [s, -0.8, -0.2], estira: 1.05 }; };
  posarFamilia(e, t, { hermano: { ...parpadea(t, actua(t, { giro: -0.15, inclina: 0.04, cabeza: [0.10, -0.20, 0.02], cara: { ...GESTO.invita.cara, boca: 0.8, mira: [-0.2, -0.15] } }, [0.10, 0.36, { inclina: 0.12, cabeza: [0.22, -0.10, 0.06], cara: { ...GESTO.invita.cara, boca: 0.95, mira: [-0.1, -0.35] } }]), 0.14), manoI: lado(1), manoD: lado(-1) }, novio: actua(t, { giro: 0.1, inclina: 0.02, cabeza: [0.06, 0.34, 0], cara: { ...JUEGA, ceja: 0.8, abre: 0.95, boca: 0.3 } }, [0.24, 0.36, { giro: 0.2, inclina: 0.05, cabeza: [0.20, 0.30, 0], cara: { ...JUEGA, boca: 0.4 } }]), hija: { giro: 0.3, lado: 0, cabeza: [0.16, 0.35, 0.05], cara: JUEGA }, suegra: { ...SUEGRA_QUIETA, cabeza: [0.20, 0, 0], cara: { ceja: 0.5, boca: 0.2, mira: [0, -0.3] } } });
  camara([0.34, 3.15, 2.15], [0.34, 1.54 - 0.05 * sube(t, 0.3, 0.8), -0.22], 38 + 1.6 * (1 - sube(t, 0, 0.7)));
}

/* 2 · ocho manos revuelven en círculo; luego se retiran y llueven fichas hasta llenar el cuadro */
const VUELTA = (Math.PI * 2) / 0.92;
function revuelve(e, camara, t) {
  const sale = sube(t, 2.06, 0.34); const f = (t - 1.7) * VUELTA; const ox = 0.055 * Math.sin(f); const oz = 0.055 * (1 - Math.cos(f)); const entra = 0.45 + 0.55 * sube(t, 1.04, 0.36);
  const junto = sube(t, 2.10, 0.38); const an = 0.42 * Math.sin(f * 0.5);
  B.miles.forEach((m, i) => {
    const p = B.revuelta[B.viene[i]]; const q = B.bolsa.f[i];
    if (p) { const dx = p[0] - C[0]; const dz = p[2] - C[1]; const c = Math.cos(an); const s = Math.sin(an); const x = C[0] + dx * c + dz * s + ox * 0.5; const z = C[1] - dx * s + dz * c + oz * 0.5; const giro = p[4] + an * 1.6; q.poner(mez(x, m[0], junto), MESA + mez(p[1], m[1], junto) + 0.05 * Math.sin(Math.PI * junto) * azar(i + 77), mez(z, m[2], junto), 0, mez(giro, m[4], junto), 0); return; }
    const cae = 2.20 + 0.36 * azar(i + 900) + (m[1] > H ? 0.06 : 0); const k = (t - cae + 0.24) / 0.24; if (k < 0) return; const u = Math.min(1, k); const v = (1 - u) * (azar(i + 44) - 0.5); q.poner(m[0], MESA + m[1] + 1.25 * (1 - u * u) + (k > 1 && k < 1.5 ? 0.018 * Math.sin(Math.PI * 2 * (k - 1)) : 0), m[2], v * 7, m[4] + v * 5, v * 6);
  });
  const I = [0.7, -0.5, -0.2]; const D = [-0.7, -0.5, -0.2]; const va = (casa, trabajo) => manoEntre(casa, trabajo, entra * (1 - sale), [0, 0.05, 0]); const en = (x, z, ...r) => sobre(x + ox, z + oz, ...r); const n = 1 - sale;
  const casaS = { en: [-0.90, MESA + 0.05, 0.30], dedos: [0.7, -0.1, -0.6], palma: [0, -1, 0], pose: 'relajada', codo: [-0.3, -0.6, 0.6] };
  posarFamilia(e, t, { hija: { giro: mez(0.05, 0.45, n), lado: 0, inclina: 0.22 * n, manoI: va(apoyo(-0.80, 1), en(-0.19, -0.20, 0.8, 0.5, I)), manoD: va(apoyo(-0.80, -1), en(-0.36, 0.03, 0.75, 0.55, D, 1.5)) }, novio: { giro: 0, inclina: mez(0.05, 0.18, n), manoI: va(apoyo(0, 1), en(0.23, -0.30, -0.15, 1, I)), manoD: va(apoyo(0, -1), en(0.03, -0.30, 0.15, 1, D)) }, hermano: { giro: mez(-0.22, -0.35, n), inclina: 0.22 * n, manoI: va(apoyo(0.76, 1), en(0.56, 0.06, -0.75, 0.55, I, 1.5)), manoD: va(apoyo(0.76, -1), en(0.44, -0.18, -0.6, 0.75, D)) }, suegra: { ...SUEGRA_QUIETA, giro: mez(1.95, 1.75, n), inclina: 0.42 * n, manoI: va(casaS, en(-0.24, 0.24, 0.95, -0.2, [0.2, -0.5, -0.8], 1.5)), manoD: va(SUEGRA_QUIETA.manoD, en(-0.06, 0.42, 0.9, -0.45, [-0.2, -0.5, 0.8], 1.6)) } });
  const c = camaraEntre(t, 2.08, 0.42, [[0.10, 3.90, 0.69], [0.10, MESA, 0.15], 37], [[0.14, 3.15, 0.36], [0.14, MESA, 0.06], 37]); camara(c[0], c[1], c[2] + 1.2 * sube(t, 2.70, 0.5), -0.10 * (1 - sube(t, 1.06, 0.60)));
}

/* 3 · de un solo montón salen dos: ella jala el suyo y él el suyo */
function separa(e, camara, t) {
  const j = 0.13 * (1 - sube(t, 3.05, 0.42)); const r = 0.012 * Math.sin((t - 3.5) * 7) * sube(t, 3.5, 0.2) * (1 - sube(t, 3.95, 0.25)); tender(B.montones.map(([x, y, z, a, b, c]) => { const s = x < 0.135 ? 1 : -1; return [x + s * (j + r * 0.6), y, z, a, b + s * j * 2.4, c]; })); const I = [0.7, -0.5, -0.2]; const D = [-0.7, -0.5, -0.2];
  const hija = parpadea(t, actua(t, { giro: 0.32, lado: 0, inclina: 0.24, cabeza: [0.18, 0.16, 0.02], cara: JUEGA }, [3.10, 0.38, { giro: 0.25, inclina: 0.20, cabeza: [0.16, 0.10, 0.06] }], [3.84, 0.34, { cabeza: [0.04, 0.36, 0.10], cara: { ...JUEGA, ceja: 0.7, mira: [0.25, -0.02] } }]), 3.86);
  const hermano = parpadea(t, actua(t, { giro: -0.28, inclina: 0.24, cabeza: [0.20, -0.20, 0], cara: JUEGA }, [3.10, 0.38, { giro: -0.20, inclina: 0.20, cabeza: [0.18, -0.12, -0.05] }], [3.92, 0.34, { cabeza: [0.06, -0.34, -0.08], cara: { ...JUEGA, ceja: 0.8, boca: 0.95, mira: [-0.25, -0.02] } }]), 3.94);
  posarFamilia(e, t, { hija: { ...hija, manoI: sobre(-0.08 + j + r, -0.05, -0.2, 1, I, 1.45), manoD: sobre(-0.36 + j + r, -0.04, 0.3, 1, D, 1.35) }, hermano: { ...hermano, manoI: sobre(0.62 - j - r, -0.04, -0.3, 1, I, 1.35), manoD: sobre(0.36 - j - r, -0.05, 0.2, 1, D, 1.4) }, novio: actua(t, { cabeza: [0.24, -0.20, 0], cara: { ...JUEGA, boca: 0.5, mira: [-0.1, -0.35] } }, [3.16, 0.34, { cabeza: [0.24, 0.25, 0], cara: { ...JUEGA, boca: 0.5 } }]), suegra: SUEGRA_QUIETA });
  camara([0.13, 2.95 + 0.32 * (1 - sube(t, 2.95, 0.55)), 3.05 - 0.18 * sube(t, 3.55, 0.85)], [0.13, 1.36, 0.10], 38);
}
function mezcla(e, camara, t) { base(e); if (t < 1.12) vuelca(e, camara, t); else if (t < 3.06) revuelve(e, camara, t); else separa(e, camara, t); }

/* 4 · el hermano levanta sus fichas: casi todas con punto dorado, y las doradas asoman una a una */
function levanta(e, camara, t) {
  base(e); const g = B.fila; g.visible = true; const k = gesto(t, 4.36, 0.46, 0.7); g.position.set(0.74, mez(1.36, 1.60, k), -0.36); g.rotation.set(mez(-0.42, -0.12, k), -0.04, 0.03 + 0.035 * golpe(t, 5.62, 0.4, 2.4)); g.updateMatrixWorld(true); tender(B.montones.map((p) => (p[0] > 0.2 && p[1] > H ? [9, 0, 9, 0, 0, 0] : p)));
  g.children.forEach((q, i) => { q.position.y = q.oro ? 0.020 * pulso(t, 5.06 + i * 0.07, 0.26) : 0; });
  const borde = (s) => { const p = g.localToWorld(V3(s * g.ancho / 2, -0.012, 0)); return agarrarCanto(e.hermano, s, p, { dedos: [-s * 0.10, 0.10, 1], palma: [-s, 0.12, 0.05], codo: [s, -0.8, -0.2], hondo: 0.105 }); };
  const feliz = { ceja: 0.9, abre: 0.98, boca: 0.9, ancho: 0.078, abajo: 0.4, abreBoca: 0.026, dientes: 1, mira: [0, -0.32] };
  const hermano = parpadea(t, actua(t, { giro: -0.04, inclina: 0.08, cabeza: [0.20, 0.04, 0.0], cara: { ...JUEGA, boca: 0.45 } }, [4.58, 0.34, { inclina: 0.03, cabeza: [0.12, 0.02, 0.06], cara: feliz }], [5.40, 0.30, { cabeza: [0.02, -0.10, -0.06], cara: { ...feliz, boca: 1, abajo: 0.7, mira: [-0.12, 0.0] } }]), 4.60, 5.42);
  posarFamilia(e, t, { hermano: { ...hermano, manoI: borde(1), manoD: borde(-1) }, novio: { cabeza: [0.12, 0.5, 0], cara: { ...JUEGA, boca: 0.4, mira: [0.3, -0.2] } }, suegra: SUEGRA_QUIETA }); camara([0.66, 1.98, 2.25], [0.73, 1.60, -0.7], 34.2 - 1.2 * sube(t, 4.36, 0.6) - 1.2 * sube(t, 5.06, 0.6));
}

/* 5 · las doradas se apilan: torre alta para él; a su lado, la de ella, más baja */
const apila = (g, t, a, dt) => { g.visible = true; g.children.forEach((q, i) => { const k = (t - a - i * dt) / 0.12; q.visible = k > 0; q.position.y = (i + 0.5) * H + 0.20 * (1 - Math.min(1, k)) ** 1.5; }); };
function torres(e, camara, t) {
  base(e); const dos = t >= 6.24; B.alta.position.set(dos ? 0.20 : 0.40, MESA, 0.38); B.baja.position.set(-0.30, MESA, 0.38); apila(B.alta, t, 5.52, 0.034); if (dos) apila(B.baja, t, 6.24, 0.055);
  if (!dos) {
    const sigue = { ...JUEGA, mira: [-0.1, -0.3] }; posarFamilia(e, t, { hermano: actua(t, { giro: -0.25, inclina: 0.16, cabeza: [0.24, -0.12, 0.0], cara: { ...JUEGA, mira: [-0.1, -0.42] } }, [5.76, 0.28, { cabeza: [0.16, -0.12, 0.04], cara: { ...sigue, ceja: 0.6, boca: 0.95 } }]), hija: {}, novio: actua(t, { giro: 0, cabeza: [0.18, 0.12, 0], cara: { ...JUEGA, boca: 0.5, mira: [0.05, -0.38] } }, [5.80, 0.28, { cabeza: [0.10, 0.10, 0], cara: { ...JUEGA, boca: 0.75, mira: [0.05, -0.25] } }]), suegra: SUEGRA_QUIETA });
    const k = sube(t, 5.66, 0.38); camara([0.30, mez(1.58, 1.76, k), 2.75], [0.42, mez(1.27, 1.41, k), 0.38], 35); return;
  }
  const palmas = (s) => (s > 0 ? { en: [1.13, 1.50, -0.52], dedos: [0.65, 0.12, 0.6], palma: [0, 1, 0.25], pose: 'abierta', codo: [0.3, -1, -0.1] } : { en: [0.50, 1.42, -0.48], dedos: [-0.5, 0.12, 0.7], palma: [0, 1, 0.25], pose: 'abierta', codo: [-0.3, -1, -0.1] }); const baja = (s) => { const m = palmas(s); return { ...m, en: [m.en[0] - s * 0.04, 1.27, m.en[2] - 0.06], palma: [-s * 0.8, 0.5, 0.2], pose: 'relajada' }; };
  const encoge = { ceja: 0.95, pena: 0.45, abre: 0.92, boca: 0.55, ladeo: 0.5, ancho: 0.066, mira: [-0.25, 0] }; const hermano = parpadea(t, actua(t, { giro: -0.10, inclina: 0.06, cabeza: [0.14, -0.26, 0.02], cara: { ...JUEGA, mira: [-0.2, -0.3] }, manoI: baja(1), manoD: baja(-1) }, [6.36, 0.32, { inclina: 0, cabeza: [0.02, -0.28, 0.16], cara: encoge, manoI: palmas(1), manoD: palmas(-1) }], [6.98, 0.24, { cabeza: [0.06, -0.24, 0.08], cara: { ...encoge, boca: 0.85, ceja: 0.6 } }]), 7.0);
  const rie = { ...EMOCION.risa.cara, abre: 0.5, abajo: 1.2 }; const ja = t < 6.62 ? 0 : 0.022 * Math.abs(Math.sin((t - 6.62) * Math.PI * 3.6)); const hija = actua(t, { giro: 0.12, lado: 0, inclina: 0.06, cabeza: [0.12, 0.20, 0.04], cara: { ...JUEGA, ceja: 0.7, mira: [0.15, -0.3] } }, [6.40, 0.26, { inclina: 0.02, cabeza: [-0.10, 0.30, 0.12], cara: rie }]);
  posarFamilia(e, t, { hermano, hija: { ...hija, inclina: hija.inclina + ja, cabeza: [hija.cabeza[0] - 1.4 * ja, hija.cabeza[1], hija.cabeza[2]] }, novio: actua(t, { giro: 0, cabeza: [0.12, -0.20, 0], cara: { ...JUEGA, boca: 0.5, mira: [-0.2, -0.3] } }, [6.42, 0.26, { cabeza: [0.10, 0.10, 0], cara: { ...JUEGA, boca: 0.75, mira: [0.05, -0.25] } }], [6.88, 0.30, { cabeza: [0.04, -0.32, 0.04], cara: { ...JUEGA, boca: 0.95, mira: [-0.25, -0.02] } }]), suegra: SUEGRA_QUIETA }); e.suegra.grupo.visible = false;
  camara([0.10, 1.95, 4.75], [0.04, 1.50, -0.4], 38 + 1.4 * (1 - sube(t, 6.20, 0.46)));
}

const pila = (n, x0 = 0) => { const g = new THREE.Group(); for (let i = 0; i < n; i += 1) g.add(crearFicha(Math.floor(azar(i + 11 + x0) * 7), Math.floor(azar(i + 91 + x0) * 7), true).poner((azar(i + x0) - 0.5) * 0.007, (i + 0.5) * H, (azar(i + 30 + x0) - 0.5) * 0.006, 0, (azar(i + 60 + x0) - 0.5) * 0.10)); return g; };
export const beat11 = armarBeat({
  id: 'beat_11', ambiente: 0.34,
  construir: (ctx, { grupo }) => {
    const c = cena(); const elipse = (cx, cz, a, b) => ({ x0: cx - a, x1: cx + a, z0: cz - b, z1: cz + b, dentro: (x, z) => ((x - cx) / a) ** 2 + ((z - cz) / b) ** 2 < 1 });
    const revuelta = esparcir(50, { ...elipse(C[0], C[1], 0.44, 0.36), semilla: 2 }); const miles = esparcir(230, { x0: -0.56, x1: 0.84, z0: -0.60, z1: 0.71, sep: 0.088, semilla: 3 }); const montones = [...esparcir(22, { ...elipse(-0.20, 0.08, 0.25, 0.21), semilla: 4 }), ...esparcir(26, { ...elipse(0.47, 0.08, 0.25, 0.21), semilla: 5 })];
    /* caída: a los 0.7 s hay 18 en la mesa, 16 en el aire y 16 por salir de la caja */
    const sitios = esparcir(50, { ...elipse(0.44, 0.10, 0.34, 0.27), semilla: 6 }); const cae = Array.from({ length: 50 }, (_, i) => ({ k0: i < 18 ? 1.36 + (17 - i) * 0.03 : i < 34 ? 1 - (i - 18 + 0.5) / 16 : -(i - 34 + 0.5) / 16, aire: [0.50 + (azar(i + 3) - 0.5) * 0.28, [azar(i) * 6, azar(i + 20) * 6, azar(i + 70) * 6]], sitio: sitios[i] || sitios[i % sitios.length] }));
    /* cada ficha revuelta va al hueco más cercano del mantel lleno; las demás llueven */
    const viene = {}; { const libre = new Set(miles.keys()); revuelta.forEach((p, n) => { let m = -1; let d = 9; for (const i of libre) { const q = Math.hypot(miles[i][0] - p[0], miles[i][2] - p[2]) + (miles[i][1] > H ? 1 : 0); if (q < d) { d = q; m = i; } } libre.delete(m); viene[m] = n; }); }
    const fila = new THREE.Group(); const N = 7; for (let i = 0; i < N; i += 1) fila.add(crearFicha(Math.floor(azar(i + 200) * 7), Math.floor(azar(i + 300) * 7), i !== 4).poner((i - (N - 1) / 2) * (FICHA.a + 0.002), 0, 0, Math.PI / 2, 0, 0)); fila.children.forEach((q) => { q.rotation.set(0, 0, 0); q.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V3(0, 1, 0), V3(0, 0, 1), V3(1, 0, 0))); }); fila.ancho = N * (FICHA.a + 0.002);
    B = { bolsa: crearBolsa(230), caja: crearCajaDomino(), fila, alta: pila(12), baja: pila(5, 40), revuelta, miles, montones, cae, viene }; grupo.add(B.bolsa, B.caja, B.fila, B.alta, B.baja); return { grupo, ...c, suelto: grupo };
  },
  rotulos: [{ texto: 'MILES DE|PIEZAS', de: 2.24, a: 3.04, y: 136, px: 84 }],
  planos: [
    { tipo: 'CEN', en: 'Cada', cuadros: [['11a', 'vuelca_la_caja', 0.7], ['11b', 'ocho_manos', 1.7], ['11c', 'miles_de_piezas', 2.7], ['11d', 'dos_montones', 3.5]], montar: montarEn(mezcla) },
    { tipo: 'PM', en: 'uno', cuadros: [['11e', 'levanta_sus_fichas', 5.0]], montar: montarEn(levanta) },
    { tipo: 'PD', en: 'suman', cuadros: [['11f', 'torre_alta', 6.05], ['11g', 'torre_baja', 6.7]], montar: montarEn(torres) },
  ],
});
