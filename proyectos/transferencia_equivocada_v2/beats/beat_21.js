// beat_21 — «GUARDA Y DECIDE» · Acto 6 (#C2EAFF · Cierre ritual + pregunta polarizante).
// Guía guardada (4 PASOS + 3 ESCUDOS + aviso informativo) -> encuesta polarizante DEVOLVER HOY vs ESPERAR + confeti.
import { ease, tramo, mezcla, objeto, crearAnillo, crearRayas, crearParticulas } from '@libreria/papel2d/index.js';
import { armarBeat, poblarDecorBeat, PAL } from '../utileria/buzonV2.js';
import { dibujarEscudo, dibujarSelloImpacto } from '../utileria/componentesBuzon.js';

export const beat21 = armarBeat(21, {
  fxImpacto: false,
  sacudidaFuerte: true,
  camara: (_t, { tBomba, duracion }) => ({
    closeup: { tIni: tBomba - 0.14, tFin: duracion - 0.2, orig: [360, 620], zoom: 1.08, vuelta: true },
  }),
  construir({ capas }) {
    const decor = poblarDecorBeat(capas, { color: PAL.verde, x: 360, y: 575, radio: 235, semilla: 211 });
    const escudo = dibujarEscudo(capas.medio, { texto: 'GUÍA OK', color: PAL.verde });
    const guia = objeto(
      capas.heroe,
      `<svg viewBox="0 0 460 190" width="460" height="190" style="display:block;overflow:visible">
         <rect x="8" y="8" width="444" height="174" rx="22" fill="${PAL.papel}" stroke="${PAL.tinta}" stroke-width="6"/>
         <rect x="28" y="24" width="404" height="44" rx="10" fill="${PAL.azul}"/>
         <text x="230" y="54" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="900" font-size="24" fill="${PAL.blanco}">GUÍA DE RESCATE 24H</text>
         <text x="230" y="106" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="900" font-size="24" fill="${PAL.tinta}">4 PASOS + 3 ESCUDOS</text>
         <rect x="50" y="128" width="360" height="36" rx="10" fill="${PAL.tinta}"/>
         <text x="230" y="153" text-anchor="middle" font-family="JetBrains Mono, monospace" font-weight="800" font-size="18" fill="${PAL.blanco}">INFORMATIVO · NO ASESORÍA LEGAL</text>
       </svg>`,
      460, 190, { sombra: 8, colorSombra: PAL.tinta }
    );
    const opcionA = objeto(
      capas.heroe,
      `<svg viewBox="0 0 245 110" width="245" height="110" style="display:block;overflow:visible">
         <rect x="6" y="6" width="233" height="98" rx="20" fill="${PAL.verde}" stroke="${PAL.tinta}" stroke-width="5.5"/>
         <text x="122" y="48" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="900" font-size="24" fill="${PAL.blanco}">DEVOLVER</text>
         <text x="122" y="82" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="900" font-size="24" fill="${PAL.oroRealce}">HOY MISMO</text>
       </svg>`,
      245, 110, { sombra: 7, colorSombra: PAL.tinta }
    );
    const opcionB = objeto(
      capas.heroe,
      `<svg viewBox="0 0 245 110" width="245" height="110" style="display:block;overflow:visible">
         <rect x="6" y="6" width="233" height="98" rx="20" fill="${PAL.ambar}" stroke="${PAL.tinta}" stroke-width="5.5"/>
         <text x="122" y="48" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="900" font-size="24" fill="${PAL.tinta}">ESPERAR</text>
         <text x="122" y="82" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="900" font-size="22" fill="${PAL.papel}">¿QUÉ HARÍAS?</text>
       </svg>`,
      245, 110, { sombra: 7, colorSombra: PAL.tinta }
    );
    const sello = dibujarSelloImpacto(capas.frente, { texto: 'COMENTA', color: PAL.azul, ancho: 300 });
    const anillo = crearAnillo(capas.frente, { color: PAL.verde, grosor: 8 });
    const rayas = crearRayas(capas.frente, { cantidad: 12, color: PAL.oroRealce, grosor: 6 });
    const confeti = crearParticulas(capas.frente, 22, 'papel', { colores: [PAL.verde, PAL.oroRealce, PAL.azul, PAL.blanco] });
    return { decor, escudo, guia, opcionA, opcionB, sello, anillo, rayas, confeti };
  },
  render(o, t, { palabra, tBomba }) {
    o.decor.actualizar(t, tBomba);
    const tGuarda = palabra('guarda', 0, 3.23);
    const tDime = palabra('dime', 0, 4.73);
    const qEnt = tramo(t, 0.08, 0.55, ease.back);
    const qGuia = tramo(t, tGuarda - 0.25, tGuarda + 0.3, ease.back);
    const qVoto = tramo(t, tDime + 0.3, tBomba + 0.2, ease.back);
    const qSello = tramo(t, tBomba, tBomba + 0.35, ease.back);

    o.escudo.poner({
      x: 155,
      y: 470 + Math.sin(t * 2.5) * 5,
      s: 0.68 * qEnt,
      r: -5 + Math.sin(t * 2) * 1.5,
      op: qEnt,
    });
    o.guia.poner({
      x: mezcla(430, 415, qGuia),
      y: 475 + Math.cos(t * 2.3) * 4,
      s: 0.84 * (0.85 + qGuia * 0.15) * qEnt,
      r: 1.5,
      op: qEnt,
    });
    o.opcionA.poner({
      x: mezcla(120, 220, qVoto),
      y: 660 + Math.sin(t * 2.8) * 5,
      s: 0.94 * qVoto,
      r: -2.5,
      op: qVoto,
    });
    o.opcionB.poner({
      x: mezcla(600, 500, qVoto),
      y: 660 + Math.cos(t * 2.8) * 5,
      s: 0.94 * qVoto,
      r: 2.5,
      op: qVoto,
    });
    o.sello.poner({
      x: 360,
      y: 745 + Math.sin(t * 3.2) * 3,
      s: mezcla(1.4, 0.82, qSello),
      r: -4,
      op: qSello,
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 650, r0: 60, r1: 255, dur: 0.45, col: PAL.verde });
    o.rayas.poner(t, tBomba - 0.02, { x: 360, y: 650, r0: 70, r1: 225, largo: 36, dur: 0.36, modo: 'explosion', col: PAL.oroRealce });
    o.confeti.poner(t, tBomba, { origen: { x: 360, y: 560 }, vel: [170, 400], ang: [0, Math.PI * 2], g: 450, vida: 1.1, giro: 380, semilla: 2121 });
  },
});
