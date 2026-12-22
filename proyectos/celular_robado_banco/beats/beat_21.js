// beat_21 — «ACTÍVALOS HOY» · Cierre compartible: celular blindado con 4 candados verdes en órbita + compartir a familia.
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
  dibujarSmartphone,
  dibujarCandadoEscudo,
  montarBeatPlanoSecuencia,
} from '../utileria/escenaCelular.js';

function armarInsigniaCandado(padre, etiqueta, color) {
  const g = grupoPapel(padre, 360, 580);
  dibujarCandadoEscudo(g, { color, s: 0.66, abierto: false });
  sombraPapel(g, -68, 44, 136, 36, 10, 4, 5);
  svgEl('rect', { x: -68, y: 44, width: 136, height: 36, rx: 10, fill: C_CEL.tinta, stroke: color, 'stroke-width': 3.5 }, g);
  textoSvg(g, etiqueta, { x: 0, y: 69, fs: 18, color: C_CEL.blanco });
  return g;
}

export const beat21 = montarBeatPlanoSecuencia({
  numero: 21,
  anclas: ANCLAS,
  fondo: PALETA_POR_BEAT[21].fondo,
  velos: { color: C_CEL.esmeraldaFondo, opacidadSup: 0.90, opacidadInf: 0.86 },
  titular: {
    texto: 'ACTÍVALOS HOY',
    palabraAcento: 'HOY',
    colorAcento: C_CEL.verde,
    relleno: C_CEL.blanco,
    trazoColor: '#04100C',
  },
  bomba: {
    texto: 'MÁNDALO A TU FAMILIA',
    fondo: C_CEL.oro,
    color: C_CEL.tinta,
  },
  transicion: transicionBeatNumero(21),
  camara(t, { tBomba }) {
    return {
      zoom: [1.0, 1.07],
      rot: [0.2, -0.2],
      punch: [{ t: tBomba, amp: 0.08 }],
    };
  },
  construir({ capas, ctx }) {
    const amb = poblarFondoCelular(capas, 21, { semilla: 2121 });

    // Aura de protección esmeralda detrás del smartphone
    const gAura = grupoPapel(capas.medio, 360, 575);
    svgEl('circle', { cx: 0, cy: 0, r: 230, fill: '#0E3A2B', opacity: '0.68' }, gAura);
    svgEl('circle', { cx: 0, cy: 0, r: 205, fill: 'none', stroke: C_CEL.verde, 'stroke-width': 5, 'stroke-dasharray': '18 12' }, gAura);

    // Smartphone central completamente blindado
    const gTel = grupoPapel(capas.heroe, 360, 575);
    dibujarSmartphone(gTel, {
      ancho: 206,
      alto: 356,
      estado: 'app',
      saldoTexto: 'SEGURO',
      etiquetaTop: '4 CANDADOS ON',
      colorAcento: C_CEL.verde,
      bordeColor: C_CEL.verde,
    });

    // 4 candados verdes orbitando el teléfono
    const c1 = armarInsigniaCandado(capas.frente, 'PIN SIM', C_CEL.verde);
    const c2 = armarInsigniaCandado(capas.frente, 'OCULTAR', C_CEL.menta);
    const c3 = armarInsigniaCandado(capas.frente, 'CORREO', C_CEL.cian);
    const c4 = armarInsigniaCandado(capas.frente, 'LÍMITE', C_CEL.oro);

    // Banner inferior cálido de compartir
    const gShare = grupoPapel(capas.frente, 360, 766);
    sombraPapel(gShare, -242, -38, 484, 76, 20, 6, 8);
    svgEl('rect', { x: -242, y: -38, width: 484, height: 76, rx: 20, fill: C_CEL.oro, stroke: C_CEL.tinta, 'stroke-width': 5.5 }, gShare);
    textoSvg(gShare, 'COMPÁRTELO CON TU FAMILIA', { x: 0, y: 11, fs: 26, color: C_CEL.tinta });

    const anillo = crearAnillo(capas.heroe, { color: C_CEL.verde, grosor: 7 });
    const fx = crearFXPantalla(null, { ctx });
    return { amb, gAura, gTel, c1, c2, c3, c4, gShare, anillo, fx };
  },
  render(o, t, { tBomba }) {
    o.amb.animar(t);
    const resp = respirarSutil(t, 2.3, 1);

    ponerGrupo(o.gAura, { x: 360, y: 575, s: 0.96 + 0.05 * Math.sin(t * 2.8), r: (t * 14) % 360, op: 0.9 });

    const qIn = llegadaConPeso(tramo(t, 0.08, 0.65, ease.lineal), 0.14);
    ponerGrupo(o.gTel, {
      x: 360,
      y: 575 + resp * 6,
      s: mezcla(0.8, 0.96, qIn),
      op: tramo(t, 0.02, 0.22, ease.out),
    });

    const posiciones = [
      [o.c1, 152, 470, 0.6],
      [o.c2, 568, 470, 1.0],
      [o.c3, 152, 650, 1.4],
      [o.c4, 568, 650, 1.8],
    ];
    posiciones.forEach(([nodo, px, py, t0], i) => {
      const q = llegadaConPeso(tramo(t, t0, t0 + 0.55, ease.lineal), 0.16);
      ponerGrupo(nodo, {
        x: mezcla(360, px, q) + Math.sin(t * 2.6 + i) * 6,
        y: mezcla(575, py, q) + Math.cos(t * 2.4 + i) * 6,
        s: mezcla(0.35, 0.94, q),
        r: Math.sin(t * 3.0 + i) * 3,
        op: tramo(t, t0, t0 + 0.22, ease.out),
      });
    });

    const qSh = llegadaConPeso(tramo(t, 4.4, 5.05, ease.lineal), 0.16);
    ponerGrupo(o.gShare, {
      x: 360,
      y: mezcla(860, 764, qSh),
      s: mezcla(0.55, 0.98, qSh) * (1 + 0.025 * Math.sin(t * 6)),
      op: tramo(t, 4.35, 4.6, ease.out),
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 575, r0: 60, r1: 270, dur: 0.55, col: C_CEL.verde });
    o.fx.lineasImpacto(tramo(t, tBomba, tBomba + 0.35, ease.out), { color: C_CEL.oro, opacidadMax: 0.30 });
  },
});
