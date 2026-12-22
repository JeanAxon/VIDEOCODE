// beat_12 — «BLÍNDALO EN 1 MINUTO» · Acto 3 -> 4 puente: hojas de meses volando barridas por cronómetro 01:00 y caja fuerte.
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
  dibujarCajaFuerte,
  montarBeatPlanoSecuencia,
} from '../utileria/escenaCelular.js';

function armarHojaMes(padre, mes) {
  const g = grupoPapel(padre, 240, 580);
  sombraPapel(g, -92, -104, 184, 208, 16, 6, 8);
  svgEl('rect', { x: -92, y: -104, width: 184, height: 208, rx: 16, fill: C_CEL.papel, stroke: C_CEL.tinta, 'stroke-width': 5.5 }, g);
  svgEl('rect', { x: -92, y: -104, width: 184, height: 48, rx: 14, fill: C_CEL.carmesi }, g);
  textoSvg(g, mes, { x: 0, y: -72, fs: 24, color: C_CEL.blanco });
  textoSvg(g, '30', { x: 0, y: 26, fs: 64, color: C_CEL.tinta, fuente: 'JetBrains Mono, monospace' });
  textoSvg(g, 'DÍAS', { x: 0, y: 74, fs: 20, color: C_CEL.chasis });
  return g;
}

export const beat12 = montarBeatPlanoSecuencia({
  numero: 12,
  anclas: ANCLAS,
  fondo: PALETA_POR_BEAT[12].fondo,
  velos: { color: C_CEL.borgonaFondo, opacidadSup: 0.90, opacidadInf: 0.86 },
  titular: {
    texto: 'BLÍNDALO EN 1 MINUTO',
    palabraAcento: '1 MINUTO',
    colorAcento: C_CEL.verde,
    relleno: C_CEL.blanco,
    trazoColor: '#0A050A',
  },
  bomba: {
    texto: '60 SEGUNDOS',
    fondo: C_CEL.verde,
    color: C_CEL.tinta,
  },
  transicion: transicionBeatNumero(12),
  camara(t, { tBomba }) {
    return {
      zoom: [1.0, 1.08],
      rot: [-0.4, 0.4],
      punch: [{ t: tBomba, amp: 0.08 }],
    };
  },
  construir({ capas, ctx }) {
    const amb = poblarFondoCelular(capas, 12, { semilla: 1212 });

    // 3 hojas de meses de espera que salen volando
    const m1 = armarHojaMes(capas.medio, 'MES 1');
    const m2 = armarHojaMes(capas.medio, 'MES 2');
    const m3 = armarHojaMes(capas.medio, 'MES 3');

    // Cronómetro gigante 01:00 entrando desde la derecha
    const gCrono = grupoPapel(capas.heroe, 230, 595);
    const crono = dibujarCronometro(gCrono, { color: C_CEL.verde, texto: '01:00', s: 1.04 });

    // Caja fuerte blindada cerrándose
    const gCaja = grupoPapel(capas.frente, 500, 615);
    const caja = dibujarCajaFuerte(gCaja, { color: C_CEL.esmeraldaSuave, borde: C_CEL.verde, s: 0.96 });

    const anillo = crearAnillo(capas.heroe, { color: C_CEL.verde, grosor: 7 });
    const fx = crearFXPantalla(null, { ctx });
    return { amb, m1, m2, m3, gCrono, crono, gCaja, caja, anillo, fx };
  },
  render(o, t) {
    o.amb.animar(t);
    const resp = respirarSutil(t, 2.2, 1);

    // Hojas de meses visibles al inicio y barridas a partir de t = 2.8 s
    const qOut = tramo(t, 2.75, 3.65, ease.in);
    const hojas = [o.m1, o.m2, o.m3];
    hojas.forEach((h, i) => {
      const qIn = llegadaConPeso(tramo(t, 0.06 + i * 0.25, 0.55 + i * 0.25, ease.lineal), 0.14);
      ponerGrupo(h, {
        x: 200 + i * 160 - qOut * (360 + i * 110),
        y: 590 + (i - 1) * 26 - qOut * 140 + Math.sin(t * 2.5 + i) * 6,
        s: mezcla(0.65, 0.94, qIn),
        r: (i - 1) * 8 - qOut * 38,
        op: tramo(t, 0.02 + i * 0.2, 0.22 + i * 0.2, ease.out) * (1 - qOut),
      });
    });

    // Cronómetro + caja fuerte entran con fuerza desde t = 3.2 s
    const qC = llegadaConPeso(tramo(t, 3.1, 3.8, ease.lineal), 0.16);
    ponerGrupo(o.gCrono, {
      x: mezcla(-140, 224, qC),
      y: 598 + resp * 6,
      s: mezcla(0.5, 0.98, qC),
      r: Math.sin(t * 3.0) * 2.5,
      op: tramo(t, 3.05, 3.28, ease.out),
    });
    const angAguja = (t * 95) % 360;
    o.crono.aguja.setAttribute('transform', `rotate(${angAguja.toFixed(1)})`);

    const qCaja = llegadaConPeso(tramo(t, 3.85, 4.55, ease.lineal), 0.16);
    ponerGrupo(o.gCaja, {
      x: mezcla(840, 496, qCaja),
      y: 604 - resp * 5,
      s: mezcla(0.55, 0.98, qCaja),
      op: tramo(t, 3.80, 4.02, ease.out),
    });
    const angVol = tramo(t, 4.4, 6.2, ease.inOut) * 320;
    o.caja.volante.setAttribute('transform', `rotate(${angVol.toFixed(1)})`);

    o.anillo.poner(t, 5.2, { x: 496, y: 604, r0: 55, r1: 255, dur: 0.5, col: C_CEL.verde });
    o.fx.lineasImpacto(tramo(t, 5.2, 5.55, ease.out), { color: C_CEL.verde, opacidadMax: 0.34 });
  },
});
