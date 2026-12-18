// beat_16 — «LA PRUEBA DE LOS 4 FILTROS» · Estándar v4 Papel 2D Cinético.
// Guion: "Entonces, ¿cómo saber si te conviene comprar como Luis o rentar como Ana? Si cumples estos cuatro filtros, comprar tiene sentido; si fallas alguno, mejor renta."
import {
  armarBeat, C, poblarFondoPapel, crearAnillo, ease, tramo, mezcla, lim,
} from '../utileria/casa.js';
import {
  crearPersonajeTarjeta, crearBalanzaCasa, crearListaFiltros, crearInsigniaCinta,
} from '../utileria/componentesCasa.js';

export const beat16 = armarBeat(16, {
  fxImpacto: true,
  camara(t, { palabra, tBomba, duracion }) {
    const tSentido = palabra('sentido', 0, duracion * 0.72);
    return {
      punch: [
        { t: tBomba, amp: 0.075 },
        { t: tSentido, amp: 0.06 },
      ],
      closeup: {
        tIni: Math.max(0.4, tBomba - 0.10),
        tFin: Math.min(duracion - 0.25, tSentido + 0.9),
        orig: [360, 565],
        zoom: 1.14,
        vuelta: true,
      },
    };
  },
  construir({ capas }) {
    const decorado = poblarFondoPapel(capas, { semilla: 16, acento: C.azul });

    // Capa medio: balanza comparativa LUIS vs ANA
    const balanza = crearBalanzaCasa(capas.medio, {
      izqTexto: 'LUIS',
      derTexto: 'ANA',
      colorIzq: C.azul,
      colorDer: C.verde,
    });

    // Capa héroe: tarjetas de Luis y Ana + lista de los 4 filtros
    const luis = crearPersonajeTarjeta(capas.heroe, {
      nombre: 'LUIS',
      rol: 'COMPRA',
      color: C.azul,
      esMujer: false,
    });
    const ana = crearPersonajeTarjeta(capas.heroe, {
      nombre: 'ANA',
      rol: 'RENTA',
      color: C.verde,
      esMujer: true,
    });
    const lista = crearListaFiltros(capas.heroe, {
      titulo: '4 FILTROS CLAVE',
      items: [
        '1. ENTRADA 20% + 5%',
        '2. MÍNIMO 7 AÑOS',
        '3. COSTO TOTAL REAL',
        '4. MÁX. 30% INGRESO',
      ],
    });

    // Capa frente: insignia 4/4 = COMPRA, insignia alternativa RENTA y anillo
    const selloCompra = crearInsigniaCinta(capas.frente, {
      texto: '4/4 = COMPRA',
      color: C.verde,
      colorTexto: C.blanco,
    });
    const selloRenta = crearInsigniaCinta(capas.frente, {
      texto: 'MEJOR RENTA',
      color: C.azul,
      colorTexto: C.blanco,
    });
    const anillo = crearAnillo(capas.frente, { color: C.azul, grosor: 8 });

    return {
      decorado, balanza, luis, ana, lista, selloCompra, selloRenta, anillo,
    };
  },
  render(o, t, { palabra, tBomba, duracion }) {
    o.decorado.actualizar(t);

    const tLuis = palabra('luis', 0, duracion * 0.22);
    const tAna = palabra('ana', 0, duracion * 0.34);
    const tSentido = palabra('sentido', 0, duracion * 0.68);
    const tFallas = palabra('fallas', 0, duracion * 0.80);

    const qLuis = tramo(t, Math.max(0.05, tLuis - 0.30), tLuis + 0.16, ease.back);
    const qAna = tramo(t, Math.max(0.18, tAna - 0.30), tAna + 0.16, ease.back);
    const qReplegar = tramo(t, tBomba - 0.24, tBomba + 0.14, ease.inOut);
    const qLista = tramo(t, tBomba - 0.18, tBomba + 0.24, ease.back);
    const qCompra = tramo(t, tSentido - 0.12, tSentido + 0.22, ease.back);
    const qRenta = tramo(t, tFallas - 0.08, tFallas + 0.24, ease.back);

    // Sub-momento 1: Luis (izq) y Ana (der) + balanza oscilando entre ambos
    const inclina = mezcla(-11, 11, tramo(t, tAna - 0.15, tAna + 0.35, ease.inOut)) + Math.sin(t * 2.4) * 2.2;
    o.balanza.inclinar(inclina);
    o.balanza.poner({
      x: 360,
      y: mezcla(680, 745, qReplegar) + Math.sin(t * 1.8) * 3,
      s: mezcla(0.84, 0.56, qReplegar) * mezcla(0.82, 1, qLuis),
      op: lim(qLuis * (1 - 0.82 * qReplegar)),
    });

    o.luis.poner({
      x: mezcla(210, 126, qReplegar),
      y: mezcla(498, 430, qReplegar) + Math.sin(t * 2.2) * 4,
      s: mezcla(0.92, 0.44, qReplegar) * mezcla(0.75, 1, qLuis),
      r: mezcla(-3, -8, qReplegar) + Math.sin(t * 1.6) * 1.2,
      op: lim(qLuis * (1 - 0.78 * qReplegar)),
    });

    o.ana.poner({
      x: mezcla(510, 594, qReplegar),
      y: mezcla(498, 430, qReplegar) + Math.cos(t * 2.2) * 4,
      s: mezcla(0.92, 0.44, qReplegar) * mezcla(0.75, 1, qAna),
      r: mezcla(3, 8, qReplegar) + Math.cos(t * 1.6) * 1.2,
      op: lim(qAna * (1 - 0.78 * qReplegar)),
    });

    // Sub-momento 2: entra la lista de los 4 filtros y marca los checks uno por uno
    for (let i = 0; i < 4; i += 1) {
      const tMarca = tBomba - 0.04 + i * 0.24;
      o.lista.marcar(i, t >= tMarca, C.verde);
    }
    o.lista.poner({
      x: 360 + Math.sin(t * 1.6) * 3,
      y: mezcla(630, 548, qLista) + Math.cos(t * 2.0) * 3.5,
      s: mezcla(0.74, 0.94, qLista),
      r: mezcla(-2.5, 0, qLista) + Math.sin(t * 1.5) * 0.8,
      op: qLista,
    });

    // Sub-momento 3 y 4: insignias 4/4 = COMPRA y FALLA = RENTA en zona segura inferior
    const pulsoC = 1 + 0.04 * Math.sin((t - tSentido) * 5.2);
    o.selloCompra.poner({
      x: mezcla(360, 232, qRenta),
      y: 744 + Math.sin(t * 2.5) * 3,
      s: mezcla(1.45, 0.90, qCompra) * (qCompra > 0.9 ? pulsoC : 1),
      r: -3.5 + Math.sin(t * 2.1) * 1.3,
      op: qCompra,
    });

    const pulsoR = 1 + 0.04 * Math.sin((t - tFallas) * 5.4 + 1.2);
    o.selloRenta.poner({
      x: 488,
      y: 744 + Math.cos(t * 2.5) * 3,
      s: mezcla(1.45, 0.88, qRenta) * (qRenta > 0.9 ? pulsoR : 1),
      r: 3.5 + Math.cos(t * 2.1) * 1.3,
      op: qRenta,
    });

    o.anillo.poner(t, tBomba - 0.03, { x: 360, y: 548, r0: 44, r1: 245, dur: 0.40, col: C.azul });
  },
});
