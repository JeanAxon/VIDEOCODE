// Beat 03 — «SE LLAMA EMBARGO» · Acto 1 · Plantilla A (tarjeta + sello gigante EMBARGO + orden judicial + mazo).
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, mezcla, lim,
} from '../utileria/embargo.js';
import {
  crearTarjetaBanco, crearOrdenJudicial, crearMazo, crearBocadilloNota, crearParticulas,
} from '../utileria/componentesEmbargo.js';

export const beat03 = armarBeat(3, {
  fxImpacto: true,
  sacudidaFuerte: false,
  camara(_t, { tBomba, duracion }) {
    return {
      closeup: {
        tIni: tBomba - 0.10,
        tFin: duracion - 0.25,
        orig: [360, 585],
        zoom: 1.11,
        vuelta: true,
      },
      punch: [{ t: tBomba, amp: 0.08 }],
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 3, acento: C.rojo });
    const medioChispas = crearParticulas(capas.medio, { n: 5, semilla: 31, tipo: 'destello', color: C.oroRealce });
    const chipError = crearBocadilloNota(capas.frente, {
      texto: '¿ERROR?',
      fondo: C.azul,
      color: C.blanco,
      ancho: 200,
      tachado: true,
    });
    const mazo = crearMazo(capas.frente);
    const tarjeta = crearTarjetaBanco(capas.heroe, { saldoInicial: '$1.200', colorCabecera: C.azul });
    const orden = crearOrdenJudicial(capas.heroe, { titulo: 'ORDEN JUDICIAL', selloTexto: 'JUEZ' });
    const chipObedece = crearBocadilloNota(capas.frente, {
      texto: 'EL BANCO OBEDECE',
      fondo: C.azul,
      color: C.blanco,
      ancho: 280,
    });
    const particulas = crearParticulas(capas.frente, { n: 6, semilla: 35, tipo: 'destello', color: C.rojo });
    const anillo = crearAnillo(capas.frente, { color: C.rojo, grosor: 9 });
    return { fondo, medioChispas, chipError, mazo, tarjeta, orden, chipObedece, particulas, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    const tError = palabra('error', 0, 0.66);
    const tOrden = palabra('orden', 0, 3.94);
    const tJuez = palabra('juez', 0, 4.56);
    const tOblig = palabra('obligado', 0, 5.70);

    o.medioChispas.actualizar(t, { xMin: 80, xMax: 640, yMin: 360, alto: 430, vel: 55, op: 0.42 });
    o.particulas.actualizar(t, { xMin: 70, xMax: 650, yMin: 350, alto: 460, vel: t >= tBomba ? 140 : 85, op: 0.80 });

    const qErr = tramo(t, tError - 0.15, tError + 0.22, ease.back);
    const qSello = tramo(t, tBomba - 0.10, tBomba + 0.26, ease.back);
    const qOrden = tramo(t, tOrden - 0.12, tOrden + 0.30, ease.back);
    const qJuez = tramo(t, tJuez - 0.08, tJuez + 0.30, ease.out);
    const qOblig = tramo(t, tOblig - 0.10, tOblig + 0.26, ease.back);

    o.chipError.poner({
      x: 168,
      y: 396 + Math.sin(t * 2.2) * 3,
      s: 0.90 * qErr,
      r: -4,
      op: qErr * lim(1 - qSello * 0.9),
    });

    // Tarjeta gigante + sello EMBARGO en "embargo"
    o.tarjeta.actualizar({ qCadena: 1, qCandado: 1, qSello, t });
    o.tarjeta.poner({
      x: mezcla(360, 248, qOrden),
      y: mezcla(596, 566, qOrden) + Math.sin(t * 2.0) * 3,
      s: mezcla(0.98, 0.76, qOrden),
      r: -2.5,
      op: 1,
    });

    // Orden judicial entra en "orden" desde arriba derecha sin tapar la tarjeta
    o.orden.actualizar({ qSello: qJuez, qCopia: 0, qResaltar: qOblig });
    o.orden.poner({
      x: 538,
      y: mezcla(360, 618, qOrden) + Math.cos(t * 2.1) * 3,
      s: 0.56 * qOrden,
      r: 4,
      op: qOrden,
    });

    // Mazo apoya en "juez" abajo izquierda despejado
    o.mazo.actualizar({ qGolpe: qJuez, t });
    o.mazo.poner({
      x: 136,
      y: 742,
      s: 0.54 * qJuez,
      r: -4,
      op: qJuez,
    });

    // Chip EL BANCO OBEDECE en "obligado"
    o.chipObedece.poner({
      x: 492,
      y: 396 + Math.sin(t * 2.4) * 2.5,
      s: 0.92 * qOblig,
      r: 2,
      op: qOblig,
    });

    o.anillo.poner(t, tBomba, { x: 350, y: 575, r0: 65, r1: 275, dur: 0.44, col: C.rojo });
  },
});
