// beat_05 — «PROHIBIDO METER LA MANO» · Acto 2 (#C4F2E8).
// Línea divisoria entre TU CTA y OTRA CTA; mano del banco bloqueada por barrera roja + sello PROHIBIDO.
import { ease, tramo, mezcla, objeto, crearAnillo, crearParticulas } from '@libreria/papel2d/index.js';
import { armarBeat, poblarDecorBeat, PAL } from '../utileria/buzonV2.js';
import { dibujarBuzonMetalico, dibujarSelloImpacto } from '../utileria/componentesBuzon.js';

export const beat05 = armarBeat(5, {
  fxImpacto: true,
  sacudidaFuerte: true,
  camara: (_t, { tBomba, duracion }) => ({
    closeup: { tIni: tBomba - 0.14, tFin: duracion - 0.25, orig: [360, 565], zoom: 1.12, vuelta: true },
  }),
  construir({ capas }) {
    const decor = poblarDecorBeat(capas, { color: PAL.rojo, x: 360, y: 565, radio: 220, semilla: 55 });
    const barrera = objeto(
      capas.medio,
      `<svg viewBox="0 0 24 440" width="24" height="440" style="display:block">
         <line x1="12" y1="10" x2="12" y2="430" stroke="${PAL.rojo}" stroke-width="8" stroke-dasharray="18 14" stroke-linecap="round"/>
       </svg>`,
      24, 440, { sombra: 0 }
    );
    const tarjetaBanco = objeto(
      capas.heroe,
      `<svg viewBox="0 0 220 150" width="220" height="150" style="display:block;overflow:visible">
         <rect x="8" y="8" width="204" height="134" rx="18" fill="${PAL.azul}" stroke="${PAL.tinta}" stroke-width="5.5"/>
         <text x="110" y="68" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="900" font-size="26" fill="${PAL.blanco}">TU BANCO</text>
         <rect x="34" y="88" width="152" height="36" rx="10" fill="${PAL.papel}"/>
         <text x="110" y="114" text-anchor="middle" font-family="JetBrains Mono, monospace" font-weight="800" font-size="20" fill="${PAL.tinta}">SIN PERMISO</text>
       </svg>`,
      220, 150, { sombra: 7, colorSombra: PAL.tinta }
    );
    const buzon = dibujarBuzonMetalico(capas.heroe, { colorCuerpo: PAL.acero, colorPuerta: '#334155', etiqueta: 'OTRA CTA' });
    const sello = dibujarSelloImpacto(capas.frente, { texto: 'PROHIBIDO', color: PAL.rojo, ancho: 360 });
    const anillo = crearAnillo(capas.frente, { color: PAL.rojo, grosor: 8 });
    const chispas = crearParticulas(capas.frente, 16, 'triangulo', { colores: [PAL.rojo, PAL.ambar, PAL.tinta] });
    return { decor, barrera, tarjetaBanco, buzon, sello, anillo, chispas };
  },
  render(o, t, { palabra, tBomba }) {
    o.decor.actualizar(t, tBomba);
    const tEnt = palabra('entonces', 0, 3.85);
    const qAcercar = tramo(t, 0.25, tEnt - 0.1, ease.out);
    const qBloq = tramo(t, tBomba - 0.12, tBomba + 0.24, ease.back);
    const retroceso = t > tBomba ? Math.exp(-(t - tBomba) * 3.5) * 18 : 0;

    o.barrera.poner({ x: 360, y: 575, s: 0.92 + qBloq * 0.08, op: 0.45 + qBloq * 0.55 });
    o.tarjetaBanco.poner({
      x: mezcla(175, 235, qAcercar) - qBloq * 24 - retroceso * 0.5,
      y: 575 + Math.sin(t * 2.5) * 6,
      s: 0.82,
      r: -3 + Math.sin(t * 2) * 1.5,
      op: 1,
    });
    o.buzon.actualizar({
      x: 500,
      y: 585 + Math.cos(t * 2.3) * 5,
      s: 0.82,
      r: 2 + Math.sin(t * 2) * 1.4,
      candado: 1,
      bandera: 1,
    });
    o.sello.poner({
      x: 360,
      y: 575 + Math.sin(t * 3.2) * 3,
      s: mezcla(1.7, 1.0, qBloq),
      r: -7 + Math.sin(t * 2.4) * 1.5,
      op: qBloq,
    });
    o.anillo.poner(t, tBomba, { x: 360, y: 575, r0: 55, r1: 240, dur: 0.44, col: PAL.rojo });
    o.chispas.poner(t, tBomba, { origen: { x: 360, y: 575 }, vel: [160, 390], ang: [0, Math.PI * 2], g: 480, vida: 0.68, giro: 340, semilla: 505 });
  },
});
