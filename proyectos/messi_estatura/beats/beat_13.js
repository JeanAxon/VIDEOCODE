// Beat 13 · «Mientras los demás corren él empieza muchos partidos caminando. Valverde fue su entrenador en el Barcelona y contó que así estudia al rival.»
// ESTADO: animado.
import { armarBeat } from '../utileria/montaje.js';
import { palabras, sube, gesto } from '../utileria/animar.js';
import { estadio } from '../utileria/lugares2.js';
import { cintaPiso, huecoLuz, anda } from '../utileria/tanda3.js';
import { encuadra } from '../utileria/encuadre.js';
import { persona, entrar, pies, cara, marcasDe } from '../utileria/escena.js';
import { mez } from '../utileria/base3d.js';
import { secuencia, viva } from '../utileria/mover.js';
import { corre } from '../utileria/futbol.js';
import { trota, recta, apoya, pasoDe } from '../utileria/carrera.js';

const w = palabras('beat_13'); const EL = w('él') - 0.06; const VAL = w('Valverde') - 0.06; const BAR = w('Barcelona') - 0.06; const CONTO = w('contó') - 0.06; const RIVAL = w('rival') - 0.06; const DER = Math.PI / 2;
/** Cruza corriendo: pasa por (x, z) en el segundo `cuando`. */
const pasa = (p, x, z, r, pie, dt, v = 4.4) => { const L = pasoDe(p); const s0 = apoya(L, pie) + 6 * L; p.posar(trota(p, { via: recta(x, z, r, s0), s: s0 + v * dt, L, inclina: 0.22, cara: cara('valiente') })); };
/** Mano recogida detrás de la espalda. */
const atras = (s) => ({ loc: true, en: [s * 0.13, 0.12, -0.27], dedos: [-s * 0.95, -0.30, 0], palma: [0, 0, -1], codo: [s * 0.8, -0.2, -0.8] });
/** Defiende en el sitio: pies clavados, el peso va de una pierna a la otra. */
const guarda = (p, x, z, r, t, fase) => { const b = Math.sin(t * 5.2 + fase); const q = corre(p, { x, z, r, baja: 0.08, inclina: 0.10, lado: 0.05 * b, pies: [{ d: 0.03, l: 0.17 }, { d: -0.03, l: 0.17 }], cabeza: [0.04, -r, 0], cara: cara('valiente'), ...Object.fromEntries([-1, 1].map((s) => [s > 0 ? 'manoI' : 'manoD', { loc: true, en: [s * 0.56, 0.16 + 0.03 * s * b, 0.14], dedos: [s * 0.40, -0.80, 0.35], palma: [-s * 0.3, -0.2, 0.9], codo: [s * 0.6, -0.2, -0.8], pose: 'relajada' }])) }); q.pos[0] += 0.06 * b; p.posar(q); };

export const beat13 = armarBeat({
  id: 'beat_13', ambiente: 0.32,
  rotulos: [{ texto: 'VALVERDE|SU ENTRENADOR', de: VAL, a: BAR, y: 146, px: 64, color: '#ffd23f' }],
  construir(ctx, { grupo }) {
    const sets = { estadio: estadio({ hojas: [-6, 6, -7, 6] }) }; grupo.add(sets.estadio); const cinta = cintaPiso([[0.10, 1.6], [0.02, -0.6], [0.0, -2.0], [0.22, -3.3], [0.62, -4.5], [0.86, -5.9], [0.7, -7.8]], { ancho: 0.24 }); const hueco = huecoLuz(0.64, -4.55, 0.78);
    const [messi, valverde, a, b, c] = ['messi', 'valverde', 'defensa_a', 'defensa_b', 'defensa_c'].map((q) => persona(q)); return { sets, messi, valverde, a, b, c, cinta, hueco, actores: [messi, valverde, a, b, c, cinta, hueco], marcas: marcasDe([messi, valverde, a, b, c]) };
  },
  planos: [
    { tipo: 'PG', en: 'Mientras', montar(e, camara, t) { // todos cruzan a toda carrera; él, en medio, anda
      const { messi, a, b, c } = e; entrar(e, 'estadio', [messi, a, b, c]); anda(messi, 0.0, -0.9, 0.35, 0.85 * (t - 0.9), { cabeza: [0, mez(-0.35, 0.30, sube(t, 0.55, 0.7)), 0] }); pasa(a, -1.62, 0.35, DER, 'I', t - 0.9); pasa(b, 1.72, 0.10, DER, 'D', t - 0.9); pasa(c, -0.6, -3.1, -DER, 'I', t - 0.55); encuadra(camara, { zs: 0.2, alto: 4.7, techo: 150, suelo: 832 });
    } },
    { tipo: 'PM', en: 'él', montar(e, camara, t) { // a su paso: mira a un lado, luego al otro
      const { messi, b, c } = e; entrar(e, 'estadio', [messi, b, c]); const ds = 0.95 * (t - 2.5); const r = 0.30; const g = mez(mez(0.05, 0.58, sube(t, EL + 0.25, 0.45)), -0.62, sube(t, w('partidos') + 0.02, 0.55)); const vuelve = mez(g, 0.0, sube(t, w('caminando') + 0.45, 0.4));
      anda(messi, 0, 0, r, ds, { cabeza: [0.01 * Math.sin(t * 7), vuelve, 0], cara: cara('sereno', { mira: [0.34 * vuelve, 0] }) }); pasa(c, 1.9, -5.0, DER, 'I', t - 2.45); pasa(b, -0.4, -4.2, -DER, 'D', t - 3.45);
      const [x, z] = [Math.sin(r) * ds, Math.cos(r) * ds]; camara([x - 0.1, 2.60, z + 3.35], [x, 2.60, z], 34, { sube: 150 });
    } },
    { tipo: 'PM', en: 'Valverde', montar(e, camara, t) { // en la banda, lo sigue con la vista
      const { messi, valverde } = e; entrar(e, 'estadio', [messi, valverde]); const k = sube(t, VAL + 0.10, BAR - VAL); const v0 = { pos: [-0.34, valverde.alto, 0], giro: 0.55, pies: pies(valverde, [-0.47, 0.08, 0.4], [-0.21, -0.08, 0.75]), manoI: atras(1), manoD: atras(-1), cabeza: [0.02, mez(0.55, 0.16, k), 0], cara: cara('sereno', { mira: [mez(0.26, 0.10, k), 0] }) };
      const asiente = 0.07 * Math.sin((t - w('entrenador')) * 11) * sube(t, w('entrenador'), 0.1) * (1 - sube(t, w('entrenador') + 0.5, 0.15)); v0.cabeza[0] += asiente; valverde.posar(viva(v0, t, { ojos: [w('fue')] })); anda(messi, 1.35, -5.4, -1.05, 1.25 * (t - 5.0)); camara([0, 2.45, 4.9], [0, 2.45, 0], 34, { sube: 60 });
    } },
    { tipo: 'PP', en: 'Barcelona', montar(e, camara, t) { // los ojos saltan de un defensa a otro
      const { messi } = e; entrar(e, 'estadio', [messi]); const salto = [[BAR + 0.18, 0.32], [BAR + 0.46, -0.10], [BAR + 0.72, 0.26]].reduce((v, [de, x]) => mez(v, x, sube(t, de, 0.09)), -0.32); const gira = [[BAR + 0.22, 0.16], [BAR + 0.50, -0.06], [BAR + 0.76, 0.12]].reduce((v, [de, x]) => mez(v, x, sube(t, de, 0.24)), -0.22); const ds = 0.6 * (t - 6.3);
      anda(messi, 0, 0, 0, ds, { cabeza: [0.02, gira, 0], cara: cara('sereno', { mira: [salto, 0.02], enojo: 0.12 }) }); const y = 2.80; camara([0, y, ds + mez(2.30, 1.95, (t - BAR) / (CONTO - BAR))], [0, y, ds], 34, { sube: 110 });
    } },
    { tipo: 'POV', en: 'contó', montar(e, camara, t) { // por sus ojos: la cinta cae, une los huecos y el último se enciende
      const { a, b, c, cinta, hueco } = e; entrar(e, 'estadio', [a, b, c, cinta, hueco]); guarda(a, -1.02, -2.6, 0.18, t, 0); guarda(b, 1.50, -3.1, -0.22, t, 2.1); guarda(c, -0.42, -6.0, 0.05, t, 4.0);
      cinta.hasta(sube(t, CONTO + 0.02, RIVAL - CONTO)); cinta.position.y = 0.55 * (1 - gesto(t, CONTO + 0.02, 0.42, 0.6)); const k = gesto(t, RIVAL - 0.04, 0.34, 1.6); hueco.visible = k > 0; hueco.scale.setScalar(Math.max(0.01, k * (1 + 0.06 * Math.sin((t - RIVAL) * 9)))); encuadra(camara, { x: 0.22, zs: -2.6, alto: 3.62, techo: 160, suelo: 836, y: 3.5 });
    } },
  ],
});
