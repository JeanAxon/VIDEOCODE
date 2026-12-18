// beat_12 — «EL PRECIO DE LA PENA» ★ ESTRELLA (Espejo emocional: 3 personajes + reflector dorado)
import { ease, tramo, componerBeatPapel2D, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C_AVAL, FONDO_BEAT, METADATOS_BEAT, svgEl, crearGrupoPapel, posicionarGrupo,
  poblarFondoAval, crearPersonajeAval,
} from '../utileria/contrato.js';

const m = METADATOS_BEAT[12];

export const beat12 = componerBeatPapel2D({
  numero: 12,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[12],
  titular: { texto: m.titular, palabraAcento: m.acento, colorAcento: m.colorAcento },
  bomba: { texto: m.bomba, fondo: m.fondoBomba, color: m.colorBomba },
  transicion: secuenciaTransiciones(11, { semilla: 17 }),
  construir({ capas }) {
    const amb = poblarFondoAval(capas, 'espejo', { semilla: 1212, particulaColor: C_AVAL.amarillo });
    const g1 = crearGrupoPapel(capas.heroe, 165, 575);
    const p1 = crearPersonajeAval(g1, { etiqueta: 'HERMANO', color: C_AVAL.grisClaro, escala: 0.95 });
    const g2 = crearGrupoPapel(capas.frente, 360, 570);
    const p2 = crearPersonajeAval(g2, { etiqueta: 'FAMILIAR', color: C_AVAL.amarillo, escala: 1.15 });
    const g3 = crearGrupoPapel(capas.heroe, 555, 575);
    const p3 = crearPersonajeAval(g3, { etiqueta: 'AMIGO', color: C_AVAL.grisClaro, escala: 0.95 });

    const gCartel = crearGrupoPapel(capas.frente, 360, 755);
    svgEl('rect', { x: -260, y: -32, width: 520, height: 64, rx: 14, fill: C_AVAL.amarillo, stroke: C_AVAL.tinta, 'stroke-width': 4 }, gCartel);
    const tc = svgEl('text', { x: 0, y: 10, 'text-anchor': 'middle', fill: C_AVAL.tinta, 'font-family': 'Montserrat, sans-serif', 'font-weight': '900', 'font-size': 23 }, gCartel);
    tc.textContent = '¿QUIÉN DICE SÍ POR PENA?';
    return { amb, g1, p1, g2, p2, g3, p3, gCartel };
  },
  render(o, t, { tBomba, duracion }) {
    const tb = tBomba || duracion * 0.78;
    o.amb.animar(t);
    const a1 = tramo(t, 0.10, 0.80, ease.rebote);
    const a2 = tramo(t, 0.50, 1.20, ease.rebote);
    const a3 = tramo(t, 0.90, 1.60, ease.rebote);
    const pFoco = tramo(t, Math.max(1.8, tb - 0.5), tb + 0.3, ease.rebote);
    o.p2.iluminarFoco(pFoco);
    o.p2.gesto(pFoco > 0.5 ? 'asustado' : 'confiado');
    const pulso = pFoco > 0.7 ? 1 + 0.05 * Math.sin(t * 10) : 1;
    posicionarGrupo(o.g1, { x: 165, y: 575, s: a1, op: a1 * (1 - 0.35 * pFoco) });
    posicionarGrupo(o.g2, { x: 360, y: 570, s: a2 * pulso, op: a2 });
    posicionarGrupo(o.g3, { x: 555, y: 575, s: a3, op: a3 * (1 - 0.35 * pFoco) });
    posicionarGrupo(o.gCartel, { x: 360, y: 755, s: pFoco, op: pFoco });
  },
});
