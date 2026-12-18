// Beat 08 — «TRAMPA 3: UN SOLO LÍMITE» · Acto 2 (Cheques + Ahorros + CD se suman en 1 tanque que rebosa $250K).
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, mezcla, lim,
} from '../utileria/quiebraV2.js';
import {
  crearTarjetaDato, crearTanqueTope, crearParticulasAlerta,
} from '../utileria/componentesUsa.js';

export const beat08 = armarBeat(8, {
  fxImpacto: true,
  camara(t, { palabra, tBomba, duracion }) {
    const tLim = palabra('limite', 0, 8.68);
    const closeup = t < tBomba - 0.16
      ? { tIni: palabra('cheques', 0, 1.86), tFin: tBomba - 0.20, orig: [360, 445], zoom: 1.11, vuelta: true }
      : { tIni: tBomba, tFin: duracion - 0.26, orig: [360, 585], zoom: 1.16, vuelta: true };
    return {
      closeup,
      punch: [
        { t: tBomba, amp: 0.08 },
        { t: tLim, amp: 0.07 },
      ],
    };
  },
  construir(esc) {
    const { capas } = esc;
    const decor = poblarFondoPapel(capas, { semilla: 108, acento: C.ambar });
    const lluvia = crearParticulasAlerta(capas.medio, { n: 6, semilla: 81 });
    const c1 = crearTarjetaDato(capas.heroe, { titulo: 'CHEQUES', valor: '$120K', color: C.azul, ancho: 192, alto: 118 });
    const c2 = crearTarjetaDato(capas.heroe, { titulo: 'AHORROS', valor: '$110K', color: C.verde, ancho: 192, alto: 118 });
    const c3 = crearTarjetaDato(capas.heroe, { titulo: 'CERTIF. CD', valor: '$90K', color: C.violeta, ancho: 192, alto: 118 });
    const tanque = crearTanqueTope(capas.heroe);
    const anillo = crearAnillo(capas.frente, { color: C.rojo, grosor: 8 });
    return { decor, lluvia, c1, c2, c3, tanque, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    const tCheq = palabra('cheques', 0, 1.86);
    const tAho = palabra('ahorros', 0, 2.46);
    const tCert = palabra('certificados', 0, 3.00);
    const tFdic = palabra('fdic', 0, 5.90);

    o.decor.actualizar(t);
    o.lluvia.actualizar(t, { xMin: 110, xMax: 610, yMin: 360, alto: 400, vel: 110, op: 0.55 });

    const q1 = tramo(t, tCheq - 0.14, tCheq + 0.30, ease.back);
    const q2 = tramo(t, tAho - 0.14, tAho + 0.30, ease.back);
    const q3 = tramo(t, tCert - 0.14, tCert + 0.30, ease.back);
    const qSuma = tramo(t, tFdic - 0.15, tBomba + 0.60, ease.inOut);
    const qRebosa = tramo(t, tBomba + 0.10, tBomba + 1.45, ease.out);

    // 3 cuentas entran arriba y convergen compactas sobre el tanque en "FDIC suma"
    o.c1.poner({
      x: mezcla(156, 212, qSuma),
      y: mezcla(430, 408, qSuma) + Math.sin(t * 2.4) * 3,
      s: mezcla(0.94, 0.64, qSuma) * lim(q1),
      r: -3,
      op: lim(q1 * 1.4),
    });
    o.c2.poner({
      x: 360,
      y: mezcla(430, 404, qSuma) + Math.cos(t * 2.5) * 3,
      s: mezcla(0.94, 0.64, qSuma) * lim(q2),
      r: 0,
      op: lim(q2 * 1.4),
    });
    o.c3.poner({
      x: mezcla(564, 508, qSuma),
      y: mezcla(430, 408, qSuma) + Math.sin(t * 2.3 + 1) * 3,
      s: mezcla(0.94, 0.64, qSuma) * lim(q3),
      r: 3,
      op: lim(q3 * 1.4),
    });

    // Tanque sube de $120K -> $230K -> $320K (rebosa la línea roja $250K, despejado bajo las tarjetas)
    const nivel = 0.25 * lim(q1) + 0.32 * lim(q2) + 0.30 * lim(q3) + 0.45 * lim(qRebosa);
    const miles = Math.round(mezcla(0, 320, lim(nivel / 1.32)));
    o.tanque.ponerNivel(nivel, `$${miles}K`);
    o.tanque.poner({
      x: 360,
      y: 662 + Math.sin(t * 2.2) * 3,
      s: 0.72 + 0.16 * lim(q1),
      r: qRebosa > 0.4 ? Math.sin(t * 16) * 1.2 : 0,
      op: 1,
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 590, r0: 36, r1: 220, dur: 0.45 });
  },
});
