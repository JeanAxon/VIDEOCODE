// beat_05 — «VAN POR EL MÁS FÁCIL» (Contrato + flecha roja saltando al personaje TÚ)
import { ease, tramo, componerBeatPapel2D, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C_AVAL, FONDO_BEAT, METADATOS_BEAT, svgEl, crearGrupoPapel, posicionarGrupo,
  poblarFondoAval, crearPersonajeAval,
} from '../utileria/contrato.js';

const m = METADATOS_BEAT[5];

export const beat05 = componerBeatPapel2D({
  numero: 5,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[5],
  titular: { texto: m.titular, palabraAcento: m.acento, colorAcento: m.colorAcento },
  bomba: { texto: m.bomba, fondo: m.fondoBomba, color: m.colorBomba },
  transicion: secuenciaTransiciones(4, { semilla: 17 }),
  construir({ capas, ctx }) {
    const amb = poblarFondoAval(capas, 'banco', { semilla: 505, particulaColor: C_AVAL.rojo });
    // Lupa ampliando OBLIGADO SOLIDARIO
    const gLupa = crearGrupoPapel(capas.heroe, 205, 585);
    svgEl('circle', { cx: 0, cy: 0, r: 108, fill: C_AVAL.crema, stroke: C_AVAL.tinta, 'stroke-width': 8 }, gLupa);
    svgEl('rect', { x: -85, y: -22, width: 170, height: 44, rx: 8, fill: C_AVAL.rojo }, gLupa);
    const tl = svgEl('text', { x: 0, y: 7, 'text-anchor': 'middle', fill: C_AVAL.blanco, 'font-family': 'Montserrat, sans-serif', 'font-weight': '900', 'font-size': 16 }, gLupa);
    tl.textContent = 'OBLIGADO';
    svgEl('line', { x1: 72, y1: 78, x2: 125, y2: 138, stroke: C_AVAL.tinta, 'stroke-width': 16, 'stroke-linecap': 'round' }, gLupa);

    const gTu = crearGrupoPapel(capas.heroe, 525, 615);
    const pTu = crearPersonajeAval(gTu, { etiqueta: 'COBRO A TI', color: C_AVAL.rojo, escala: 1.05 });

    const gArco = crearGrupoPapel(capas.frente, 365, 515);
    const arco = svgEl('path', { d: 'M -90 20 Q 0 -95 90 20', fill: 'none', stroke: C_AVAL.rojo, 'stroke-width': 12, 'stroke-linecap': 'round', 'stroke-dasharray': 260, 'stroke-dashoffset': 260 }, gArco);
    const fx = crearFXPantalla(null, { ctx });
    return { amb, gLupa, gTu, pTu, arco, fx };
  },
  render(o, t, { tBomba, duracion }) {
    const tb = tBomba || duracion * 0.45;
    o.amb.animar(t);
    const pIn = tramo(t, 0.05, 0.85, ease.rebote);
    const pArc = tramo(t, Math.max(0.8, tb - 0.35), tb + 0.35, ease.suave);
    posicionarGrupo(o.gLupa, { x: 205, y: 585 + Math.sin(t * 3) * 8, s: pIn, op: pIn });
    posicionarGrupo(o.gTu, { x: 525, y: 615, s: pIn * (pArc > 0.8 ? 1 + 0.05 * Math.sin(t * 14) : 1), op: pIn });
    o.pTu.gesto(pArc > 0.7 ? 'asustado' : 'confiado');
    o.arco.setAttribute('stroke-dashoffset', String(260 * (1 - pArc)));
    o.fx.flash(t / duracion, { inicio: tb / duracion, duracion: 0.06 });
  },
});
