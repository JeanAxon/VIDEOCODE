// beat_19 — «MÉXICO Y EE. UU.» · Acto 5 (Modo Oscuro Índigo Stupy Doo).
// 0.0–3.7 s ("En México existe el mes del testamento con descuentos cada septiembre"): tarjeta MX + calendario SEP + sello DESCUENTO.
// 3.7–8.0 s ("en Estados Unidos varios estados permiten escrituras de transferencia al fallecer"): entra tarjeta EE. UU. TOD DEED + llave.
import {
  ease,
  tramo,
  mezcla,
  llegadaConPeso,
  crearAnillo,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C_CASA,
  PALETA_POR_BEAT,
  transicionBeatNumero,
  poblarFondoCasa,
  grupoPapel,
  ponerGrupo,
  sombraPapel,
  textoSvg,
  svgEl,
  montarBeatPlanoSecuencia,
} from '../utileria/escenaCasa.js';

function armarTarjetaMexico(padre) {
  const g = grupoPapel(padre, 360, 595);
  sombraPapel(g, -252, -168, 504, 336, 24, 8, 10);
  svgEl('rect', { x: -252, y: -168, width: 504, height: 336, rx: 24, fill: C_CASA.papel, stroke: C_CASA.verde, 'stroke-width': 7 }, g);
  // Bandera franja superior
  svgEl('rect', { x: -252, y: -168, width: 168, height: 64, rx: 12, fill: C_CASA.verde }, g);
  svgEl('rect', { x: -84, y: -168, width: 168, height: 64, fill: C_CASA.blanco }, g);
  svgEl('rect', { x: 84, y: -168, width: 168, height: 64, rx: 12, fill: C_CASA.rojo }, g);
  textoSvg(g, 'MÉXICO', { x: 0, y: -124, fs: 32, color: C_CASA.tinta });

  textoSvg(g, 'MES DEL TESTAMENTO', { x: 0, y: -56, fs: 28, color: C_CASA.tinta });
  svgEl('rect', { x: -175, y: -22, width: 350, height: 66, rx: 14, fill: '#E8F8F0', stroke: C_CASA.verde, 'stroke-width': 4.5 }, g);
  textoSvg(g, 'SEPTIEMBRE', { x: 0, y: 22, fs: 32, color: C_CASA.verde });

  const gDesc = svgEl('g', { transform: 'translate(0, 104)' }, g);
  svgEl('rect', { x: -178, y: -34, width: 356, height: 68, rx: 16, fill: C_CASA.oro, stroke: C_CASA.tinta, 'stroke-width': 5 }, gDesc);
  textoSvg(gDesc, 'DESCUENTOS %', { x: 0, y: 12, fs: 30, color: C_CASA.tinta });
  return { g, gDesc };
}

function armarTarjetaUsa(padre) {
  const g = grupoPapel(padre, 360, 595);
  sombraPapel(g, -252, -168, 504, 336, 24, 8, 10);
  svgEl('rect', { x: -252, y: -168, width: 504, height: 336, rx: 24, fill: C_CASA.papel, stroke: C_CASA.azulMapa, 'stroke-width': 7 }, g);
  svgEl('rect', { x: -252, y: -168, width: 504, height: 68, rx: 18, fill: '#1D4ED8' }, g);
  textoSvg(g, 'ESTADOS UNIDOS', { x: 0, y: -122, fs: 32, color: C_CASA.blanco });

  textoSvg(g, 'TRANSFERENCIA AL FALLECER', { x: 0, y: -52, fs: 24, color: C_CASA.tinta });
  const gBadge = svgEl('g', { transform: 'translate(0, 26)' }, g);
  svgEl('rect', { x: -195, y: -44, width: 390, height: 88, rx: 16, fill: '#E0F2FE', stroke: C_CASA.azulMapa, 'stroke-width': 5 }, gBadge);
  textoSvg(gBadge, 'TOD DEED', { x: 0, y: 14, fs: 42, color: '#1D4ED8', mono: true });

  textoSvg(g, 'SIN JUICIO EN VARIOS ESTADOS OK', { x: 0, y: 122, fs: 22, color: C_CASA.verde });
  return { g, gBadge };
}

export const beat19 = montarBeatPlanoSecuencia({
  numero: 19,
  anclas: ANCLAS,
  fondo: PALETA_POR_BEAT[19].fondo,
  velos: { color: C_CASA.arenaFondo, opacidadSup: 0.90, opacidadInf: 0.86 },
  titular: {
    texto: 'MÉXICO Y EE. UU.',
    palabraAcento: 'EE. UU.',
    colorAcento: C_CASA.azulMapa,
    relleno: C_CASA.blanco,
    trazoColor: '#05070C',
  },
  bomba: false,
  transicion: transicionBeatNumero(19),
  camara(t) {
    return {
      zoom: [1.0, 1.05],
      punch: [
        { t: 2.16, amp: 0.06 },
        { t: 4.00, amp: 0.07 },
      ],
    };
  },
  construir({ capas }) {
    const amb = poblarFondoCasa(capas, 19, { semilla: 119 });
    const mx = armarTarjetaMexico(capas.heroe);
    const usa = armarTarjetaUsa(capas.frente);
    const anillo = crearAnillo(capas.frente, { color: C_CASA.azulMapa, grosor: 7 });
    return { amb, mx, usa, anillo };
  },
  render(o, t) {
    o.amb.animar(t);

    // SUB-ESCENA 1 (0.0 -> 3.85 s): MÉXICO — Mes del Testamento
    const q1In = llegadaConPeso(tramo(t, 0.05, 0.55, ease.lineal), 0.14);
    const q1Out = tramo(t, 3.65, 3.98, ease.in);
    ponerGrupo(o.mx.g, {
      x: mezcla(360, -400, q1Out),
      y: 598,
      s: mezcla(0.78, 1.0, q1In),
      op: 1 - q1Out,
    });
    const qD = llegadaConPeso(tramo(t, 2.05, 2.50, ease.lineal), 0.18);
    o.mx.gDesc.setAttribute('transform', `translate(0, 104) scale(${mezcla(0.01, 1.0, qD).toFixed(3)}) rotate(-3)`);

    // SUB-ESCENA 2 (3.85 -> 7.97 s): ESTADOS UNIDOS — TOD Deed
    const q2In = llegadaConPeso(tramo(t, 3.82, 4.35, ease.lineal), 0.14);
    ponerGrupo(o.usa.g, {
      x: mezcla(780, 360, q2In),
      y: 598 + Math.sin(t * 2.5) * 4,
      op: tramo(t, 3.82, 4.00, ease.out),
    });
    const qB = llegadaConPeso(tramo(t, 5.95, 6.45, ease.lineal), 0.16);
    const pul = t > 6.45 ? 1 + 0.04 * Math.sin((t - 6.45) * 6) : 1;
    o.usa.gBadge.setAttribute('transform', `translate(0, 26) scale(${(mezcla(0.6, 1.0, qB) * pul).toFixed(3)})`);

    o.anillo.poner(t, 6.44, { x: 360, y: 624, r0: 45, r1: 245, dur: 0.42, col: C_CASA.azulMapa });
  },
});
