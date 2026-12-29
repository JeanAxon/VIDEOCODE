// Beat 05 · «Según la prensa el tratamiento costaba más de novecientos dólares al mes. Su mamá salía a buscar esa ayuda y a veces volvía sin nada.»
// ESTADO: animado. La cifra y su fuente salen juntas. No se nombra a quién pidió ayuda la mamá.
import { armarBeat } from '../utileria/montaje.js';
import { palabras, curva, sube, pulso } from '../utileria/animar.js';
import { cocina, calleDesdeVentana } from '../utileria/lugares.js';
import { estuche, fajo, calendario, hojaMes, sobre } from '../utileria/objetos.js';
import { persona, entrar, mano, cara, marcasDe } from '../utileria/escena.js';
import * as THREE from 'three';
import { manoCon, sujetar, lim, mez } from '../utileria/base3d.js';
import { secuencia, viva, camina } from '../utileria/mover.js';

const w = palabras('beat_05'); const PISO = 0.08;
const anda = (p, x, z, giro, L = 0.30) => ({ pos: [x, p.alto + PISO - 0.03, z], giro, piso: PISO + 0.004, pies: [[x - 0.10 * Math.cos(giro) + L * Math.sin(giro), p.tobillo + PISO, z + 0.10 * Math.sin(giro) + L * Math.cos(giro), giro], [x + 0.10 * Math.cos(giro) - L * Math.sin(giro), p.tobillo + PISO + 0.07, z - 0.10 * Math.sin(giro) - L * Math.cos(giro), giro, 0.5]] });
/** Brazo derecho al costado, algo doblado: el sobre va pellizcado por su borde largo, a la altura de la cadera. */
const LLEVA = { loc: true, en: [-0.36, 0.10, 0.12], dedos: [-0.04, -1, 0.30], palma: [1, 0, 0], pose: 'cuelga', codo: [-0.4, -0.2, -0.9] };
/** Las dos manos sujetan el sobre como una carta abierta: por los bordes laterales, tercio inferior, cuatro dedos por detrás y el pulgar tumbado sobre la cara, hacia el centro. c: centro del sobre; giro: hacia dónde mira; x: cuánto se inclina la boca hacia delante. */
const porLados = (p, c, giro, x = 0) => { const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(x, giro, 0, 'YXZ')); const R = (a, b, z) => new THREE.Vector3(a, b, z).applyQuaternion(q).toArray(); return [-1, 1].map((s) => manoCon(p, s < 0 ? 'D' : 'I', 'ladoSobre', R(s * 0.22, -0.065, 0).map((v, i) => v + c[i]), R(-s * 0.84, 0.48, 0.26), R(s * 0.22, -0.12, 0.96), R(s * 0.75, -1, -0.15))); };

/** Sube la cadera hasta donde alcanzan las piernas: la de apoyo queda casi recta. Con la altura de reposo, andaba con las rodillas dobladas. */
const estira = (p, q) => { const E = p.escala; const largo = (p.ficha.pierna[0] + p.ficha.pierna[1]) * E * 0.992; const c = p.ficha.cadera * E; const alza = Math.min(...q.pies.map(([x, y, z], i) => { const s = i ? 1 : -1; const d = Math.hypot(x - q.pos[0] - s * c * Math.cos(q.giro), z - q.pos[2] + s * c * Math.sin(q.giro)); return y + Math.sqrt(largo * largo - d * d) - q.pos[1]; })); return { ...q, pos: [q.pos[0], q.pos[1] + Math.max(0, alza), q.pos[2]] }; };
const sube2 = (x) => { const k = lim(x); return 1 - (1 - k) ** 1.5; };
/** La luz pasa de día a tarde sin cambiar de encuadre. k: 0 día, 1 tarde. */
function atardece(e, k) { const s = e.sets.tarde; ['clave', 'contra', 'relleno'].forEach((q, i) => { const l = s.luces[q]; const d = e.luz0.a[q]; const f = e.luz0.b[i]; l.intensity = mez(d.intensity, f.i, k); l.color.copy(d.color).lerp(f.c, k); if (f.g) l.groundColor.copy(d.groundColor).lerp(f.g, k); l.position.copy(d.position).lerp(f.p, k); }); s.velo.material.opacity = 1 - k; s.velo.visible = k < 1; }

export const beat05 = armarBeat({
  id: 'beat_05', ambiente: 0.3,
  rotulos: [{ texto: 'SEGÚN LA PRENSA', de: 0, a: w('Su') - 0.06, y: 92, px: 36, color: '#14202a', fondo: '#ffffff' }, { texto: 'MÁS DE 900|DÓLARES AL MES', de: w('más') - 0.04, a: w('Su') - 0.06, y: 190, px: 62, color: '#ffd23f' }],
  construir(ctx, { grupo }) {
    const sets = { cocina: cocina(), dia: calleDesdeVentana(), tarde: calleDesdeVentana({ tarde: true }) }; grupo.add(...Object.values(sets)); const c = sets.cocina; const est = estuche(); est.position.set(-0.40, c.mesaY, 0.10); est.rotation.y = 0.28; c.taza.position.set(-1.12, c.mesaY, -0.25);
    /* un fajo por golpe de voz, repartidos en tres montones; el último ya es del mes siguiente */
    const H = fajo(0).alto; const CAEN = [['prensa', 0, 0], ['tratamiento', 0, 1], ['costaba', 1, 0], ['más', 0, 2], ['de', 1, 1], ['novecientos', 2, 0], ['dólares', 1, 2], ['al', 2, 1]]; const SITIO = [[0.22, -0.08], [0.30, 0.28], [0.74, 0.10]];
    const fajos = [...CAEN, ['mes', 0, 0]].map(([p, m, n], i) => { const f = fajo(i); const [x, z] = SITIO[m]; f.casa = [x + 0.016 * Math.sin(i * 5.1), c.mesaY + 0.001 + n * H, z + 0.010 * Math.sin(i * 3.3)]; f.vira = -0.25 + 0.3 * m + 0.10 * Math.sin(i * 7.7); f.cae = i < 8 ? w(p) - 0.02 : w('mes') + 0.36; f.nuevo = i === 8; f.orden = i; return f; });
    const cal = calendario(); cal.position.set(-0.12, 2.18, -1.44); const hoja = hojaMes(); c.add(est, ...fajos, cal, hoja); const mama = persona('mama'); const cerrado = sobre(0); const abierto = sobre(1); const luz0 = { a: sets.dia.luces, b: ['clave', 'contra', 'relleno'].map((q) => { const l = sets.tarde.luces[q]; return { i: l.intensity, c: l.color.clone(), g: l.groundColor?.clone(), p: l.position.clone() }; }) };
    return { sets, est, fajos, cal, hoja, mama, cerrado, abierto, luz0, actores: [mama, cerrado, abierto], marcas: { rostros: [mama] } };
  },
  planos: [
    { tipo: 'PD', en: 'Según', montar(e, camara, t) {
      entrar(e, 'cocina', []); const MES = w('mes') - 0.05;
      for (const f of e.fajos) { const u = (t - f.cae + 0.24) / 0.24; const [x, y, z] = f.casa; f.visible = u > 0; if (u <= 0) continue; const cae = Math.min(1, u) ** 2; const bote = 0.018 * pulso(t, f.cae, 0.16); let ox = 0; let oy = 1.35 * (1 - cae) + bote; let g = 0.5 * (1 - cae); if (!f.nuevo) { const v = Math.max(0, (t - MES - 0.02 - 0.012 * (7 - f.orden)) / 0.30); if (v >= 1) { f.visible = false; continue; } ox = 2.6 * v * v; oy += 0.10 * Math.sin(Math.PI * Math.min(1, v * 1.4)); g -= 0.5 * v; } f.position.set(x + ox, y + oy, z); f.rotation.set(0, f.vira + g, 0.10 * (1 - cae)); }
      /* la hoja se arranca, cuelga un instante y se va planeando por la derecha: por delante de la mesa la cortaba */ const h = e.hoja; const u = lim((t - MES) / 0.75); h.visible = t >= MES && u < 1; const k = curva(u / 0.42); const c = lim((u - 0.30) / 0.70); h.position.set(-0.12 + 0.62 * k + 1.75 * c ** 1.6, 2.18 - 0.10 * k - 0.30 * c + 0.05 * Math.sin(c * 6), -1.40 + 0.40 * k + 0.55 * c); h.rotation.set(-0.45 * k - 0.5 * c, 0.25 * k + 0.5 * c, -0.38 * k - 0.5 * c);
      const golpe = e.fajos.reduce((m, f) => m + pulso(t, f.cae, 0.14), 0); e.est.position.y = e.sets.cocina.mesaY; e.cal.rotation.z = 0.035 * Math.sin((t - MES) * 17) * (t > MES ? Math.exp(-(t - MES) * 4) : 0); const z = curva(t / 2.0); camara([0.14, 2.75, 5.42 - 0.22 * z], [0.14, 1.86 - 0.004 * golpe, -0.2], 34, { sube: 34 });
    } },
    { tipo: 'POV', en: 'Su', montar(e, camara, t) {
      const { mama, cerrado } = e; const t0 = w('Su') - 0.06; entrar(e, 'dia', [mama, cerrado]).interior.visible = true; const D = 2.55; const s = 0.18 + (D - 0.18) * ((t - t0) / (w('ayuda') - w('Su'))); const q = estira(mama, camina(mama, { desde: [-0.30, -3.45], rumbo: 2.25, total: 3.4, s, L: 0.44, sep: 0.085, piso: PISO, brazos: 0.13 }));
      mama.posar({ ...q, inclina: 0.03, cabeza: [0.02 - 0.012 * Math.cos((s / 0.44) * 6.28), 0.10, 0], cara: cara('sereno'), manoD: { ...LLEVA, en: [LLEVA.en[0], LLEVA.en[1], LLEVA.en[2] + 0.4 * (q.manoD.en[2] - 0.06)] } }); sujetar(mama, 'D', cerrado, 'sobreIda');
      camara([0, 3.0, 6.2], [0, 3.0, -2], 40, { sube: 210 });
    } },
    { tipo: 'PG', en: 'ayuda', montar(e, camara, t) {
      const { mama, cerrado } = e; const s0 = entrar(e, 'tarde', [mama, cerrado]); s0.interior.visible = true; const t0 = w('ayuda') - 0.06; atardece(e, curva((t - t0) / 0.60));
      /* vuelve despacio, con la cabeza baja y el sobre en las dos manos */ const R = -0.95; const total = 1.55; /* entra por detrás de la cortina */ const s = total * sube2((t - t0) / 1.36); const fin = [0.10, -4.30]; const q = camina(mama, { desde: [fin[0] - Math.sin(R) * total, fin[1] - Math.cos(R) * total], rumbo: R, total, s, L: 0.36, sep: 0.085, piso: PISO, alza: 0.06 }); const g = R + 1.25 * sube(t, t0 + 1.0, 0.45); q.giro = g; const C = [q.pos[0] + 0.50 * Math.sin(g), 2.02 + (q.pos[1] - mama.alto - PISO), q.pos[2] + 0.50 * Math.cos(g)]; const dos = porLados(mama, C, g);
      mama.posar({ ...q, inclina: 0.07, cabeza: [0.30 + 0.015 * Math.cos((s / 0.36) * 6.28), -0.05, 0.05], cara: cara('cansada'), manoD: dos[0], manoI: dos[1] }); cerrado.position.set(...C); cerrado.rotation.set(0, Math.PI + g, 0);
      camara([0, 3.0, 6.2], [0, 3.0, -2], 40, { sube: 210 });
    } },
    { tipo: 'PP', en: 'sin', montar(e, camara, t) {
      const { mama, abierto } = e; entrar(e, 'tarde', [mama, abierto]).interior.visible = false; atardece(e, 1); const t0 = w('sin') - 0.06; const abre = curva((t - t0) / 0.30); const cae = sube(t, w('nada') + 0.10, 0.36); const dy = -0.035 * cae; abierto.abrir(mez(0.52, 1, abre)); abierto.ahueca(0.030 * abre); /* lo inclina un poco hacia delante y lo sacude: abierto y sin nada */ const VU = t0 + 0.20; const vuelca = 0.16 * curva((t - VU) / 0.30) + 0.07 * Math.sin((t - VU - 0.30) * 22) * pulso(t, VU + 0.30, 0.42); const C = [0, 2.14 + dy + 0.03 * lim(vuelca), -3.45 + 0.10 * lim(vuelca)];
      const base = anda(mama, 0, -3.9, 0.10, 0.0); base.pos = [base.pos[0], base.pos[1] + dy, base.pos[2]]; const [manoD, manoI] = porLados(mama, C, 0, vuelca); const manos = { manoD, manoI };
      const busca = { ...base, ...manos, cabeza: [0.10, 0.04, 0], cara: cara('cansada', { boca: -0.05, pena: 0.35, abre: 0.90, mira: [0, -0.26] }) }; const vacio = { ...base, ...manos, inclina: 0.05 * cae, cabeza: [0.16 + 0.05 * cae, 0.04, 0.06], cara: cara('preocupada') }; mama.posar(viva(secuencia(mama, t, busca, [[t0 + 0.24, 0.34, vacio]]), t, { cuanto: 0.2, ojos: [w('nada') + 0.30] })); abierto.position.set(...C); abierto.rotation.set(-vuelca, Math.PI, 0, 'YXZ');
      camara([0.10, 2.72, -0.65], [0, 2.44, -3.8], 32, { sube: 160 });
    } },
  ],
});
