// beat_13 — «¿CÓMO SE EVITA?» · Acto 4 inicio (Modo Oscuro Esmeralda Stupy Doo).
// 0.0–2.8 s ("evita todo este desgaste sin gastar una fortuna"): caos rojo JUICIO $$$$ barrido por haz esmeralda.
// 2.8–4.8 s ("Con tres pasos concretos"): 3 tarjetas numeradas 1-2-3 se abren en cascada limpia.
// 4.8–7.2 s ("todos están sanos y hablando en paz"): mesa familiar sonriendo en paz bajo cúpula verde.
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
  dibujarPersonaBusto,
  montarBeatPlanoSecuencia,
} from '../utileria/escenaCasa.js';

function armarCaosBarrido(padre) {
  const g = grupoPapel(padre, 360, 595);
  sombraPapel(g, -225, -130, 450, 260, 22, 7, 9);
  svgEl('rect', { x: -225, y: -130, width: 450, height: 260, rx: 22, fill: '#2B151B', stroke: C_CASA.rojo, 'stroke-width': 6 }, g);
  textoSvg(g, 'JUICIO $$$$', { x: 0, y: -20, fs: 46, color: C_CASA.rojoClaro, mono: true });
  textoSvg(g, 'AÑOS DE DESGASTE', { x: 0, y: 42, fs: 28, color: C_CASA.grisClaro });
  // Barra limpiadora verde cruzando
  const haz = svgEl('rect', { x: -280, y: -170, width: 48, height: 340, rx: 14, fill: C_CASA.verde, opacity: 0.9 }, g);
  return { g, haz };
}

function armarTresPasos(padre) {
  const g = grupoPapel(padre, 360, 595);
  const crearPaso = (y, num, txt, col) => {
    const pg = svgEl('g', { transform: `translate(0, ${y})` }, g);
    sombraPapel(pg, -245, -44, 490, 88, 18, 6, 8);
    svgEl('rect', { x: -245, y: -44, width: 490, height: 88, rx: 18, fill: C_CASA.papel, stroke: col, 'stroke-width': 6 }, pg);
    svgEl('circle', { cx: -186, cy: 0, r: 28, fill: col, stroke: C_CASA.tinta, 'stroke-width': 4.5 }, pg);
    textoSvg(pg, num, { x: -186, y: 11, fs: 32, color: C_CASA.blanco, mono: true });
    textoSvg(pg, txt, { x: -136, y: 11, fs: 30, color: C_CASA.tinta, ancla: 'start' });
    return pg;
  };
  const p1 = crearPaso(-116, '1', 'TESTAMENTO', C_CASA.verde);
  const p2 = crearPaso(0, '2', 'USUFRUCTO', C_CASA.oro);
  const p3 = crearPaso(116, '3', 'ESCRITURAS', C_CASA.azul);
  return { g, p1, p2, p3 };
}

function armarFamiliaEnPaz(padre) {
  const g = grupoPapel(padre, 360, 595);
  svgEl('circle', { cx: 0, cy: -10, r: 215, fill: '#122E23', stroke: C_CASA.verde, 'stroke-width': 7 }, g);
  dibujarPersonaBusto(g, { x: -135, y: -25, s: 1.05, camisa: C_CASA.azul, pelo: C_CASA.gris, expresion: 'feliz' });
  dibujarPersonaBusto(g, { x: -45, y: -38, s: 1.08, camisa: C_CASA.terracota, pelo: C_CASA.gris, expresion: 'feliz' });
  dibujarPersonaBusto(g, { x: 45, y: -38, s: 1.08, camisa: C_CASA.verde, expresion: 'feliz' });
  dibujarPersonaBusto(g, { x: 135, y: -25, s: 1.05, camisa: C_CASA.ambar, expresion: 'feliz' });
  svgEl('rect', { x: -195, y: 68, width: 390, height: 64, rx: 16, fill: C_CASA.verde, stroke: C_CASA.tinta, 'stroke-width': 5.5 }, g);
  textoSvg(g, 'HABLANDO EN PAZ OK', { x: 0, y: 110, fs: 28, color: C_CASA.blanco });
  return g;
}

export const beat13 = montarBeatPlanoSecuencia({
  numero: 13,
  anclas: ANCLAS,
  fondo: PALETA_POR_BEAT[13].fondo,
  velos: { color: C_CASA.mentaFondo, opacidadSup: 0.90, opacidadInf: 0.86 },
  titular: {
    texto: '¿CÓMO SE EVITA?',
    palabraAcento: 'EVITA?',
    colorAcento: C_CASA.verde,
    relleno: C_CASA.blanco,
    trazoColor: '#05070C',
  },
  bomba: {
    texto: '3 PASOS CLAROS',
    fondo: C_CASA.verde,
    color: C_CASA.tinta,
  },
  transicion: transicionBeatNumero(13),
  camara(t) {
    return {
      zoom: [1.0, 1.05],
      punch: [
        { t: 3.72, amp: 0.08 },
        { t: 5.62, amp: 0.06 },
      ],
    };
  },
  construir({ capas, ctx }) {
    const amb = poblarFondoCasa(capas, 13, { semilla: 113 });
    const caos = armarCaosBarrido(capas.heroe);
    const pasos = armarTresPasos(capas.heroe);
    const paz = armarFamiliaEnPaz(capas.frente);
    const anillo = crearAnillo(capas.frente, { color: C_CASA.verde, grosor: 7 });
    const fx = crearFXPantalla(null, { ctx });
    return { amb, caos, pasos, paz, anillo, fx };
  },
  render(o, t, { duracion }) {
    o.amb.animar(t);

    // SUB-ESCENA 1 (0.0 -> 3.0 s): Caos rojo barrido por haz verde
    const qBar = tramo(t, 2.25, 3.05, ease.inOut);
    ponerGrupo(o.caos.g, { x: mezcla(360, -400, qBar), y: 595, op: 1 - qBar });
    o.caos.haz.setAttribute('x', String(mezcla(-290, 260, qBar).toFixed(1)));

    // SUB-ESCENA 2 (3.0 -> 5.15 s): 3 pasos claros en cascada
    const q2Out = tramo(t, 4.95, 5.25, ease.in);
    ponerGrupo(o.pasos.g, { x: 360, y: 600, op: tramo(t, 3.05, 3.22, ease.out) * (1 - q2Out) });
    const ent = (el, tIni, y) => {
      const q = llegadaConPeso(tramo(t, tIni, tIni + 0.42, ease.lineal), 0.14);
      el.setAttribute('transform', `translate(${mezcla(660, 0, q).toFixed(1)}, ${y})`);
    };
    ent(o.pasos.p1, 3.25, -116);
    ent(o.pasos.p2, 3.65, 0);
    ent(o.pasos.p3, 4.05, 116);

    // SUB-ESCENA 3 (5.15 -> 7.2 s): Familia hablando en paz bajo cúpula verde
    const q3In = llegadaConPeso(tramo(t, 5.15, 5.65, ease.lineal), 0.14);
    ponerGrupo(o.paz, {
      x: 360,
      y: mezcla(860, 600, q3In) + Math.sin(t * 2.6) * 5,
      s: mezcla(0.7, 1.0, q3In),
      op: tramo(t, 5.15, 5.32, ease.out),
    });

    o.anillo.poner(t, 3.72, { x: 360, y: 600, r0: 45, r1: 255, dur: 0.44, col: C_CASA.verde });
    o.fx.flash(t / duracion, { inicio: 3.70 / duracion, duracion: 0.04, color: '#D6FFE8' });
  },
});
