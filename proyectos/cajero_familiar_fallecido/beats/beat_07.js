// beat_07 — «ALERTA 1: REGISTRO» · Acto 2: Acta de defunción + sello rojo + 3 cables hacia Pensión, Fisco, Banco.
import { ease, tramo, mezcla, lim, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C_CAJERO, PALETA_POR_BEAT, transicionBeatNumero, poblarFondoCajero,
  grupoPapel, ponerGrupo, sombraPapel, textoSvg, svgEl,
} from '../utileria/escenaCajero.js';

function armarRegistroCivil(padre) {
  const g = grupoPapel(padre, 360, 585);

  // Cables hacia 3 nodos inferiores (se dibujan detrás de las tarjetas)
  const rutasCables = [
    { d: 'M-80,10 C-155,48 -185,78 -190,115', xN: -190, titulo: 'PENSIÓN', col: C_CAJERO.azul },
    { d: 'M0,18 L0,115', xN: 0, titulo: 'FISCO', col: C_CAJERO.azul },
    { d: 'M80,10 C155,48 185,78 190,115', xN: 190, titulo: 'BANCO', col: C_CAJERO.rojo },
  ];
  const cables = rutasCables.map((rc) => {
    const base = svgEl('path', { d: rc.d, fill: 'none', stroke: C_CAJERO.tinta, 'stroke-width': 10, 'stroke-linecap': 'round', 'stroke-dasharray': '220', 'stroke-dashoffset': '220' }, g);
    const luz = svgEl('path', { d: rc.d, fill: 'none', stroke: rc.col, 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-dasharray': '220', 'stroke-dashoffset': '220' }, g);
    const pulso = svgEl('circle', { cx: rc.xN, cy: 115, r: 10, fill: C_CAJERO.oro, stroke: C_CAJERO.tinta, 'stroke-width': 3, opacity: 0 }, g);
    return { base, luz, pulso, xN: rc.xN };
  });

  // 3 Nodos de destino inferiores
  const nodos = rutasCables.map((rc) => {
    const gn = svgEl('g', { transform: `translate(${rc.xN}, 162)` }, g);
    sombraPapel(gn, -80, -42, 160, 84, 14, 4, 6);
    const caja = svgEl('rect', { x: -84, y: -42, width: 168, height: 84, rx: 14, fill: C_CAJERO.blanco, stroke: C_CAJERO.tinta, 'stroke-width': 5 }, gn);
    const led = svgEl('circle', { cx: -60, cy: 0, r: 9, fill: C_CAJERO.grisClaro, stroke: C_CAJERO.tinta, 'stroke-width': 3 }, gn);
    const txt = textoSvg(gn, rc.titulo, { x: 16, y: 7, fs: 19, color: C_CAJERO.tinta });
    return { gn, caja, led, txt, xN: rc.xN, col: rc.col };
  });

  // Documento ACTA DE DEFUNCIÓN en la parte superior
  const gActa = svgEl('g', { transform: 'translate(0, -108)' }, g);
  sombraPapel(gActa, -175, -106, 350, 212, 18, 7, 9);
  svgEl('rect', { x: -175, y: -106, width: 350, height: 212, rx: 18, fill: C_CAJERO.blanco, stroke: C_CAJERO.tinta, 'stroke-width': 6.5 }, gActa);
  svgEl('rect', { x: -175, y: -106, width: 350, height: 50, rx: 14, fill: C_CAJERO.azul, stroke: C_CAJERO.tinta, 'stroke-width': 5 }, gActa);
  textoSvg(gActa, 'REGISTRO CIVIL', { x: 0, y: -73, fs: 22, color: C_CAJERO.blanco });
  textoSvg(gActa, 'ACTA DE DEFUNCIÓN', { x: 0, y: -22, fs: 24, color: C_CAJERO.tinta });
  for (const ly of [8, 34, 60]) {
    svgEl('line', { x1: -130, y1: ly, x2: 115, y2: ly, stroke: C_CAJERO.grisClaro, 'stroke-width': 8, 'stroke-linecap': 'round' }, gActa);
  }

  // Sello rojo oficial
  const gSello = svgEl('g', { transform: 'translate(86, 36) rotate(-10)', opacity: 0 }, gActa);
  svgEl('rect', { x: -96, y: -28, width: 192, height: 56, rx: 10, fill: C_CAJERO.rojoClaro, stroke: C_CAJERO.rojo, 'stroke-width': 5 }, gSello);
  textoSvg(gSello, 'EMITIDA', { x: 0, y: 10, fs: 28, color: C_CAJERO.rojo });

  return { el: g, gActa, gSello, cables, nodos };
}

export const beat07 = componerBeatPapel2D({
  numero: 7,
  anclas: ANCLAS,
  fondo: PALETA_POR_BEAT[7].fondo,
  titular: {
    texto: 'ALERTA 1: REGISTRO',
    palabraAcento: 'REGISTRO',
    colorAcento: C_CAJERO.azul,
    y: 148,
  },
  bomba: {
    texto: 'ALERTA #1',
    fondo: C_CAJERO.rojo,
    color: C_CAJERO.blanco,
    t: 4.22,
    y: 290,
  },
  transicion: transicionBeatNumero(7),
  construir({ capas, ctx }) {
    const amb = poblarFondoCajero(capas, 7, { semilla: 77 });
    const reg = armarRegistroCivil(capas.heroe);
    const fx = crearFXPantalla(null, { ctx });
    return { amb, reg, fx };
  },
  render(o, t, { sfx, duracion }) {
    const tAbrir = sfx('banco_cc0/ui_abrir_01', 0.04);
    const tPag = sfx('pagina_voltea', 1.41);
    const tSello = sfx('sello_goma', 4.22);
    const tCables = sfx('banco_cc0/whoosh_corto_01', 5.72);
    const tNodo = sfx('click_ui', 8.01);

    o.amb.animar(t);

    const qEnt = tramo(t, tAbrir, tAbrir + 0.45, ease.back);
    const qPag = t >= tPag - 0.05 ? tramo(t, tPag - 0.05, tPag + 0.55, ease.out) : 0;
    const qSello = t >= tSello - 0.05 ? tramo(t, tSello - 0.05, tSello + 0.35, ease.back) : 0;
    const qCab = t >= tCables - 0.05 ? tramo(t, tCables - 0.05, tCables + 0.75, ease.out) : 0;
    const qNodo = t >= tNodo - 0.05 ? tramo(t, tNodo - 0.05, tNodo + 0.38, ease.back) : 0;

    ponerGrupo(o.reg.el, { x: 360, y: 585 + Math.sin(t * 2.0) * 4, s: qEnt });

    const actaRot = Math.sin(qPag * Math.PI) * -4 + Math.sin(t * 1.8) * 1.2;
    o.reg.gActa.setAttribute('transform', `translate(0, ${mezcla(-92, -108, qPag).toFixed(1)}) rotate(${actaRot.toFixed(2)}) scale(${mezcla(0.92, 1.0, qPag).toFixed(3)})`);

    o.reg.gSello.style.opacity = String(t >= tSello - 0.04 ? qSello.toFixed(2) : '0');
    o.reg.gSello.setAttribute('transform', `translate(86, 36) rotate(-10) scale(${mezcla(1.45, 1.0, qSello).toFixed(3)})`);

    o.reg.cables.forEach((c, i) => {
      const qC = lim(qCab * 1.35 - i * 0.16);
      const off = (220 * (1 - qC)).toFixed(1);
      c.base.setAttribute('stroke-dashoffset', off);
      c.luz.setAttribute('stroke-dashoffset', off);
      if (qC > 0.25) {
        const yP = mezcla(15, 115, ((t * 1.4 + i * 0.3) % 1));
        c.pulso.setAttribute('cx', String(c.xN * ((yP - 15) / 100)));
        c.pulso.setAttribute('cy', yP.toFixed(1));
        c.pulso.setAttribute('opacity', String((qC * 0.95).toFixed(2)));
      }
    });

    o.reg.nodos.forEach((n, i) => {
      const activo = t >= tNodo - 0.04 || (qCab > 0.65 && i < 2);
      const enc = i === 2 ? qNodo : lim(qCab * 1.4 - 0.4 - i * 0.15);
      const yOff = 162 + Math.sin(t * 3 + i) * 3;
      const esc = 0.88 + 0.12 * qCab + (i === 2 ? qNodo * 0.08 : 0);
      n.gn.setAttribute('transform', `translate(${n.xN}, ${yOff.toFixed(1)}) scale(${esc.toFixed(3)})`);
      n.gn.style.opacity = String(lim(0.25 + 0.75 * qCab).toFixed(2));
      n.led.setAttribute('fill', activo && enc > 0.2 ? n.col : C_CAJERO.grisClaro);
      if (i === 2 && qNodo > 0.2) {
        n.caja.setAttribute('fill', C_CAJERO.rojoClaro);
        n.caja.setAttribute('stroke', C_CAJERO.rojo);
      }
    });

    o.fx.lineasImpacto(t / duracion, { inicio: tSello / duracion, duracion: 0.12, color: C_CAJERO.rojo });
  },
});
