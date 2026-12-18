// beat_19 — «¿Y SI YA FIRMASTE?» (Teléfono tachado vs 2 puertas verdes abriéndose)
import { ease, tramo, componerBeatPapel2D, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C_AVAL, FONDO_BEAT, METADATOS_BEAT, svgEl, crearGrupoPapel, posicionarGrupo,
  poblarFondoAval,
} from '../utileria/contrato.js';

const m = METADATOS_BEAT[19];

export const beat19 = componerBeatPapel2D({
  numero: 19,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[19],
  titular: { texto: m.titular, palabraAcento: m.acento, colorAcento: m.colorAcento },
  bomba: { texto: m.bomba, fondo: m.fondoBomba, color: m.colorBomba },
  transicion: secuenciaTransiciones(18, { semilla: 17 }),
  construir({ capas }) {
    const amb = poblarFondoAval(capas, 'crema', { semilla: 1919, particulaColor: C_AVAL.verde });
    // Izquierda: teléfono tachado
    const gTel = crearGrupoPapel(capas.heroe, 185, 585);
    svgEl('rect', { x: -75, y: -115, width: 150, height: 230, rx: 22, fill: C_AVAL.grisClaro, stroke: C_AVAL.tinta, 'stroke-width': 4 }, gTel);
    svgEl('rect', { x: -58, y: -85, width: 116, height: 145, rx: 10, fill: C_AVAL.blanco, stroke: C_AVAL.tinta, 'stroke-width': 3 }, gTel);
    const tt = svgEl('text', { x: 0, y: -5, 'text-anchor': 'middle', fill: C_AVAL.tinta, 'font-family': 'Montserrat, sans-serif', 'font-weight': '900', 'font-size': 18 }, gTel);
    tt.textContent = 'LLAMAR';
    const x1 = svgEl('line', { x1: -68, y1: -85, x2: 68, y2: 85, stroke: C_AVAL.rojo, 'stroke-width': 18, 'stroke-linecap': 'round', 'stroke-dasharray': 240, 'stroke-dashoffset': 240 }, gTel);
    const x2 = svgEl('line', { x1: 68, y1: -85, x2: -68, y2: 85, stroke: C_AVAL.rojo, 'stroke-width': 18, 'stroke-linecap': 'round', 'stroke-dasharray': 240, 'stroke-dashoffset': 240 }, gTel);

    // Derecha: 2 puertas verdes físicas
    const puertas = ['REFINANCIAR', 'LIQUIDAR'].map((txt, i) => {
      const gp = crearGrupoPapel(capas.frente, 480, 495 + i * 175);
      svgEl('rect', { x: -120, y: -62, width: 240, height: 124, rx: 16, fill: C_AVAL.verde, stroke: C_AVAL.tinta, 'stroke-width': 4.5 }, gp);
      svgEl('circle', { cx: 88, cy: 0, r: 10, fill: C_AVAL.amarillo, stroke: C_AVAL.tinta, 'stroke-width': 3 }, gp);
      const tp = svgEl('text', { x: -12, y: 8, 'text-anchor': 'middle', fill: C_AVAL.blanco, 'font-family': 'Montserrat, sans-serif', 'font-weight': '900', 'font-size': 22 }, gp);
      tp.textContent = txt;
      return { gp, y: 495 + i * 175 };
    });
    return { amb, gTel, x1, x2, puertas };
  },
  render(o, t, { tBomba, duracion }) {
    const tb = tBomba || duracion * 0.74;
    o.amb.animar(t);
    const pTel = tramo(t, 0.05, 0.85, ease.rebote);
    const pX = tramo(t, 0.9, 1.8, ease.suave);
    posicionarGrupo(o.gTel, { x: 185, y: 585, s: pTel, op: pTel });
    o.x1.setAttribute('stroke-dashoffset', String(240 * (1 - Math.min(1, pX * 2))));
    o.x2.setAttribute('stroke-dashoffset', String(240 * (1 - Math.max(0, pX * 2 - 1))));

    o.puertas.forEach((p, i) => {
      const kp = tramo(t, Math.max(1.8, tb - 0.5) + i * 0.35, tb + 0.35 + i * 0.35, ease.rebote);
      const pulso = kp > 0.9 ? 1 + 0.03 * Math.sin(t * 10 + i) : 1;
      posicionarGrupo(p.gp, { x: 480, y: p.y, s: kp * pulso, op: kp });
    });
  },
});
