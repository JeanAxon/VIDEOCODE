// beat_03 — «¿SE LA QUEDA EL ESTADO?» · Acto 1.
// 3 micro-escenas full-frame (cero mitades vacías):
// 0.0–2.2 s ("¿El gobierno se queda con la propiedad?"): Capitolio gigante arriba + brazo intentando atrapar la casita.
// 2.2–4.8 s ("No, pero tampoco pasa sola a tus manos"): escudo NO verde expulsa al Estado; manos familiares chocan contra muro de cristal.
// 4.8–7.0 s ("Primero se enciende un pleito silencioso"): estalla escena roja de tira y afloja con mecha encendida y grieta eléctrica.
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

function armarGobiernoGigante(padre) {
  const g = grupoPapel(padre, 360, 565);
  sombraPapel(g, -220, -145, 440, 275, 22, 8, 10);
  svgEl('rect', { x: -220, y: -145, width: 440, height: 275, rx: 22, fill: C_CASA.grisClaro, stroke: C_CASA.tinta, 'stroke-width': 7 }, g);
  svgEl('polygon', { points: '-238,-92 0,-212 238,-92', fill: C_CASA.azul, stroke: C_CASA.tinta, 'stroke-width': 7, 'stroke-linejoin': 'round' }, g);
  for (const cx of [-160, -80, 0, 80, 160]) {
    svgEl('rect', { x: cx - 18, y: -92, width: 36, height: 158, rx: 5, fill: C_CASA.papel, stroke: C_CASA.tinta, 'stroke-width': 5 }, g);
  }
  svgEl('rect', { x: -230, y: 66, width: 460, height: 64, rx: 10, fill: C_CASA.azul, stroke: C_CASA.tinta, 'stroke-width': 6 }, g);
  textoSvg(g, 'GOBIERNO', { x: 0, y: 110, fs: 34, color: C_CASA.blanco });

  // Mini casita + flecha de captura bajando en 1.0–2.1 s
  const gCaptura = svgEl('g', { transform: 'translate(0, 178)' }, g);
  svgEl('polygon', { points: '-14,-36 14,-36 14,-6 32,-6 0,24 -32,-6 -14,-6', fill: C_CASA.rojo, stroke: C_CASA.tinta, 'stroke-width': 4 }, gCaptura);

  // Sello NO verde gigante
  const gNo = svgEl('g', {}, g);
  svgEl('circle', { cx: 0, cy: -12, r: 92, fill: C_CASA.verde, stroke: C_CASA.tinta, 'stroke-width': 8 }, gNo);
  textoSvg(gNo, 'NO', { x: 0, y: 16, fs: 72, color: C_CASA.blanco });
  return { g, gNo, gCaptura };
}

function armarMuroCristal(padre) {
  const g = grupoPapel(padre, 360, 595);
  // Casa al centro detrás de cúpula de cristal
  const gCasaM = svgEl('g', { transform: 'scale(0.82)' }, g);
  dibujarCasaBase(gCasaM, { colorTecho: C_CASA.terracota, colorFachada: C_CASA.papel, conChimenea: false });
  // Cúpula/barrera de vidrio azulado
  svgEl('rect', { x: -162, y: -154, width: 324, height: 288, rx: 28, fill: '#A8DCFF', 'fill-opacity': 0.36, stroke: '#228BE6', 'stroke-width': 7, 'stroke-dasharray': '18 10' }, g);
  svgEl('line', { x1: -128, y1: -118, x2: -62, y2: -138, stroke: C_CASA.blanco, 'stroke-width': 8, 'stroke-linecap': 'round', opacity: 0.8 }, g);

  // Dos manos intentando alcanzarla desde izquierda y derecha
  const mIzq = svgEl('g', { transform: 'translate(-220, 12)' }, g);
  svgEl('rect', { x: -64, y: -24, width: 104, height: 48, rx: 18, fill: '#F2C6A0', stroke: C_CASA.tinta, 'stroke-width': 5.5 }, mIzq);
  svgEl('circle', { cx: 36, cy: 0, r: 22, fill: '#F2C6A0', stroke: C_CASA.tinta, 'stroke-width': 5.5 }, mIzq);

  const mDer = svgEl('g', { transform: 'translate(220, 12)' }, g);
  svgEl('rect', { x: -40, y: -24, width: 104, height: 48, rx: 18, fill: '#F2C6A0', stroke: C_CASA.tinta, 'stroke-width': 5.5 }, mDer);
  svgEl('circle', { cx: -36, cy: 0, r: 22, fill: '#F2C6A0', stroke: C_CASA.tinta, 'stroke-width': 5.5 }, mDer);

  return { g, mIzq, mDer };
}

function armarTiraYAfloja(padre) {
  const g = grupoPapel(padre, 360, 595);
  // Fondo tarjeta roja dramática
  sombraPapel(g, -290, -172, 580, 344, 24, 8, 10);
  svgEl('rect', { x: -290, y: -172, width: 580, height: 344, rx: 24, fill: '#FFE2DD', stroke: C_CASA.rojo, 'stroke-width': 7 }, g);

  // Cuerda tensa de lado a lado
  svgEl('line', { x1: -210, y1: 16, x2: 210, y2: 16, stroke: C_CASA.madera, 'stroke-width': 12, 'stroke-linecap': 'round' }, g);

  // Dos hermanos enojados tirando fuerte
  const hIzq = dibujarPersonaBusto(g, { x: -195, y: 12, s: 1.24, camisa: C_CASA.terracota, expresion: 'enojado' });
  const hDer = dibujarPersonaBusto(g, { x: 195, y: 12, s: 1.24, camisa: C_CASA.azul, expresion: 'enojado' });

  // Casita atrapada al medio siendo jalada
  const gCasaT = svgEl('g', { transform: 'translate(0, -12) scale(0.68)' }, g);
  dibujarCasaBase(gCasaT, { colorTecho: C_CASA.terracota, colorFachada: C_CASA.papel, conChimenea: false });

  // Rayo/grieta roja gigante
  const grieta = svgEl('polyline', {
    points: '0,-166 -26,-88 28,-30 -32,38 22,96 -14,164',
    fill: 'none',
    stroke: C_CASA.rojo,
    'stroke-width': 13,
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
  }, g);

  return { g, hIzq, hDer, gCasaT, grieta };
}

export const beat03 = montarBeatPlanoSecuencia({
  numero: 3,
  anclas: ANCLAS,
  fondo: PALETA_POR_BEAT[3].fondo,
  velos: { color: C_CASA.crema, opacidadSup: 0.90, opacidadInf: 0.86 },
  titular: {
    texto: '¿SE LA QUEDA EL ESTADO?',
    palabraAcento: 'ESTADO?',
    colorAcento: C_CASA.verde,
    relleno: C_CASA.blanco,
    trazoColor: '#05070C',
  },
  bomba: {
    texto: 'PLEITO SILENCIOSO',
    fondo: C_CASA.rojo,
    color: C_CASA.blanco,
  },
  transicion: transicionBeatNumero(3),
  camara(t) {
    return {
      zoom: [1.0, 1.06],
      punch: [
        { t: 2.22, amp: 0.09 },
        { t: 5.38, amp: 0.09 },
      ],
      sacudidas: [
        [2.22, 0.16, 9],
        [5.38, 0.18, 10],
      ],
    };
  },
  construir({ capas, ctx }) {
    const amb = poblarFondoCasa(capas, 3, { semilla: 103 });
    const gob = armarGobiernoGigante(capas.heroe);
    const cristal = armarMuroCristal(capas.heroe);
    const pleito = armarTiraYAfloja(capas.frente);
    const anillo = crearAnillo(capas.frente, { color: C_CASA.rojo, grosor: 7 });
    const fx = crearFXPantalla(null, { ctx });
    return { amb, gob, cristal, pleito, anillo, fx };
  },
  render(o, t, { duracion }) {
    o.amb.animar(t);

    // SUB-ESCENA 1 (0.0 -> 2.85 s): Capitolio gigante + golpe verde NO en 2.22 s + expulsión
    const qIn1 = llegadaConPeso(tramo(t, 0.05, 0.65, ease.lineal), 0.12);
    const qNo = llegadaConPeso(tramo(t, 2.15, 2.52, ease.lineal), 0.18);
    const qOut1 = tramo(t, 2.70, 3.05, ease.in);
    ponerGrupo(o.gob.g, {
      x: mezcla(360, -420, qOut1),
      y: mezcla(645, 585, qIn1),
      s: mezcla(0.84, 1.02, qIn1),
      r: -18 * qOut1,
      op: 1 - qOut1,
    });
    o.gob.gNo.setAttribute('transform', `scale(${mezcla(0.01, 1.05, qNo).toFixed(3)}) rotate(${mezcla(-30, -8, qNo).toFixed(1)})`);
    o.gob.gNo.style.opacity = String(tramo(t, 2.15, 2.28, ease.out));
    const qCap = tramo(t, 0.95, 1.65, ease.back);
    o.gob.gCaptura.setAttribute('transform', `translate(0, ${mezcla(120, 168 + Math.sin(t * 10) * 8, qCap).toFixed(1)}) scale(${qCap.toFixed(3)})`);
    o.gob.gCaptura.style.opacity = String(tramo(t, 0.95, 1.15, ease.out) * (1 - tramo(t, 2.1, 2.3, ease.out)));

    // SUB-ESCENA 2 (2.9 -> 5.1 s): Casa tras barrera de cristal + manos rebotando
    const qIn2 = llegadaConPeso(tramo(t, 2.88, 3.30, ease.lineal), 0.12);
    const qOut2 = tramo(t, 4.95, 5.28, ease.in);
    ponerGrupo(o.cristal.g, {
      x: 360,
      y: mezcla(860, 600, qIn2) - qOut2 * 240,
      s: mezcla(0.75, 1.02, qIn2),
      op: tramo(t, 2.88, 3.05, ease.out) * (1 - qOut2),
    });
    const reboteMano = Math.abs(Math.sin((t - 3.2) * 5.8)) * 34;
    o.cristal.mIzq.setAttribute('transform', `translate(${(-228 + reboteMano).toFixed(1)}, 12)`);
    o.cristal.mDer.setAttribute('transform', `translate(${(228 - reboteMano).toFixed(1)}, 12)`);

    // SUB-ESCENA 3 (5.15 -> 7.0 s): Tira y afloja furioso con grieta eléctrica
    const qIn3 = llegadaConPeso(tramo(t, 5.15, 5.58, ease.lineal), 0.15);
    ponerGrupo(o.pleito.g, {
      x: 360,
      y: 600,
      s: mezcla(0.45, 1.0, qIn3),
      op: tramo(t, 5.15, 5.32, ease.out),
    });
    const tiron = Math.sin(t * 14) * 14;
    o.pleito.hIzq.setAttribute('transform', `translate(${(-198 - Math.abs(tiron)).toFixed(1)}, 12) rotate(${(-8 - Math.abs(tiron) * 0.4).toFixed(1)}) scale(1.24)`);
    o.pleito.hDer.setAttribute('transform', `translate(${(198 + Math.abs(tiron)).toFixed(1)}, 12) rotate(${(8 + Math.abs(tiron) * 0.4).toFixed(1)}) scale(1.24)`);
    o.pleito.gCasaT.setAttribute('transform', `translate(${(tiron * 0.7).toFixed(1)}, -12) rotate(${(tiron * 0.5).toFixed(1)}) scale(0.68)`);
    o.pleito.grieta.setAttribute('stroke-width', String((12 + Math.sin(t * 16) * 4).toFixed(1)));

    o.anillo.poner(t, 5.38, { x: 360, y: 600, r0: 50, r1: 275, dur: 0.44, col: C_CASA.rojo });
    o.fx.lineasImpacto(t / duracion, { inicio: 5.34 / duracion, duracion: 0.10, color: C_CASA.rojo });
  },
});
