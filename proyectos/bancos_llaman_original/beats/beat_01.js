// Beat 01 — «CUANDO TE PAGAN» · Acto 1 · Plantilla A + corte a caricatura propia del meme.
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, mezcla, lim,
} from '../utileria/casa.js';
import {
  crearBannerNotificacion, crearCaricaturaMeme, crearMultitud, crearLluviaMonedas,
} from '../utileria/componentesBanco.js';

export const beat01 = armarBeat(1, {
  fxImpacto: true,
  sacudidaFuerte: true,
  camara(t, { palabra, tBomba, duracion }) {
    const tPagan = palabra('pagan', 0, 0.90);
    return {
      closeup: {
        tIni: tBomba - 0.06,
        tFin: duracion - 0.08,
        orig: [360, 565],
        zoom: 1.14,
        vuelta: true,
      },
      punch: [
        { t: tPagan, amp: 0.05 },
        { t: tBomba, amp: 0.09 },
      ],
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 1, acento: C.rojo });
    const multitud = crearMultitud(capas.medio, { n: 9, color: C.azul });
    const banner = crearBannerNotificacion(capas.heroe, {
      titulo: 'BANCO · DEPÓSITO RECIBIDO',
      monto: '+$1.200',
      subtitulo: 'EJEMPLO',
      acento: C.verde,
    });
    const meme = crearCaricaturaMeme(capas.heroe, {
      pie: 'AHORA TODOS SABEN QUE ESTÁS AQUÍ',
    });
    const monedas = crearLluviaMonedas(capas.frente, { n: 6, semilla: 11 });
    const anillo = crearAnillo(capas.frente, { color: C.rojo, grosor: 9 });
    return { fondo, multitud, banner, meme, monedas, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    const tPagan = palabra('pagan', 0, 0.90);
    const tToda = palabra('toda', 0, 1.72);

    o.monedas.actualizar(t, { xMin: 95, xMax: 625, yMin: 360, alto: 420, vel: t >= tBomba ? 150 : 95, op: 0.78 });

    // Fotograma 0 legible: banner grande al centro (ancho 600px >= 80% ancho)
    const qPagan = tramo(t, tPagan - 0.05, tPagan + 0.25, ease.out);
    const qCorte = tramo(t, tToda - 0.06, tToda + 0.16, ease.back);
    const qSabe = tramo(t, tBomba - 0.04, tBomba + 0.30, ease.back);

    const vib = t >= tPagan && t < tToda ? o.banner.vibrar(t, 6) : 0;
    o.banner.poner({
      x: 360 + vib,
      y: mezcla(550, 396, qCorte) + Math.sin(t * 2.2) * 3,
      s: mezcla(0.98, 0.48, qCorte),
      r: Math.sin(t * 1.8) * 1.1,
      op: lim(1 - qCorte * 0.92),
    });

    // Smash-cut a caricatura del meme + multitud girando
    o.meme.arder(t);
    o.meme.senalar(qSabe);
    o.meme.poner({
      x: 360,
      y: mezcla(660, 548, qCorte) + Math.sin(t * 2.6) * 3,
      s: mezcla(0.45, 0.86, qCorte) * (1 + 0.04 * Math.sin(Math.max(0, t - tBomba) * 12) * Math.exp(-Math.max(0, t - tBomba) * 3)),
      r: mezcla(4, -1.2, qSabe),
      op: qCorte,
    });

    o.multitud.girarHacia(qSabe);
    o.multitud.poner({
      x: 360,
      y: 774 + Math.cos(t * 2.0) * 3,
      s: 0.90,
      op: lim(qCorte * 0.95),
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 590, r0: 60, r1: 270, dur: 0.44, col: C.rojo });
  },
});
