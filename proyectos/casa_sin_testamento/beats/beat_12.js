// beat_12 — «PADRES SIN CONTROL» · Acto 3 cierre (Modo Oscuro Stupy Doo).
// 0.0–2.8 s ("si llega una pelea familiar"): nube de tormenta roja con rayos estallando entre padres e hijo.
// 2.8–5.1 s ("padres que pagaron esa casa toda su vida"): padres construyendo y pagando su casa con monedas doradas.
// 5.1–7.5 s ("pueden perder el control de su propio hogar"): portazo rojo cierra su hogar y las llaves vuelan lejos.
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

function armarTormentaPelea(padre) {
  const g = grupoPapel(padre, 360, 595);
  // Nube de tormenta oscura arriba
  svgEl('circle', { cx: -85, cy: -85, r: 62, fill: '#3A1920', stroke: C_CASA.carmesi, 'stroke-width': 6 }, g);
  svgEl('circle', { cx: 0, cy: -115, r: 78, fill: '#3A1920', stroke: C_CASA.carmesi, 'stroke-width': 6 }, g);
  svgEl('circle', { cx: 88, cy: -85, r: 62, fill: '#3A1920', stroke: C_CASA.carmesi, 'stroke-width': 6 }, g);
  textoSvg(g, 'PELEA', { x: 0, y: -92, fs: 36, color: C_CASA.oroClaro });

  const rayo = svgEl('polygon', { points: '-8,-38 30,-38 6,16 34,16 -24,96 -4,30 -32,30', fill: C_CASA.ambar, stroke: C_CASA.tinta, 'stroke-width': 4.5 }, g);
  dibujarPersonaBusto(g, { x: -175, y: 112, s: 1.05, camisa: C_CASA.azul, pelo: C_CASA.gris, expresion: 'sorpresa' });
  dibujarPersonaBusto(g, { x: 175, y: 112, s: 1.05, camisa: C_CASA.carmesi, expresion: 'enojado' });
  return { g, rayo };
}

function armarEsfuerzoVida(padre) {
  const g = grupoPapel(padre, 360, 600);
  const gCasaV = svgEl('g', { transform: 'translate(0, -10) scale(0.95)' }, g);
  dibujarCasaBase(gCasaV, { colorTecho: C_CASA.terracota, colorFachada: C_CASA.papel, conChimenea: true });
  dibujarPersonaBusto(g, { x: -205, y: 55, s: 1.04, camisa: C_CASA.azul, pelo: C_CASA.gris, expresion: 'feliz' });
  dibujarPersonaBusto(g, { x: 205, y: 55, s: 1.04, camisa: C_CASA.terracota, pelo: C_CASA.gris, expresion: 'feliz' });
  svgEl('rect', { x: -165, y: 122, width: 330, height: 54, rx: 14, fill: C_CASA.oro, stroke: C_CASA.tinta, 'stroke-width': 5 }, g);
  textoSvg(g, 'TODA SU VIDA', { x: 0, y: 159, fs: 28, color: C_CASA.tinta });
  return { g, gCasaV };
}

function armarPortazoLlaves(padre) {
  const g = grupoPapel(padre, 360, 595);
  // Puerta blindada roja cerrándose
  sombraPapel(g, -160, -172, 320, 344, 22, 8, 10);
  svgEl('rect', { x: -160, y: -172, width: 320, height: 344, rx: 22, fill: C_CASA.carmesi, stroke: C_CASA.tinta, 'stroke-width': 7 }, g);
  svgEl('rect', { x: -130, y: -140, width: 260, height: 120, rx: 12, fill: '#991B1B', stroke: C_CASA.tinta, 'stroke-width': 5 }, g);
  textoSvg(g, 'SIN CONTROL', { x: 0, y: -66, fs: 30, color: C_CASA.blanco });
  svgEl('circle', { cx: 112, cy: 20, r: 16, fill: C_CASA.oroClaro, stroke: C_CASA.tinta, 'stroke-width': 4.5 }, g);

  // Llave dorada volando fuera de alcance
  const gLlave = svgEl('g', {}, g);
  svgEl('circle', { cx: -50, cy: 0, r: 28, fill: C_CASA.oroClaro, stroke: C_CASA.tinta, 'stroke-width': 6 }, gLlave);
  svgEl('circle', { cx: -50, cy: 0, r: 10, fill: C_CASA.carmesi }, gLlave);
  svgEl('rect', { x: -24, y: -10, width: 92, height: 20, rx: 6, fill: C_CASA.oroClaro, stroke: C_CASA.tinta, 'stroke-width': 5.5 }, gLlave);
  svgEl('rect', { x: 34, y: 10, width: 14, height: 22, rx: 3, fill: C_CASA.oroClaro, stroke: C_CASA.tinta, 'stroke-width': 4.5 }, gLlave);
  svgEl('rect', { x: 54, y: 10, width: 14, height: 28, rx: 3, fill: C_CASA.oroClaro, stroke: C_CASA.tinta, 'stroke-width': 4.5 }, gLlave);
  return { g, gLlave };
}

export const beat12 = montarBeatPlanoSecuencia({
  numero: 12,
  anclas: ANCLAS,
  fondo: PALETA_POR_BEAT[12].fondo,
  velos: { color: C_CASA.pergamino, opacidadSup: 0.90, opacidadInf: 0.86 },
  titular: {
    texto: 'PADRES SIN CONTROL',
    palabraAcento: 'SIN CONTROL',
    colorAcento: C_CASA.carmesi,
    relleno: C_CASA.blanco,
    trazoColor: '#05070C',
  },
  bomba: {
    texto: 'PIERDEN SU HOGAR',
    fondo: C_CASA.carmesi,
    color: C_CASA.blanco,
  },
  transicion: transicionBeatNumero(12),
  camara(t) {
    return {
      zoom: [1.0, 1.07],
      punch: [
        { t: 1.72, amp: 0.07 },
        { t: 5.52, amp: 0.10 },
      ],
      sacudidas: [[5.52, 0.20, 11]],
    };
  },
  construir({ capas, ctx }) {
    const amb = poblarFondoCasa(capas, 12, { semilla: 112 });
    const pelea = armarTormentaPelea(capas.heroe);
    const vida = armarEsfuerzoVida(capas.heroe);
    const portazo = armarPortazoLlaves(capas.frente);
    const anillo = crearAnillo(capas.frente, { color: C_CASA.carmesi, grosor: 7 });
    const fx = crearFXPantalla(null, { ctx });
    return { amb, pelea, vida, portazo, anillo, fx };
  },
  render(o, t, { duracion }) {
    o.amb.animar(t);

    // SUB-ESCENA 1 (0.0 -> 2.85 s): Tormenta de pelea familiar
    const q1Out = tramo(t, 2.65, 2.95, ease.in);
    ponerGrupo(o.pelea.g, { x: 360, y: 595, op: 1 - q1Out });
    o.pelea.rayo.setAttribute('transform', `scale(${(1 + 0.14 * Math.sin(t * 16)).toFixed(3)})`);

    // SUB-ESCENA 2 (2.85 -> 5.25 s): Padres que pagaron la casa toda su vida
    const q2In = llegadaConPeso(tramo(t, 2.82, 3.30, ease.lineal), 0.12);
    const q2Out = tramo(t, 5.10, 5.40, ease.in);
    ponerGrupo(o.vida.g, {
      x: mezcla(760, 360, q2In) - q2Out * 720,
      y: 600,
      op: tramo(t, 2.82, 3.00, ease.out) * (1 - q2Out),
    });

    // SUB-ESCENA 3 (5.3 -> 7.53 s): Portazo rojo SIN CONTROL + llave dorada escapándose
    const q3In = llegadaConPeso(tramo(t, 5.32, 5.75, ease.lineal), 0.16);
    ponerGrupo(o.portazo.g, {
      x: 360,
      y: 600,
      s: mezcla(1.45, 1.0, q3In),
      op: tramo(t, 5.32, 5.48, ease.out),
    });
    const qLl = tramo(t, 5.75, 7.35, ease.out);
    o.portazo.gLlave.setAttribute(
      'transform',
      `translate(${mezcla(-20, 210, qLl).toFixed(1)}, ${mezcla(80, -145, qLl).toFixed(1)}) rotate(${(qLl * 220).toFixed(1)})`
    );

    o.anillo.poner(t, 5.52, { x: 360, y: 600, r0: 45, r1: 265, dur: 0.45, col: C_CASA.carmesi });
    o.fx.lineasImpacto(t / duracion, { inicio: 5.50 / duracion, duracion: 0.10, color: C_CASA.carmesi });
  },
});
