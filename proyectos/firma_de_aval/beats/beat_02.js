// beat_02 — «SOLO ES UNA FIRMA» (2 personajes + cadena fusionando deuda sobre tus hombros)
import { ease, tramo, componerBeatPapel2D, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C_AVAL, FONDO_BEAT, METADATOS_BEAT, svgEl, crearGrupoPapel, posicionarGrupo,
  poblarFondoAval, crearPersonajeAval,
} from '../utileria/contrato.js';

const m = METADATOS_BEAT[2];

export const beat02 = componerBeatPapel2D({
  numero: 2,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[2],
  titular: { texto: m.titular, palabraAcento: m.acento, colorAcento: m.colorAcento },
  bomba: { texto: m.bomba, fondo: m.fondoBomba, color: m.colorBomba },
  transicion: secuenciaTransiciones(1, { semilla: 17 }),
  construir({ capas }) {
    const amb = poblarFondoAval(capas, 'crema', { semilla: 202, particulaColor: C_AVAL.rojo });
    const gIzq = crearGrupoPapel(capas.heroe, 200, 625);
    const pIzq = crearPersonajeAval(gIzq, { etiqueta: 'FAMILIAR', color: C_AVAL.grisClaro, escala: 1.0 });
    const gDer = crearGrupoPapel(capas.heroe, 520, 625);
    const pDer = crearPersonajeAval(gDer, { etiqueta: 'TÚ (AVAL)', color: C_AVAL.amarillo, escala: 1.05 });

    const gBloque = crearGrupoPapel(capas.frente, 200, 445);
    svgEl('rect', { x: -110, y: -32, width: 220, height: 64, rx: 12, fill: C_AVAL.rojo, stroke: C_AVAL.tinta, 'stroke-width': 4 }, gBloque);
    const tb = svgEl('text', { x: 0, y: 10, 'text-anchor': 'middle', fill: C_AVAL.blanco, 'font-family': 'Montserrat, sans-serif', 'font-weight': '900', 'font-size': 22 }, gBloque);
    tb.textContent = 'DEUDA 100%';
    return { amb, gIzq, pIzq, gDer, pDer, gBloque };
  },
  render(o, t, { tBomba, duracion }) {
    const tb = tBomba || duracion * 0.72;
    o.amb.animar(t);
    const pIn = tramo(t, 0.0, 0.85, ease.rebote);
    posicionarGrupo(o.gIzq, { x: 200, y: 625, s: pIn, op: pIn });
    posicionarGrupo(o.gDer, { x: 520, y: 625, s: pIn, op: pIn });
    o.pIzq.moverBrazo(t);

    // Fase B: el bloque de deuda cruza y aplasta a TÚ
    const pCruza = tramo(t, Math.max(1.2, tb - 0.6), tb + 0.35, ease.rebote);
    o.pDer.gesto(pCruza > 0.65 ? 'atrapado' : 'confiado');
    const bx = 200 + 320 * pCruza;
    const by = 445 + 30 * pCruza + (pCruza > 0.85 ? Math.sin(t * 14) * 5 : 0);
    posicionarGrupo(o.gBloque, { x: bx, y: by, s: 1 + 0.08 * pCruza, r: -4 * pCruza, op: pIn });
  },
});
