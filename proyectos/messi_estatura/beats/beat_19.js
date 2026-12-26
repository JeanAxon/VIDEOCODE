// Beat 19 · «Durante diez años seguidos solo ellos dos ganaron el Balón de Oro. En el dos mil diecisiete iban empatados cinco a cinco.»
// ESTADO: animado. Cada disparo se vuelve un Balón de Oro y levanta el césped un escalón.
import { armarBeat } from '../utileria/montaje.js';
import { palabras, sube, gesto, curva } from '../utileria/animar.js';
import { estadio } from '../utileria/lugares2.js';
import { balon as pelota } from '../utileria/objetos2.js';
import { R_PELOTA } from '../utileria/objetos.js';
import { persona, entrar, cara, marcasDe } from '../utileria/escena.js';
import { cristiano } from '../utileria/cristiano.js';
import { delanteDe } from '../utileria/futbol.js';
import { lim, mez } from '../utileria/base3d.js';
import { secuencia, viva } from '../utileria/mover.js';
import { reubica } from '../utileria/carrera.js';
import { dePie, enAlto, encuadraAlto, luzGradas, balonDorado, torre, tierraCae, cintaLarga, listo, golpe, entreTomas, toma, PASO } from '../utileria/tanda5.js';

const w = palabras('beat_19');
const X = 1.10; const TIRO = w('años') + 0.02; const T1 = w('ellos') + 0.04;
const GOLPES = [w('Balón') + 0.10, w('Oro') + 0.22, w('dos', 2) + 0.14, w('mil') + 0.72]; // segundo a quinto disparo
/** Brazos en balanza: codo, antebrazo y mano en una sola línea, sin quebrar la muñeca. */
const balanza = (s, alto) => ({ loc: true, en: [s * 0.74, 0.62 + alto, 0.10], dedos: [s * 0.95, alto * 0.9, 0.15], palma: [0, -1, 0.1], codo: [s * 0.2, -1, -0.2], pose: 'abierta' });
/** Pelota que sale del pie y sube dorada. u: segundos desde el golpe. */
const vuela = (o, desde, hasta, u) => { const k = lim(u / 0.75); o.position.set(mez(desde[0], hasta[0], k), mez(desde[1], hasta[1], 1 - (1 - k) ** 1.7), mez(desde[2], hasta[2], k)); o.rotation.set(-u * 7, u * 3, 0); };

export const beat19 = armarBeat({
  id: 'beat_19', ambiente: 0.32,
  rotulos: [{ texto: '5 – 5 · 2017', de: w('cinco') - 0.04, y: 146, px: 92, color: '#ffd23f' }],
  construir(ctx, { grupo }) {
    const sets = { estadio: estadio({ hojas: [-5, 5, -5, 8] }) }; grupo.add(sets.estadio); const gradas = luzGradas(sets.estadio); const messi = persona('messi'); const cris = cristiano(); const b1 = pelota(); const b2 = pelota(); const o1 = balonDorado(); const o2 = balonDorado(); const [t1, t2] = [torre(5, 0), torre(5, 40)]; t1.position.x = -X; t2.position.x = X; const [c1, c2] = [tierraCae(46, 0), tierraCae(46, 30)]; c1.position.x = -X; c2.position.x = X;
    const H = 5 * PASO; const cinta = cintaLarga([[-X, H + 1.69 * 1.8 + 0.13, 0.05], [0, H + 1.765 * 1.8 + 0.13, 0.05], [X, H + 1.84 * 1.8 + 0.13, 0.05]], { plano: 'frente', ancho: 0.20 });
    return { sets, gradas, messi, cris, b1, b2, o1, o2, t1, t2, c1, c2, cinta, actores: [messi, cris, b1, b2, o1, o2, t1, t2, c1, c2, cinta], marcas: marcasDe([messi, cris]) };
  },
  planos: [
    { tipo: 'PG', en: 'Durante', montar(e, camara, t) {
      /* llega, se topa con él y las gradas se apagan; en «años» patean a la vez */
      const { messi, cris, b1, b2, o1, o2 } = e; const vuelo = t >= TIRO; entrar(e, 'estadio', [messi, cris, ...(vuelo ? [o1, o2] : [b1, b2])]); e.gradas(mez(1, 0.35, sube(t, 0.10, 0.40)));
      const uno = (p, s, x0, cabeza) => { const r = -s * 0.78; const x = s * 1.15; const f = { cabeza, cara: cara('valiente') }; const base = listo(p, x, 0.5, r, f); const antes = listo(p, x + s * x0, 0.35, r, f); const q = t < 0.48 ? reubica(p, antes, base, lim((t + 0.12) / 0.58), { primero: s > 0 ? 0 : 1 }) : secuencia(p, t, base, golpe(p, TIRO, [x, 0.5, r], { base, vuelve: 0.42, mas: { cabeza: [-0.25, s * -0.10, 0], cara: cara('valiente') } })); p.posar(viva(q, t, { fase: s, cuanto: 0.6 })); return r; };
      const r1 = uno(messi, -1, 0.55, [-0.06, 0.05, 0]); const r2 = uno(cris, 1, 0.20, [0.04, -0.05, 0]);
      [[b1, o1, -1.15, r1, -0.42, 4.9], [b2, o2, 1.15, r2, 0.42, 5.5]].forEach(([b, o, x, r, fx, fy]) => { const [a, z] = delanteDe(x, 0.5, r, 0.78, -0.10); b.position.set(a, R_PELOTA, z); b.rotation.set(0.5, r, 0.4); if (vuelo) vuela(o, [a, R_PELOTA + 0.15, z], [fx, fy, 1.5], t - TIRO); });
      entreTomas(camara, toma({ zs: 0.5, alto: 3.65, techo: 170, suelo: 815, y: 1.3 }), toma({ zs: 0.5, alto: 4.15, techo: 150, suelo: 815, y: 1.1 }), sube(t, TIRO - 0.15, 0.6));
    } },
    { tipo: 'PD', en: 'ellos', montar(e, camara, t) {
      const { messi, cris, t1, t2, c1, c2 } = e; e.gradas(0.35); const de = T1 + 0.05; entrar(e, 'estadio', [messi, cris, t1, t2, ...(t > de + 0.06 ? [c1] : []), ...(t > de + 0.20 ? [c2] : [])]);
      const uno = (p, to, c, x, s, d) => { const h = to.nivel(gesto(t, de + d, 0.44, 1.3)); const a = dePie(p, x, 0.1, -s * 0.35, 0.18); const b = { ...a, manoD: balanza(-1, -0.18), manoI: balanza(1, -0.18), inclina: 0.05 }; p.posar(viva(enAlto(secuencia(p, t, a, [[de + d, 0.26, b]]), h), t)); c.cae(lim((t - de - d) / 0.95), Math.max(0.05, h)); };
      uno(messi, t1, c1, -X, -1, 0); uno(cris, t2, c2, X, 1, 0.14);
      /* cámara baja y de lado, con los dos enteros: cabezas bajo y = 170 y pies sobre el subtítulo, también al subir */
      const k = curva((t - T1) / 0.95); encuadraAlto(camara, { x: 0.05, zs: 0.1, alto: mez(4.55, 4.4, k), techo: 150, suelo: 822, sobre: 0.7, lado: mez(-0.28, -0.20, k) });
    } },
    { tipo: 'PG', en: 'Balón', montar(e, camara, t) {
      /* cuatro disparos más, a la vez: un escalón cada uno. Al quinto se tambalean y recuperan el equilibrio */
      const { messi, cris, t1, t2, c1, c2, o1, o2 } = e; const ult = GOLPES.filter((T) => t >= T).at(-1); const vuelo = ult !== undefined && t - ult < 0.75; entrar(e, 'estadio', [messi, cris, t1, t2, ...(ult ? [c1, c2] : []), ...(vuelo ? [o1, o2] : [])]); e.gradas(0.35);
      const n = 1 + GOLPES.reduce((a, T) => a + gesto(t, T + 0.04, 0.32, 1.1), 0); const FIN = GOLPES[3] + 0.42;
      const uno = (p, to, s, o, c, alto) => { const h = to.nivel(n); const r = -s * 0.55; const x = s * (X + 0.08); const f = { cabeza: [-0.06, -s * 0.05, 0], cara: cara('valiente') }; const base = listo(p, x, -0.1, r, f); const g = GOLPES.flatMap((T) => golpe(p, T, [x, -0.1, r], { k: 0.9, base, vuelve: 0.14, mas: { cabeza: [-0.20, -s * 0.10, 0], cara: cara('valiente') } }));
        const cae = (l, a) => ({ ...base, lado: l, inclina: 0.06, manoD: balanza(-1, a), manoI: balanza(1, -a), cabeza: [0.08, 0, -l * 0.7], cara: cara('asombro') }); p.posar(viva(enAlto(secuencia(p, t, base, [...g, [FIN, 0.24, cae(s * -0.15, 0.20)], [FIN + 0.26, 0.30, cae(s * 0.10, -0.18)], [FIN + 0.60, 0.30, base]]), h), t, { cuanto: 0.6 }));
        if (vuelo) vuela(o, [s * 0.62, h + 0.7, 0.7], [s * 0.42, h + alto, 1.3], t - ult); if (ult) c.cae(lim((t - ult) / 0.9), h); };
      uno(messi, t1, -1, o1, c1, 4.2); uno(cris, t2, 1, o2, c2, 4.8);
      const k = curva((t - 2.95) / 2.6); const giro = 0.24 * curva((t - 4.1) / 1.2) * (1 - 0.6 * curva((t - 5.6) / 0.7)); encuadraAlto(camara, { zs: 0.5, alto: mez(4.55, 6.15, k), techo: 140, suelo: 832, sobre: mez(1.5, 3.0, k), lado: giro });
    } },
    { tipo: 'PM', en: 'cinco', montar(e, camara, t) {
      /* mismo nivel; la cinta cruza de cabeza a cabeza y los dos se miran */
      const { messi, cris, t1, t2, cinta } = e; const T = w('cinco') + 0.02; entrar(e, 'estadio', [messi, cris, t1, t2, cinta]); e.gradas(0.35); const h = t1.nivel(5); t2.nivel(5); cinta.hasta(Math.max(0.02, curva((t - T) / 0.46)));
      const m0 = enAlto(dePie(messi, -X, 0, 0.12, 0.14, { cara: cara('sereno') }), h); const c0 = enAlto(dePie(cris, X, 0, -0.12, 0.14, { cara: cara('sereno') }), h); const V = w('cinco', 2);
      messi.posar(viva(secuencia(messi, t, m0, [[V - 0.02, 0.30, { ...m0, cabeza: [-0.08, 0.60, 0], cara: cara('sereno', { boca: 0.35, mira: [0.15, 0.10] }) }]]), t, { cuanto: 0.4 })); cris.posar(viva(secuencia(cris, t, c0, [[V + 0.08, 0.30, { ...c0, cabeza: [0.08, -0.60, 0], cara: cara('sereno', { boca: 0.35, mira: [-0.15, -0.05] }) }]]), t, { fase: 2, cuanto: 0.4 }));
      encuadraAlto(camara, { h: 5 * PASO, zs: 0.2, alto: 3.75, techo: 262, suelo: 735, sobre: 1.75 });
    } },
  ],
});
