import { componerBeatPapel2D, secuenciaTransiciones, tramo, ease } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { montarAmbiente4Capas } from '../utileria/fondosYFx.js';
import { crearBalanza, svgEl } from '../utileria/escenasTerreno.js';

export const beat06 = componerBeatPapel2D({
  numero: 6,
  anclas: ANCLAS,
  fondo: '#E8F2F6',
  titular: { texto: 'AHORRO QUE SALE CARO', palabraAcento: 'CARO', colorAcento: '#E5392E' },
  bomba: { texto: 'JUICIO ×5', fondo: '#E5392E', color: '#FFFFFF' },
  transicion: secuenciaTransiciones(5, { semilla: 66 }),
  camara: { tipo: 'K6', intensidad: 0.55 },
  construir({ capas }) {
    const amb = montarAmbiente4Capas(capas, { id: 'b06', modo: 'pastel', semilla: 66 });
    const balanza = crearBalanza(amb.svgHeroe, { x: 360, y: 635, escala: 1.18 });
    // Billetes volando hacia abajo al lado derecho (juicio caro)
    const billetes = [];
    for (let i = 0; i < 6; i += 1) {
      const bg = svgEl('rect', {
        x: -24, y: -12, width: 48, height: 24, rx: 4,
        fill: i % 2 === 0 ? '#1ABC7C' : '#86EFAC', stroke: '#161A22', 'stroke-width': '3',
      }, amb.svgFrente);
      billetes.push(bg);
    }
    return { amb, balanza, billetes };
  },
  render(o, t, { duracion, tBomba }) {
    o.amb.actualizarAmbiente(t);
    const pTilt = tramo(t, 0.35, Math.max(1.8, tBomba + 0.4), ease.rebote);
    const ang = -12 + pTilt * 34 + Math.sin(t * 2.5) * 2.6;
    o.balanza.inclinar(ang);
    o.billetes.forEach((bg, i) => {
      const yy = ((t * 140 + i * 95) % 440) + 390;
      const xx = 510 + Math.sin(t * 2.8 + i * 1.4) * 58;
      bg.setAttribute('transform', `translate(${xx} ${yy}) rotate(${Math.sin(t * 3 + i) * 32})`);
      bg.setAttribute('opacity', String(Math.min(1, pTilt * 1.3)));
    });
    o.amb.golpePantalla(t, tBomba, duracion, { color: '#FEE2E2', intensidad: 0.28 });
  },
});
