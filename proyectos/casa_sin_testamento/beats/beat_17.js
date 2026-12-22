// beat_17 — «PASO 3: ESCRITURAS» · Acto 4 cierre (Modo Oscuro Esmeralda Stupy Doo).
// 0.0–2.6 s ("revisar hoy mismo que las escrituras"): lupa escanea escrituras abiertas con haz luminoso.
// 2.6–5.0 s ("estén inscritas en el registro público"): libro oficial REGISTRO PÚBLICO estampa OK INSCRITA.
// 5.0–7.9 s ("ninguna hipoteca vieja siga abierta en el papel"): sello verde CANCELADA OK aplasta etiqueta HIPOTECA VIEJA.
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

function armarRegistroPublico(padre) {
  const g = grupoPapel(padre, 360, 595);
  sombraPapel(g, -238, -168, 476, 336, 22, 8, 10);
  svgEl('rect', { x: -238, y: -168, width: 476, height: 336, rx: 22, fill: C_CASA.papel, stroke: C_CASA.azul, 'stroke-width': 7 }, g);
  svgEl('rect', { x: -210, y: -142, width: 420, height: 54, rx: 12, fill: C_CASA.azul }, g);
  textoSvg(g, 'REGISTRO PÚBLICO', { x: 0, y: -105, fs: 27, color: C_CASA.blanco });

  // Haz escáner horizontal
  const escaner = svgEl('rect', { x: -215, y: -65, width: 430, height: 18, rx: 6, fill: C_CASA.verde, opacity: 0.55 }, g);

  // Fila 1: Inscripción verificada
  svgEl('rect', { x: -195, y: -56, width: 390, height: 78, rx: 14, fill: '#E8F8F0', stroke: C_CASA.verde, 'stroke-width': 4.5 }, g);
  textoSvg(g, 'ESCRITURA', { x: -168, y: -8, fs: 26, color: C_CASA.tinta, ancla: 'start' });
  const gOk1 = svgEl('g', { transform: 'translate(105, -17)' }, g);
  svgEl('rect', { x: -72, y: -24, width: 144, height: 48, rx: 10, fill: C_CASA.verde }, gOk1);
  textoSvg(gOk1, 'INSCRITA OK', { x: 0, y: 8, fs: 20, color: C_CASA.blanco });

  // Fila 2: Hipoteca vieja -> CANCELADA OK
  svgEl('rect', { x: -195, y: 48, width: 390, height: 84, rx: 14, fill: '#FDECEC', stroke: C_CASA.rojo, 'stroke-width': 4.5 }, g);
  textoSvg(g, 'HIPOTECA VIEJA', { x: -168, y: 98, fs: 23, color: C_CASA.rojo, ancla: 'start' });
  const gCancel = svgEl('g', { transform: 'translate(92, 90)' }, g);
  svgEl('rect', { x: -86, y: -28, width: 172, height: 56, rx: 12, fill: C_CASA.verde, stroke: C_CASA.tinta, 'stroke-width': 4.5 }, gCancel);
  textoSvg(gCancel, 'CANCELADA OK', { x: 0, y: 9, fs: 21, color: C_CASA.blanco });

  return { g, escaner, gOk1, gCancel };
}

export const beat17 = montarBeatPlanoSecuencia({
  numero: 17,
  anclas: ANCLAS,
  fondo: PALETA_POR_BEAT[17].fondo,
  velos: { color: C_CASA.mentaFondo, opacidadSup: 0.90, opacidadInf: 0.86 },
  titular: {
    texto: 'PASO 3: ESCRITURAS',
    palabraAcento: 'ESCRITURAS',
    colorAcento: C_CASA.azul,
    relleno: C_CASA.blanco,
    trazoColor: '#05070C',
  },
  bomba: {
    texto: 'PAPELES AL DÍA',
    fondo: C_CASA.azul,
    color: C_CASA.blanco,
  },
  transicion: transicionBeatNumero(17),
  camara(t) {
    return {
      zoom: [1.0, 1.05],
      punch: [
        { t: 2.94, amp: 0.07 },
        { t: 5.90, amp: 0.08 },
      ],
    };
  },
  construir({ capas, ctx }) {
    const amb = poblarFondoCasa(capas, 17, { semilla: 117 });
    const reg = armarRegistroPublico(capas.heroe);
    const anillo = crearAnillo(capas.frente, { color: C_CASA.verde, grosor: 7 });
    const fx = crearFXPantalla(null, { ctx });
    return { amb, reg, anillo, fx };
  },
  render(o, t, { duracion }) {
    o.amb.animar(t);

    const qIn = llegadaConPeso(tramo(t, 0.05, 0.60, ease.lineal), 0.12);
    ponerGrupo(o.reg.g, {
      x: 360,
      y: mezcla(760, 600, qIn),
      s: mezcla(0.86, 1.0, qIn),
    });

    // Haz escáner sube y baja continuamente en el documento
    const yEsc = -60 + Math.sin(t * 3.4) * 95 + 85;
    o.reg.escaner.setAttribute('y', yEsc.toFixed(1));

    // Sello INSCRITA OK en 2.94 s
    const q1 = llegadaConPeso(tramo(t, 2.85, 3.30, ease.lineal), 0.18);
    o.reg.gOk1.setAttribute('transform', `translate(105, -17) scale(${mezcla(0.01, 1.0, q1).toFixed(3)})`);
    o.reg.gOk1.style.opacity = String(tramo(t, 2.85, 3.00, ease.out));

    // Sello CANCELADA OK sobre HIPOTECA VIEJA en 5.85 s
    const q2 = llegadaConPeso(tramo(t, 5.75, 6.22, ease.lineal), 0.18);
    const pul = t > 6.2 ? 1 + 0.04 * Math.sin((t - 6.2) * 6) : 1;
    o.reg.gCancel.setAttribute('transform', `translate(92, 90) scale(${(mezcla(0.01, 1.0, q2) * pul).toFixed(3)}) rotate(-4)`);
    o.reg.gCancel.style.opacity = String(tramo(t, 5.75, 5.90, ease.out));

    o.anillo.poner(t, 5.90, { x: 452, y: 690, r0: 35, r1: 210, dur: 0.42, col: C_CASA.verde });
    o.fx.flash(t / duracion, { inicio: 5.88 / duracion, duracion: 0.04, color: '#D6FFE8' });
  },
});
