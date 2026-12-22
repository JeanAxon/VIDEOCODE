// beat_03 — «¿EL BANCO RESPONDE?» · Acto 1: fachada bancaria + reclamo + sello gigante RECHAZADO.
import {
  ease,
  tramo,
  mezcla,
  llegadaConPeso,
  respirarSutil,
  crearAnillo,
} from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C_CEL,
  PALETA_POR_BEAT,
  transicionBeatNumero,
  poblarFondoCelular,
  grupoPapel,
  ponerGrupo,
  sombraPapel,
  textoSvg,
  svgEl,
  dibujarBancoEdificio,
  dibujarSelloPapel,
  montarBeatPlanoSecuencia,
} from '../utileria/escenaCelular.js';

function armarHojaReclamo(padre) {
  const g = grupoPapel(padre, 360, 620);
  sombraPapel(g, -154, -104, 308, 208, 18, 7, 9);
  svgEl('rect', { x: -154, y: -104, width: 308, height: 208, rx: 18, fill: C_CEL.papel, stroke: C_CEL.tinta, 'stroke-width': 6 }, g);
  svgEl('rect', { x: -130, y: -82, width: 260, height: 42, rx: 10, fill: C_CEL.chasis }, g);
  textoSvg(g, 'RECLAMO POR ROBO', { x: 0, y: -54, fs: 21, color: C_CEL.blanco });
  for (let i = 0; i < 3; i += 1) {
    svgEl('rect', { x: -124, y: -22 + i * 32, width: 248 - i * 38, height: 14, rx: 6, fill: C_CEL.grisClaro }, g);
  }
  return g;
}

export const beat03 = montarBeatPlanoSecuencia({
  numero: 3,
  anclas: ANCLAS,
  fondo: PALETA_POR_BEAT[3].fondo,
  velos: { color: C_CEL.nocheFondo, opacidadSup: 0.90, opacidadInf: 0.86 },
  titular: {
    texto: '¿EL BANCO RESPONDE?',
    palabraAcento: 'RESPONDE?',
    colorAcento: C_CEL.rojo,
    relleno: C_CEL.blanco,
    trazoColor: '#05070C',
  },
  bomba: {
    texto: 'CASI SIEMPRE NO',
    fondo: C_CEL.rojo,
    color: C_CEL.blanco,
  },
  transicion: transicionBeatNumero(3),
  camara(t, { tBomba }) {
    return {
      zoom: [1.0, 1.09],
      rot: [0.4, -0.5],
      punch: [{ t: tBomba, amp: 0.09 }],
      sacudidas: [[3.45, 0.18, 10]],
    };
  },
  construir({ capas, ctx }) {
    const amb = poblarFondoCelular(capas, 3, { semilla: 303 });

    // Edificio banco en capa medio-héroe
    const gBanco = grupoPapel(capas.heroe, 360, 505);
    dibujarBancoEdificio(gBanco, { colorFachada: C_CEL.papel, colorTecho: C_CEL.chasis, acento: C_CEL.cian, s: 1.02 });

    // Hoja de reclamo subiendo frente al banco
    const gHoja = armarHojaReclamo(capas.heroe);

    // Sello gigante RECHAZADO
    const gSello = grupoPapel(capas.frente, 360, 625);
    dibujarSelloPapel(gSello, { texto: 'RECHAZADO', color: C_CEL.rojo, ancho: 365, alto: 102 });

    const anillo = crearAnillo(capas.heroe, { color: C_CEL.rojo, grosor: 7 });
    const fx = crearFXPantalla(null, { ctx });
    return { amb, gBanco, gHoja, gSello, anillo, fx };
  },
  render(o, t, { duracion }) {
    o.amb.animar(t);
    const qIn = llegadaConPeso(tramo(t, 0.05, 0.60, ease.lineal), 0.12);
    const resp = respirarSutil(t, 2.5, 1);

    ponerGrupo(o.gBanco, {
      x: 360,
      y: mezcla(445, 502, qIn) + resp * 5,
      s: mezcla(0.86, 1.0, qIn),
      op: tramo(t, 0.02, 0.22, ease.out),
    });

    const qHoja = llegadaConPeso(tramo(t, 1.15, 1.75, ease.lineal), 0.14);
    ponerGrupo(o.gHoja, {
      x: 360,
      y: mezcla(870, 650, qHoja) + Math.sin(t * 2.2) * 5,
      s: mezcla(0.7, 1.0, qHoja),
      r: mezcla(8, -2, qHoja) + Math.sin(t * 1.9) * 1.2,
      op: tramo(t, 1.10, 1.32, ease.out),
    });

    // Golpe del sello en t = 3.45 s (sincronizado con sello_goma)
    const tSello = 3.45;
    const qSello = llegadaConPeso(tramo(t, tSello - 0.22, tSello + 0.20, ease.lineal), 0.18);
    const pulsoS = t > tSello ? 1 + 0.05 * Math.sin((t - tSello) * 7.5) * Math.exp(-(t - tSello) * 1.1) : 1;
    ponerGrupo(o.gSello, {
      x: 360 + (t > tSello ? Math.sin(t * 3.4) * 4 : 0),
      y: mezcla(290, 646, qSello),
      s: mezcla(1.85, 1.02, qSello) * pulsoS,
      r: -11 + (t > tSello ? Math.sin(t * 2.8) * 2.2 : 0),
      op: tramo(t, tSello - 0.22, tSello - 0.08, ease.out),
    });

    o.anillo.poner(t, tSello, { x: 360, y: 646, r0: 65, r1: 270, dur: 0.48, col: C_CEL.rojo });
    o.fx.lineasImpacto(tramo(t, tSello, tSello + 0.35, ease.out), { color: C_CEL.rojo, opacidadMax: 0.42 });
  },
});
