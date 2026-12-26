// Beat 06 · «Con trece años viajó a España para probarse en el Barcelona. Medía cerca de uno cuarenta y era el más bajito de la cancha.»
// ESTADO: animado. La pose aprobada se ve en su palabra; antes llega y después sale.
import { armarBeat } from '../utileria/montaje.js';
import * as THREE from 'three';
import { palabras, curva, sube, gesto } from '../utileria/animar.js';
import { tunel, campoClub } from '../utileria/lugares2.js';
import { maleta, reglaPie, balon as pelota } from '../utileria/objetos2.js';
import { R_PELOTA } from '../utileria/objetos.js';
import '../utileria/elenco2.js';
import { encuadra } from '../utileria/encuadre.js';
import '../utileria/agarres2.js';
import { manoCon, caja, mate, lim, mez } from '../utileria/base3d.js';
import { persona, entrar, pies, cara, marcasDe } from '../utileria/escena.js';
import { camina, secuencia, viva } from '../utileria/mover.js';
import { trota, recta, soloManos } from '../utileria/carrera.js';

const w = palabras('beat_06');
const de_pie = (p, x, z, giro = 0, sep = 0.12) => ({ pos: [x, p.alto, z], giro, pies: pies(p, [x - sep * Math.cos(giro), z + sep * Math.sin(giro), giro - 0.18], [x + sep * Math.cos(giro), z - sep * Math.sin(giro), giro + 0.18]) });
const ANDA = 1.10; const LISTA = { z: -2.6, T: 2.0 }; // velocidad con la maleta; dónde la deja y cuánto anduvo hasta ahí
/** Anda hacia la salida (−Z) con la maleta a rastras en la mano izquierda. lejos: la separa del cuerpo para que se vean las dos piernas. para: 0 a rastras, 1 de pie a su lado. */
function arrastra(e, x, z, s, { lejos = 0.50, sube: alto = 1.15, total = 6, para = 0, ojos = [], t = 0 } = {}) {
  const { messi, valija } = e; const q = camina(messi, { desde: [x, z + s], rumbo: Math.PI, total, s, L: 0.40, sep: 0.085 }); const { barra } = valija.tirar([x - mez(lejos, 0.66, para), mez(alto, 1.50, para), z + 0.10], Math.PI - 0.3 * para); for (const r of e.ruedas) r.rotation.x = -s / valija.R;
  return viva({ ...q, inclina: 0.05 * (1 - para), cara: cara('sereno'), manoI: manoCon(messi, 'I', 'asa', barra, [0.02, mez(-0.97, -0.55, para), mez(0.22, -0.80, para)], [0, mez(0.22, -0.80, para), mez(0.97, 0.55, para)], [-0.5, 0, 0.9]) }, t, { cuanto: 0.5 });
}

export const beat06 = armarBeat({
  id: 'beat_06', ambiente: 0.3,
  rotulos: [{ texto: 'ESPAÑA · 13 AÑOS', de: w('España') - 0.04, a: w('cerca') - 0.06, y: 140, px: 60, color: '#ffd23f', fondo: '#14202a' }, { texto: 'CERCA DE 1,40 M', de: w('cuarenta') - 0.04, y: 140, px: 66, color: '#ffd23f' }],
  construir(ctx, { grupo }) {
    const sets = { tunel: tunel(), campo: campoClub({ hojas: [-4, 4, -5, 8] }) }; grupo.add(...Object.values(sets));
    const [messi, a, b, c] = ['messi_13', 'rival_a', 'rival_b', 'rival_c'].map((q) => persona(q)); const valija = maleta(); const balon = pelota(); const regla = reglaPie({ alto: 1.80 }); sets.campo.add(regla);
    /* dibujo de la banda de rodadura: sin él, unas ruedas lisas no se ven girar */ const ruedas = [-1, 1].map((q) => { const r = new THREE.Group(); r.position.set(q * 0.195, 0, 0.135); for (let i = 0; i < 9; i += 1) { const a = (i / 9) * Math.PI * 2; const c = caja(0.050, 0.004, 0.012, mate('#6b7076', { roughness: 0.9 }), 0, Math.cos(a) * 0.0712, Math.sin(a) * 0.0712, 0.001); c.rotation.x = a; r.add(c); } valija.add(r); return r; }); const patas = valija.children.filter((o) => Math.abs((o.geometry?.parameters?.height ?? 0) - 0.130) < 1e-6);
    return { ruedas, patas, sets, messi, a, b, c, valija, balon, regla, actores: [messi, a, b, c, valija, balon], marcas: marcasDe([messi, a, b, c]) };
  },
  planos: [
    { tipo: 'PD', en: 'Con', montar(e, camara, t) {
      entrar(e, 'tunel', [e.messi, e.valija]).derecha.visible = false; for (const p of e.patas) p.visible = false; /* a rastras parecían dos barras sueltas */ const d = ANDA * (t - 0.45); e.messi.posar(arrastra(e, -0.55, -d, 1.02 + d, { lejos: 0.38, sube: 1.11, t }));
      const f = d; camara([3.03, 0.80, 3.64 - f], [-0.97, 0.80, 0.46 - f], 34, { sube: 200 });
    } },
    { tipo: 'PG', en: 'España', ambiente: 0.12, montar(e, camara, t) {
      const { messi, valija } = e; entrar(e, 'tunel', [messi, valija]).derecha.visible = true; for (const p of e.patas) p.visible = true; const B = w('Barcelona'); const X = 0.20;
      const s = mez(0.85, LISTA.T, 1 - (1 - lim((t - w('España') + 0.06) / 1.06)) ** 1.35); const para = curva((t - (B - 0.42)) / 0.36); const anda = arrastra(e, X, LISTA.z + LISTA.T - s, s, { total: LISTA.T, para, t });
      if (t < B) messi.posar(anda); else { /* suelta el asa y echa a correr hacia la luz */ const u = t - B; const S = 4.3 * (u - 0.32 * (1 - Math.exp(-u / 0.32))); messi.posar(soloManos(messi, anda, trota(messi, { via: recta(X, LISTA.z, Math.PI), s: S, inclina: 0.18, cabeza: [-0.06, 0, 0] }), curva(u / 0.30))); }
      encuadra(camara, { y: 1.35, zs: -2.4, alto: 2.52, techo: 285, suelo: 800, fov: 34 });
    } },
    { tipo: 'POV', en: 'cerca', montar(e, camara, t) {
      /* desde sus ojos: primero solo pechos; la mirada sube y ellos bajan la cabeza hacia él */ const { a, b, c } = e; entrar(e, 'campo', [a, b, c]); e.regla.visible = false; const k = sube(t, w('cerca') - 0.02, 0.40); const baja = (y, z = 0) => ({ cabeza: [mez(-0.02, 0.30, k), y, 0], ...(z ? { inclina: z * k } : {}) });
      a.posar(viva({ ...de_pie(a, -0.56, -0.35, 0.50), ...baja(0.10, 0.05), cara: cara('neutra', { mira: [0.05, -0.22 * k] }) }, t));
      b.posar(viva({ ...de_pie(b, 0.60, -0.42, -0.50), ...baja(-0.10, 0.05), cara: cara('neutra', { mira: [-0.05, -0.22 * k] }) }, t, { fase: 2 }));
      c.posar(viva({ ...de_pie(c, 0.02, -1.25, 0), ...baja(0), cara: cara('extrano', { mira: [0, -0.24 * k] }) }, t, { fase: 4 }));
      camara([0, 2.34, 2.65], [0, mez(1.72, 2.20, k), -0.6], 40, { sube: 40 });
    } },
    { tipo: 'PG', en: 'cuarenta', montar(e, camara, t) {
      const { messi, a, b, c, balon, regla } = e; entrar(e, 'campo', [messi, a, b, c, balon]); regla.visible = true; regla.position.set(-0.36, 0, -0.42); const C = w('cuarenta'); const J = w('bajito'); regla.cinta.hasta(mez(0.55, 1.44, gesto(t, C - 0.04, 0.42, 0.5))); regla.flecha(t > C + 0.26 ? mez(1.50, 1.40, gesto(t, C + 0.26, 0.28, 1.2)) : null);
      const gira = (p, base, y, cuando, o) => { const q = { ...base, cabeza: [0, y * 0.25, 0], cara: cara('neutra') }; p.posar(viva(secuencia(p, t, q, [[J - 0.10 + cuando, 0.34, { ...q, cabeza: [0.20, y, 0], cara: cara('sereno', { mira: [y * 0.35, -0.24] }) }]]), t, o)); };
      gira(a, de_pie(a, -1.12, -0.10, 0.12), 0.55, 0, { ojos: [5.1] }); gira(b, de_pie(b, 0.72, -1.05, -0.05), -0.30, 0.10, { fase: 2, ojos: [5.4] }); gira(c, de_pie(c, 1.16, -0.10, -0.12), -0.55, 0.05, { fase: 4, ojos: [4.9] });
      /* él saca pecho, luego mira la pelota y acaba pisándola */ const m0 = { ...de_pie(messi, 0.24, 0.05, 0), cabeza: [0.06, 0, 0], cara: cara('sereno') }; const m1 = { ...m0, inclina: -0.03, cabeza: [-0.04, 0, 0], cara: cara('valiente') }; const m2 = { ...m0, cabeza: [0.20, 0.20, 0], cara: cara('sereno', { mira: [0.08, -0.28] }) }; const suela = pies(messi, [0.12, 0.05, -0.18], [0.585, 0.33, 0.25, 2 * R_PELOTA - 0.012]); const m3 = { ...m2, pos: [0.20, messi.alto - 0.015, 0.04], pies: suela, cabeza: [0.14, 0.24, 0], cara: cara('valiente', { mira: [0.08, -0.22], boca: 0.35 }) };
      messi.posar(viva(secuencia(messi, t, m0, [[C + 0.05, 0.35, m1], [J, 0.34, m2], [w('cancha') + 0.24, 0.42, m3]]), t, { ojos: [4.95, 6.35] })); balon.position.set(0.62, R_PELOTA, 0.42); balon.rotation.set(0.4, 0.7, 0);
      encuadra(camara, { zs: 0.2, alto: 2.99, techo: 215, suelo: 822 });
    } },
  ],
});
