// Beat 19 · «Tu pareja sí influye…» · duda y paz.
import { armarBeat } from '../utileria/montaje.js';
import { cena, montarEn, TODOS } from '../utileria/mundo.js';
import { posarFamilia, darLaMano, apoyo, EMOCION, MESA } from '../utileria/familia.js';
import { palabras } from '../utileria/animar.js';
import { actua, parpadea, sube, gesto, mez, pulso, golpe, manoEntre, camaraEntre } from '../utileria/movimiento.js';
import { agarrarCanto } from '../utileria/agarres.js';
import { crearFranja, crearBajoMesa } from '../utileria/prop_b19.js';

const B = 'beat_19'; const w = palabras(B); let x = null; const ver = (...ks) => { for (const [k, o] of Object.entries(x)) o.visible = ks.includes(k); };
const TIERNO = { ceja: 0.35, pena: 0.35, boca: 0.65, ancho: 0.060, abre: 0.80, abajo: 0.35 };

/* 1 · los papás de papel sostienen al hijo y él se mueve dentro de su franja (158 a 178) */
const ESTIRA = [[0.94, 0.34, 159], [1.64, 0.40, 176], [2.44, 0.36, 161], [2.98, 0.36, 171]]; // [segundo, duración, centímetros]
function loSostienen(e, camara, t) {
  e.solo(...TODOS, 'papel'); ver('franja'); e.fuente.visible = e.servilletas.visible = e.cubiertos.visible = e.vasos.visible = e.tenedor.visible = false; for (const p of e.platos.children) p.visible = false; e.muñecos('papa', 'mama', 'hijo'); const cm = ESTIRA.reduce((v, [a, d, n]) => mez(v, n, sube(t, a, d)), 164); const X = -0.36; const Z = 0.30; const h = e.M.hijo.estatura(178).plegarHasta(cm);
  const junta = 1 - gesto(t, 0.06, 0.52, 1.1); const brinca = 0.035 * golpe(t, 0.50, 0.5, 2.6); h.colocar(X, MESA, Z, 0); e.M.papa.colocar(X - 0.232 - 0.15 * junta, MESA, Z + 0.012, 0); e.M.mama.colocar(X + 0.232 + 0.15 * junta, MESA, Z + 0.012, 0); e.M.papa.rotation.z = brinca + 0.08 * junta; e.M.mama.rotation.z = -brinca - 0.08 * junta; h.rotation.z = 0; x.franja.colocar(X, MESA, Z - 0.05);
  const ve = (y) => ({ ...TIERNO, mira: y }); const novio = parpadea(t, actua(t, { giro: -0.05, inclina: 0.05, cabeza: [0.14, -0.20, 0.02], cara: { ...ve([-0.1, -0.35]), boca: 0.35 } }, [0.40, 0.36, { inclina: 0.08, cabeza: [0.18, -0.25, 0.04], cara: ve([-0.1, -0.35]) }], [1.66, 0.34, { cabeza: [0.15, -0.25, 0.04], cara: { ...ve([-0.1, -0.28]), ceja: 0.60 } }], [2.78, 0.34, { cabeza: [0.04, -0.62, 0.05], cara: { ...ve([-0.30, -0.02]), boca: 0.75 } }]), 1.16, 2.80);
  const hija = parpadea(t, actua(t, { lado: -0.02, inclina: 0.05, cabeza: [0.14, 0.24, -0.02], cara: { ...ve([0.1, -0.35]), boca: 0.4 } }, [0.34, 0.36, { inclina: 0.08, cabeza: [0.18, 0.28, -0.04], cara: ve([0.1, -0.35]) }], [1.70, 0.34, { cabeza: [0.15, 0.28, -0.04], cara: { ...ve([0.1, -0.28]), ceja: 0.60 } }], [2.90, 0.34, { cabeza: [0.04, 0.66, -0.05], cara: { ...ve([0.30, 0.0]), boca: 0.80 } }]), 0.90, 2.92);
  posarFamilia(e, t, { novio, hija, suegra: { giro: 1.95, inclina: 0.05, manoD: null } }); const y = 0.015 * sube(t, 2.74, 0.5); camara([X, 1.88 + y, 2.75], [X, 1.36 + y, -0.2], 34);
}
/* 2 · bajo el mantel: la mano de él llega de lado, por debajo del tablero, y se cierran juntas */
function bajoLaMesa(e, camara, t) {
  e.solo('novio', 'hija', 'cuarto', 'sillas'); ver('bajoMesa'); /* la caída del mantel taparía brazos y cuerpos: aquí solo se ve su orilla */ e.mesa.visible = false; const k = sube(t, 3.66, 0.36); const aprieta = pulso(t, 4.24, 0.34); const m = darLaMano({ muneca: [-0.50, 0.945 + 0.006 * aprieta, -0.50], rumbo: [0.30, 0.95], k, duda: [0.17, 0.0, 0.0] });
  posarFamilia(e, t, { hija: { lado: 0, inclina: 0.04, manoI: { ...m.ella, codo: [0.25, -1, -0.45], estira: 1.30 }, manoD: null }, novio: { giro: 0, inclina: 0.04, manoD: { ...m.el, codo: [0.3, -0.6, -0.6], estira: 1.05 }, manoI: null } }); const z = 0.10 * sube(t, 3.64, 1.0); camara([-0.40, 0.90, 0.72 - z], [-0.40, 0.795, -0.5], 38);
}
/* 3 · le sirve primero a él */
const servido = (e, i, si) => e.platos.children[i].children.forEach((o, k) => { o.visible = k < 2 || (si && !o.userData.nina); });
function leSirve(e, camara, t) {
  e.solo(...TODOS); ver(); e.cubiertos.visible = e.servilletas.visible = e.tenedor.visible = false; for (const i of [0, 2, 3]) servido(e, i, false); servido(e, 1, true); const pl = e.platos.children[1]; e.fuente.position.x += 0.35; e.vasos.children[0].visible = e.vasos.children[1].visible = false; e.vasos.children[6].visible = e.vasos.children[7].visible = false;
  if (t < w('coman') - 0.06) {
    e.platos.children[3].visible = false; // su antebrazo pasa por ahí
    const va = sube(t, 4.72, 0.44); const baja = sube(t, 5.21, 0.20); pl.position.set(mez(-0.44, -0.14, va), MESA + 0.075 + 0.07 * (1 - va) - 0.070 * baja, mez(0.10, -0.16, va)); const n = [-0.80, 0, 0.60]; const c = (s) => [pl.position.x + n[0] * 0.165 + s * n[2] * 0.165, pl.position.y + 0.036, pl.position.z + n[2] * 0.165 - s * n[0] * 0.165];
    const mano = (s) => agarrarCanto(e.suegra, s, c(-s), { dedos: [0, -1, 0].map((v, i) => v * 0.55 + [0.62, 0, -0.45][i]), palma: [s * -0.42, -0.35, s * -0.60], hondo: 0.075, codo: [-0.1, 0.5, s * -0.9], estira: 1.3 });
    const novio = parpadea(t, actua(t, { giro: -0.18, inclina: 0.0, cabeza: [0.06, -0.40, 0], cara: { ceja: 0.10, pena: 0.3, boca: -0.25, ancho: 0.050, abre: 0.80, mira: [-0.25, -0.15] } }, [4.84, 0.30, { giro: -0.20, inclina: 0.02, cabeza: [0.16, -0.25, 0], cara: { ceja: 0.55, pena: 0.35, boca: -0.05, ancho: 0.050, abre: 0.92, mira: [-0.1, -0.35] } }]), 4.86); const hija = actua(t, { lado: 0.06, inclina: -0.04, cabeza: [0.08, -0.25, 0.02], cara: { ...TIERNO, mira: [-0.2, -0.25] } }, [4.78, 0.36, { cabeza: [0.10, 0.10, 0.05], cara: { ...TIERNO, mira: [0.15, -0.30] } }]);
    posarFamilia(e, t, { novio, hija, hermano: { cabeza: [0.12, -0.40, 0], cara: { ...TIERNO, mira: [-0.2, -0.2] } }, suegra: { giro: 2.15, inclina: mez(0.22, 0.42, va), cabeza: [-0.06, 0.05, 0.06], cara: { ...EMOCION.ternura.cara, abre: 0.75, mira: [0.05, -0.15] }, manoI: mano(1), manoD: mano(-1) } }); camara(...camaraEntre(t, 4.66, 0.52, [[0.70, 3.05, 4.05], [-0.66, 1.46, -0.2], 39], [[0.80, 3.05, 3.9], [-0.52, 1.48, -0.3], 39])); return;
  }
  const novio = parpadea(t, actua(t, { giro: -0.10, inclina: 0.06, cabeza: [0.22, -0.08, 0.02], cara: { ceja: 0.40, pena: 0.50, boca: -0.10, ancho: 0.050, abre: 0.66, mira: [0, -0.42] } }, [5.52, 0.27, { giro: -0.15, inclina: 0.03, cabeza: [0.05, -0.36, 0.05], cara: { ceja: 0.40, pena: 0.70, boca: -0.05, ancho: 0.050, abre: 0.86, mira: [-0.28, -0.05] } }]), 5.56, 5.98);
  posarFamilia(e, t, { novio, hija: { lado: 0.04, cabeza: [0.08, 0.38, 0.05], cara: { ...TIERNO, mira: [0.2, -0.05] } }, suegra: { giro: 2.1, inclina: 0.06, manoD: null } }); const s = sube(t, 5.44, 0.34); const z = 0.10 * sube(t, 5.6, 0.5); camara([-0.08, 2.34, 2.35 - z], [-0.05, 1.68 + 0.08 * s, -0.7], 35);
}
/* 4 · la mano abierta, la duda y el apretón */
const APRIETA = [w('apode') - 0.06, 0.40];
function lasManos(e, camara, t) {
  e.solo(...TODOS); ver(); e.vasos.visible = e.servilletas.visible = e.fuente.visible = e.tenedor.visible = false; e.platos.children[0].visible = false; const k = sube(t, ...APRIETA); const m = darLaMano({ k }); const juntos = t >= APRIETA[0] + APRIETA[1] + 0.02;
  /* ella llega con la mano de canto y la abre; él la acerca, se detiene, la retira un poco y al fin la posa */
  const abre = sube(t, 6.08, 0.36); const canto = { ...m.ella, en: m.ella.en.map((v, i) => v + [-0.24, 0.05, 0.13][i]), palma: [0.35, 0.45, 0.85], pose: 'relajada', codo: m.ella.codo }; const ella = juntos ? m.ella : manoEntre(canto, m.ella, abre); const duda = 0.040 * pulso(t, 7.10, 0.28);
  const el = { ...m.el, en: [m.el.en[0] + 0.3 * duda, m.el.en[1] + duda, m.el.en[2] - 0.5 * duda], estira: 1.2 }; const llega = sube(t, 6.66, 0.40); const reposo = { ...apoyo(0, -1), estira: 1.0 }; const manoD = llega < 1 ? manoEntre(reposo, el, llega, [0, 0.10, 0]) : el;
  if (juntos) {
    /* se sueltan los hombros de los dos */
    const paz = { ceja: 0.30, pena: 0.45, boca: 0.55, ancho: 0.058, abre: 0.80, abajo: 0.4, mira: [-0.24, -0.02] }; const novio = actua(t, { giro: -0.35, inclina: 0.26, cabeza: [0.10, -0.24, 0.02], cara: { ...paz, boca: 0.1, pena: 0.6, abajo: 0.1, mira: [-0.16, -0.25] } }, [7.74, 0.24, { inclina: 0.22, cabeza: [0.05, -0.30, 0.06], cara: paz }]); const hija = actua(t, { lado: 0.10, inclina: -0.06, cabeza: [0.08, 0.05, 0.02], cara: { ...TIERNO, boca: 0.3, mira: [0, -0.3] } }, [7.76, 0.22, { cabeza: [0.10, 0.05, 0.05], cara: { ...TIERNO, boca: 0.8, mira: [0, -0.3] } }]);
    const suegra = actua(t, { giro: 2.02, inclina: 0.30, cabeza: [0.08, 0.08, 0.04], cara: { ...EMOCION.ternura.cara, abre: 0.62, boca: 0.4, mira: [0.06, -0.15] } }, [7.74, 0.24, { inclina: 0.26, cabeza: [0.02, 0.10, 0.08], cara: { ...EMOCION.ternura.cara, abre: 0.72, mira: [0.10, 0.05] } }]);
    posarFamilia(e, t, { hija: { manoI: null, manoD: null, ...hija }, hermano: { cabeza: [0.08, -0.45, 0], cara: { ...TIERNO, mira: [-0.25, -0.1] } }, novio: { ...novio, manoD: { ...m.el, estira: 1.35 } }, suegra: { ...suegra, manoI: { ...m.ella, estira: 1.25 }, manoD: { en: [-0.86, MESA + 0.05, 0.42], dedos: [0.8, -0.1, -0.4], palma: [0, -1, 0], pose: 'relajada' } } }); camara([0.45, 2.60, 3.95 - 0.10 * sube(t, 7.76, 0.44)], [-0.68, 1.54, -0.3], 39); return;
  }
  posarFamilia(e, t, { hija: { manoI: null, manoD: null }, hermano: { cabeza: [0.08, -0.45, 0], cara: { ...TIERNO, mira: [-0.25, -0.1] } }, novio: { inclina: mez(0.05, 0.36, llega), giro: -0.35, cabeza: [0.05, -0.30, 0.06], cara: { pena: 0.35, boca: 0.35, abre: 0.85, mira: [0, -0.2] }, manoD }, suegra: { giro: 2.02, inclina: 0.40, ...EMOCION.ternura, manoI: { ...ella, estira: 1.1 }, manoD: { en: [-0.86, MESA + 0.05, 0.42], dedos: [0.8, -0.1, -0.4], palma: [0, -1, 0], pose: 'relajada' } } });
  const z = 0.03 * sube(t, 6.1, 0.9); camara([-0.10, 1.90 - z, 0.62 - z], [-0.47 - 0.05 * k, 1.27, -0.18], 31);
}

export const beat19 = armarBeat({
  id: B, ambiente: 0.34,
  construir(ctx, { grupo }) { x = { franja: crearFranja(), bajoMesa: crearBajoMesa() }; grupo.add(...Object.values(x)); ver(); return { grupo, ...cena(), suelto: grupo }; },
  planos: [
    { tipo: 'PD', en: 'Tu', cuadros: [['19a', 'lo_sostienen', 0.9], ['19b', 'dentro_de_su_franja', 2.2]], montar: montarEn(loSostienen) },
    { tipo: 'PD', en: 'decide', cuadros: [['19c', 'manos_bajo_el_mantel', 4.1]], ambiente: 0.75, montar: montarEn(bajoLaMesa) },
    { tipo: 'PM', en: 'ti', cuadros: [['19d', 'le_sirve_primero', 5.2], ['19e', 'el_la_mira', 5.8]], montar: montarEn(leSirve) },
    { tipo: 'PD', en: 'y', cuadros: [['19f', 'mano_abierta', 6.5], ['19g', 'la_duda', 7.1], ['19h', 'la_toma', 7.74], ['19i', 'los_dos', 8.0]], montar: montarEn(lasManos) },
  ],
});
