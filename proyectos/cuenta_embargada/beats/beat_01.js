// Beat 01 — «CUENTA EMBARGADA» · Acto 1 · Plantilla B (tarjeta $1.200 -> mazo -> cadena + candado en "congelar").
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, mezcla, lim,
} from '../utileria/embargo.js';
import {
  crearTarjetaBanco, crearMazo, crearSello, crearBocadilloNota, crearParticulas,
} from '../utileria/componentesEmbargo.js';

export const beat01 = armarBeat(1, {
  fxImpacto: true,
  sacudidaFuerte: true,
  camara(_t, { tBomba }) {
    return {
      punch: [{ t: tBomba, amp: 0.09 }],
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 1, acento: C.rojo });
    const medioChispas = crearParticulas(capas.medio, { n: 5, semilla: 11, tipo: 'destello', color: C.oroRealce });
    const mazo = crearMazo(capas.frente);
    const hojaDeuda = crearSello(capas.frente, { texto: 'DEUDA · EJEMPLO', color: C.ambar, colorTexto: C.tinta });
    const tarjeta = crearTarjetaBanco(capas.heroe, { saldoInicial: '$1.200', colorCabecera: C.azul });
    const chipNadie = crearBocadilloNota(capas.frente, {
      texto: 'SIN AVISO',
      fondo: C.rojo,
      color: C.blanco,
      ancho: 220,
      campana: true,
    });
    const chipDia = crearBocadilloNota(capas.frente, {
      texto: 'ESE DÍA',
      fondo: C.ambar,
      color: C.tinta,
      ancho: 190,
    });
    const particulas = crearParticulas(capas.frente, { n: 6, semilla: 15, tipo: 'moneda' });
    const anillo = crearAnillo(capas.frente, { color: C.rojo, grosor: 9 });
    const anilloMazo = crearAnillo(capas.frente, { color: C.oro, grosor: 7 });
    return { fondo, medioChispas, mazo, hojaDeuda, tarjeta, chipNadie, chipDia, particulas, anillo, anilloMazo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    const tJuicio = palabra('juicio', 0, 0.90);
    const tDeuda = palabra('deuda', 0, 1.56);
    const tNadie = palabra('nadie', 0, 4.58);
    const tDia = palabra('dia', 0, 5.44);

    o.medioChispas.actualizar(t, { xMin: 80, xMax: 640, yMin: 360, alto: 430, vel: 55, op: 0.42 });
    o.particulas.actualizar(t, { xMin: 70, xMax: 650, yMin: 350, alto: 460, vel: t >= tBomba ? 150 : 90, op: 0.84 });

    const qJuicio = tramo(t, tJuicio - 0.15, tJuicio + 0.25, ease.back);
    const qGolpe = tramo(t, tJuicio - 0.02, tJuicio + 0.34, ease.out);
    const qDeuda = tramo(t, tDeuda - 0.10, tDeuda + 0.28, ease.back);
    const qCadena = tramo(t, tBomba - 0.10, tBomba + 0.28, ease.out);
    const qCandado = tramo(t, tBomba + 0.04, tBomba + 0.36, ease.back);
    const qNadie = tramo(t, tNadie - 0.10, tNadie + 0.24, ease.back);
    const qDia = tramo(t, tDia - 0.10, tDia + 0.24, ease.back);

    // Fotograma 0 legible a 120 px: tarjeta gigante $1.200 visible desde t=0
    o.tarjeta.actualizar({
      qCadena,
      qSello: 0,
      qCandado,
      t,
    });
    o.tarjeta.poner({
      x: 360,
      y: 584 + Math.sin(t * 2.0) * 3.5,
      s: 0.96 * (1 + 0.03 * Math.sin(qCadena * Math.PI)),
      r: mezcla(0, -1.5, qCadena) + Math.sin(t * 1.4) * 0.6,
      op: 1,
    });

    // Mazo cae en "juicio" arriba a la izquierda sin tapar tarjeta ni bomba
    o.mazo.actualizar({ qGolpe, t });
    o.mazo.poner({
      x: 122,
      y: 406 + Math.sin(t * 2.2) * 3,
      s: 0.66 * qJuicio,
      r: -6,
      op: qJuicio,
    });

    // Hoja DEUDA · EJEMPLO entra en "deuda" arriba a la derecha
    o.hojaDeuda.poner({
      x: mezcla(670, 526, qDeuda),
      y: 402 + Math.cos(t * 2.1) * 3,
      s: 0.84 * qDeuda,
      r: 4,
      op: qDeuda * lim(1 - qDia * 0.25),
    });

    // Chips SIN AVISO y ESE DÍA abajo sin tocar tarjeta ni subtítulos
    o.chipNadie.poner({
      x: 204,
      y: 774 + Math.sin(t * 3.0) * 3,
      s: 0.92 * qNadie,
      r: -2.0,
      op: qNadie,
    });
    o.chipDia.poner({
      x: 514,
      y: 774 + Math.cos(t * 3.0) * 3,
      s: 0.92 * qDia,
      r: 2.0,
      op: qDia,
    });

    o.anilloMazo.poner(t, tJuicio + 0.12, { x: 122, y: 410, r0: 28, r1: 135, dur: 0.36, col: C.oro });
    o.anillo.poner(t, tBomba, { x: 360, y: 584, r0: 70, r1: 270, dur: 0.44, col: C.rojo });
  },
});
