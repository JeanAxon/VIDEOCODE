// Beat 14 · «Entonces la pelota le llega cuando ya sabe por dónde hacer daño. Pon cualquier partido suyo y míralo solo a él los primeros minutos.»
// ESTADO: animado. La pelota va siempre por la misma cinta: `cinta.via` da el punto y el rumbo de los tres primeros planos.
import { armarBeat } from '../utileria/montaje.js';
import { palabras, sube, pulso } from '../utileria/animar.js';
import { estadio } from '../utileria/lugares2.js';
import { balon as pelota } from '../utileria/objetos2.js';
import { sala, sofa, televisor, emite, alCampo, jugadaTele, sentar, cintaPiso } from '../utileria/tanda3.js';
import { encuadra } from '../utileria/encuadre.js';
import { persona, entrar, pies, cara, marcasDe } from '../utileria/escena.js';
import { mez } from '../utileria/base3d.js';
import { secuencia, viva } from '../utileria/mover.js';
import { corre } from '../utileria/futbol.js';
import { rueda } from '../utileria/carrera.js';

const w = palabras('beat_14'); const TELE = [0.30, -2.2]; const CUANDO = w('cuando') - 0.06; const HACER = w('hacer') - 0.06; const TOQUE = HACER + 0.17; const PON = w('Pon') - 0.06; const MIRA = w('míralo') - 0.06; const PRIM = w('primeros') - 0.06;
/** Coloca la pelota a `s` unidades del principio de la cinta. */
const porCinta = (e, s, lado = 0) => rueda(e.balon, (q) => e.cinta.via(Math.max(0, Math.min(1, q / e.cinta.largo))), s, lado, 0.03);

export const beat14 = armarBeat({
  id: 'beat_14', ambiente: 0.32,
  construir(ctx, { grupo }) {
    const sets = { sala: sala(), estadio: estadio({ hojas: [-6, 6, -6, 6] }) }; grupo.add(...Object.values(sets)); const s = sofa('#3f8480', false); s.rotation.y = Math.PI; sets.sala.add(s); const tele = televisor(); tele.position.set(TELE[0], 0, TELE[1]); sets.sala.add(tele);
    const cinta = cintaPiso([[-3.2, 1.35], [-1.6, 0.95], [-0.3, 0.55], [0.55, -0.6], [0.72, -2.2], [0.55, -4.0], [0.2, -6.4]], { ancho: 0.20 }); const [papa, hijo, messi, a, b, c] = ['papa_casa', 'hijo_casa', 'messi', 'defensa_a', 'defensa_b', 'defensa_c'].map((q) => persona(q)); const balon = pelota();
    const e = { sets, raiz: grupo, sofa: s, tele, cinta, papa, hijo, messi, a, b, c, balon, actores: [papa, hijo, messi, a, b, c, balon, cinta] }; e.casa = marcasDe([papa, hijo]); e.campo = marcasDe([messi, a, b]); return e;
  },
  planos: [
    { tipo: 'PD', en: 'Entonces', montar(e, camara, t) { // la pelota corre pegada a la línea
      const { balon, cinta } = e; alCampo(e); entrar(e, 'estadio', [balon, cinta]); e.marcas = undefined; const s = 1.63 + 1.75 * (t - 0.8); porCinta(e, s, -0.33); const { x, z } = balon.position; const k = 0.10 * Math.sin(t * 1.4); camara([x - 1.13 + k, 0.62, z + 1.80], [x + 0.27, 0.24, z - 0.38], 34, { sube: 120 });
    } },
    { tipo: 'PG', en: 'cuando', montar(e, camara, t) { // ya está perfilado: mira la salida, no la pelota
      const { messi, balon, cinta } = e; alCampo(e); entrar(e, 'estadio', [messi, balon, cinta]); e.marcas = e.campo; const m = (mas) => corre(messi, { x: 0.0, z: -0.05, r: 0.85, baja: 0.08, inclina: 0.12, pies: [{ d: -0.02, l: 0.14 }, { d: 0.20, l: 0.12 }], delante: 'D', abre: 0.04, cabeza: [-0.02, 0.45, 0], cara: cara('sereno', { mira: [0.15, 0] }), ...mas });
      const antes = m({ baja: 0.03, inclina: 0.04, cabeza: [0, -0.10, 0], cara: cara('sereno') }); const listo = m({ baja: 0.12, inclina: 0.18, cabeza: [0, 0.52, 0], cara: cara('valiente', { mira: [0.15, 0] }) }); messi.posar(viva(secuencia(messi, t, antes, [[CUANDO + 0.04, 0.34, m()], [w('dónde') - 0.10, 0.30, listo]]), t)); porCinta(e, 2.30 + 0.95 * (t - 2.0), -0.14); encuadra(camara, { x: -0.25, zs: 0.4, alto: 3.45, techo: 190, suelo: 826 });
    } },
    { tipo: 'PG', en: 'hacer', montar(e, camara, t) { // un toque, y la pelota sale entre los dos por la línea que ya estaba
      const { messi, a, b, balon, cinta } = e; alCampo(e); entrar(e, 'estadio', [messi, a, b, balon, cinta]); e.marcas = e.campo; const tau = t - TOQUE; porCinta(e, tau < 0 ? 3.62 + 0.5 * tau : 3.62 + (6.4 * (1 - Math.exp(-1.0 * tau))) / 1.0);
      const m = (d, y, punta, mas) => corre(messi, { x: -0.72, z: 0.66, r: 1.95, baja: 0.08, inclina: 0.14, delante: d > 0 ? 'D' : 'I', pies: [{ d: -0.04, l: 0.10 }, { d, l: 0.03, y, punta }], cabeza: [0.04, 0, 0], cara: cara('sereno'), ...mas }); const carga = m(-0.32, 0.14, 0.7); const toca = m(0.33, 0.07, 0.25); const sigue = m(0.26, 0, 0, { baja: 0.05, inclina: 0.10, cabeza: [-0.02, 0.15, 0] });
      messi.posar(viva(secuencia(messi, t, carga, [[TOQUE - 0.15, 0.17, toca], [TOQUE + 0.16, 0.30, sigue]]), t));
      const vence = (p, x, z, r, s) => { const q = (mas) => corre(p, { x, z, r, baja: 0.10, inclina: 0.12, pies: [{ d: 0.02, l: 0.22 }, { d: 0.04, l: 0.22 }], abre: 0.06, cabeza: [0.08, -r - s * 0.3, 0], cara: cara('valiente'), ...mas }); const cae = q({ baja: 0.16, inclina: 0.18, lado: s * 0.16, cabeza: [0.18, s * 0.45, 0], cara: cara('extrano') }); const tarde = { ...cae, tuerce: s * 0.30, cabeza: [0.10, s * 1.05, 0], cara: cara('asombro') }; p.posar(viva(secuencia(p, t, q(), [[TOQUE + 0.10, 0.30, cae], [TOQUE + 0.52, 0.30, tarde]]), t)); };
      vence(a, -0.18, -2.9, 0.15, 1); vence(b, 1.72, -2.5, -0.35, -1); encuadra(camara, { x: 0.40, zs: 0.66, alto: 4.35, techo: 170, suelo: 838, y: 3.3 });
    } },
    { tipo: 'PM', en: 'Pon', montar(e, camara, t) { // papá e hijo, de espaldas, ante el televisor; el niño lo descubre y señala
      const { papa, hijo, messi, a, b, c, balon } = e; entrar(e, 'sala', [papa, hijo]); e.sofa.visible = true; e.sofa.rotation.y = Math.PI; e.tele.visible = true; e.marcas = undefined; emite(e, [messi, a, b, c, balon]); jugadaTele(e, 0.85 * (t - MIRA) - 0.15); const S = w('suyo') - 0.10;
      const p0 = sentar(papa, -0.80, 0.02, Math.PI, { inclina: -0.04, cabeza: [0.02, 0.10, 0] }); papa.posar(viva(secuencia(papa, t, p0, [[PON + 0.45, 0.45, { ...p0, cabeza: [0.02, -0.12, 0] }], [S + 0.20, 0.34, { ...p0, cabeza: [0.06, -0.62, 0] }]]), t)); const h0 = sentar(hijo, 0.72, -0.05, Math.PI, { lejos: 0.62, abre: 0.12, cabeza: [-0.08, 0.10, 0] });
      hijo.posar(viva(secuencia(hijo, t, h0, [[S, 0.30, { ...h0, inclina: 0.10, cabeza: [-0.10, -0.05, 0], manoD: { loc: true, en: [-0.42, 0.86, 0.26], dedos: [0.12, 0.80, 0.60], palma: [0.2, -0.6, 0.78], codo: [-1, -0.4, -0.1], pose: 'uno' } }, { arco: 0.05 }]]), t, { fase: 1 })); camara([0, 3.45, 7.6], [0.02, 1.95, -1.4], 36, { sube: 90 });
    } },
    { tipo: 'PD', en: 'míralo', montar(e, camara, t) { // un dedo tapa la pelota; el otro señala al que camina
      const { hijo, messi, a, b, c, balon, tele } = e; entrar(e, 'sala', [hijo]); e.sofa.visible = false; e.tele.visible = true; e.marcas = undefined; emite(e, [messi, a, b, c, balon]); jugadaTele(e, 0.30 * (t - MIRA) - 0.15, 0); const zt = TELE[1] + 0.05; const X = TELE[0]; const toca = (x, y, s) => ({ en: [x - s * 0.02, y - 0.19, zt + 0.10], dedos: [s * 0.10, 1, -0.35], palma: [0, -0.3, -1], codo: [s, -0.5, 0.2], pose: 'uno' });
      const h0 = { pos: [X + 0.02, hijo.alto, zt + 0.50], giro: Math.PI, inclina: 0.03, pies: pies(hijo, [X + 0.12, zt + 0.50, Math.PI], [X - 0.08, zt + 0.50, Math.PI]), cabeza: [-0.15, 0.25, 0], manoI: { en: [X - 0.44, 1.70, zt + 0.30], dedos: [-0.2, 0.9, -0.3], palma: [0, -0.3, -1], codo: [-1, -0.5, 0.2], pose: 'uno' }, manoD: { en: [X + 0.40, 1.50, zt + 0.34], dedos: [0.2, 0.7, -0.4], palma: [0, -0.3, -1], codo: [1, -0.5, 0.2], pose: 'relajada' } };
      const uno = { ...h0, manoI: toca(X - 0.517, 2.166, -1) }; const D = w('solo') - 0.04; const da = 0.018 * Math.sin((t - D) * 15) * sube(t, D + 0.30, 0.1); const dos = { ...uno, cabeza: [-0.15, -0.35, 0], manoD: toca(X + 0.53, 2.05 + da, 1) }; hijo.posar(viva(secuencia(hijo, t, h0, [[MIRA + 0.06, 0.26, uno], [D, 0.30, dos]]), t, { cuanto: 0.2 })); camara([X, tele.centro + 0.1, 2.35], [X, tele.centro + 0.02, zt], 34, { sube: 90 });
    } },
    { tipo: 'PP', en: 'primeros', montar(e, camara, t) { // se inclina: ya lo ve
      const { papa, hijo } = e; entrar(e, 'sala', [papa, hijo]); e.marcas = e.casa; e.sofa.visible = true; e.sofa.rotation.y = 0; e.tele.visible = false; const M = w('minutos'); const p0 = sentar(papa, -0.32, 0.05, 0, { inclina: 0.02, cabeza: [0.02, 0.05, 0], cara: cara('extrano') }); const p1 = { ...p0, inclina: 0.22, cabeza: [-0.14, 0.12, 0], cara: cara('asombro', { boca: 0.55, abreBoca: 0.015 }) }; const p2 = { ...p1, inclina: 0.16, cabeza: [-0.06, 0.55, 0], cara: cara('risa') };
      papa.posar(viva(secuencia(papa, t, p0, [[PRIM + 0.08, 0.34, p1], [M + 0.28, 0.36, p2]]), t, { ojos: [PRIM + 0.14] })); const h0 = sentar(hijo, 0.62, -0.05, 0, { lejos: 0.62, abre: 0.12, cabeza: [-0.10, -0.55, 0], cara: cara('risa') }); const si = 0.10 * Math.sin((t - M) * 14) * pulso(t, M + 0.05, 0.85); hijo.posar(viva({ ...h0, cabeza: [h0.cabeza[0] + si, h0.cabeza[1], 0] }, t, { fase: 2 })); camara([0.05, 2.15, 4.3], [0.05, 2.10, 0], 34, { sube: 130 });
    } },
  ],
});
