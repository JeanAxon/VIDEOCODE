// Beat 24 — «GUARDA ESTOS FILTROS» · Acto 6 (estándar v4 Papel 2D Cinético).
// Cartel limpio INFORMATIVO -> entra lista guardable LOS 4 FILTROS marcando los 4 checks + sello CABEZA FRÍA.
import {
  armarBeat, C, objeto, FUENTE, poblarFondoPapel, crearAnillo,
  ease, tramo, mezcla, lim, hash01,
} from '../utileria/casa.js';
import { crearListaFiltros, crearInsigniaCinta, crearDestellosOro } from '../utileria/componentesCasa.js';

function crearCartelInformativo(padre) {
  const html = `<svg width="560" height="84" viewBox="0 0 560 84" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="8" y="8" width="544" height="68" rx="18" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="5.5"/>
    <rect x="8" y="8" width="18" height="68" rx="8" fill="${C.azul}" stroke="${C.tinta}" stroke-width="4.5"/>
    <text x="290" y="50" text-anchor="middle" font-weight="900" font-size="21" fill="${C.tinta}">INFORMATIVO · NO ES ASESORÍA FINANCIERA</text>
  </svg>`;
  return objeto(padre, html, 560, 84, { sombra: 6 });
}

export const beat24 = armarBeat(24, {
  fxImpacto: true,
  sacudidaFuerte: false,
  camara(t, { tBomba, duracion }) {
    return {
      closeup: {
        tIni: Math.max(0.4, tBomba - 0.1),
        tFin: Math.min(duracion - 0.18, tBomba + 1.4),
        orig: [360, 585],
        zoom: 1.11,
        vuelta: true,
      },
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 24, acento: C.verde });
    const cartel = crearCartelInformativo(capas.medio);
    const lista = crearListaFiltros(capas.heroe, {
      titulo: 'LOS 4 FILTROS',
      items: [
        '1. ENTRADA 20% + 5%',
        '2. MÍNIMO 7 AÑOS',
        '3. COSTO TOTAL REAL',
        '4. MÁX. 30% INGRESO',
      ],
    });
    const sello = crearInsigniaCinta(capas.frente, { texto: 'CABEZA FRÍA', color: C.verde, colorTexto: C.blanco });
    const monedas = crearDestellosOro(capas.frente, { n: 5, semilla: 24 });
    const anillo = crearAnillo(capas.frente, { color: C.verde, grosor: 9 });
    return { fondo, cartel, lista, sello, monedas, anillo };
  },
  render(o, t, { palabra, tBomba, duracion }) {
    o.fondo.actualizar(t);

    const tComparte = palabra('compartelos', 0, Math.min(duracion - 1.5, tBomba + 1.0));
    const tFria = palabra('fria', 0, Math.min(duracion - 0.8, tBomba + 1.75));

    // Sub-momento 1: Cartel INFORMATIVO limpio centrado al inicio, sube al entrar la lista
    const qLista = tramo(t, tBomba - 0.18, tBomba + 0.28, ease.back);
    o.cartel.poner({
      x: 360,
      y: mezcla(540, 412, qLista) + Math.sin(t * 1.9 + hash01(24)) * 3,
      s: mezcla(0.98, 0.88, qLista),
      r: Math.sin(t * 1.4) * 0.7,
      op: 1,
    });

    // Sub-momento 2: Lista LOS 4 FILTROS entra y marca los 4 checks en cascada desde tBomba ("guarda")
    for (let i = 0; i < 4; i += 1) {
      o.lista.marcar(i, t >= tBomba + 0.04 + i * 0.20, C.verde);
    }

    // Sub-momento 3: Pulso de énfasis en "compártelos"
    const qComp = tramo(t, tComparte - 0.06, tComparte + 0.35, ease.out);
    const pulsoComp = qComp > 0 ? Math.sin(qComp * Math.PI) * 0.045 : 0;
    o.lista.poner({
      x: 360 + Math.sin(t * 1.6) * 3,
      y: mezcla(860, 622, qLista) + Math.cos(t * 2.0) * 4,
      s: mezcla(0.62, 0.90, qLista) * (1 + pulsoComp + 0.015 * Math.sin(t * 2.8)),
      r: mezcla(4, -0.8, qLista) + Math.sin(t * 1.7) * 0.9,
      op: lim(qLista * 1.25),
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 615, r0: 48, r1: 245, dur: 0.46, col: C.verde });

    // Sub-momento 4: Sello verde CABEZA FRÍA + lluvia sutil de monedas en Fase C
    const qSello = tramo(t, tFria - 0.06, tFria + 0.28, ease.back);
    o.sello.poner({
      x: 496 + Math.sin(t * 2.2) * 4,
      y: 746 + Math.cos(t * 2.4) * 4,
      s: mezcla(1.42, 0.94, qSello) * (1 + 0.028 * Math.sin(t * 4.0)),
      r: mezcla(8, -5.5, qSello) + Math.sin(t * 2.5) * 1.6,
      op: lim(qSello * 1.25),
    });

    o.monedas.actualizar(t, { xMin: 84, xMax: 636, yMin: 382, alto: 390, vel: 105, op: lim(qComp * 0.65) });
  },
});
