// beat_14 — «EL PLEITO LEGAL» · Acto 3: mazo judicial + carpeta EXPEDIENTE -> DEVOLVER 100%, BLOQUEO, DENUNCIA.
import { ease, tramo, mezcla, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C_CAJERO, PALETA_POR_BEAT, transicionBeatNumero, poblarFondoCajero,
  grupoPapel, ponerGrupo, sombraPapel, textoSvg, svgEl,
} from '../utileria/escenaCajero.js';

function armarPleitoLegal(padre) {
  const g = grupoPapel(padre, 360, 585);

  // Carpeta EXPEDIENTE
  const gCarpeta = svgEl('g', { transform: 'translate(0, 20)' }, g);
  sombraPapel(gCarpeta, -135, -135, 270, 270, 20, 7, 9);
  svgEl('path', { d: 'M-135,-118 Q-135,-135 -118,-135 L-18,-135 L0,-110 L118,-110 Q135,-110 135,-92 L135,118 Q135,135 118,135 L-118,135 Q-135,135 -135,118 Z', fill: '#D9A760', stroke: C_CAJERO.tinta, 'stroke-width': 6.5 }, gCarpeta);
  svgEl('rect', { x: -110, y: -38, width: 220, height: 64, rx: 12, fill: C_CAJERO.blanco, stroke: C_CAJERO.tinta, 'stroke-width': 4.5 }, gCarpeta);
  textoSvg(gCarpeta, 'EXPEDIENTE', { x: 0, y: 2, fs: 26, color: C_CAJERO.carmesi });
  textoSvg(gCarpeta, 'IMPUGNACIÓN', { x: 0, y: 78, fs: 20, color: C_CAJERO.cafe });

  // Mazo judicial que golpea arriba
  const gMazo = svgEl('g', { transform: 'translate(88, -145) rotate(-32)' }, g);
  svgEl('rect', { x: -10, y: 0, width: 20, height: 145, rx: 8, fill: C_CAJERO.cafe, stroke: C_CAJERO.tinta, 'stroke-width': 4.5 }, gMazo);
  svgEl('rect', { x: -58, y: -42, width: 116, height: 54, rx: 12, fill: '#9A6234', stroke: C_CAJERO.tinta, 'stroke-width': 5 }, gMazo);
  svgEl('rect', { x: -52, y: -42, width: 18, height: 54, rx: 4, fill: C_CAJERO.oro, stroke: C_CAJERO.tinta, 'stroke-width': 3 }, gMazo);
  svgEl('rect', { x: 34, y: -42, width: 18, height: 54, rx: 4, fill: C_CAJERO.oro, stroke: C_CAJERO.tinta, 'stroke-width': 3 }, gMazo);

  // Tres etiquetas en cascada a la derecha (se despliegan en blanco desde tAbre y se sellan en F2/F3)
  const etiquetas = [
    { txt: 'DEVOLVER 100%', col: C_CAJERO.carmesi, bg: C_CAJERO.blanco, y: -120, rot: -1.5 },
    { txt: 'BLOQUEO', col: C_CAJERO.blanco, bg: C_CAJERO.cafe, y: 0, rot: 1.5 },
    { txt: 'DENUNCIA', col: C_CAJERO.blanco, bg: C_CAJERO.carmesi, y: 120, rot: -2.5 },
  ].map((et) => {
    const ge = svgEl('g', { transform: `translate(105, ${et.y}) rotate(${et.rot})`, opacity: 0 }, g);
    sombraPapel(ge, -134, -36, 268, 72, 14, 5, 7);
    const fondo = svgEl('rect', { x: -134, y: -36, width: 268, height: 72, rx: 14, fill: C_CAJERO.blanco, stroke: C_CAJERO.tinta, 'stroke-width': 5.5 }, ge);
    const rotulo = textoSvg(ge, 'PENDIENTE', { x: 0, y: 9, fs: 24, color: C_CAJERO.gris });
    return { ge, fondo, rotulo, ...et };
  });

  return { el: g, gCarpeta, gMazo, etiquetas };
}

export const beat14 = componerBeatPapel2D({
  numero: 14,
  anclas: ANCLAS,
  fondo: PALETA_POR_BEAT[14].fondo,
  titular: {
    texto: 'EL PLEITO LEGAL',
    palabraAcento: 'PLEITO',
    colorAcento: C_CAJERO.carmesi,
    y: 148,
  },
  bomba: {
    texto: '3 RIESGOS',
    fondo: C_CAJERO.carmesi,
    color: C_CAJERO.blanco,
    t: 5.46,
    y: 290,
  },
  transicion: transicionBeatNumero(14),
  construir({ capas, ctx }) {
    const amb = poblarFondoCajero(capas, 14, { semilla: 144 });
    const pleito = armarPleitoLegal(capas.heroe);
    const fx = crearFXPantalla(null, { ctx });
    return { amb, pleito, fx };
  },
  render(o, t, { sfx, duracion }) {
    const tPop = sfx('pop_titulo', 0.04);
    const tMazo = sfx('banco_cc0/impacto_madera_01', 1.46);
    const tAbre = sfx('barrido_papel', 2.73);
    const tFlip = sfx('solari_flip', 5.46);
    const tGolpe = sfx('puerta_golpe_cara', 6.92);
    const tDenuncia = sfx('bomba_riser_hit', 8.37);

    o.amb.animar(t);

    const qEnt = tramo(t, tPop, tPop + 0.42, ease.back);
    const qMazo = t >= tMazo - 0.06 ? tramo(t, tMazo - 0.06, tMazo + 0.3, ease.back) : 0;
    const qAbre = t >= tAbre - 0.05 ? tramo(t, tAbre - 0.05, tAbre + 0.5, ease.out) : 0;
    const qE1 = t >= tFlip - 0.05 ? tramo(t, tFlip - 0.05, tFlip + 0.38, ease.back) : 0;
    const qE2 = t >= tGolpe - 0.05 ? tramo(t, tGolpe - 0.05, tGolpe + 0.38, ease.back) : 0;
    const qE3 = t >= tDenuncia - 0.05 ? tramo(t, tDenuncia - 0.05, tDenuncia + 0.35, ease.back) : 0;

    ponerGrupo(o.pleito.el, { x: 360, y: 585 + Math.sin(t * 2.0) * 4, s: qEnt });

    // Mazo golpea en tMazo y luego se retira arriba al abrirse el expediente
    const angMazo = -38 + Math.sin(Math.min(1, qMazo) * Math.PI) * 52;
    o.pleito.gMazo.setAttribute('transform', `translate(${mezcla(88, -145, qAbre).toFixed(1)}, ${mezcla(-145, -165, qAbre).toFixed(1)}) rotate(${angMazo.toFixed(1)}) scale(${mezcla(1.0, 0.72, qAbre).toFixed(3)})`);

    // Carpeta se desliza a la izquierda en tAbre
    o.pleito.gCarpeta.setAttribute('transform', `translate(${mezcla(0, -152, qAbre).toFixed(1)}, 28) scale(${mezcla(1.0, 0.78, qAbre).toFixed(3)})`);

    const qs = [qE1, qE2, qE3];
    const ts = [tFlip, tGolpe, tDenuncia];
    o.pleito.etiquetas.forEach((et, i) => {
      const q = qs[i];
      const visBase = t >= tAbre - 0.04 ? Math.max(qAbre * (0.95 - i * 0.12), q) : 0;
      const activo = t >= ts[i] - 0.04;
      et.ge.style.opacity = String(visBase.toFixed(2));
      et.fondo.setAttribute('fill', activo ? et.bg : '#F8FAFC');
      et.rotulo.textContent = activo ? et.txt : `CARGO #${i + 1}`;
      et.rotulo.setAttribute('fill', activo ? et.col : C_CAJERO.gris);
      const xPos = mezcla(10, 108, qAbre);
      const yOsc = et.y + Math.sin(t * 3.4 + i) * 4;
      const sc = (0.85 + 0.15 * qAbre) * (activo ? 1 + 0.06 * Math.sin(Math.min(1, q) * Math.PI) : 0.94);
      et.ge.setAttribute('transform', `translate(${xPos.toFixed(1)}, ${yOsc.toFixed(1)}) rotate(${et.rot}) scale(${sc.toFixed(3)})`);
    });

    // Sin fx.flash cerca del 92%; solo líneas de impacto y viñeta roja
    o.fx.lineasImpacto(t / duracion, { inicio: tMazo / duracion, duracion: 0.12, color: C_CAJERO.cafe });
    o.fx.vigneta(qE3 * 0.48, { color: 'rgba(198,40,40,0.52)' });
  },
});
