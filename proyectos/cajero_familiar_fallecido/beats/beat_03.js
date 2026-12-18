// beat_03 — «EL CAJERO NO SABE» · Acto 1: hospital sin cámaras -> sello SIN ALERTA -> rasgado diagonal + reflector rojo.
import { ease, tramo, mezcla, lim, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C_CAJERO, PALETA_POR_BEAT, transicionBeatNumero, poblarFondoCajero,
  grupoPapel, ponerGrupo, sombraPapel, textoSvg, svgEl,
} from '../utileria/escenaCajero.js';

function armarEscenaHospital(padre) {
  const gRaiz = grupoPapel(padre, 360, 585);

  // Fondo oculto detrás del rasgado (oscuro + reflector rojo)
  const gDetras = svgEl('g', { opacity: 0 }, gRaiz);
  svgEl('rect', { x: -245, y: -200, width: 490, height: 410, rx: 22, fill: C_CAJERO.tinta, stroke: C_CAJERO.rojo, 'stroke-width': 6 }, gDetras);
  const gHaz = svgEl('g', {}, gDetras);
  svgEl('polygon', { points: '0,-165 -195,185 195,185', fill: C_CAJERO.rojo, opacity: 0.34 }, gHaz);
  svgEl('polygon', { points: '0,-165 -115,185 115,185', fill: C_CAJERO.ambar, opacity: 0.25 }, gHaz);
  svgEl('circle', { cx: 0, cy: -165, r: 22, fill: C_CAJERO.rojo, stroke: C_CAJERO.blanco, 'stroke-width': 4 }, gHaz);
  textoSvg(gDetras, 'EXPUESTO', { x: 0, y: 42, fs: 46, color: C_CAJERO.blanco });

  // Mitad superior-izquierda del hospital que se parte en diagonal
  const gMitadA = svgEl('g', {}, gRaiz);
  sombraPapel(gMitadA, -220, -185, 440, 380, 22, 6, 8);
  svgEl('path', { d: 'M-220,-163 Q-220,-185 -198,-185 L198,-185 Q220,-185 220,-163 L220,-65 L-220,115 Z', fill: C_CAJERO.blanco, stroke: C_CAJERO.tinta, 'stroke-width': 7 }, gMitadA);
  svgEl('circle', { cx: -115, cy: -95, r: 44, fill: C_CAJERO.rojoClaro, stroke: C_CAJERO.tinta, 'stroke-width': 4.5 }, gMitadA);
  svgEl('rect', { x: -127, y: -120, width: 24, height: 50, rx: 4, fill: C_CAJERO.rojo }, gMitadA);
  svgEl('rect', { x: -140, y: -107, width: 50, height: 24, rx: 4, fill: C_CAJERO.rojo }, gMitadA);
  textoSvg(gMitadA, 'HOSPITAL', { x: 52, y: -92, fs: 32, color: C_CAJERO.azul });

  // Mitad inferior-derecha del hospital
  const gMitadB = svgEl('g', {}, gRaiz);
  svgEl('path', { d: 'M-220,115 L220,-65 L220,173 Q220,195 198,195 L-198,195 Q-220,195 -220,173 Z', fill: '#EBF4F0', stroke: C_CAJERO.tinta, 'stroke-width': 7 }, gMitadB);
  for (const wx of [-145, -45, 55, 145]) {
    svgEl('rect', { x: wx - 22, y: 68, width: 44, height: 58, rx: 8, fill: C_CAJERO.aceroClaro, stroke: C_CAJERO.tinta, 'stroke-width': 4 }, gMitadB);
  }
  textoSvg(gMitadB, 'SIN CÁMARA DEL BANCO', { x: 0, y: 164, fs: 22, color: C_CAJERO.tinta });

  // Sello verde SIN ALERTA
  const gSello = svgEl('g', {}, gRaiz);
  sombraPapel(gSello, -125, -40, 250, 74, 14, 4, 5);
  svgEl('rect', { x: -125, y: -40, width: 250, height: 74, rx: 14, fill: C_CAJERO.verdeClaro, stroke: C_CAJERO.verde, 'stroke-width': 6 }, gSello);
  textoSvg(gSello, 'SIN ALERTA', { x: 0, y: 8, fs: 30, color: C_CAJERO.verde });

  return { el: gRaiz, gDetras, gHaz, gMitadA, gMitadB, gSello };
}

export const beat03 = componerBeatPapel2D({
  numero: 3,
  anclas: ANCLAS,
  fondo: PALETA_POR_BEAT[3].fondo,
  titular: {
    texto: 'EL CAJERO NO SABE',
    palabraAcento: 'NO SABE',
    colorAcento: C_CAJERO.rojo,
    y: 148,
  },
  bomba: {
    texto: 'FALSA CALMA',
    fondo: C_CAJERO.rojo,
    color: C_CAJERO.blanco,
    t: 4.97,
    y: 290,
  },
  transicion: transicionBeatNumero(3),
  construir({ capas, ctx }) {
    const amb = poblarFondoCajero(capas, 3, { semilla: 33 });
    const hospital = armarEscenaHospital(capas.heroe);
    const fx = crearFXPantalla(null, { ctx });
    return { amb, hospital, fx };
  },
  render(o, t, { sfx, duracion }) {
    const tAbrir = sfx('banco_cc0/ui_abrir_01', 0.04);
    const tSello = sfx('sello_goma', 1.71);
    const tRasga = sfx('rasgado_ticket', 4.97);
    const tLuz = sfx('banco_cc0/interruptor_01', 6.91);

    o.amb.animar(t);

    const qEnt = tramo(t, tAbrir, tAbrir + 0.45, ease.back);
    const qSello = tramo(t, tSello - 0.05, tSello + 0.36, ease.back);
    const qRasga = tramo(t, tRasga - 0.05, tRasga + 0.55, ease.back);
    const qLuz = tramo(t, tLuz - 0.05, tLuz + 0.35, ease.out);

    ponerGrupo(o.hospital.el, { x: 360, y: 585 + Math.sin(t * 2.1) * 4, s: qEnt });

    // Sello SIN ALERTA cae en F2 y se separa con la hoja superior en F3
    const selloS = qSello * mezcla(1.4, 1.0, qSello);
    o.hospital.gSello.setAttribute(
      'transform',
      `translate(${(-qRasga * 52).toFixed(1)}, ${(-18 - qRasga * 45).toFixed(1)}) rotate(${(-8 - qRasga * 8).toFixed(1)}) scale(${selloS.toFixed(3)})`
    );
    o.hospital.gSello.style.opacity = String(lim(qSello * (1 - qRasga * 0.65)).toFixed(2));

    // Rasgado diagonal en F3
    o.hospital.gMitadA.setAttribute('transform', `translate(${(-qRasga * 135).toFixed(1)}, ${(-qRasga * 82).toFixed(1)}) rotate(${(-qRasga * 11).toFixed(1)})`);
    o.hospital.gMitadB.setAttribute('transform', `translate(${(qRasga * 135).toFixed(1)}, ${(qRasga * 88).toFixed(1)}) rotate(${(qRasga * 11).toFixed(1)})`);
    o.hospital.gMitadA.style.opacity = String((1 - qRasga * 0.65).toFixed(2));
    o.hospital.gMitadB.style.opacity = String((1 - qRasga * 0.65).toFixed(2));

    // Reflector rojo detrás de la hoja rasgada
    o.hospital.gDetras.style.opacity = String(qRasga.toFixed(2));
    const barrido = Math.sin(t * 5.2) * (10 + qLuz * 14);
    o.hospital.gHaz.setAttribute('transform', `rotate(${barrido.toFixed(2)}, 0, -165) scale(${(0.92 + qLuz * 0.14).toFixed(3)})`);

    o.fx.lineasImpacto(t / duracion, { inicio: tRasga / duracion, duracion: 0.14, color: C_CAJERO.rojo });
    o.fx.vigneta(qLuz * 0.45, { color: 'rgba(217,56,41,0.5)' });
  },
});
