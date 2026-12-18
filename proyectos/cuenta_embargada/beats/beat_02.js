// Beat 02 — «FONDOS NO DISPONIBLES» · Acto 1 · Plantilla F (terminal de cobro + banner +$1.200 SUELDO + sello).
import {
  armarBeat, C, objeto, FUENTE, poblarFondoPapel, crearAnillo,
  ease, tramo, mezcla, lim,
} from '../utileria/embargo.js';
import {
  crearTerminalPago, crearBannerNotificacion, crearSello, crearParticulas,
} from '../utileria/componentesEmbargo.js';

function crearMiniCalendarioLunes(padre) {
  const html = `<svg width="210" height="84" viewBox="0 0 210 84" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="6" y="8" width="198" height="68" rx="16" fill="${C.papel}" stroke="${C.tinta}" stroke-width="5"/>
    <rect x="6" y="8" width="198" height="26" rx="12" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="5"/>
    <text x="105" y="27" text-anchor="middle" font-weight="900" font-size="16" fill="${C.blanco}">LUNES</text>
    <text x="105" y="61" text-anchor="middle" font-weight="900" font-size="22" fill="${C.tinta}">EN EL SÚPER</text>
  </svg>`;
  return objeto(padre, html, 210, 84, { sombra: 5 });
}

export const beat02 = armarBeat(2, {
  fxImpacto: false,
  sacudidaFuerte: false,
  camara(_t, { palabra, duracion }) {
    const tFondos = palabra('fondos', 0, 2.64);
    return {
      closeup: {
        tIni: tFondos - 0.12,
        tFin: duracion - 0.25,
        orig: [360, 565],
        zoom: 1.09,
        vuelta: true,
      },
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 2, acento: C.ambar });
    const medioChispas = crearParticulas(capas.medio, { n: 5, semilla: 21, tipo: 'destello', color: C.oroRealce });
    const chipLunes = crearMiniCalendarioLunes(capas.medio);
    const terminal = crearTerminalPago(capas.heroe);
    const banner = crearBannerNotificacion(capas.heroe, {
      titulo: 'TU BANCO · DEPÓSITO',
      monto: '+$1.200',
      etiqueta: 'SUELDO',
      subtitulo: 'EJEMPLO',
      acento: C.verde,
    });
    const selloNo = crearSello(capas.frente, { texto: 'NO TOCAR', color: C.rojo, colorTexto: C.blanco });
    const particulas = crearParticulas(capas.frente, { n: 6, semilla: 25, tipo: 'x', color: C.rojo });
    const anillo = crearAnillo(capas.frente, { color: C.ambar, grosor: 9 });
    return { fondo, medioChispas, chipLunes, terminal, banner, selloNo, particulas, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    const tLunes = palabra('lunes', 0, 0.28);
    const tPagas = palabra('pagas', 0, 0.62);
    const tFondos = palabra('fondos', 0, 2.64);
    const tSueldo = palabra('sueldo', 0, 4.44);
    const tTocarlo = palabra('tocarlo', 0, 5.94);

    o.medioChispas.actualizar(t, { xMin: 80, xMax: 640, yMin: 360, alto: 430, vel: 55, op: 0.42 });
    o.particulas.actualizar(t, { xMin: 70, xMax: 650, yMin: 350, alto: 460, vel: t >= tBomba ? 135 : 80, op: 0.72 });

    const qLunes = tramo(t, tLunes - 0.10, tLunes + 0.22, ease.back);
    const qInsertar = tramo(t, tPagas - 0.08, tPagas + 0.40, ease.out);
    const qRechazo = tramo(t, tFondos - 0.08, tBomba + 0.16, ease.out);
    const qSueldo = tramo(t, tSueldo - 0.12, tSueldo + 0.28, ease.back);
    const qTocarlo = tramo(t, tTocarlo - 0.10, tTocarlo + 0.24, ease.back);

    o.chipLunes.poner({
      x: mezcla(138, 126, qRechazo),
      y: 422 + Math.sin(t * 2.2) * 3,
      s: 0.84 * qLunes,
      r: -3,
      op: qLunes * lim(1 - qSueldo * 0.95),
    });

    // Terminal: centro grande, se recorre suavemente abajo cuando entra el banner de sueldo arriba
    o.terminal.actualizar({ qInsertar, qRechazo, t });
    o.terminal.poner({
      x: mezcla(402, 360, lim(qRechazo + qSueldo)) + (t >= tFondos && t < tSueldo ? Math.sin(t * 36) * 3.5 : 0),
      y: mezcla(604, 688, qSueldo) + Math.sin(t * 1.9) * 2.5,
      s: mezcla(0.86, 0.60, qSueldo),
      op: 1,
    });

    // Banner sueldo encima del terminal sin chocar con bomba ni terminal
    o.banner.poner({
      x: 360,
      y: mezcla(390, 444, qSueldo) + Math.sin(t * 2.4) * 3,
      s: 0.72 * qSueldo,
      op: qSueldo,
    });

    // Sello rojo NO TOCAR cae encima del banner en "tocarlo"
    o.selloNo.poner({
      x: 360,
      y: 446,
      s: mezcla(1.4, 0.92, qTocarlo) * (1 + 0.03 * Math.sin(t * 5)),
      r: -6,
      op: qTocarlo,
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 550, r0: 55, r1: 250, dur: 0.42, col: C.ambar });
  },
});
