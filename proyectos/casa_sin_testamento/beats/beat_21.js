// beat_21 — «PROTEGE A TU FAMILIA» · Acto 5 cierre emocional compartible (Modo Oscuro Esmeralda Stupy Doo).
// 0.0–2.6 s ("casa que tus padres construyeron con años de esfuerzo"): casa familiar luminosa con padres orgullosos.
// 2.6–4.8 s ("no merece terminar dividiendo a sus hijos"): grieta roja se sella en un puente verde uniendo a los hijos.
// 4.8–7.5 s ("Mándale este video al grupo de tu familia hoy"): tarjeta luminosa GRUPO FAMILIA · COMPARTIR HOY →.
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

function armarCasaEsfuerzo(padre) {
  const g = grupoPapel(padre, 360, 595);
  svgEl('circle', { cx: 0, cy: -12, r: 225, fill: '#122E23', stroke: C_CASA.oro, 'stroke-width': 6 }, g);
  const gCasaF = svgEl('g', { transform: 'translate(0, -14) scale(1.04)' }, g);
  dibujarCasaBase(gCasaF, { colorTecho: C_CASA.terracota, colorFachada: C_CASA.papel, conChimenea: true });
  dibujarPersonaBusto(g, { x: -195, y: 58, s: 1.0, camisa: C_CASA.azul, pelo: C_CASA.gris, expresion: 'feliz' });
  dibujarPersonaBusto(g, { x: 195, y: 58, s: 1.0, camisa: C_CASA.terracota, pelo: C_CASA.gris, expresion: 'feliz' });
  return { g, gCasaF };
}

function armarUnionHijos(padre) {
  const g = grupoPapel(padre, 360, 595);
  dibujarPersonaBusto(g, { x: -165, y: -10, s: 1.25, camisa: C_CASA.azul, expresion: 'feliz' });
  dibujarPersonaBusto(g, { x: 165, y: -10, s: 1.25, camisa: C_CASA.verde, expresion: 'feliz' });
  // Sello corazón/unión verde entre hermanos
  const gPuente = svgEl('g', {}, g);
  svgEl('rect', { x: -110, y: -42, width: 220, height: 84, rx: 22, fill: C_CASA.verde, stroke: C_CASA.oroClaro, 'stroke-width': 6 }, gPuente);
  textoSvg(gPuente, 'UNIDOS OK', { x: 0, y: 12, fs: 32, color: C_CASA.blanco });
  return { g, gPuente };
}

function armarTarjetaCompartir(padre) {
  const g = grupoPapel(padre, 360, 600);
  sombraPapel(g, -264, -172, 528, 344, 26, 8, 10);
  svgEl('rect', { x: -264, y: -172, width: 528, height: 344, rx: 26, fill: C_CASA.papel, stroke: C_CASA.verde, 'stroke-width': 8 }, g);
  svgEl('rect', { x: -234, y: -144, width: 468, height: 62, rx: 14, fill: C_CASA.verde }, g);
  textoSvg(g, 'GRUPO DE TU FAMILIA', { x: 0, y: -102, fs: 28, color: C_CASA.blanco });

  const gMiniC = svgEl('g', { transform: 'translate(-125, 22) scale(0.62)' }, g);
  dibujarCasaBase(gMiniC, { colorTecho: C_CASA.terracota, colorFachada: C_CASA.papel, conChimenea: false });

  // Botón pulsante ENVIAR HOY ->
  const gBtn = svgEl('g', { transform: 'translate(92, 22)' }, g);
  sombraPapel(gBtn, -124, -52, 248, 104, 18, 5, 7);
  svgEl('rect', { x: -124, y: -52, width: 248, height: 104, rx: 18, fill: C_CASA.oro, stroke: C_CASA.tinta, 'stroke-width': 5.5 }, gBtn);
  textoSvg(gBtn, 'MÁNDALO', { x: 0, y: -6, fs: 30, color: C_CASA.tinta });
  textoSvg(gBtn, 'HOY →', { x: 0, y: 34, fs: 30, color: C_CASA.rojo });

  return { g, gBtn };
}

export const beat21 = montarBeatPlanoSecuencia({
  numero: 21,
  anclas: ANCLAS,
  fondo: PALETA_POR_BEAT[21].fondo,
  velos: { color: C_CASA.mentaFondo, opacidadSup: 0.90, opacidadInf: 0.86 },
  titular: {
    texto: 'PROTEGE A TU FAMILIA',
    palabraAcento: 'FAMILIA',
    colorAcento: C_CASA.verde,
    relleno: C_CASA.blanco,
    trazoColor: '#05070C',
  },
  bomba: false,
  transicion: transicionBeatNumero(21),
  camara(t) {
    return {
      zoom: [1.0, 1.05],
      punch: [
        { t: 3.52, amp: 0.06 },
        { t: 5.30, amp: 0.08 },
      ],
    };
  },
  construir({ capas, ctx }) {
    const amb = poblarFondoCasa(capas, 21, { semilla: 121 });
    const esfuerzo = armarCasaEsfuerzo(capas.heroe);
    const union = armarUnionHijos(capas.heroe);
    const compartir = armarTarjetaCompartir(capas.frente);
    const anillo = crearAnillo(capas.frente, { color: C_CASA.verde, grosor: 7 });
    const fx = crearFXPantalla(null, { ctx });
    return { amb, esfuerzo, union, compartir, anillo, fx };
  },
  render(o, t, { duracion }) {
    o.amb.animar(t);

    // SUB-ESCENA 1 (0.0 -> 2.85 s): Casa construida con esfuerzo de los padres
    const q1In = llegadaConPeso(tramo(t, 0.05, 0.58, ease.lineal), 0.12);
    const q1Out = tramo(t, 2.65, 2.95, ease.in);
    ponerGrupo(o.esfuerzo.g, {
      x: 360,
      y: 595,
      s: mezcla(0.84, 1.0, q1In),
      op: 1 - q1Out,
    });

    // SUB-ESCENA 2 (2.85 -> 4.95 s): Hijos unidos OK
    const q2In = llegadaConPeso(tramo(t, 2.85, 3.35, ease.lineal), 0.14);
    const q2Out = tramo(t, 4.75, 5.05, ease.in);
    ponerGrupo(o.union.g, {
      x: 360,
      y: 595,
      s: mezcla(0.7, 1.0, q2In),
      op: tramo(t, 2.85, 3.02, ease.out) * (1 - q2Out),
    });

    // SUB-ESCENA 3 (4.95 -> 7.47 s): Tarjeta GRUPO DE TU FAMILIA · MÁNDALO HOY →
    const q3In = llegadaConPeso(tramo(t, 4.92, 5.42, ease.lineal), 0.16);
    ponerGrupo(o.compartir.g, {
      x: 360,
      y: mezcla(860, 600, q3In) + Math.sin(t * 2.5) * 4,
      s: mezcla(0.72, 1.0, q3In),
      op: tramo(t, 4.92, 5.08, ease.out),
    });
    const pul = 1 + 0.07 * Math.sin((t - 5.4) * 6.5);
    o.compartir.gBtn.setAttribute('transform', `translate(92, 22) scale(${pul.toFixed(3)})`);

    o.anillo.poner(t, 5.30, { x: 360, y: 600, r0: 55, r1: 270, dur: 0.45, col: C_CASA.verde });
    o.fx.flash(t / duracion, { inicio: 5.28 / duracion, duracion: 0.04, color: '#D6FFE8' });
  },
});
