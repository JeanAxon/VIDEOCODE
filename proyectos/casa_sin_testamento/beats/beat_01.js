// beat_01 — «CASA BLOQUEADA» · Acto 1 Gancho (entra: null · Frame 0 PORTADA scroll-stopper 100 %).
// Frame 0 (0.0–0.85 s): PORTADA DE ALTO IMPACTO — casa suspendida entre cadenas metálicas, candado rojo y cinta SIN TESTAMENTO.
// 0.85–2.45 s ("padres fallecen sin testamento"): corte a padres desvaneciéndose + hoja TESTAMENTO VACÍO rasgándose.
// 2.45–4.25 s ("su casa queda atrapada en el aire"): suelo se parte y cae, nubes corren abajo y casa sube encadenada.
// 4.25–5.80 s ("pero nadie te lo avisa"): candado gigante cae con impacto + alerta SIN AVISO + zoom dramático.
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
  dibujarCandado,
  montarBeatPlanoSecuencia,
} from '../utileria/escenaCasa.js';

function armarPortadaScrollStopper(padre) {
  const g = grupoPapel(padre, 360, 580);
  // Halo rojo/ámbar dramático de portada
  svgEl('circle', { cx: 0, cy: -10, r: 245, fill: '#3A1118', opacity: 0.92 }, g);
  svgEl('circle', { cx: 0, cy: -10, r: 220, fill: 'none', stroke: C_CASA.rojo, 'stroke-width': 6, 'stroke-dasharray': '20 12', opacity: 0.85 }, g);
  // Rayos de impacto radiales detrás de la casa
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2 + 0.3;
    svgEl('line', {
      x1: (Math.cos(a) * 155).toFixed(1),
      y1: (-10 + Math.sin(a) * 155).toFixed(1),
      x2: (Math.cos(a) * 265).toFixed(1),
      y2: (-10 + Math.sin(a) * 265).toFixed(1),
      stroke: C_CASA.ambar,
      'stroke-width': 7,
      'stroke-linecap': 'round',
      opacity: 0.72,
    }, g);
  }
  // Casa grande ligeramente inclinada flotando
  const gCasaP = svgEl('g', { transform: 'translate(0, -24) rotate(-3) scale(1.16)' }, g);
  dibujarCasaBase(gCasaP, { colorTecho: C_CASA.terracota, colorFachada: C_CASA.papel, colorPuerta: C_CASA.madera });

  // Cadenas metálicas cruzando la casa
  svgEl('line', { x1: -250, y1: -118, x2: 250, y2: 72, stroke: C_CASA.grisClaro, 'stroke-width': 15, 'stroke-dasharray': '18 10', 'stroke-linecap': 'round' }, g);
  svgEl('line', { x1: 250, y1: -118, x2: -250, y2: 72, stroke: C_CASA.grisClaro, 'stroke-width': 15, 'stroke-dasharray': '18 10', 'stroke-linecap': 'round' }, g);

  // Candado rojo brillante al frente
  const gCandP = svgEl('g', { transform: 'translate(0, 6)' }, g);
  dibujarCandado(gCandP, { color: C_CASA.rojo, s: 1.24 });

  // Cinta inferior de impacto inmediato (legible en miniatura de feed)
  sombraPapel(g, -238, 128, 476, 76, 16, 6, 8);
  svgEl('rect', { x: -238, y: 128, width: 476, height: 76, rx: 16, fill: C_CASA.ambar, stroke: C_CASA.tinta, 'stroke-width': 6.5 }, g);
  textoSvg(g, 'SIN TESTAMENTO', { x: 0, y: 179, fs: 40, color: C_CASA.tinta });

  return g;
}

function armarSueloPartible(padre) {
  const gIzq = grupoPapel(padre, 250, 725);
  svgEl('path', { d: 'M -210 -22 L 110 -22 L 94 26 L -210 26 Z', fill: C_CASA.verde, stroke: C_CASA.tinta, 'stroke-width': 6 }, gIzq);
  svgEl('path', { d: 'M -210 24 L 94 24 L 78 64 L -210 64 Z', fill: C_CASA.madera, stroke: C_CASA.tinta, 'stroke-width': 6 }, gIzq);

  const gDer = grupoPapel(padre, 470, 725);
  svgEl('path', { d: 'M -110 -22 L 210 -22 L 210 26 L -94 26 Z', fill: C_CASA.verde, stroke: C_CASA.tinta, 'stroke-width': 6 }, gDer);
  svgEl('path', { d: 'M -94 24 L 210 24 L 210 64 L -78 64 Z', fill: C_CASA.madera, stroke: C_CASA.tinta, 'stroke-width': 6 }, gDer);
  return { gIzq, gDer };
}

function armarTestamentoVacio(padre) {
  const g = grupoPapel(padre, 360, 610);
  sombraPapel(g, -156, -120, 312, 240, 18, 7, 9);
  svgEl('rect', { x: -156, y: -120, width: 312, height: 240, rx: 18, fill: C_CASA.papel, stroke: C_CASA.tinta, 'stroke-width': 6 }, g);
  svgEl('rect', { x: -132, y: -96, width: 264, height: 46, rx: 10, fill: C_CASA.terracota, stroke: C_CASA.tinta, 'stroke-width': 4 }, g);
  textoSvg(g, 'TESTAMENTO', { x: 0, y: -64, fs: 24, color: C_CASA.blanco });
  svgEl('rect', { x: -124, y: -32, width: 248, height: 122, rx: 12, fill: C_CASA.rojoClaro, stroke: C_CASA.rojo, 'stroke-width': 5, 'stroke-dasharray': '12 8' }, g);
  textoSvg(g, 'VACÍO', { x: 0, y: 42, fs: 42, color: C_CASA.rojo });
  return g;
}

function armarNubesAire(padre) {
  const g = grupoPapel(padre, 360, 745);
  for (const [cx, cy, s] of [[-175, 10, 1.05], [15, 28, 1.2], [185, 6, 0.95]]) {
    const n = svgEl('g', { transform: `translate(${cx}, ${cy}) scale(${s})` }, g);
    svgEl('circle', { cx: -32, cy: 8, r: 26, fill: C_CASA.blanco, stroke: C_CASA.tinta, 'stroke-width': 5 }, n);
    svgEl('circle', { cx: 0, cy: -6, r: 34, fill: C_CASA.blanco, stroke: C_CASA.tinta, 'stroke-width': 5 }, n);
    svgEl('circle', { cx: 34, cy: 8, r: 25, fill: C_CASA.blanco, stroke: C_CASA.tinta, 'stroke-width': 5 }, n);
    svgEl('rect', { x: -42, y: 4, width: 84, height: 28, fill: C_CASA.blanco }, n);
    svgEl('line', { x1: -50, y1: 32, x2: 52, y2: 32, stroke: C_CASA.tinta, 'stroke-width': 5, 'stroke-linecap': 'round' }, n);
  }
  return g;
}

function armarAlertaSinAviso(padre) {
  const g = grupoPapel(padre, 515, 440);
  sombraPapel(g, -118, -40, 236, 80, 18, 5, 7);
  svgEl('rect', { x: -118, y: -40, width: 236, height: 80, rx: 18, fill: C_CASA.tinta, stroke: C_CASA.rojo, 'stroke-width': 5 }, g);
  svgEl('circle', { cx: -80, cy: 0, r: 20, fill: C_CASA.rojo }, g);
  textoSvg(g, '!', { x: -80, y: 11, fs: 30, color: C_CASA.blanco });
  textoSvg(g, 'SIN AVISO', { x: 20, y: 9, fs: 25, color: C_CASA.blanco });
  return g;
}

export const beat01 = montarBeatPlanoSecuencia({
  numero: 1,
  anclas: ANCLAS,
  fondo: PALETA_POR_BEAT[1].fondo,
  velos: { color: C_CASA.crema, opacidadSup: 0.90, opacidadInf: 0.86 },
  titular: {
    texto: 'CASA BLOQUEADA',
    palabraAcento: 'BLOQUEADA',
    colorAcento: C_CASA.rojo,
    relleno: C_CASA.blanco,
    trazoColor: '#05070C',
    t0: 0,
  },
  bomba: {
    texto: 'EN EL AIRE',
    fondo: C_CASA.rojo,
    color: C_CASA.blanco,
  },
  transicion: transicionBeatNumero(1),
  camara(t, { tBomba }) {
    const zPush = tramo(t, 4.1, 5.4, ease.out);
    return {
      zoom: [1.0, 1.0 + 0.10 * zPush],
      rot: [0.3, -0.7],
      punch: [
        { t: 0.95, amp: 0.06 },
        { t: 2.95, amp: 0.07 },
        { t: tBomba, amp: 0.09 },
      ],
      sacudidas: [
        [2.95, 0.14, 7],
        [tBomba, 0.18, 10],
      ],
    };
  },
  construir({ capas, ctx }) {
    const amb = poblarFondoCasa(capas, 1, { semilla: 101 });
    const nubes = armarNubesAire(capas.medio);
    const suelo = armarSueloPartible(capas.medio);

    // Padres desvaneciéndose en micro-escena 2 (0.85–2.45 s)
    const gPadres = grupoPapel(capas.medio, 360, 640);
    dibujarPersonaBusto(gPadres, { x: -205, y: 0, s: 1.06, camisa: C_CASA.azul, pelo: C_CASA.gris, expresion: 'feliz' });
    dibujarPersonaBusto(gPadres, { x: 205, y: 0, s: 1.06, camisa: C_CASA.terracota, pelo: C_CASA.gris, expresion: 'feliz' });

    // Casa + cadenas para micro-escenas 2, 3 y 4
    const gCasa = grupoPapel(capas.heroe, 360, 598);
    const casa = dibujarCasaBase(gCasa, { colorTecho: C_CASA.terracota, colorFachada: C_CASA.papel, colorPuerta: C_CASA.madera });

    const gCadenas = grupoPapel(capas.heroe, 360, 560);
    svgEl('line', { x1: -260, y1: -110, x2: 260, y2: 110, stroke: C_CASA.grisClaro, 'stroke-width': 13, 'stroke-dasharray': '16 10', 'stroke-linecap': 'round' }, gCadenas);
    svgEl('line', { x1: 260, y1: -110, x2: -260, y2: 110, stroke: C_CASA.grisClaro, 'stroke-width': 13, 'stroke-dasharray': '16 10', 'stroke-linecap': 'round' }, gCadenas);

    // Hoja TESTAMENTO VACÍO
    const testVacio = armarTestamentoVacio(capas.frente);

    // Candado gigante + alerta SIN AVISO (micro-escena 4)
    const gCandado = grupoPapel(capas.frente, 360, 560);
    dibujarCandado(gCandado, { color: C_CASA.rojo, s: 1.15 });
    const alerta = armarAlertaSinAviso(capas.frente);

    // PORTADA SCROLL-STOPPER montada en frente desde t = 0.00 s (sale en 0.85 s con zoom-out energético)
    const portada = armarPortadaScrollStopper(capas.frente);

    const anillo = crearAnillo(capas.heroe, { color: C_CASA.rojo, grosor: 7 });
    const fx = crearFXPantalla(null, { ctx });
    return { amb, nubes, suelo, gPadres, gCasa, casa, gCadenas, testVacio, gCandado, alerta, portada, anillo, fx };
  },
  render(o, t, { duracion }) {
    o.amb.animar(t);

    // PORTADA (t = 0.00 -> 0.90 s): visible al 100 % en Frame 0 para frenar el scroll en el feed
    const qPortOut = tramo(t, 0.72, 1.02, ease.in);
    const pulsoPort = 1 + 0.03 * Math.sin(t * 10);
    ponerGrupo(o.portada, {
      x: 360,
      y: 575 - qPortOut * 40,
      s: pulsoPort * mezcla(1.0, 1.28, qPortOut),
      r: Math.sin(t * 6) * 1.6,
      op: 1 - qPortOut,
    });

    // Resto del relato entra limpio a partir de t = 0.80 s
    const qRelato = tramo(t, 0.80, 1.05, ease.out);

    // Micro-escena 2 (0.85 -> 2.55 s): padres elevándose + TESTAMENTO VACÍO
    const qFallece = tramo(t, 1.05, 2.15, ease.inOut);
    ponerGrupo(o.gPadres, {
      x: 360,
      y: mezcla(645, 490, qFallece),
      s: mezcla(1.0, 0.84, qFallece),
      op: qRelato * (1 - qFallece),
    });

    const qTestIn = llegadaConPeso(tramo(t, 1.20, 1.70, ease.lineal), 0.14);
    const qTestOut = tramo(t, 2.55, 2.95, ease.in);
    ponerGrupo(o.testVacio, {
      x: mezcla(360, 790, qTestOut),
      y: mezcla(860, 610, qTestIn) - qTestOut * 80,
      s: mezcla(0.5, 1.02, qTestIn),
      r: mezcla(-10, -4, qTestIn) + qTestOut * 22,
      op: tramo(t, 1.20, 1.38, ease.out) * (1 - qTestOut),
    });

    // Micro-escena 3 (2.6 -> 4.3 s): suelo se parte y cae, nubes corren abajo y casa sube encadenada
    const qAire = llegadaConPeso(tramo(t, 2.65, 3.45, ease.lineal), 0.12);
    ponerGrupo(o.suelo.gIzq, {
      x: mezcla(250, 145, qAire),
      y: mezcla(725, 960, qAire),
      r: mezcla(0, -24, qAire),
      op: qRelato * (1 - tramo(t, 3.0, 3.55, ease.out)),
    });
    ponerGrupo(o.suelo.gDer, {
      x: mezcla(470, 575, qAire),
      y: mezcla(725, 960, qAire),
      r: mezcla(0, 24, qAire),
      op: qRelato * (1 - tramo(t, 3.0, 3.55, ease.out)),
    });

    ponerGrupo(o.nubes, { x: 360 + Math.sin(t * 1.9) * 28, y: mezcla(870, 742, qAire), op: tramo(t, 2.65, 3.15, ease.out) });

    const vaiven = qAire > 0.1 ? Math.sin(t * 3.4) * 14 * qAire : 0;
    const rotCasa = qAire > 0.1 ? Math.sin(t * 2.5) * 6.5 * qAire : 0;
    const yCasa = mezcla(600, 540, qAire) + vaiven;
    ponerGrupo(o.gCasa, { x: 360, y: yCasa, s: mezcla(0.95, 1.04, qAire), r: rotCasa, op: qRelato });

    if (o.casa.gHumo) {
      const hy = -132 - ((t * 24) % 28);
      o.casa.gHumo.setAttribute('transform', `translate(${(70 + Math.sin(t * 3.5) * 7).toFixed(1)}, ${hy.toFixed(1)})`);
    }

    const qCad = tramo(t, 3.05, 3.55, ease.out);
    ponerGrupo(o.gCadenas, { x: 360, y: yCasa, s: mezcla(1.35, 1.0, qCad), r: rotCasa, op: qCad });

    // Micro-escena 4 (4.25 -> 5.8 s): candado rojo cae + tarjeta SIN AVISO + flash limpio (sin tapar frame 75 %/92 %)
    const tGolpe = 4.48;
    const qCand = llegadaConPeso(tramo(t, tGolpe - 0.25, tGolpe + 0.22, ease.lineal), 0.16);
    const pulsoC = t > tGolpe ? 1 + 0.08 * Math.sin((t - tGolpe) * 9) * Math.exp(-(t - tGolpe) * 1.6) : 1;
    ponerGrupo(o.gCandado, {
      x: 360,
      y: mezcla(210, yCasa + 24, qCand),
      s: mezcla(0.4, 1.08, qCand) * pulsoC,
      r: mezcla(-22, 0, qCand) + (t > tGolpe ? Math.sin((t - tGolpe) * 4.5) * 3.5 : 0),
      op: tramo(t, tGolpe - 0.25, tGolpe - 0.08, ease.out),
    });

    const qAl = llegadaConPeso(tramo(t, 4.92, 5.32, ease.lineal), 0.16);
    ponerGrupo(o.alerta, {
      x: mezcla(760, 505, qAl),
      y: 722 + Math.sin(t * 14) * 3,
      r: mezcla(14, -4, qAl),
      op: tramo(t, 4.90, 5.05, ease.out),
    });

    o.anillo.poner(t, tGolpe, { x: 360, y: yCasa + 24, r0: 55, r1: 265, dur: 0.45, col: C_CASA.rojo });
    o.fx.flash(t / duracion, { inicio: 4.55 / duracion, duracion: 0.04, color: '#FFE5DE' });
  },
});
