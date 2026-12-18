// beat_15 — «2. FOLIO HOY + 3. ESCRITO» · Acto 4 (#C8F5DC).
// Medallón 2 + teléfono llamando -> ticket FOLIO #8492 -> Medallón 3 + solicitud escrita con sello RECIBIDO.
import { ease, tramo, mezcla, objeto, crearAnillo, crearParticulas } from '@libreria/papel2d/index.js';
import { armarBeat, poblarDecorBeat, PAL } from '../utileria/buzonV2.js';
import { dibujarMedallonPaso, dibujarCelularApp, dibujarSelloImpacto } from '../utileria/componentesBuzon.js';

export const beat15 = armarBeat(15, {
  fxImpacto: true,
  camara: (_t, { tBomba, duracion }) => ({
    closeup: { tIni: tBomba - 0.14, tFin: duracion - 0.25, orig: [360, 575], zoom: 1.1, vuelta: true },
  }),
  construir({ capas }) {
    const decor = poblarDecorBeat(capas, { color: PAL.azul, x: 360, y: 575, radio: 225, semilla: 151 });
    const flecha = objeto(
      capas.medio,
      `<svg viewBox="0 0 240 100" width="240" height="100" style="display:block">
         <path d="M20 60 Q120 12 215 55" fill="none" stroke="${PAL.azul}" stroke-width="7" stroke-dasharray="14 10" stroke-linecap="round"/>
         <path d="M200 38 L225 58 L196 72" fill="none" stroke="${PAL.azul}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
       </svg>`,
      240, 100, { sombra: 0 }
    );
    const m2 = dibujarMedallonPaso(capas.heroe, { numero: '2', etiqueta: 'FOLIO', color: PAL.azul });
    const m3 = dibujarMedallonPaso(capas.heroe, { numero: '3', etiqueta: 'ESCRITO', color: PAL.verde });
    const celular = dibujarCelularApp(capas.heroe, {
      titulo: 'LLAMAR HOY', linea1: 'FOLIO #8492', linea2: 'REPORTE ACTIVO', boton: 'EXIGIR', colorBoton: PAL.azul,
    });
    const escrito = objeto(
      capas.heroe,
      `<svg viewBox="0 0 230 280" width="230" height="280" style="display:block;overflow:visible">
         <rect x="12" y="12" width="206" height="256" rx="16" fill="${PAL.papel}" stroke="${PAL.tinta}" stroke-width="6"/>
         <rect x="30" y="32" width="170" height="38" rx="8" fill="${PAL.verde}"/>
         <text x="115" y="59" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="900" font-size="22" fill="${PAL.blanco}">SOLICITUD</text>
         <line x1="34" y1="102" x2="194" y2="102" stroke="${PAL.acero}" stroke-width="6" stroke-linecap="round"/>
         <line x1="34" y1="138" x2="180" y2="138" stroke="${PAL.acero}" stroke-width="6" stroke-linecap="round"/>
         <line x1="34" y1="174" x2="164" y2="174" stroke="${PAL.acero}" stroke-width="6" stroke-linecap="round"/>
         <path d="M40 226 Q85 204 125 224 T190 218" fill="none" stroke="${PAL.azul}" stroke-width="5" stroke-linecap="round"/>
       </svg>`,
      230, 280, { sombra: 7, colorSombra: PAL.tinta }
    );
    const sello = dibujarSelloImpacto(capas.frente, { texto: 'RECIBIDO', color: PAL.verde, ancho: 290 });
    const anillo = crearAnillo(capas.frente, { color: PAL.azul, grosor: 7 });
    const chispas = crearParticulas(capas.frente, 14, 'chispa', { colores: [PAL.azul, PAL.verde, PAL.oroRealce] });
    return { decor, flecha, m2, m3, celular, escrito, sello, anillo, chispas };
  },
  render(o, t, { palabra, tBomba }) {
    o.decor.actualizar(t, tBomba);
    const tTercero = palabra('tercero', 0, 5.59);
    const q2 = tramo(t, 0.08, 0.6, ease.back);
    const q3 = tramo(t, tTercero - 0.25, tTercero + 0.35, ease.back);
    const qSello = tramo(t, tTercero + 0.8, tTercero + 1.3, ease.back);

    o.flecha.poner({ x: 360, y: 485, s: q3, op: q3 });
    o.m2.poner({ x: 165, y: 480 + Math.sin(t * 2.4) * 4, s: 0.7 * q2, r: -4, op: q2 });
    o.celular.actualizar({
      x: 220,
      y: 655 + Math.sin(t * 2.3) * 5,
      s: 0.66 * q2,
      r: -2,
      op: q2,
      escalaBoton: 1 + 0.06 * Math.sin(t * 6),
    });
    o.m3.poner({ x: 550, y: 480 + Math.cos(t * 2.4) * 4, s: 0.7 * q3, r: 4, op: q3 });
    o.escrito.poner({
      x: 500,
      y: 660 + Math.cos(t * 2.2) * 5,
      s: 0.84 * q3,
      r: 2,
      op: q3,
    });
    o.sello.poner({
      x: 500,
      y: 740,
      s: mezcla(1.4, 0.82, qSello),
      r: -7,
      op: qSello,
    });
    o.anillo.poner(t, tBomba, { x: 220, y: 615, r0: 45, r1: 205, dur: 0.44, col: PAL.azul });
    o.chispas.poner(t, tBomba, { origen: { x: 220, y: 615 }, vel: [150, 360], ang: [0, Math.PI * 2], g: 450, vida: 0.65, giro: 320, semilla: 1515 });
  },
});
