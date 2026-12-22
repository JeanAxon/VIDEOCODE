import { componerBeatPapel2D, secuenciaTransiciones, tramo, ease } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { montarAmbiente4Capas } from '../utileria/fondosYFx.js';
import { crearTerrenoIso, crearLlave, svgEl } from '../utileria/escenasTerreno.js';

export const beat04 = componerBeatPapel2D({
  numero: 4,
  anclas: ANCLAS,
  fondo: '#F8F2E6',
  titular: { texto: 'DOBLE VENTA', palabraAcento: 'DOBLE', colorAcento: '#E5392E' },
  bomba: { texto: 'PRIMERO GANA', fondo: '#F4C542', color: '#161A22' },
  transicion: secuenciaTransiciones(3, { semilla: 44 }),
  camara: { tipo: 'K4', intensidad: 0.6 },
  construir({ capas }) {
    const amb = montarAmbiente4Capas(capas, { id: 'b04', modo: 'crema', semilla: 44 });
    const terreno = crearTerrenoIso(amb.svgHeroe, { x: 360, y: 695, escala: 1.08, dividido: true });
    const cartelA = svgEl('g', { transform: 'translate(225 570)' }, amb.svgHeroe);
    svgEl('rect', { x: -82, y: -28, width: 164, height: 50, rx: 12, fill: '#2563EB', stroke: '#161A22', 'stroke-width': '4.5' }, cartelA);
    svgEl('text', { x: 0, y: 5, 'text-anchor': 'middle', 'font-family': 'Outfit, sans-serif', 'font-size': '21', 'font-weight': '800', fill: '#FFF' }, cartelA).textContent = 'VENTA 1';

    const cartelB = svgEl('g', { transform: 'translate(495 570)' }, amb.svgHeroe);
    svgEl('rect', { x: -82, y: -28, width: 164, height: 50, rx: 12, fill: '#E5392E', stroke: '#161A22', 'stroke-width': '4.5' }, cartelB);
    svgEl('text', { x: 0, y: 5, 'text-anchor': 'middle', 'font-family': 'Outfit, sans-serif', 'font-size': '21', 'font-weight': '800', fill: '#FFF' }, cartelB).textContent = 'VENTA 2';

    const llave1 = crearLlave(amb.svgHeroe, { x: 225, y: 465, escala: 0.85, rot: -28, color: '#94A3B8' });
    const llave2 = crearLlave(amb.svgHeroe, { x: 495, y: 465, escala: 0.92, rot: 22, color: '#F4C542' });

    const banderaGana = svgEl('g', { transform: 'translate(505 630)' }, amb.svgHeroe);
    svgEl('rect', { x: -5, y: -74, width: 10, height: 84, rx: 4, fill: '#161A22' }, banderaGana);
    svgEl('polygon', { points: '5,-74 84,-52 5,-28', fill: '#1ABC7C', stroke: '#161A22', 'stroke-width': '4' }, banderaGana);

    return { amb, terreno, cartelA, cartelB, llave1, llave2, banderaGana };
  },
  render(o, t, { duracion, tBomba }) {
    o.amb.actualizarAmbiente(t);
    const pSplit = tramo(t, 0.4, Math.max(1.8, tBomba), ease.back);
    o.terreno.grieta.setAttribute('opacity', String(pSplit));
    o.terreno.ladoDerecho.setAttribute('opacity', String(pSplit * 0.72));
    o.cartelA.setAttribute('transform', `translate(${215 - pSplit * 22} ${555 + Math.sin(t * 2.2) * 6})`);
    o.cartelB.setAttribute('transform', `translate(${505 + pSplit * 22} ${545 + Math.sin(t * 2.5 + 1) * 6}) scale(${0.55 + pSplit * 0.5})`);
    o.llave1.ponerTransform(215 - pSplit * 18, 455 + pSplit * 22, 0.80, -28 + Math.sin(t * 3) * 8);
    o.llave2.ponerTransform(505 + pSplit * 18, 445 - pSplit * 18, 0.90 + pSplit * 0.12, 22 + Math.cos(t * 3) * 8);
    o.banderaGana.setAttribute('opacity', String(pSplit));
    o.banderaGana.setAttribute('transform', `translate(430 ${685 - (1 - pSplit) * 90}) scale(${0.6 + pSplit * 0.4})`);
    o.amb.golpePantalla(t, tBomba, duracion, { color: '#FEE2E2', intensidad: 0.3 });
  },
});
