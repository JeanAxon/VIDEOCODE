// beat_18 — «PASO 3: FACTURA TODO» · Acto 4: mano frena tarjeta -> aviso en ventanilla -> facturas en carpeta REEMBOLSO.
import { ease, tramo, mezcla, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C_CAJERO, PALETA_POR_BEAT, transicionBeatNumero, poblarFondoCajero,
  grupoPapel, ponerGrupo, sombraPapel, textoSvg, svgEl,
} from '../utileria/escenaCajero.js';

function armarReembolsoLegal(padre) {
  const g = grupoPapel(padre, 360, 585);

  // Escena A (izq): mano hace señal ALTO frente a tarjeta y ranura ATM
  const gAlto = svgEl('g', { transform: 'translate(-105, -20)' }, g);
  sombraPapel(gAlto, -110, -115, 220, 230, 18, 6, 8);
  svgEl('rect', { x: -110, y: -115, width: 220, height: 230, rx: 18, fill: C_CAJERO.blanco, stroke: C_CAJERO.tinta, 'stroke-width': 6 }, gAlto);
  // Tarjeta
  svgEl('rect', { x: -85, y: -62, width: 105, height: 68, rx: 10, fill: C_CAJERO.azul, stroke: C_CAJERO.tinta, 'stroke-width': 4 }, gAlto);
  // Octágono ALTO rojo
  const gStop = svgEl('g', { transform: 'translate(35, 18)' }, gAlto);
  svgEl('polygon', { points: '-30,-52 30,-52 52,-30 52,30 30,52 -30,52 -52,30 -52,-30', fill: C_CAJERO.rojo, stroke: C_CAJERO.tinta, 'stroke-width': 5 }, gStop);
  textoSvg(gStop, 'ALTO', { x: 0, y: 10, fs: 24, color: C_CAJERO.blanco });
  textoSvg(gAlto, 'NO VACÍES', { x: 0, y: 94, fs: 19, color: C_CAJERO.rojo });

  // Escena B (centro-der): notificación formal + sello RECIBIDO
  const gAviso = svgEl('g', { transform: 'translate(85, -80)', opacity: 0 }, g);
  sombraPapel(gAviso, -110, -82, 220, 164, 16, 5, 7);
  svgEl('rect', { x: -110, y: -82, width: 220, height: 164, rx: 16, fill: C_CAJERO.blanco, stroke: C_CAJERO.tinta, 'stroke-width': 5.5 }, gAviso);
  textoSvg(gAviso, 'AVISO BANCO', { x: 0, y: -42, fs: 21, color: C_CAJERO.azul });
  svgEl('line', { x1: -80, y1: -12, x2: 80, y2: -12, stroke: C_CAJERO.grisClaro, 'stroke-width': 8, 'stroke-linecap': 'round' }, gAviso);
  const gSelloRec = svgEl('g', { transform: 'translate(0, 32) rotate(-6)', opacity: 0 }, gAviso);
  svgEl('rect', { x: -78, y: -22, width: 156, height: 44, rx: 10, fill: C_CAJERO.verdeClaro, stroke: C_CAJERO.verdeRes, 'stroke-width': 4 }, gSelloRec);
  textoSvg(gSelloRec, 'RECIBIDO', { x: 0, y: 8, fs: 21, color: C_CAJERO.verdeRes });

  // Escena C (abajo-der): carpeta verde REEMBOLSO con facturas archivadas
  const gCarpeta = svgEl('g', { transform: 'translate(112, 128)', opacity: 0 }, g);
  // Facturas deslizando dentro
  const gFact1 = svgEl('g', { transform: 'translate(-44, -68) rotate(-5)' }, gCarpeta);
  svgEl('rect', { x: -50, y: -38, width: 100, height: 74, rx: 8, fill: C_CAJERO.blanco, stroke: C_CAJERO.tinta, 'stroke-width': 4 }, gFact1);
  textoSvg(gFact1, 'FACTURA', { x: 0, y: -12, fs: 15, color: C_CAJERO.tinta });
  const gFact2 = svgEl('g', { transform: 'translate(44, -64) rotate(5)' }, gCarpeta);
  svgEl('rect', { x: -50, y: -38, width: 100, height: 74, rx: 8, fill: C_CAJERO.blanco, stroke: C_CAJERO.tinta, 'stroke-width': 4 }, gFact2);
  textoSvg(gFact2, 'RECIBO', { x: 0, y: -12, fs: 15, color: C_CAJERO.verdeRes });

  sombraPapel(gCarpeta, -124, -30, 248, 118, 16, 6, 8);
  svgEl('rect', { x: -124, y: -30, width: 248, height: 118, rx: 16, fill: C_CAJERO.verdeRes, stroke: C_CAJERO.tinta, 'stroke-width': 5.5 }, gCarpeta);
  textoSvg(gCarpeta, 'REEMBOLSO', { x: 0, y: 38, fs: 26, color: C_CAJERO.blanco });

  return { el: g, gAlto, gStop, gAviso, gSelloRec, gCarpeta, gFact1, gFact2 };
}

export const beat18 = componerBeatPapel2D({
  numero: 18,
  anclas: ANCLAS,
  fondo: PALETA_POR_BEAT[18].fondo,
  titular: {
    texto: 'PASO 3: FACTURA TODO',
    palabraAcento: 'FACTURA TODO',
    colorAcento: C_CAJERO.verdeRes,
    y: 148,
  },
  bomba: {
    texto: 'PASO 3',
    fondo: C_CAJERO.verdeRes,
    color: C_CAJERO.blanco,
    t: 4.26,
    y: 290,
  },
  transicion: transicionBeatNumero(18),
  construir({ capas, ctx }) {
    const amb = poblarFondoCajero(capas, 18, { semilla: 188 });
    const reem = armarReembolsoLegal(capas.heroe);
    const fx = crearFXPantalla(null, { ctx });
    return { amb, reem, fx };
  },
  render(o, t, { sfx, duracion }) {
    const tAct = sfx('banco_cc0/ui_activar_01', 0.04);
    const tAlto = sfx('impacto_suave', 1.10);
    const tVent = sfx('banco_cc0/pagina_pasar_01', 3.09);
    const tSello = sfx('sello_goma', 4.26);
    const tArch = sfx('babilonia_pergamino_sello', 5.36);
    const tLlen = sfx('sello_llenado', 6.39);

    o.amb.animar(t);

    const qEnt = tramo(t, tAct, tAct + 0.42, ease.back);
    const qAlto = t >= tAlto - 0.05 ? tramo(t, tAlto - 0.05, tAlto + 0.35, ease.back) : 0;
    const qVent = t >= tVent - 0.05 ? tramo(t, tVent - 0.05, tVent + 0.42, ease.back) : 0;
    const qSello = t >= tSello - 0.05 ? tramo(t, tSello - 0.05, tSello + 0.35, ease.back) : 0;
    const qArch = t >= tArch - 0.05 ? tramo(t, tArch - 0.05, tArch + 0.45, ease.back) : 0;
    const qLlen = t >= tLlen - 0.05 ? tramo(t, tLlen - 0.05, tLlen + 0.3, ease.back) : 0;

    ponerGrupo(o.reem.el, { x: 360, y: 585 + Math.sin(t * 2.0) * 4, s: qEnt });

    o.reem.gAlto.setAttribute('transform', `translate(${mezcla(0, -148, qVent).toFixed(1)}, ${mezcla(0, -15, qVent).toFixed(1)}) scale(${mezcla(1.05, 0.84, qVent).toFixed(3)})`);
    o.reem.gStop.setAttribute('transform', `translate(35, 18) scale(${(0.85 + 0.22 * qAlto + 0.05 * Math.sin(t * 6) * qAlto).toFixed(3)})`);

    o.reem.gAviso.style.opacity = String(t >= tVent - 0.04 ? qVent.toFixed(2) : '0');
    o.reem.gAviso.setAttribute('transform', `translate(${mezcla(240, 115, qVent).toFixed(1)}, -88) scale(${(0.8 + 0.2 * qVent).toFixed(3)})`);
    o.reem.gSelloRec.style.opacity = String(t >= tSello - 0.04 ? qSello.toFixed(2) : '0');

    o.reem.gCarpeta.style.opacity = String(t >= tArch - 0.04 ? qArch.toFixed(2) : '0');
    o.reem.gCarpeta.setAttribute('transform', `translate(115, ${mezcla(160, 118, qArch).toFixed(1)}) scale(${(0.85 + 0.15 * qArch + qLlen * 0.05).toFixed(3)})`);
    o.reem.gFact1.setAttribute('transform', `translate(-44, ${mezcla(-86, -54, qLlen).toFixed(1)}) rotate(-5)`);
    o.reem.gFact2.setAttribute('transform', `translate(44, ${mezcla(-82, -50, qLlen).toFixed(1)}) rotate(5)`);

    o.fx.lineasImpacto(t / duracion, { inicio: tSello / duracion, duracion: 0.12, color: C_CAJERO.verdeRes });
  },
});
