// beat_21 — «CÓMO DECIR QUE NO» (2 personajes frente a frente + burbuja dorada de frase escudo)
import { ease, tramo, componerBeatPapel2D, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C_AVAL, FONDO_BEAT, METADATOS_BEAT, svgEl, crearGrupoPapel, posicionarGrupo,
  poblarFondoAval, crearPersonajeAval,
} from '../utileria/contrato.js';

const m = METADATOS_BEAT[21];

export const beat21 = componerBeatPapel2D({
  numero: 21,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[21],
  titular: { texto: m.titular, palabraAcento: m.acento, colorAcento: m.colorAcento },
  bomba: { texto: m.bomba, fondo: m.fondoBomba, color: m.colorBomba },
  transicion: secuenciaTransiciones(20, { semilla: 17 }),
  construir({ capas }) {
    const amb = poblarFondoAval(capas, 'crema', { semilla: 2121, particulaColor: C_AVAL.dorado });
    const gIzq = crearGrupoPapel(capas.heroe, 175, 695);
    const pIzq = crearPersonajeAval(gIzq, { etiqueta: 'FAMILIAR', color: C_AVAL.grisClaro, escala: 0.9 });
    const gDer = crearGrupoPapel(capas.heroe, 545, 695);
    const pDer = crearPersonajeAval(gDer, { etiqueta: 'TÚ (FIRME)', color: C_AVAL.verde, escala: 0.95 });
    pDer.gesto('firme');

    const gBur = crearGrupoPapel(capas.frente, 360, 465);
    svgEl('rect', { x: -244, y: -94, width: 500, height: 190, rx: 22, fill: C_AVAL.tinta }, gBur);
    svgEl('rect', { x: -250, y: -100, width: 500, height: 190, rx: 22, fill: C_AVAL.blanco, stroke: C_AVAL.dorado, 'stroke-width': 6 }, gBur);
    const lineas = ['«Te quiero mucho, pero', 'nunca mezclo crédito', 'con familia.»'];
    lineas.forEach((txt, i) => {
      const tl = svgEl('text', {
        x: 0, y: -38 + i * 44, 'text-anchor': 'middle',
        fill: i >= 1 ? C_AVAL.rojo : C_AVAL.tinta,
        'font-family': 'Montserrat, sans-serif', 'font-weight': '900', 'font-size': 27,
      }, gBur);
      tl.textContent = txt;
    });
    return { amb, gIzq, pIzq, gDer, pDer, gBur };
  },
  render(o, t, { tBomba, duracion }) {
    const tb = tBomba || duracion * 0.62;
    o.amb.animar(t);
    const pIn = tramo(t, 0.05, 0.85, ease.rebote);
    const pBur = tramo(t, Math.max(1.2, tb - 0.5), tb + 0.35, ease.rebote);
    const pulso = pBur > 0.8 ? 1 + 0.03 * Math.sin(t * 10) : 1;
    posicionarGrupo(o.gIzq, { x: 175, y: 695, s: pIn, op: pIn });
    posicionarGrupo(o.gDer, { x: 545, y: 695, s: pIn, op: pIn });
    o.pIzq.moverBrazo(t);
    posicionarGrupo(o.gBur, { x: 360, y: 465, s: pBur * pulso, op: pBur });
  },
});
