// beat_01 — «¿SE PIERDE TU TRANSFERENCIA?» · Acto 1 (Gancho luminoso #C6E4FF).
// Frame 0 legible: celular izq + buzón der; sobre vuela y entra; al decir "rescatarlo" entra llave dorada + halo verde.
import { ease, tramo, mezcla, objeto, crearAnillo, crearRayas, crearParticulas } from '@libreria/papel2d/index.js';
import {
  armarBeat, poblarDecorBeat, PAL,
} from '../utileria/buzonV2.js';
import {
  dibujarCelularApp, dibujarBuzonMetalico, dibujarSobreEfectivo, dibujarLlaveDorada, dibujarSelloImpacto,
} from '../utileria/componentesBuzon.js';

export const beat01 = armarBeat(1, {
  fxImpacto: true,
  sacudidaFuerte: true,
  camara: (_t, { tBomba, duracion }) => ({
    closeup: { tIni: tBomba - 0.15, tFin: duracion - 0.25, orig: [440, 560], zoom: 1.12, vuelta: true },
  }),
  construir({ capas }) {
    const decor = poblarDecorBeat(capas, { color: PAL.azul, x: 360, y: 560, radio: 220, semilla: 11 });
    const arco = objeto(
      capas.medio,
      `<svg viewBox="0 0 340 160" width="340" height="160" style="display:block">
         <path class="arco-p" d="M20 130 Q170 10 320 105" fill="none" stroke="${PAL.azul}" stroke-width="6" stroke-dasharray="14 12" stroke-linecap="round"/>
         <polygon points="326,108 306,96 312,118" fill="${PAL.azul}"/>
       </svg>`,
      340, 160, { sombra: 0 }
    );
    const elArco = arco.el.querySelector('.arco-p');
    const celular = dibujarCelularApp(capas.heroe, {
      titulo: 'APP BANCO', linea1: 'ENVIAR $500', linea2: 'CTA ****492', boton: 'ENVIAR', colorBoton: PAL.verde,
    });
    const buzon = dibujarBuzonMetalico(capas.heroe, { colorCuerpo: PAL.acero, colorPuerta: '#475569', etiqueta: 'OTRA CTA' });
    const sobre = dibujarSobreEfectivo(capas.heroe, { monto: '$500', colorSello: PAL.rojo });
    const llave = dibujarLlaveDorada(capas.heroe, { color: PAL.oroRealce });
    const sello = dibujarSelloImpacto(capas.frente, { texto: 'RESCATABLE', color: PAL.verde, ancho: 330 });
    const anillo = crearAnillo(capas.frente, { color: PAL.verde, grosor: 7 });
    const rayas = crearRayas(capas.frente, { cantidad: 12, color: PAL.oroRealce, grosor: 6 });
    const chispas = crearParticulas(capas.frente, 16, 'chispa', { colores: [PAL.verde, PAL.oroRealce, PAL.azul] });
    return { decor, arco, elArco, celular, buzon, sobre, llave, sello, anillo, rayas, chispas };
  },
  render(o, t, { palabra, tBomba, duracion }) {
    o.decor.actualizar(t, tBomba);
    const tPerdido = palabra('perdido', 0, 2.35);
    const qVuelo = tramo(t, 0.35, Math.max(1.2, tPerdido - 0.1), ease.out);
    const qCand = tramo(t, tPerdido - 0.1, tPerdido + 0.3, ease.back);
    const qRescate = tramo(t, tBomba - 0.18, tBomba + 0.25, ease.back);
    const qAbre = tramo(t, tBomba + 0.1, Math.min(duracion, tBomba + 0.7), ease.out);

    if (o.elArco) o.elArco.setAttribute('stroke-dashoffset', (-t * 72).toFixed(1));
    o.arco.poner({ x: 355, y: 470 + Math.sin(t * 2.2) * 4, s: 0.92, op: 0.85 * (1 - qRescate * 0.4) });

    const pulsoBtn = tramo(t, 0.15, 0.35, ease.in) - tramo(t, 0.35, 0.6, ease.out);
    o.celular.actualizar({
      x: 195 - qRescate * 24,
      y: 575 + Math.sin(t * 2.2) * 5,
      s: 0.72 * (1 - qRescate * 0.12),
      r: -3 + Math.sin(t * 2) * 1.5,
      op: 1 - qRescate * 0.2,
      escalaBoton: 1 - pulsoBtn * 0.18,
    });

    const sx = mezcla(220, 495, qVuelo);
    const sy = mezcla(565, 555, qVuelo) - Math.sin(qVuelo * Math.PI) * 140;
    const qEntra = tramo(t, tPerdido - 0.2, tPerdido + 0.1, ease.in);
    o.sobre.actualizar({
      x: sx, y: sy + qEntra * 22, s: mezcla(0.55, 0.22, qEntra), r: mezcla(-8, 12, qVuelo),
      op: t < tPerdido + 0.15 ? 1 - qEntra * 0.9 : 0, billeteSal: 0.4,
    });

    const sacBuz = t > tBomba ? Math.sin((t - tBomba) * 36) * 5 * Math.exp(-(t - tBomba) * 3.5) : 0;
    o.buzon.actualizar({
      x: 495 + sacBuz,
      y: 585 + Math.sin(t * 2.4 + 1) * 5,
      s: 0.84 + qRescate * 0.05,
      r: 2 + Math.sin(t * 2.1) * 1.4,
      candado: qCand * (1 - qAbre * 0.85),
      bandera: qCand * (1 - qAbre * 0.6),
    });

    o.llave.poner({
      x: mezcla(660, 468, qRescate),
      y: mezcla(460, 560, qRescate) + Math.sin(t * 4) * 5,
      s: 0.82 * qRescate,
      r: mezcla(-35, 18 + Math.sin(t * 5) * 8, qAbre),
      op: qRescate,
    });

    o.sello.poner({
      x: 415,
      y: 675 + Math.sin(t * 3) * 3,
      s: mezcla(1.35, 0.86, qRescate),
      r: -5 + Math.sin(t * 2.5) * 1.5,
      op: qRescate,
    });

    o.anillo.poner(t, tBomba, { x: 485, y: 575, r0: 50, r1: 230, dur: 0.45, col: PAL.verde });
    o.rayas.poner(t, tBomba - 0.02, { x: 485, y: 575, r0: 60, r1: 210, largo: 38, dur: 0.36, modo: 'explosion', col: PAL.oroRealce });
    o.chispas.poner(t, tBomba, { origen: { x: 485, y: 575 }, vel: [160, 390], ang: [0, Math.PI * 2], g: 480, vida: 0.72, giro: 380, semilla: 101 });
  },
});
