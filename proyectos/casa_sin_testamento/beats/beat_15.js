// beat_15 — «PASO 2: USUFRUCTO» · Acto 4 (Modo Oscuro Esmeralda Stupy Doo).
// 0.0–3.2 s ("padres prefieren donar la casa en vida"): padres pasan escritura de donación hacia adelante.
// 3.2–5.3 s ("nunca entreguen la propiedad suelta"): alerta roja X PROPIEDAD SUELTA frena la entrega.
// 5.3–8.0 s ("agreguen una cláusula de usufructo vitalicio"): sello dorado USUFRUCTO VITALICIO + llave dorada se acopla.
import {
  ease,
  tramo,
  mezcla,
  llegadaConPeso,
  crearAnillo,
} from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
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
  dibujarCasaBase,
  dibujarPersonaBusto,
  montarBeatPlanoSecuencia,
} from '../utileria/escenaCasa.js';

function armarDonacionSuelta(padre) {
  const g = grupoPapel(padre, 360, 595);
  dibujarPersonaBusto(g, { x: -185, y: 12, s: 1.12, camisa: C_CASA.azul, pelo: C_CASA.gris, expresion: 'feliz' });
  dibujarPersonaBusto(g, { x: 185, y: 12, s: 1.12, camisa: C_CASA.verde, expresion: 'feliz' });
  const gCasaD = svgEl('g', { transform: 'translate(0, -24) scale(0.72)' }, g);
  dibujarCasaBase(gCasaD, { colorTecho: C_CASA.terracota, colorFachada: C_CASA.papel, conChimenea: false });

  // Sello rojo de advertencia PROPIEDAD SUELTA (3.2 s)
  const gNoSuelta = svgEl('g', {}, g);
  sombraPapel(gNoSuelta, -210, -48, 420, 96, 18, 6, 8);
  svgEl('rect', { x: -210, y: -48, width: 420, height: 96, rx: 18, fill: C_CASA.rojo, stroke: C_CASA.tinta, 'stroke-width': 6.5 }, gNoSuelta);
  textoSvg(gNoSuelta, 'X PROPIEDAD SUELTA', { x: 0, y: 12, fs: 30, color: C_CASA.blanco });
  return { g, gCasaD, gNoSuelta };
}

function armarClausulaUsufructo(padre) {
  const g = grupoPapel(padre, 360, 595);
  sombraPapel(g, -248, -162, 496, 324, 24, 8, 10);
  svgEl('rect', { x: -248, y: -162, width: 496, height: 324, rx: 24, fill: C_CASA.papel, stroke: C_CASA.oro, 'stroke-width': 8 }, g);
  svgEl('rect', { x: -218, y: -134, width: 436, height: 56, rx: 12, fill: C_CASA.tinta }, g);
  textoSvg(g, 'DONACIÓN BLINDADA', { x: 0, y: -96, fs: 26, color: C_CASA.oroClaro });

  // Cinta dorada principal USUFRUCTO VITALICIO
  const gCinta = svgEl('g', { transform: 'translate(0, 12)' }, g);
  sombraPapel(gCinta, -222, -52, 444, 104, 16, 6, 8);
  svgEl('rect', { x: -222, y: -52, width: 444, height: 104, rx: 16, fill: C_CASA.oro, stroke: C_CASA.tinta, 'stroke-width': 6 }, gCinta);
  textoSvg(gCinta, 'USUFRUCTO', { x: 0, y: -4, fs: 36, color: C_CASA.tinta });
  textoSvg(gCinta, 'VITALICIO', { x: 0, y: 38, fs: 34, color: C_CASA.tinta });

  // Llave dorada abajo
  const gLlave = svgEl('g', { transform: 'translate(0, 114)' }, g);
  svgEl('circle', { cx: -52, cy: 0, r: 22, fill: C_CASA.verde, stroke: C_CASA.tinta, 'stroke-width': 5 }, gLlave);
  svgEl('rect', { x: -30, y: -8, width: 88, height: 16, rx: 5, fill: C_CASA.verde, stroke: C_CASA.tinta, 'stroke-width': 4.5 }, gLlave);
  svgEl('rect', { x: 34, y: 8, width: 14, height: 18, rx: 3, fill: C_CASA.verde, stroke: C_CASA.tinta, 'stroke-width': 4 }, gLlave);
  return { g, gCinta, gLlave };
}

export const beat15 = montarBeatPlanoSecuencia({
  numero: 15,
  anclas: ANCLAS,
  fondo: PALETA_POR_BEAT[15].fondo,
  velos: { color: C_CASA.mentaFondo, opacidadSup: 0.90, opacidadInf: 0.86 },
  titular: {
    texto: 'PASO 2: USUFRUCTO',
    palabraAcento: 'USUFRUCTO',
    colorAcento: C_CASA.oro,
    relleno: C_CASA.blanco,
    trazoColor: '#05070C',
  },
  bomba: {
    texto: 'CLÁUSULA CLAVE',
    fondo: C_CASA.oro,
    color: C_CASA.tinta,
  },
  transicion: transicionBeatNumero(15),
  camara(t) {
    return {
      zoom: [1.0, 1.06],
      punch: [
        { t: 3.46, amp: 0.08 },
        { t: 6.54, amp: 0.10 },
      ],
      sacudidas: [
        [3.46, 0.14, 7],
        [6.54, 0.18, 9],
      ],
    };
  },
  construir({ capas, ctx }) {
    const amb = poblarFondoCasa(capas, 15, { semilla: 115 });
    const don = armarDonacionSuelta(capas.heroe);
    const usu = armarClausulaUsufructo(capas.frente);
    const anillo = crearAnillo(capas.frente, { color: C_CASA.oro, grosor: 7 });
    const fx = crearFXPantalla(null, { ctx });
    return { amb, don, usu, anillo, fx };
  },
  render(o, t, { duracion }) {
    o.amb.animar(t);

    // SUB-ESCENA 1 & 2 (0.0 -> 5.35 s): Donación en vida + freno rojo X PROPIEDAD SUELTA (3.46 s)
    const q1Out = tramo(t, 5.15, 5.45, ease.in);
    ponerGrupo(o.don.g, { x: 360, y: 600, op: 1 - q1Out });
    const qPasa = tramo(t, 1.2, 2.8, ease.inOut);
    o.don.gCasaD.setAttribute('transform', `translate(${mezcla(-65, 65, qPasa).toFixed(1)}, -24) scale(0.72)`);

    const qNo = llegadaConPeso(tramo(t, 3.35, 3.78, ease.lineal), 0.16);
    o.don.gNoSuelta.setAttribute('transform', `scale(${mezcla(0.01, 1.0, qNo).toFixed(3)}) rotate(-5)`);
    o.don.gNoSuelta.style.opacity = String(tramo(t, 3.35, 3.50, ease.out));

    // SUB-ESCENA 3 (5.35 -> 7.97 s): Cláusula USUFRUCTO VITALICIO con llave verde y brillo
    const q2In = llegadaConPeso(tramo(t, 5.35, 5.88, ease.lineal), 0.14);
    ponerGrupo(o.usu.g, {
      x: 360,
      y: mezcla(860, 600, q2In),
      s: mezcla(0.72, 1.0, q2In),
      op: tramo(t, 5.35, 5.52, ease.out),
    });
    const qCin = llegadaConPeso(tramo(t, 6.40, 6.82, ease.lineal), 0.18);
    const pul = t > 6.8 ? 1 + 0.04 * Math.sin((t - 6.8) * 6) : 1;
    o.usu.gCinta.setAttribute('transform', `translate(0, 12) scale(${(mezcla(0.4, 1.0, qCin) * pul).toFixed(3)}) rotate(${mezcla(-8, 0, qCin).toFixed(1)})`);
    o.usu.gLlave.setAttribute('transform', `translate(0, 114) rotate(${(Math.sin(t * 4.5) * 9).toFixed(1)})`);

    o.anillo.poner(t, 6.54, { x: 360, y: 612, r0: 50, r1: 270, dur: 0.44, col: C_CASA.oro });
    o.fx.flash(t / duracion, { inicio: 6.52 / duracion, duracion: 0.04, color: '#FFF7CC' });
  },
});
