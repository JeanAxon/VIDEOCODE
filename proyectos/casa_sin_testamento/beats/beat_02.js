// beat_02 — «NADIE PUEDE VENDER» · Acto 1.
// 3 micro-escenas con cambios fuertes en cada fotograma:
// 0.0–1.9 s ("hijos se sientan en la mesa"): 3 hermanos llegan a la mesa con rostros felices.
// 1.9–3.4 s ("con las escrituras en la mano"): zoom macro al documento ESCRITURAS con lupa girando.
// 3.4–4.9 s ("nadie puede vender"): letrero SE VENDE se parte en dos con X roja gigante.
// 4.9–6.5 s ("ni hipotecar esa casa"): bóveda HIPOTECA se cierra tras barrotes + caras en shock.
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

function armarEscenaMesa(padre) {
  const g = grupoPapel(padre, 360, 600);
  // 3 hermanos felices
  const h1 = dibujarPersonaBusto(g, { x: -165, y: -96, s: 1.15, camisa: C_CASA.azul, expresion: 'feliz' });
  const h2 = dibujarPersonaBusto(g, { x: 0, y: -112, s: 1.24, camisa: C_CASA.verde, expresion: 'feliz' });
  const h3 = dibujarPersonaBusto(g, { x: 165, y: -96, s: 1.15, camisa: C_CASA.ambar, expresion: 'feliz' });
  // Mesa robusta
  sombraPapel(g, -278, -24, 556, 148, 22, 8, 10);
  svgEl('rect', { x: -278, y: -24, width: 556, height: 148, rx: 22, fill: C_CASA.madera, stroke: C_CASA.tinta, 'stroke-width': 6.5 }, g);
  svgEl('rect', { x: -252, y: -4, width: 504, height: 108, rx: 14, fill: C_CASA.maderaClara, stroke: C_CASA.tinta, 'stroke-width': 4 }, g);
  // Carpeta de escrituras deslizándose sobre la mesa
  const gCarpeta = svgEl('g', { transform: 'translate(0, 48)' }, g);
  svgEl('rect', { x: -130, y: -38, width: 260, height: 76, rx: 12, fill: C_CASA.papel, stroke: C_CASA.tinta, 'stroke-width': 5 }, gCarpeta);
  textoSvg(gCarpeta, 'ESCRITURAS', { x: 0, y: 10, fs: 26, color: C_CASA.terracota });
  return { g, h1, h2, h3, gCarpeta };
}

function armarEscenaEscrituraMacro(padre) {
  const g = grupoPapel(padre, 360, 590);
  sombraPapel(g, -215, -165, 430, 330, 24, 8, 10);
  svgEl('rect', { x: -215, y: -165, width: 430, height: 330, rx: 24, fill: C_CASA.papel, stroke: C_CASA.tinta, 'stroke-width': 7 }, g);
  svgEl('rect', { x: -188, y: -138, width: 376, height: 56, rx: 12, fill: C_CASA.terracota, stroke: C_CASA.tinta, 'stroke-width': 5 }, g);
  textoSvg(g, 'ESCRITURA OFICIAL', { x: 0, y: -100, fs: 27, color: C_CASA.blanco });
  for (let i = 0; i < 4; i += 1) {
    svgEl('rect', { x: -176, y: -56 + i * 32, width: 240 - i * 18, height: 14, rx: 7, fill: C_CASA.grisClaro }, g);
  }
  // Sello dorado notarial
  svgEl('circle', { cx: 120, cy: 62, r: 44, fill: C_CASA.oroClaro, stroke: C_CASA.tinta, 'stroke-width': 5.5 }, g);
  textoSvg(g, 'CASA', { x: 120, y: 70, fs: 22, color: C_CASA.tinta });

  // Lupa animada buscando la firma
  const gLupa = svgEl('g', { transform: 'translate(-40, 20)' }, g);
  svgEl('line', { x1: 42, y1: 42, x2: 105, y2: 105, stroke: C_CASA.tinta, 'stroke-width': 18, 'stroke-linecap': 'round' }, gLupa);
  svgEl('circle', { cx: 0, cy: 0, r: 62, fill: '#E5F4FF', 'fill-opacity': 0.72, stroke: C_CASA.tinta, 'stroke-width': 9 }, gLupa);
  textoSvg(gLupa, '?', { x: 0, y: 20, fs: 54, color: C_CASA.rojo });
  return { g, gLupa };
}

function armarBloqueosFinales(padre) {
  const g = grupoPapel(padre, 360, 600);

  // Izquierda: Letrero SE VENDE partido en 2
  const gVende = svgEl('g', { transform: 'translate(-155, -24)' }, g);
  // Poste
  svgEl('rect', { x: -12, y: 38, width: 24, height: 142, rx: 6, fill: C_CASA.madera, stroke: C_CASA.tinta, 'stroke-width': 5 }, gVende);
  const vIzq = svgEl('g', {}, gVende);
  svgEl('rect', { x: -125, y: -84, width: 122, height: 128, rx: 12, fill: C_CASA.verde, stroke: C_CASA.tinta, 'stroke-width': 6 }, vIzq);
  textoSvg(vIzq, 'SE', { x: -64, y: -12, fs: 38, color: C_CASA.blanco });
  const vDer = svgEl('g', {}, gVende);
  svgEl('rect', { x: 3, y: -84, width: 122, height: 128, rx: 12, fill: C_CASA.verde, stroke: C_CASA.tinta, 'stroke-width': 6 }, vDer);
  textoSvg(vDer, 'VENDE', { x: 64, y: -12, fs: 28, color: C_CASA.blanco });
  const xRoja = svgEl('g', {}, gVende);
  svgEl('line', { x1: -98, y1: -88, x2: 98, y2: 52, stroke: C_CASA.rojo, 'stroke-width': 18, 'stroke-linecap': 'round' }, xRoja);
  svgEl('line', { x1: 98, y1: -88, x2: -98, y2: 52, stroke: C_CASA.rojo, 'stroke-width': 18, 'stroke-linecap': 'round' }, xRoja);

  // Derecha: Tarjeta BANCO / HIPOTECA enjaulada tras barrotes
  const gHip = svgEl('g', { transform: 'translate(155, -24)' }, g);
  sombraPapel(gHip, -124, -92, 248, 224, 18, 7, 9);
  svgEl('rect', { x: -124, y: -92, width: 248, height: 224, rx: 18, fill: C_CASA.azul, stroke: C_CASA.tinta, 'stroke-width': 6 }, gHip);
  textoSvg(gHip, 'BANCO', { x: 0, y: -42, fs: 24, color: C_CASA.oroClaro });
  textoSvg(gHip, 'HIPOTECA', { x: 0, y: 12, fs: 32, color: C_CASA.blanco });
  textoSvg(gHip, '$$$', { x: 0, y: 66, fs: 38, color: C_CASA.oroClaro, mono: true });
  // Barrotes cayendo encima (sin tapar título)
  const gBarrotes = svgEl('g', {}, gHip);
  for (const bx of [-96, -50, 50, 96]) {
    svgEl('rect', { x: bx - 5, y: -96, width: 10, height: 232, rx: 4, fill: C_CASA.tinta, opacity: 0.85 }, gBarrotes);
  }
  svgEl('rect', { x: -108, y: -22, width: 216, height: 52, rx: 12, fill: C_CASA.rojo, stroke: C_CASA.tinta, 'stroke-width': 5 }, gBarrotes);
  textoSvg(gBarrotes, 'RECHAZADA', { x: 0, y: 12, fs: 24, color: C_CASA.blanco });

  // Dos hermanos en shock abajo
  const gShock = svgEl('g', { transform: 'translate(0, 178)' }, g);
  dibujarPersonaBusto(gShock, { x: -115, y: 0, s: 0.92, camisa: C_CASA.terracota, expresion: 'sorpresa' });
  dibujarPersonaBusto(gShock, { x: 115, y: 0, s: 0.92, camisa: C_CASA.ambar, expresion: 'sorpresa' });

  return { g, gVende, vIzq, vDer, xRoja, gHip, gBarrotes, gShock };
}

export const beat02 = montarBeatPlanoSecuencia({
  numero: 2,
  anclas: ANCLAS,
  fondo: PALETA_POR_BEAT[2].fondo,
  velos: { color: C_CASA.crema, opacidadSup: 0.90, opacidadInf: 0.86 },
  titular: {
    texto: 'NADIE PUEDE VENDER',
    palabraAcento: 'VENDER',
    colorAcento: C_CASA.rojo,
    relleno: C_CASA.blanco,
    trazoColor: '#05070C',
  },
  bomba: false,
  transicion: transicionBeatNumero(2),
  camara(t) {
    return {
      zoom: [1.0, 1.07],
      punch: [
        { t: 2.08, amp: 0.06 },
        { t: 4.48, amp: 0.09 },
        { t: 5.14, amp: 0.08 },
      ],
      sacudidas: [
        [4.48, 0.16, 9],
        [5.14, 0.16, 9],
      ],
    };
  },
  construir({ capas, ctx }) {
    const amb = poblarFondoCasa(capas, 2, { semilla: 102 });
    const mesa = armarEscenaMesa(capas.heroe);
    const macro = armarEscenaEscrituraMacro(capas.heroe);
    const bloqueos = armarBloqueosFinales(capas.frente);
    const anillo = crearAnillo(capas.frente, { color: C_CASA.rojo, grosor: 7 });
    const fx = crearFXPantalla(null, { ctx });
    return { amb, mesa, macro, bloqueos, anillo, fx };
  },
  render(o, t, { duracion }) {
    o.amb.animar(t);

    // SUB-ESCENA 1 (0.0 -> 2.0 s): Mesa con 3 hermanos felices y carpeta deslizándose
    const q1Out = tramo(t, 1.85, 2.15, ease.in);
    const qH = llegadaConPeso(tramo(t, 0.05, 0.70, ease.lineal), 0.12);
    ponerGrupo(o.mesa.g, {
      x: mezcla(360, -320, q1Out),
      y: mezcla(640, 610, qH),
      s: mezcla(0.88, 1.0, qH),
      op: 1 - q1Out,
    });
    const qCarp = tramo(t, 0.85, 1.55, ease.back);
    o.mesa.gCarpeta.setAttribute('transform', `translate(0, ${mezcla(120, 48, qCarp).toFixed(1)}) rotate(${mezcla(-8, 0, qCarp).toFixed(1)})`);

    // SUB-ESCENA 2 (2.0 -> 3.6 s): Macro ESCRITURA OFICIAL con lupa escaneando
    const q2In = llegadaConPeso(tramo(t, 1.95, 2.38, ease.lineal), 0.12);
    const q2Out = tramo(t, 3.45, 3.78, ease.in);
    ponerGrupo(o.macro.g, {
      x: mezcla(760, 360, q2In) - q2Out * 720,
      y: 595,
      s: mezcla(0.82, 1.02, q2In),
      r: mezcla(6, 0, q2In) - q2Out * 12,
      op: tramo(t, 1.95, 2.15, ease.out) * (1 - q2Out),
    });
    const lx = -65 + Math.sin(t * 4.5) * 90;
    const ly = -20 + Math.cos(t * 3.8) * 45;
    o.macro.gLupa.setAttribute('transform', `translate(${lx.toFixed(1)}, ${ly.toFixed(1)}) rotate(${(Math.sin(t * 3) * 14).toFixed(1)})`);

    // SUB-ESCENA 3 (3.6 -> 6.5 s): SE VENDE se parte en 2 (4.48s) + HIPOTECA tras barrotes (5.14s)
    const q3In = llegadaConPeso(tramo(t, 3.60, 4.05, ease.lineal), 0.12);
    ponerGrupo(o.bloqueos.g, {
      x: 360,
      y: mezcla(860, 575, q3In),
      op: tramo(t, 3.60, 3.80, ease.out),
    });

    // Rompimiento de SE VENDE en t = 4.48 s
    const qRompe = llegadaConPeso(tramo(t, 4.38, 4.82, ease.lineal), 0.16);
    o.bloqueos.vIzq.setAttribute('transform', `translate(${(-18 * qRompe).toFixed(1)}, ${(14 * qRompe).toFixed(1)}) rotate(${(-14 * qRompe).toFixed(1)})`);
    o.bloqueos.vDer.setAttribute('transform', `translate(${(18 * qRompe).toFixed(1)}, ${(14 * qRompe).toFixed(1)}) rotate(${(14 * qRompe).toFixed(1)})`);
    o.bloqueos.xRoja.setAttribute('transform', `scale(${mezcla(0.01, 1.08, qRompe).toFixed(3)})`);
    o.bloqueos.xRoja.style.opacity = String(tramo(t, 4.38, 4.52, ease.out));

    // Entrada de HIPOTECA y caída de barrotes en t = 5.14 s
    const qHipIn = llegadaConPeso(tramo(t, 4.85, 5.20, ease.lineal), 0.12);
    o.bloqueos.gHip.setAttribute('transform', `translate(${mezcla(420, 155, qHipIn).toFixed(1)}, -24)`);
    const qBar = llegadaConPeso(tramo(t, 5.14, 5.55, ease.lineal), 0.15);
    o.bloqueos.gBarrotes.setAttribute('transform', `translate(0, ${mezcla(-290, 0, qBar).toFixed(1)})`);
    o.bloqueos.gBarrotes.style.opacity = String(tramo(t, 5.14, 5.26, ease.out));

    // Hermanos en shock saltan abajo al ver ambos rechazos
    const qSh = llegadaConPeso(tramo(t, 5.25, 5.65, ease.lineal), 0.14);
    o.bloqueos.gShock.setAttribute('transform', `translate(0, ${mezcla(290, 182, qSh).toFixed(1)})`);
    o.bloqueos.gShock.style.opacity = String(tramo(t, 5.25, 5.42, ease.out));

    o.anillo.poner(t, 4.48, { x: 205, y: 550, r0: 35, r1: 195, dur: 0.36, col: C_CASA.rojo });
    o.fx.flash(t / duracion, { inicio: 4.46 / duracion, duracion: 0.04, color: '#FFE8E5' });
  },
});
