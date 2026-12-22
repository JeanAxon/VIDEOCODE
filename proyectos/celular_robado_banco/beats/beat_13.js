// beat_13 — «CANDADO 1: PIN SIM» · Acto 4: 4 ranuras de blindaje + Candado #1 cayendo sobre el chip SIM dorado.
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
  dibujarTarjetaSim,
  dibujarCandadoEscudo,
  montarBeatPlanoSecuencia,
} from '../utileria/escenaCelular.js';

function armarBarra4Candados(padre) {
  const g = grupoPapel(padre, 360, 418);
  const nodos = [];
  for (let i = 0; i < 4; i += 1) {
    const cx = -165 + i * 110;
    const activo = i === 0;
    const c = svgEl('circle', {
      cx,
      cy: 0,
      r: 30,
      fill: activo ? C_CEL.verde : '#0E241D',
      stroke: activo ? C_CEL.papel : C_CEL.menta,
      'stroke-width': 4,
    }, g);
    textoSvg(g, String(i + 1), { x: cx, y: 11, fs: 28, color: activo ? C_CEL.tinta : C_CEL.grisClaro });
    nodos.push(c);
  }
  return { g, nodos };
}

export const beat13 = montarBeatPlanoSecuencia({
  numero: 13,
  anclas: ANCLAS,
  fondo: PALETA_POR_BEAT[13].fondo,
  velos: { color: C_CEL.esmeraldaFondo, opacidadSup: 0.90, opacidadInf: 0.86 },
  titular: {
    texto: 'CANDADO 1: PIN SIM',
    palabraAcento: 'PIN SIM',
    colorAcento: C_CEL.verde,
    relleno: C_CEL.blanco,
    trazoColor: '#04100C',
  },
  bomba: {
    texto: '4 CANDADOS GRATIS',
    fondo: C_CEL.verde,
    color: C_CEL.tinta,
  },
  transicion: transicionBeatNumero(13),
  camara(t, { tBomba }) {
    return {
      zoom: [1.0, 1.08],
      rot: [0.3, -0.4],
      punch: [{ t: tBomba, amp: 0.08 }],
      sacudidas: [[5.4, 0.14, 7]],
    };
  },
  construir({ capas, ctx }) {
    const amb = poblarFondoCelular(capas, 13, { semilla: 1313 });

    // Barra de progreso de los 4 candados
    const barra = armarBarra4Candados(capas.medio);

    // Chip SIM gigante al centro
    const gSim = grupoPapel(capas.heroe, 360, 610);
    dibujarTarjetaSim(gSim, { color: C_CEL.oro, s: 1.48, bloqueada: true });

    // Candado verde blindando el chip
    const gCand = grupoPapel(capas.frente, 470, 565);
    dibujarCandadoEscudo(gCand, { color: C_CEL.verde, s: 1.04, abierto: false });

    // Etiqueta PIN de 4 dígitos
    const gPin = grupoPapel(capas.frente, 360, 760);
    sombraPapel(gPin, -155, -34, 310, 68, 16, 5, 7);
    svgEl('rect', { x: -155, y: -34, width: 310, height: 68, rx: 16, fill: C_CEL.tinta, stroke: C_CEL.verde, 'stroke-width': 4.5 }, gPin);
    textoSvg(gPin, 'PIN SIM:  • • • •', { x: 0, y: 10, fs: 28, color: C_CEL.verdeClaro, fuente: 'JetBrains Mono, monospace' });

    const anillo = crearAnillo(capas.heroe, { color: C_CEL.verde, grosor: 7 });
    const fx = crearFXPantalla(null, { ctx });
    return { amb, barra, gSim, gCand, gPin, anillo, fx };
  },
  render(o, t) {
    o.amb.animar(t);
    const resp = respirarSutil(t, 2.3, 1);

    ponerGrupo(o.barra.g, { x: 360, y: 416 + Math.sin(t * 2.2) * 3, op: tramo(t, 0.1, 0.45, ease.out) });

    const qIn = llegadaConPeso(tramo(t, 0.08, 0.65, ease.lineal), 0.14);
    ponerGrupo(o.gSim, {
      x: 360,
      y: 615 + resp * 6,
      s: mezcla(0.7, 1.0, qIn),
      r: Math.sin(t * 2.1) * 2.5,
      op: tramo(t, 0.02, 0.22, ease.out),
    });

    const tLock = 4.65;
    const qC = llegadaConPeso(tramo(t, tLock - 0.35, tLock + 0.25, ease.lineal), 0.18);
    ponerGrupo(o.gCand, {
      x: 472,
      y: mezcla(320, 588, qC) + Math.sin(t * 3.0) * 5,
      s: mezcla(0.4, 1.04, qC),
      r: -6 + Math.sin(t * 3.5) * 3,
      op: tramo(t, tLock - 0.35, tLock - 0.12, ease.out),
    });

    const qPin = llegadaConPeso(tramo(t, 5.2, 5.75, ease.lineal), 0.14);
    ponerGrupo(o.gPin, {
      x: 360,
      y: mezcla(855, 766, qPin),
      s: mezcla(0.6, 1.0, qPin),
      op: tramo(t, 5.15, 5.38, ease.out),
    });

    o.anillo.poner(t, tLock, { x: 360, y: 615, r0: 60, r1: 270, dur: 0.5, col: C_CEL.verde });
    o.fx.lineasImpacto(tramo(t, tLock, tLock + 0.35, ease.out), { color: C_CEL.verde, opacidadMax: 0.34 });
  },
});
