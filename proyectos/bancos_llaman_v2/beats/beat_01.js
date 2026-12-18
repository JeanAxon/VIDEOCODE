// Beat 01 — «TE CAE EL SUELDO» · Acto 1 · Plantilla B (banner depósito -> corte seco a llamada entrante).
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, mezcla, lim,
} from '../utileria/bancos.js';
import {
  crearBannerNotificacion, crearPantallaLlamada, crearParticulas,
} from '../utileria/componentesBanco.js';

export const beat01 = armarBeat(1, {
  fxImpacto: true,
  sacudidaFuerte: true,
  camara(t, { palabra, tBomba, duracion }) {
    const tSueldo = palabra('sueldo', 0, 0.88);
    return {
      closeup: {
        tIni: tBomba - 0.05,
        tFin: duracion - 0.08,
        orig: [360, 565],
        zoom: 1.12,
        vuelta: true,
      },
      punch: [
        { t: tSueldo, amp: 0.05 },
        { t: tBomba, amp: 0.09 },
      ],
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 1, acento: C.ambar });
    const banner = crearBannerNotificacion(capas.heroe, {
      titulo: 'BANCO · DEPÓSITO RECIBIDO',
      monto: '+$1.200',
      subtitulo: 'EJEMPLO',
      acento: C.verde,
    });
    const llamada = crearPantallaLlamada(capas.heroe, {
      numero: 'NÚMERO DESCONOCIDO',
      subtitulo: 'OFERTA DE CRÉDITO',
      colorCabecera: C.ambar,
      chipTexto: 'MISMO DÍA',
    });
    const particulas = crearParticulas(capas.frente, { n: 6, semilla: 11, tipo: 'moneda' });
    const anillo = crearAnillo(capas.frente, { color: C.ambar, grosor: 9 });
    return { fondo, banner, llamada, particulas, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    const tSueldo = palabra('sueldo', 0, 0.88);
    const tNadie = palabra('nadie', 0, 4.88);
    const tNumero = palabra('numero', 0, 6.68);

    // Partículas continuas hasta el final
    o.particulas.actualizar(t, { xMin: 80, xMax: 640, yMin: 350, alto: 450, vel: t >= tBomba ? 140 : 90, op: 0.8 });

    // Fotograma 0 legible a 120 px: banner +$1.200 SUELDO arriba/centro
    const qSueldo = tramo(t, tSueldo - 0.05, tSueldo + 0.28, ease.back);
    const qCorte = tramo(t, tBomba - 0.06, tBomba + 0.14, ease.out);
    const qNadie = tramo(t, tNadie - 0.04, tNadie + 0.25, ease.back);
    const qNum = tramo(t, tNumero - 0.04, tNumero + 0.25, ease.out);

    const vibBanner = t >= tSueldo && t < tBomba ? o.banner.vibrar(t, 4) : 0;
    o.banner.poner({
      x: 360 + vibBanner,
      y: mezcla(535, 392, qCorte) + Math.sin(t * 2.1) * 3,
      s: mezcla(0.96, 0.56, qCorte) * (1 + 0.05 * Math.sin(qSueldo * Math.PI)),
      r: Math.sin(t * 1.6) * 0.9,
      op: lim(1 - qCorte * 0.94),
    });

    // Corte seco a llamada entrante vibrando + chip MISMO DÍA + ? violeta pulsando
    const vibLlamada = t >= tBomba ? o.llamada.vibrar(t, 5.5) : 0;
    o.llamada.actualizar({
      qChip: qCorte,
      qInterrog: lim(qNadie * (0.75 + 0.25 * qNum)),
      t,
    });
    o.llamada.poner({
      x: 360 + vibLlamada,
      y: mezcla(640, 578, qCorte) + Math.sin(t * 2.4) * 3,
      s: mezcla(0.55, 0.98, qCorte),
      r: Math.sin(t * 16) * (t >= tBomba ? 1.4 : 0),
      op: qCorte,
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 575, r0: 60, r1: 270, dur: 0.44, col: C.ambar });
  },
});
