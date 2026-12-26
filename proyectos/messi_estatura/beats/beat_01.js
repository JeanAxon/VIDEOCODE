// Beat 01 · «Tu hijo es el más bajito del equipo y crees que no llegará. Messi iba a medir como mucho uno sesenta.»
// ESTADO: animado. La silueta de 1,60 usa la escala real: 2,88 unidades.
import { armarBeat } from '../utileria/montaje.js';
import { palabras, curva, sube, gesto, pulso } from '../utileria/animar.js';
import { canchaBarrio, cuartoPuerta } from '../utileria/lugares.js';
import { rolloCinta } from '../utileria/objetos.js';
import { persona, entrar, pies, cara, marcasDe, sombraPlana } from '../utileria/escena.js';
import { manoCon, sujetar, mez } from '../utileria/base3d.js';
import { secuencia, viva, mezCara } from '../utileria/mover.js';

const w = palabras('beat_01');
const de_pie = (p, x, z, giro = 0, sep = 0.12) => ({ pos: [x, p.alto, z], giro, pies: pies(p, [x - sep * Math.cos(giro), z + sep * Math.sin(giro), giro - 0.18], [x + sep * Math.cos(giro), z - sep * Math.sin(giro), giro + 0.18]) });
/** Mano recogida detrás de la espalda: no asoma por los lados. */
const atras = (s) => ({ loc: true, en: [s * 0.11, 0.10, -0.23], dedos: [-s * 0.95, -0.30, 0], palma: [0, 0, -1], codo: [s * 0.8, -0.2, -0.8] });

export const beat01 = armarBeat({
  id: 'beat_01', ambiente: 0.32,
  rotulos: [{ texto: '1,60 M', de: w('uno') - 0.04, y: 146, px: 104, color: '#ffd23f' }],
  construir(ctx, { grupo }) {
    const sets = { cancha: canchaBarrio(), puerta: cuartoPuerta() }; grupo.add(...Object.values(sets));
    const [hijo, a, b, c, papa, messi, silueta] = ['hijo', 'companero_a', 'companero_b', 'companero_c', 'papa', 'messi_11', 'silueta'].map((q) => persona(q)); const rollo = rolloCinta(0.42);
    return { sets, hijo, a, b, c, papa, messi, silueta, rollo, actores: [hijo, a, b, c, papa, messi, silueta, rollo], marcas: marcasDe([hijo, a, b, c, papa, messi]) };
  },
  planos: [
    { tipo: 'PM', en: 'Tu', montar(e, camara, t) {
      const { hijo, a, b, c } = e; entrar(e, 'cancha', [hijo, a, b, c]); const FILA = w('bajito') - 0.06;
      if (t < FILA) { // mira a uno y a otro
        a.posar(viva({ ...de_pie(a, -0.60, -0.10, 0.42), cabeza: [mez(0.16, 0.32, sube(t, 0.05, 0.35)), 0.34, 0], cara: cara('burla_amable', { mira: [0.12, -0.18] }), manoI: atras(1), manoD: atras(-1) }, t, { fase: 1 }));
        b.posar(viva({ ...de_pie(b, 0.60, -0.06, -0.42), cabeza: [mez(0.10, 0.32, sube(t, 0.32, 0.35)), -0.34, 0], cara: cara('sereno', { mira: [-0.12, -0.18] }), manoI: atras(1), manoD: atras(-1) }, t, { fase: 3 }));
        c.posar(viva({ ...de_pie(c, 0.06, -0.95, 0), manoI: atras(1), manoD: atras(-1), cara: cara('neutra', { mira: [-0.1, 0] }) }, t, { fase: 5, ojos: [0.5] }));
        const k = sube(t, w('es') - 0.12, 0.42); hijo.posar(viva({ ...de_pie(hijo, 0, 0.22, 0), cabeza: [mez(-0.20, -0.22, k) + 0.10 * Math.sin(Math.PI * k), mez(-0.40, 0.40, k), 0], cara: cara('inseguro', { mira: [mez(-0.22, 0.22, sube(t, w('es') - 0.18, 0.28)), 0.20] }) }, t, { fase: 0, ojos: [w('es') - 0.04] }));
        camara([0, 2.07, 5.35 - 0.16 * curva(t / FILA)], [0, 1.72, 0], 32);
      } else { // se estiran por turnos; el último también se estira, y sigue siendo el más bajo
        const est = (p, x, giro, de, hondo) => { const k = gesto(t, de, 0.36, 1.1); const q = de_pie(p, x, 0, giro); q.pos[1] -= hondo * (1 - k); return { ...q, inclina: 0.16 * (1 - k) }; };
        c.posar(viva({ ...est(c, -1.06, 0.10, FILA - 0.04, 0.16), cabeza: [0, 0.10, 0], cara: cara('sereno') }, t, { fase: 1, ojos: [1.1] })); b.posar(viva({ ...est(b, -0.36, 0.05, FILA + 0.12, 0.16), manoI: atras(1), manoD: atras(-1), cara: cara('sereno') }, t, { fase: 2, ojos: [1.95] }));
        const m = sube(t, w('equipo'), 0.35); a.posar(viva({ ...est(a, 0.33, -0.05, FILA + 0.28, 0.16), cabeza: [0.24 * m, 0.42 * m, 0], cara: mezCara(a, cara('sereno'), cara('burla_amable', { mira: [0.15, -0.2] }), m) }, t, { fase: 3 }));
        const h = sube(t, w('equipo') + 0.10, 0.40); const q = est(hijo, 1.02, -0.12, FILA + 0.46, 0.13); q.pos[1] -= 0.030 * h; hijo.posar(viva({ ...q, inclina: q.inclina + 0.07 * h, cabeza: [mez(0, -0.34, h), mez(0, -0.50, h), 0], cara: mezCara(hijo, cara('sereno'), cara('inseguro', { mira: [-0.25, 0.12] }), h) }, t, { fase: 4, ojos: [1.52] }));
        camara([0, 1.95, 9.2], [0, 1.95, 0], 36, { sube: 240 });
      }
    } },
    { tipo: 'PP', en: 'crees', montar(e, camara, t) {
      const { papa, hijo, rollo } = e; entrar(e, 'cancha', [papa, hijo, rollo]); const base = { ...de_pie(papa, -0.16, 0, 0.30, 0.16) };
      const mide = (y, x = -0.04) => manoCon(papa, 'D', 'celular', [x, y, 0.60], [0.75, 0.45, 0.35], [0.15, 0.25, -0.95], [-0.8, -0.6, 0.1]);
      const mira = { ...base, cabeza: [0.26, -0.22, 0.02], cara: cara('sereno', { mira: [-0.10, -0.30], boca: 0 }), manoD: mide(2.34) }; const duda = { ...base, cabeza: [0.05, 0.10, 0.03], cara: cara('duda', { mira: [0.30, -0.12] }), manoD: mide(2.42) }; const niega = { ...duda, inclina: 0.035, cabeza: [0.12, 0.02, 0.05], cara: cara('duda', { aprieta: 0.9, pena: 0.75, abre: 0.80, mira: [0.10, -0.22] }), manoD: mide(2.36) };
      const q = secuencia(papa, t, mira, [[w('que') - 0.12, 0.42, duda], [w('llegará'), 0.45, niega]]); q.cabeza = [q.cabeza[0], q.cabeza[1] + 0.13 * Math.sin((t - w('llegará')) * 9) * pulso(t, w('llegará'), 0.95), q.cabeza[2]]; papa.posar(viva(q, t, { ojos: [w('que') - 0.10, 3.62] })); sujetar(papa, 'D', rollo, 'celular'); rollo.rotation.set(0, 0.35, 0.10 * Math.sin(t * 4.2) * (1 - 0.5 * sube(t, 3, 0.6)));
      const k = sube(t, w('no'), 0.5); hijo.posar(viva({ ...de_pie(hijo, 0.72, -3.6, -0.3), inclina: 0.06 * k, cabeza: [mez(-0.10, 0.30, k), 0, 0], cara: cara('inseguro', { mira: [0, mez(0.05, -0.3, k)] }) }, t, { fase: 2, ojos: [2.6] }));
      const z = curva((t - 2.24) / 1.6); camara([0.25, 2.92, 3.85 - 0.18 * z], [0.05, 2.62, 0], 34);
    } },
    { tipo: 'PG', en: 'Messi', montar(e, camara, t) {
      const { messi, silueta } = e; const C = w('como') - 0.06; const U = w('uno') - 0.04; const crece = t >= C; const s = entrar(e, 'puerta', crece ? [messi, silueta] : [messi]);
      const h = mez(0.06, 0.665, gesto(t, w('Messi') + 0.02, 0.36, 0.7)) + 0.485 * gesto(t, w('a') - 0.16, 0.36, 0.7) + 0.515 * gesto(t, C, 0.42, 0.5); s.cinta.hasta(h).marca(t >= U ? 1.60 : null);
      const golpe = pulso(t, U, 0.26); const m = sube(t, w('Messi') + 0.06, 0.42); const n = sube(t, C, 0.45); messi.posar(viva({ ...de_pie(messi, -0.78, 0.62, Math.PI - 0.62), inclina: -0.05 * n - 0.05 * golpe, cabeza: [mez(mez(0.22, -0.16, m), -0.42, n), mez(0, -0.10, n), 0], cara: cara('asombro', { mira: [0, 0.15] }) }, t, { ojos: [4.75] }));
      if (crece) { silueta.posar({ ...de_pie(silueta, 0.66, 0.10, 0), piso: null }); sombraPlana(silueta, 0.19, mez(0.10, 1, curva((t - C) / (U - C)) ** 0.8) * (1 - 0.012 * golpe)); }
      camara([0, 2.45, 10.4], [0, 2.45, 0], 36, { sube: 312 });
    } },
  ],
});
