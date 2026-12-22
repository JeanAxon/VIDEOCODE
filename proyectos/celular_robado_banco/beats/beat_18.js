// beat_18 — «PRIMEROS 10 MINUTOS» · Acto 5: cronómetro rojo 10:00 + corte de señal operadora -> bloqueo bancario.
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
  dibujarCronometro,
  dibujarBancoEdificio,
  montarBeatPlanoSecuencia,
} from '../utileria/escenaCelular.js';

function armarTorreOperadora(padre) {
  const g = grupoPapel(padre, 200, 710);
  sombraPapel(g, -124, -76, 248, 152, 20, 6, 8);
  svgEl('rect', { x: -124, y: -76, width: 248, height: 152, rx: 20, fill: '#12223A', stroke: C_CEL.ambar, 'stroke-width': 5 }, g);
  // Antena SVG
  svgEl('path', { d: 'M -28 24 L 0 -46 L 28 24', fill: 'none', stroke: C_CEL.papel, 'stroke-width': 6, 'stroke-linejoin': 'round' }, g);
  svgEl('line', { x1: -18, y1: -4, x2: 18, y2: -4, stroke: C_CEL.papel, 'stroke-width': 5 }, g);
  svgEl('circle', { cx: 0, cy: -48, r: 9, fill: C_CEL.ambar }, g);
  // Cruz roja de corte de línea
  const corte = svgEl('g', {}, g);
  svgEl('line', { x1: -46, y1: -56, x2: 46, y2: 34, stroke: C_CEL.rojo, 'stroke-width': 10, 'stroke-linecap': 'round' }, corte);
  svgEl('line', { x1: 46, y1: -56, x2: -46, y2: 34, stroke: C_CEL.rojo, 'stroke-width': 10, 'stroke-linecap': 'round' }, corte);
  textoSvg(g, '1. OPERADORA', { x: 0, y: 60, fs: 21, color: C_CEL.ambar });
  return { g, corte };
}

export const beat18 = montarBeatPlanoSecuencia({
  numero: 18,
  anclas: ANCLAS,
  fondo: PALETA_POR_BEAT[18].fondo,
  velos: { color: C_CEL.indigoFondo, opacidadSup: 0.90, opacidadInf: 0.86 },
  titular: {
    texto: 'PRIMEROS 10 MINUTOS',
    palabraAcento: '10 MINUTOS',
    colorAcento: C_CEL.rojo,
    relleno: C_CEL.blanco,
    trazoColor: '#050A14',
  },
  bomba: {
    texto: 'CORTA LA LÍNEA',
    fondo: C_CEL.rojo,
    color: C_CEL.blanco,
  },
  transicion: transicionBeatNumero(18),
  camara(t, { tBomba }) {
    return {
      zoom: [1.0, 1.08],
      rot: [-0.4, 0.4],
      punch: [{ t: tBomba, amp: 0.08 }],
      sacudidas: [[4.5, 0.14, 8]],
    };
  },
  construir({ capas, ctx }) {
    const amb = poblarFondoCelular(capas, 18, { semilla: 1818 });

    // Cronómetro rojo arriba-centro
    const gCrono = grupoPapel(capas.heroe, 360, 488);
    const crono = dibujarCronometro(gCrono, { color: C_CEL.rojo, texto: '10:00', s: 0.92 });

    // Paso 1: Operadora (izquierda)
    const op = armarTorreOperadora(capas.frente);

    // Paso 2: Banco (derecha)
    const gBancoBox = grupoPapel(capas.frente, 520, 710);
    sombraPapel(gBancoBox, -124, -76, 248, 152, 20, 6, 8);
    svgEl('rect', { x: -124, y: -76, width: 248, height: 152, rx: 20, fill: '#12223A', stroke: C_CEL.cian, 'stroke-width': 5 }, gBancoBox);
    const gB = svgEl('g', { transform: 'translate(0, -14) scale(0.42)' }, gBancoBox);
    dibujarBancoEdificio(gB, { colorFachada: C_CEL.papel, colorTecho: C_CEL.chasis, acento: C_CEL.cian });
    textoSvg(gBancoBox, '2. BANCO', { x: 0, y: 60, fs: 21, color: C_CEL.cianClaro });

    const anillo = crearAnillo(capas.heroe, { color: C_CEL.rojo, grosor: 7 });
    const fx = crearFXPantalla(null, { ctx });
    return { amb, gCrono, crono, op, gBancoBox, anillo, fx };
  },
  render(o, t) {
    o.amb.animar(t);
    const resp = respirarSutil(t, 2.0, 1);

    const qIn = llegadaConPeso(tramo(t, 0.08, 0.65, ease.lineal), 0.14);
    ponerGrupo(o.gCrono, {
      x: 360,
      y: mezcla(380, 488, qIn) + resp * 5,
      s: mezcla(0.7, 0.96, qIn),
      r: Math.sin(t * 4.5) * 2.5,
      op: tramo(t, 0.02, 0.22, ease.out),
    });

    // Cuenta regresiva real de 10:00 -> 09:42 + aguja rápida
    const segRest = Math.max(0, 600 - Math.floor(t * 4));
    const mm = String(Math.floor(segRest / 60)).padStart(2, '0');
    const ss = String(segRest % 60).padStart(2, '0');
    o.crono.txt.textContent = `${mm}:${ss}`;
    o.crono.aguja.setAttribute('transform', `rotate(${((t * 140) % 360).toFixed(1)})`);

    const qOp = llegadaConPeso(tramo(t, 3.6, 4.25, ease.lineal), 0.16);
    ponerGrupo(o.op.g, {
      x: mezcla(-100, 198, qOp),
      y: 716 + Math.sin(t * 3.0) * 4,
      s: mezcla(0.65, 0.96, qOp),
      op: tramo(t, 3.55, 3.78, ease.out),
    });
    o.op.corte.setAttribute('opacity', tramo(t, 4.4, 4.65, ease.out).toFixed(2));

    const qBan = llegadaConPeso(tramo(t, 5.4, 6.0, ease.lineal), 0.16);
    ponerGrupo(o.gBancoBox, {
      x: mezcla(820, 522, qBan),
      y: 716 - Math.sin(t * 3.0) * 4,
      s: mezcla(0.65, 0.96, qBan),
      op: tramo(t, 5.35, 5.58, ease.out),
    });

    o.anillo.poner(t, 4.5, { x: 198, y: 716, r0: 45, r1: 230, dur: 0.48, col: C_CEL.rojo });
    o.fx.lineasImpacto(tramo(t, 4.5, 4.85, ease.out), { color: C_CEL.rojo, opacidadMax: 0.34 });
  },
});
