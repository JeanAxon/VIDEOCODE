// beat_22 — «PROTEGE TU FIRMA» ★ ESTRELLA (Tarjeta guardable 3 candados + Pregunta 2 bandos + Loop)
import { ease, tramo, componerBeatPapel2D, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C_AVAL, FONDO_BEAT, METADATOS_BEAT, svgEl, crearGrupoPapel, posicionarGrupo,
  poblarFondoAval, crearEscudoFinalAval,
} from '../utileria/contrato.js';

const m = METADATOS_BEAT[22];

export const beat22 = componerBeatPapel2D({
  numero: 22,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[22],
  titular: { texto: m.titular, palabraAcento: m.acento, colorAcento: m.colorAcento },
  bomba: { texto: m.bomba, fondo: m.fondoBomba, color: m.colorBomba },
  transicion: secuenciaTransiciones(21, { semilla: 17 }),
  construir({ capas }) {
    const amb = poblarFondoAval(capas, 'solucion', { semilla: 2222, particulaColor: C_AVAL.amarillo });
    const escudo = crearEscudoFinalAval(capas, 'cierre');
    const gDebate = crearGrupoPapel(capas.frente, 360, 785);
    svgEl('rect', { x: -265, y: -32, width: 530, height: 64, rx: 14, fill: C_AVAL.amarillo, stroke: C_AVAL.tinta, 'stroke-width': 4 }, gDebate);
    const td = svgEl('text', { x: 0, y: 9, 'text-anchor': 'middle', fill: C_AVAL.tinta, 'font-family': 'Montserrat, sans-serif', 'font-weight': '900', 'font-size': 21 }, gDebate);
    td.textContent = '¿TÚ FIRMARÍAS DE AVAL O NO?';
    return { amb, escudo, gDebate };
  },
  render(o, t, { tBomba, duracion }) {
    const tb = tBomba || duracion * 0.50;
    o.amb.animar(t);
    o.escudo.mostrarChecklist(tramo(t, 0.2, 2.2, ease.rebote));
    const pD = tramo(t, Math.max(2.0, tb - 0.3), tb + 0.5, ease.rebote);
    const pulso = pD > 0.8 ? 1 + 0.04 * Math.sin(t * 10) : 1;
    posicionarGrupo(o.gDebate, { x: 360, y: 785, s: pD * pulso, op: pD });
  },
});
