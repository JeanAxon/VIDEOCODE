// Beat 20 · «Pero Messi ganó tres más y Cristiano se quedó en cinco. También levantó el Mundial que a Cristiano todavía le falta.»
// ESTADO: animado. Sin burla: Cristiano, firme; lo que falta es un lugar vacío.
import { armarBeat } from '../utileria/montaje.js';
import { palabras, sube, gesto, pulso, curva } from '../utileria/animar.js';
import { estadio } from '../utileria/lugares2.js';
import { manoCon, sujetar, lim, mez, V3 } from '../utileria/base3d.js';
import { persona, entrar, cara, marcasDe } from '../utileria/escena.js';
import { cristiano } from '../utileria/cristiano.js';
import { secuencia, viva } from '../utileria/mover.js';
import { dePie, enAlto, luzGradas, balonDorado, torre, tierraCae, copaMundo, COPA, alzaCopa, papelitos, papelito, pedestal, listo, golpe, entreTomas, toma, PASO } from '../utileria/tanda5.js';

const w = palabras('beat_20');
const X = 1.10; const ALTO = 8 * PASO; const G = [w('Messi') + 0.04, w('tres') + 0.16, w('y') + 0.16]; // sexto, séptimo y octavo
const nivel = (t) => 5 + G.reduce((a, T) => a + gesto(t, T + 0.04, 0.32, 1.1), 0);
const vuela = (o, desde, hasta, u) => { const k = lim(u / 0.75); o.position.set(mez(desde[0], hasta[0], k), mez(desde[1], hasta[1], 1 - (1 - k) ** 1.7), mez(desde[2], hasta[2], k)); o.rotation.set(-u * 7, u * 3, 0); };
/** Messi patea sobre su torre; devuelve la altura del piso. */
function dispara(e, t, extra = []) {
  const { messi, t1, oro, c1 } = e; const h = t1.nivel(nivel(t)); const lugar = [-X - 0.12, -0.1, 0.70]; const base = listo(messi, ...lugar, { cabeza: [-0.04, 0.05, 0], cara: cara('valiente') }); const mas = { cabeza: [-0.12, 0.05, 0], cara: cara('valiente') };
  messi.posar(viva(enAlto(secuencia(messi, t, base, [...G.flatMap((T) => golpe(messi, T, lugar, { k: 0.9, base, vuelve: 0.14, mas })), ...extra.map((f) => f(base))]), h), t, { cuanto: 0.5 }));
  const ult = G.filter((T) => t >= T).at(-1); if (ult) { vuela(oro, [-0.50, h + 0.7, 0.8], [0.35, h + 4.6, 1.6], t - ult); c1.cae(lim((t - ult) / 0.9), h); } return h;
}
const conVuelo = (e, t) => { const ult = G.filter((T) => t >= T).at(-1); return [...(ult ? [e.c1] : []), ...(ult && t - ult < 0.75 ? [e.oro] : [])]; };

export const beat20 = armarBeat({
  id: 'beat_20', ambiente: 0.32,
  rotulos: [{ texto: '8 – 5', de: w('Cristiano') - 0.04, a: w('levantó') - 0.06, y: 140, px: 112, color: '#ffd23f' }],
  construir(ctx, { grupo }) {
    const sets = { estadio: estadio({ hojas: [-5, 5, -5, 8] }) }; luzGradas(sets.estadio)(0.42); grupo.add(sets.estadio); const messi = persona('messi'); const cris = cristiano(); const oro = balonDorado(); const [t1, t2] = [torre(8, 0), torre(5, 40)]; t1.position.x = -X; t2.position.x = X; t2.nivel(5); const c1 = tierraCae(46, 0); c1.position.x = -X; const copa = copaMundo(); const lluvia = papelitos([-3.6, 2.6, ALTO - 1, ALTO + 5, -2.5, 1.6], 190); const lluvia2 = papelitos([-3, 3, 0.3, 6, -2.5, 1.8], 100, 7); const uno = papelito(); const ped = pedestal(); ped.position.set(1.0, 0, 0.3);
    return { sets, messi, cris, oro, t1, t2, c1, copa, lluvia, lluvia2, uno, ped, actores: [messi, cris, oro, t1, t2, c1, copa, lluvia, lluvia2, uno, ped], marcas: marcasDe([messi, cris]) };
  },
  planos: [
    { tipo: 'PD', en: 'Pero', montar(e, camara, t) {
      const { messi, cris, t1, t2 } = e; entrar(e, 'estadio', [messi, cris, t1, t2, ...conVuelo(e, t)]); dispara(e, t); cris.posar(viva(enAlto(dePie(cris, X, 0, -0.30, 0.15, { cara: cara('sereno') }), 5 * PASO), t));
      camara([-0.35, 3.45, 7.6], [-0.35, 3.45, 0], 34, { sube: 70 });
    } },
    { tipo: 'PG', en: 'tres', montar(e, camara, t) {
      /* dos escalones más; después la cámara baja junto a Cristiano, que levanta la vista. Su torre sigue encendida */
      const { messi, cris, t1, t2, lluvia } = e; const C = w('Cristiano'); const TB = w('También') - 0.40; entrar(e, 'estadio', [messi, cris, t1, t2, ...conVuelo(e, t), ...(t > TB ? [lluvia] : [])]); if (t > TB) { lluvia.en(t * 0.9); lluvia.position.y = 4.5 * (1 - curva((t - TB) / 1.0)); }
      dispara(e, t, [(b) => [C + 0.30, 0.34, { ...dePie(messi, -X - 0.12, -0.1, 0.45, 0.16), pies: b.pies, cabeza: [0.10, 0.20, 0], cara: cara('sereno', { boca: 0.35 }) }], (b) => [TB + 0.10, 0.40, { ...dePie(messi, -X - 0.12, -0.1, 0.45, 0.16), pies: b.pies, cabeza: [-0.32, 0, 0], cara: cara('sereno', { boca: 0.6 }) }]]);
      const c0 = dePie(cris, X, 0.1, -0.62, 0.15, { cabeza: [0, 0.15, 0], cara: cara('sereno') }); cris.posar(viva(enAlto(secuencia(cris, t, c0, [[C + 0.10, 0.50, { ...c0, cabeza: [-0.34, -0.36, 0], cara: cara('sereno', { mira: [-0.15, 0.20] }) }], [w('cinco') + 0.20, 0.36, { ...c0, cabeza: [-0.14, -0.10, 0], cara: cara('sereno', { boca: 0.3 }) }]]), 5 * PASO), t, { fase: 2, ojos: [w('cinco') + 0.22] }));
      entreTomas(camara, toma({ zs: 0.5, alto: 7.35, techo: 110, suelo: 845, y: 3.6 }), [[0.9, 3.7, 9.0], [-0.08, 5.05, 0], 36, 40], curva((t - C - 0.05) / 0.85));
    } },
    { tipo: 'PM', en: 'levantó', montar(e, camara, t) {
      const { messi, t1, copa, lluvia } = e; entrar(e, 'estadio', [messi, t1, copa, lluvia]); const T = w('levantó'); const h = t1.nivel(8); const k = gesto(t, T - 0.04, 0.46, 0.5); const grita = 0.012 * Math.sin((t - T) * 14) * sube(t, T + 0.5, 0.2);
      const c = [-X, h + mez(2.42, 3.46, k) + grita, mez(0.62, 0.16, k)]; const [manoD, manoI] = alzaCopa(messi, c);
      const q = enAlto(dePie(messi, -X, 0, 0, 0.16), h); messi.posar({ ...q, manoD, manoI, inclina: -0.03 * k, cabeza: [mez(0.12, -0.20, k), 0.04 * Math.sin(t * 5), 0], cara: cara('risa') }); copa.position.set(c[0], c[1] - COPA.agarre, c[2]); lluvia.position.y = 0; lluvia.en(t * 0.9);
      const g = curva((t - T) / 1.0); camara([-X + mez(0.2, 0.95, g), ALTO + mez(1.9, 2.4, g), 6.2], [-X, ALTO + mez(2.3, 2.55, g), 0], 34, { sube: 90 });
    } },
    { tipo: 'PG', en: ['Cristiano', 2], montar(e, camara, t) {
      /* los papelitos llegan hasta él, junto al pedestal vacío; en «falta» uno cae en su mano */
      const { cris, ped, uno, lluvia2 } = e; const F = w('falta') + 0.06; entrar(e, 'estadio', [cris, ped, lluvia2, uno]); lluvia2.en(t * 0.9); const T = w('todavía'); const cx = -0.85;
      const c0 = dePie(cris, cx, 0.5, 0.20, 0.15, { cabeza: [-0.02, 0.45, 0], cara: cara('sereno') }); const ab = { manoD: manoCon(cris, 'D', 'palma', [cx - 0.08, 2.30, 1.30], [0.80, 0.10, 0.50], [-0.10, 0.95, 0.30], [-0.8, -0.9, 0]) }; const c1 = { ...c0, ...ab, cabeza: [0.10, 0, 0], cara: cara('sereno', { mira: [0, 0.10] }) }; const c2 = { ...c1, cabeza: [0.26, -0.12, 0], cara: cara('sereno', { mira: [-0.05, -0.30] }) };
      cris.posar(viva(secuencia(cris, t, c0, [[T - 0.05, 0.42, c1, { arco: 0.10 }], [F - 0.16, 0.30, c2]]), t, { cuanto: 0.4, ojos: [6.62] }));
      const m = cris.brazos[0].mano; sujetar(cris, 'D', uno, 'palma'); uno.position.copy(m.interior.localToWorld(V3(0.004, -0.040, 0.078))); const u = lim((F - t) / 0.95); uno.position.y += 2.4 * u; uno.position.x += 0.22 * Math.sin(u * 8) * u; uno.position.z += 0.15 * u; uno.rotation.x += 5 * u; uno.rotation.z += 4 * u; uno.visible = u < 1;
      ped.children.forEach((o) => { if (o.isSprite) o.material.opacity = 0.45 + 0.25 * pulso(t, w('Cristiano', 2), 0.7); });
      const g = curva((t - T + 0.05) / 0.62); entreTomas(camara, toma({ zs: 0.5, alto: 4.0, techo: 150, suelo: 820, y: 1.7 }), [[cx + 0.28, 2.80, 5.1], [cx + 0.12, 2.66, 0.5], 34, 75], g);
    } },
  ],
});
