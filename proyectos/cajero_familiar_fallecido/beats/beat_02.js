// beat_02 — «EL GRAN MITO» · Acto 1: banco dormido + mano SHH + billetes hacia corona fúnebre.
import { ease, tramo, mezcla, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C_CAJERO, PALETA_POR_BEAT, transicionBeatNumero, poblarFondoCajero,
  grupoPapel, ponerGrupo, sombraPapel, textoSvg, svgEl,
} from '../utileria/escenaCajero.js';

function armarBancoDormido(padre) {
  const g = grupoPapel(padre, 360, 560);
  sombraPapel(g, -175, -135, 350, 270, 20, 8, 10);
  // Frontón triangular
  svgEl('polygon', { points: '-190,-95 0,-195 190,-95', fill: '#E4EAF2', stroke: C_CAJERO.tinta, 'stroke-width': 7, 'stroke-linejoin': 'round' }, g);
  textoSvg(g, 'BANCO', { x: 0, y: -115, fs: 28, color: C_CAJERO.azul });
  // Cuerpo con 4 columnas
  svgEl('rect', { x: -175, y: -95, width: 350, height: 225, rx: 14, fill: C_CAJERO.blanco, stroke: C_CAJERO.tinta, 'stroke-width': 7 }, g);
  for (const cx of [-130, -52, 52, 130]) {
    svgEl('rect', { x: cx - 16, y: -78, width: 32, height: 185, rx: 6, fill: '#DCE4EE', stroke: C_CAJERO.tinta, 'stroke-width': 4 }, g);
  }
  // Ojos dormidos cerrados (arcos)
  svgEl('path', { d: 'M-82,-18 Q-58,4 -34,-18', fill: 'none', stroke: C_CAJERO.tinta, 'stroke-width': 7, 'stroke-linecap': 'round' }, g);
  svgEl('path', { d: 'M34,-18 Q58,4 82,-18', fill: 'none', stroke: C_CAJERO.tinta, 'stroke-width': 7, 'stroke-linecap': 'round' }, g);
  // Burbujas Zzz
  const z1 = textoSvg(g, 'Z', { x: 118, y: -158, fs: 34, color: C_CAJERO.azul });
  const z2 = textoSvg(g, 'z', { x: 152, y: -186, fs: 28, color: C_CAJERO.azul });
  const z3 = textoSvg(g, 'z', { x: 180, y: -210, fs: 22, color: C_CAJERO.azul });
  return { el: g, z1, z2, z3 };
}

function armarManoSilencio(padre) {
  const g = grupoPapel(padre, 220, 610);
  // Globo SHH
  sombraPapel(g, -110, -195, 138, 60, 18, 4, 5);
  svgEl('rect', { x: -110, y: -195, width: 138, height: 60, rx: 18, fill: C_CAJERO.ambar, stroke: C_CAJERO.tinta, 'stroke-width': 5 }, g);
  textoSvg(g, 'SHH...', { x: -41, y: -154, fs: 30, color: C_CAJERO.tinta });
  // Mano recortada con dedo índice vertical
  svgEl('rect', { x: -42, y: -125, width: 34, height: 135, rx: 17, fill: '#F7C9A9', stroke: C_CAJERO.tinta, 'stroke-width': 6 }, g);
  svgEl('rect', { x: -56, y: -25, width: 108, height: 105, rx: 28, fill: '#F7C9A9', stroke: C_CAJERO.tinta, 'stroke-width': 6 }, g);
  svgEl('rect', { x: -2, y: -38, width: 50, height: 34, rx: 16, fill: '#EBB38E', stroke: C_CAJERO.tinta, 'stroke-width': 4 }, g);
  svgEl('rect', { x: -2, y: 2, width: 52, height: 34, rx: 16, fill: '#EBB38E', stroke: C_CAJERO.tinta, 'stroke-width': 4 }, g);
  return g;
}

function armarCoronaFuneral(padre) {
  const g = grupoPapel(padre, 505, 650);
  // Corona floral sobria
  svgEl('circle', { cx: 0, cy: 0, r: 96, fill: 'none', stroke: C_CAJERO.verde, 'stroke-width': 38 }, g);
  svgEl('circle', { cx: 0, cy: 0, r: 115, fill: 'none', stroke: C_CAJERO.tinta, 'stroke-width': 6 }, g);
  svgEl('circle', { cx: 0, cy: 0, r: 76, fill: 'none', stroke: C_CAJERO.tinta, 'stroke-width': 6 }, g);
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2;
    svgEl('circle', { cx: (Math.cos(a) * 95).toFixed(1), cy: (Math.sin(a) * 95).toFixed(1), r: 14, fill: C_CAJERO.blanco, stroke: C_CAJERO.tinta, 'stroke-width': 3.5 }, g);
  }
  // Cinta diagonal FUNERAL
  sombraPapel(g, -96, -24, 192, 48, 12, 4, 5);
  svgEl('rect', { x: -96, y: -24, width: 192, height: 48, rx: 12, fill: C_CAJERO.tinta, stroke: C_CAJERO.blanco, 'stroke-width': 3 }, g);
  textoSvg(g, 'FUNERAL', { x: 0, y: 9, fs: 24, color: C_CAJERO.blanco });
  return g;
}

function armarBilletesCayendo(padre) {
  const g = grupoPapel(padre, 0, 0);
  const lista = [];
  for (let i = 0; i < 4; i += 1) {
    const b = svgEl('g', {}, g);
    svgEl('rect', { x: -46, y: -24, width: 92, height: 48, rx: 8, fill: C_CAJERO.verde, stroke: C_CAJERO.tinta, 'stroke-width': 4 }, b);
    textoSvg(b, '$', { x: 0, y: 9, fs: 26, color: C_CAJERO.blanco, mono: true });
    lista.push(b);
  }
  return { el: g, lista };
}

export const beat02 = componerBeatPapel2D({
  numero: 2,
  anclas: ANCLAS,
  fondo: PALETA_POR_BEAT[2].fondo,
  titular: {
    texto: 'EL GRAN MITO',
    palabraAcento: 'MITO',
    colorAcento: C_CAJERO.rojo,
    y: 148,
  },
  bomba: {
    texto: 'SIN AVISO',
    fondo: C_CAJERO.ambar,
    color: C_CAJERO.tinta,
    t: 2.55,
    y: 290,
  },
  transicion: transicionBeatNumero(2),
  construir({ capas }) {
    const amb = poblarFondoCajero(capas, 2, { semilla: 22 });
    const banco = armarBancoDormido(capas.heroe);
    const corona = armarCoronaFuneral(capas.heroe);
    const mano = armarManoSilencio(capas.frente);
    const billetes = armarBilletesCayendo(capas.frente);
    return { amb, banco, corona, mano, billetes };
  },
  render(o, t, { sfx }) {
    const tPop = sfx('banco_cc0/pop_entrada_01', 0.04);
    const tMano = sfx('banco_cc0/whoosh_aire_01', 2.55);
    const tPapel = sfx('banco_cc0/papel_01', 5.78);

    o.amb.animar(t);

    const qEnt = tramo(t, tPop, tPop + 0.45, ease.back);
    const qMano = tramo(t, tMano - 0.05, tMano + 0.48, ease.back);
    const qPapel = tramo(t, tPapel - 0.05, tPapel + 0.55, ease.back);

    // Banco dormido se corre a la izquierda en F3
    const bX = mezcla(360, 215, qPapel);
    const bY = mezcla(575, 535, qPapel) + Math.sin(t * 2.0) * 5;
    const bS = qEnt * mezcla(0.98, 0.68, qPapel);
    ponerGrupo(o.banco.el, { x: bX, y: bY, s: bS, r: Math.sin(t * 1.4) * 1.5 });
    [o.banco.z1, o.banco.z2, o.banco.z3].forEach((z, idx) => {
      const dy = -Math.abs(Math.sin(t * 2.5 + idx * 0.9)) * 12;
      z.setAttribute('transform', `translate(0, ${dy.toFixed(1)})`);
    });

    // Mano entra haciendo SHH en F2 sin pisar la corona ni el banco
    const mX = mezcla(-120, 215, qMano) - qPapel * 42;
    const mY = mezcla(635, 695, qPapel) + Math.sin(t * 3.1) * 6;
    ponerGrupo(o.mano, { x: mX, y: mY, s: 0.90 * qMano * mezcla(1, 0.72, qPapel), r: Math.sin(t * 2.6) * 3, op: qMano });

    // Corona funeral y lluvia de billetes en F3
    ponerGrupo(o.corona, { x: mezcla(620, 505, qPapel), y: 655 + Math.sin(t * 2.2) * 4, s: 0.94 * qPapel, r: Math.sin(t * 1.8) * 2, op: qPapel });

    o.billetes.lista.forEach((b, i) => {
      const fase = Math.max(0, t - tPapel + i * 0.22);
      const yCaida = 365 + ((fase * 120) % 210);
      const xCaida = 430 + i * 44 + Math.sin(t * 4 + i) * 10;
      const op = qPapel * (1 - Math.max(0, (yCaida - 530) / 45));
      b.setAttribute('transform', `translate(${xCaida.toFixed(1)}, ${yCaida.toFixed(1)}) rotate(${(Math.sin(t * 4 + i) * 18).toFixed(1)})`);
      b.style.opacity = String(Math.max(0, Math.min(1, op)).toFixed(2));
    });
  },
});
