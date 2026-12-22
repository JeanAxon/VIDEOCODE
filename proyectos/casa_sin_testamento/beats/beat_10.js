// beat_10 — «¿QUÉ PASA SI FALTA?» · Acto 3 · DISPARADOR DE COMENTARIOS TEMPRANO (Modo Oscuro Stupy Doo).
// 0.0–4.4 s ("divorcia@1.42, deudas@2.82 o fallece primero@3.48"): 3 alertas de crisis explotan en cascada.
// 4.6–8.8 s ("Dime en comentarios: ¿tú pondrías la casa familiar a nombre de un solo hermano?"):
//            tarjeta interactiva de debate A vs B ("SÍ CONFÍO" vs "NO, RIESGO") con burbuja COMENTA .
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
  montarBeatPlanoSecuencia,
} from '../utileria/escenaCasa.js';

function armarTresCrisis(padre) {
  const g = grupoPapel(padre, 360, 595);
  // Introducción visual inmediata (0.0 -> 1.25 s): signo ? gigante pulsante
  const gIntro = svgEl('g', {}, g);
  svgEl('circle', { cx: 0, cy: 0, r: 120, fill: '#2B151D', stroke: C_CASA.carmesi, 'stroke-width': 7 }, gIntro);
  textoSvg(gIntro, '?', { x: 0, y: 42, fs: 128, color: C_CASA.oroClaro });

  const crearAlerta = (y, num, txt, col) => {
    const cg = svgEl('g', { transform: `translate(0, ${y})` }, g);
    sombraPapel(cg, -245, -48, 490, 96, 18, 7, 9);
    svgEl('rect', { x: -245, y: -48, width: 490, height: 96, rx: 18, fill: col, stroke: C_CASA.tinta, 'stroke-width': 6 }, cg);
    svgEl('circle', { cx: -185, cy: 0, r: 30, fill: C_CASA.papel, stroke: C_CASA.tinta, 'stroke-width': 4.5 }, cg);
    textoSvg(cg, num, { x: -185, y: 11, fs: 30, color: C_CASA.tinta });
    textoSvg(cg, txt, { x: -132, y: 12, fs: 32, color: C_CASA.blanco, ancla: 'start' });
    return cg;
  };
  const a1 = crearAlerta(-126, '1', 'SE DIVORCIA', C_CASA.carmesi);
  const a2 = crearAlerta(0, '2', 'ACUMULA DEUDAS', C_CASA.ambar);
  const a3 = crearAlerta(126, '3', 'FALLECE PRIMERO', '#991B1B');
  return { g, gIntro, a1, a2, a3 };
}

function armarDebateComentarios(padre) {
  const g = grupoPapel(padre, 360, 600);
  // Burbuja gigante de comentarios
  sombraPapel(g, -278, -172, 556, 336, 28, 8, 10);
  svgEl('rect', { x: -278, y: -172, width: 556, height: 336, rx: 28, fill: C_CASA.papel, stroke: C_CASA.ambar, 'stroke-width': 7 }, g);
  // Pico de burbuja abajo
  svgEl('polygon', { points: '-36,162 0,206 36,162', fill: C_CASA.papel, stroke: C_CASA.ambar, 'stroke-width': 6, 'stroke-linejoin': 'round' }, g);

  svgEl('rect', { x: -248, y: -146, width: 496, height: 56, rx: 14, fill: C_CASA.tinta }, g);
  textoSvg(g, 'DIME EN COMENTARIOS', { x: 0, y: -108, fs: 28, color: C_CASA.oroClaro });

  textoSvg(g, '¿A NOMBRE DE 1 SOLO HERMANO?', { x: 0, y: -46, fs: 25, color: C_CASA.tinta });

  // Dos botones grandes A vs B
  const bSi = svgEl('g', { transform: 'translate(-124, 52)' }, g);
  svgEl('rect', { x: -110, y: -58, width: 220, height: 116, rx: 18, fill: C_CASA.verde, stroke: C_CASA.tinta, 'stroke-width': 5.5 }, bSi);
  textoSvg(bSi, 'A: SÍ', { x: 0, y: -6, fs: 34, color: C_CASA.blanco });
  textoSvg(bSi, 'CONFÍO', { x: 0, y: 32, fs: 22, color: C_CASA.oroClaro });

  const bNo = svgEl('g', { transform: 'translate(124, 52)' }, g);
  svgEl('rect', { x: -110, y: -58, width: 220, height: 116, rx: 18, fill: C_CASA.carmesi, stroke: C_CASA.tinta, 'stroke-width': 5.5 }, bNo);
  textoSvg(bNo, 'B: NO', { x: 0, y: -6, fs: 34, color: C_CASA.blanco });
  textoSvg(bNo, 'ES RIESGO', { x: 0, y: 32, fs: 22, color: C_CASA.oroClaro });

  return { g, bSi, bNo };
}

export const beat10 = montarBeatPlanoSecuencia({
  numero: 10,
  anclas: ANCLAS,
  fondo: PALETA_POR_BEAT[10].fondo,
  velos: { color: C_CASA.pergamino, opacidadSup: 0.90, opacidadInf: 0.86 },
  titular: {
    texto: '¿QUÉ PASA SI FALTA?',
    palabraAcento: 'FALTA?',
    colorAcento: C_CASA.carmesi,
    relleno: C_CASA.blanco,
    trazoColor: '#05070C',
  },
  bomba: false,
  transicion: transicionBeatNumero(10),
  camara(t) {
    return {
      zoom: [1.0, 1.05],
      punch: [
        { t: 1.42, amp: 0.06 },
        { t: 3.48, amp: 0.08 },
        { t: 5.06, amp: 0.08 },
      ],
      sacudidas: [[3.48, 0.16, 9]],
    };
  },
  construir({ capas, ctx }) {
    const amb = poblarFondoCasa(capas, 10, { semilla: 110 });
    const crisis = armarTresCrisis(capas.heroe);
    const debate = armarDebateComentarios(capas.frente);
    const anillo = crearAnillo(capas.frente, { color: C_CASA.ambar, grosor: 7 });
    const fx = crearFXPantalla(null, { ctx });
    return { amb, crisis, debate, anillo, fx };
  },
  render(o, t, { duracion }) {
    o.amb.animar(t);

    // SUB-ESCENA 1 (0.0 -> 4.65 s): ? gigante en 0–1.15 s -> 3 crisis golpean sincronizadas
    const q1Out = tramo(t, 4.42, 4.72, ease.in);
    ponerGrupo(o.crisis.g, { x: 360, y: 595, op: 1 - q1Out });
    const qIntroOut = tramo(t, 1.05, 1.38, ease.in);
    o.crisis.gIntro.setAttribute('transform', `scale(${(1 + 0.08 * Math.sin(t * 9) + qIntroOut * 0.2).toFixed(3)})`);
    o.crisis.gIntro.style.opacity = String(1 - qIntroOut);

    const qA1 = llegadaConPeso(tramo(t, 1.15, 1.58, ease.lineal), 0.14);
    const qA2 = llegadaConPeso(tramo(t, 2.55, 2.98, ease.lineal), 0.14);
    const qA3 = llegadaConPeso(tramo(t, 3.35, 3.78, ease.lineal), 0.16);
    o.crisis.a1.setAttribute('transform', `translate(${mezcla(-660, 0, qA1).toFixed(1)}, -126)`);
    o.crisis.a2.setAttribute('transform', `translate(${mezcla(660, 0, qA2).toFixed(1)}, 0)`);
    o.crisis.a3.setAttribute('transform', `translate(${mezcla(-660, 0, qA3).toFixed(1)}, 126)`);

    // SUB-ESCENA 2 (4.65 -> 8.83 s): Burbuja interactiva de debate A vs B con pulso vivo
    const q2In = llegadaConPeso(tramo(t, 4.62, 5.15, ease.lineal), 0.15);
    ponerGrupo(o.debate.g, {
      x: 360,
      y: mezcla(890, 585, q2In) + Math.sin(t * 2.8) * 5,
      s: mezcla(0.65, 1.0, q2In),
      op: tramo(t, 4.62, 4.80, ease.out),
    });

    // Alterna pulso entre A y B para invitar a votar en comentarios
    const pSi = 1 + 0.06 * Math.max(0, Math.sin((t - 5.2) * 3.6));
    const pNo = 1 + 0.06 * Math.max(0, Math.sin((t - 5.2) * 3.6 + Math.PI));
    o.debate.bSi.setAttribute('transform', `translate(-124, 52) scale(${pSi.toFixed(3)})`);
    o.debate.bNo.setAttribute('transform', `translate(124, 52) scale(${pNo.toFixed(3)})`);

    o.anillo.poner(t, 5.06, { x: 360, y: 585, r0: 50, r1: 265, dur: 0.44, col: C_CASA.ambar });
    o.fx.flash(t / duracion, { inicio: 3.46 / duracion, duracion: 0.04, color: '#FFE8D6' });
  },
});
