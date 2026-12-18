// Beat 13 — «PASO 2: PREGUNTA» · Acto 5 · Plantilla F (llamada entrante + globo gigante >= 520 px · tarjeta quieta >= 3 s).
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, lim,
} from '../utileria/bancos.js';
import {
  crearPantallaLlamada, crearGloboGigante, crearParticulas,
} from '../utileria/componentesBanco.js';

export const beat13 = armarBeat(13, {
  fxImpacto: false,
  sacudidaFuerte: false,
  camara(t, { tBomba }) {
    return {
      zoom: [1.0, 1.03],
      punch: [{ t: tBomba, amp: 0.06 }],
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 13, acento: C.azul });
    const medioChispas = crearParticulas(capas.medio, { n: 5, semilla: 131, tipo: 'destello', color: C.oroRealce });
    const llamada = crearPantallaLlamada(capas.heroe, {
      numero: 'BANCO / OFERTA',
      subtitulo: 'LLAMADA COMERCIAL',
      colorCabecera: C.azul,
      chipTexto: 'PREGUNTA',
    });
    const globo = crearGloboGigante(capas.heroe);
    const particulas = crearParticulas(capas.frente, { n: 7, semilla: 135, tipo: 'destello', color: C.azul });
    const anillo = crearAnillo(capas.frente, { color: C.azul, grosor: 9 });
    return { fondo, medioChispas, llamada, globo, particulas, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    const tLlamen = palabra('llamen', 0, 1.48);
    const tOblig = palabra('obligacion', 0, 5.74);

    o.medioChispas.actualizar(t, { xMin: 80, xMax: 640, yMin: 360, alto: 430, vel: 55, op: 0.42 });
    o.particulas.actualizar(t, { xMin: 70, xMax: 650, yMin: 350, alto: 460, vel: 115, op: 0.78 });

    const qLlamada = tramo(t, 0.0, Math.min(tLlamen + 0.15, 0.8), ease.back);
    const qGlobo = tramo(t, tBomba - 0.15, tBomba + 0.25, ease.back);
    const qChip = tramo(t, tOblig - 0.40, tOblig + 0.15, ease.back);
    const qGuarda = tramo(t, tBomba + 0.25, tBomba + 0.70, ease.back);

    o.llamada.actualizar({ qChip: qGlobo, qInterrog: qGlobo, t });
    o.llamada.poner({
      x: 360 + o.llamada.vibrar(t, t < tBomba + 0.5 ? 2.5 : 0),
      y: 478,
      s: 0.56 * lim(0.84 + 0.16 * qLlamada),
      op: 1,
    });

    // Globo gigante (>= 520 px de ancho) quieto >= 3 s en Fase C con pulso sutil
    o.globo.actualizar({ qGlobo, qChip, qGuarda, t });
    o.globo.poner({
      x: 360,
      y: 728,
      s: 0.94,
      op: 1,
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 670, r0: 55, r1: 255, dur: 0.44, col: C.azul });
  },
});
