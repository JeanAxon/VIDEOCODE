/**
 * Fondos vivos en 4 capas, partículas deterministas y FX de pantalla seguros
 * para terreno_sin_registrar (Papel 2D Cinético + Editorial 2D).
 */
import { hash01 } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { asegurarLienzoSvg, svgEl } from './escenasTerreno.js';

export const PALETAS_TERRENO = {
  crema: { fondo: '#F8E7BF', acento: '#1ABC7C', alerta: '#E5392E', oro: '#F4C542', tinta: '#161A22', secundario: '#2563EB' },
  pastel: { fondo: '#C8E6F5', acento: '#1D5E4C', alerta: '#E5392E', oro: '#E9C46A', tinta: '#161A22', secundario: '#3B82F6' },
  noche: { fondo: '#B6D0E8', acento: '#1D5E4C', alerta: '#E5392E', oro: '#F4C542', tinta: '#161A22', secundario: '#2563EB' },
  calido: { fondo: '#FADBA3', acento: '#1ABC7C', alerta: '#E5392E', oro: '#F59E0B', tinta: '#161A22', secundario: '#1D5E4C' },
};

/**
 * Monta un fondo arquitectónico/atmosférico en capas.fondo + motas vivas en capas.frente.
 */
export function montarAmbiente4Capas(capas, {
  id = 'b',
  modo = 'crema',
  semilla = 1,
} = {}) {
  const pal = PALETAS_TERRENO[modo] || PALETAS_TERRENO.crema;
  const svgFondo = asegurarLienzoSvg(capas.fondo, `fondo-${id}`);
  const svgMedio = asegurarLienzoSvg(capas.medio, `medio-${id}`);
  const svgHeroe = asegurarLienzoSvg(capas.heroe, `heroe-${id}`);
  const svgFrente = asegurarLienzoSvg(capas.frente, `frente-${id}`);

  // Horizonte suave y bandas atmosféricas
  const esOscuro = false;
  svgEl('rect', { x: 0, y: 0, width: 720, height: 1280, fill: pal.fondo }, svgFondo);

  // Círculo solar / halo de enfoque detrás del héroe
  const halo = svgEl('circle', {
    cx: 360, cy: 560, r: 290,
    fill: 'rgba(244,197,66,0.28)',
  }, svgFondo);

  // Retícula arquitectónica / plano catastral muy sutil en perspectiva
  const grid = svgEl('g', { opacity: esOscuro ? '0.12' : '0.09' }, svgFondo);
  for (let i = 0; i <= 8; i += 1) {
    const yy = 280 + i * 90;
    svgEl('line', { x1: -60, y1: yy, x2: 780, y2: yy, stroke: pal.tinta, 'stroke-width': '2' }, grid);
  }
  for (let i = 0; i <= 6; i += 1) {
    const xx = i * 120;
    svgEl('line', { x1: xx, y1: 240, x2: xx, y2: 1020, stroke: pal.tinta, 'stroke-width': '2' }, grid);
  }

  // Nubes o franjas de profundidad en capa medio
  const nubes = [];
  for (let i = 0; i < 3; i += 1) {
    const ny = 330 + i * 165 + (hash01(semilla * 13 + i) - 0.5) * 40;
    const nx = 110 + i * 240;
    const nube = svgEl('ellipse', {
      cx: nx, cy: ny, rx: 110 + (i % 2) * 35, ry: 28,
      fill: esOscuro ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.52)',
    }, svgMedio);
    nubes.push({ el: nube, bx: nx, by: ny, vel: 14 + i * 7, fase: hash01(semilla * 7 + i) * 6.28 });
  }

  // Partículas/hojas/destellos continuos en capas.frente (mantienen Fase C viva)
  const motas = [];
  for (let i = 0; i < 12; i += 1) {
    const mx = 60 + hash01(semilla * 31 + i) * 600;
    const my = 320 + hash01(semilla * 47 + i) * 530;
    const r = 4 + hash01(semilla * 59 + i) * 6;
    const col = i % 3 === 0 ? pal.oro : (i % 3 === 1 ? pal.acento : (esOscuro ? '#93C5FD' : '#FFFFFF'));
    const el = svgEl('circle', { cx: mx, cy: my, r, fill: col, opacity: esOscuro ? '0.45' : '0.55' }, svgFrente);
    motas.push({ el, bx: mx, by: my, amp: 14 + (i % 4) * 6, vel: 0.9 + (i % 5) * 0.25, fase: hash01(semilla * 19 + i) * 6.28 });
  }

  const fx = crearFXPantalla(null, { ctx: window.__VIDEOCODE_CTX__ || null });

  return {
    pal, svgFondo, svgMedio, svgHeroe, svgFrente, halo, fx,
    actualizarAmbiente(t) {
      halo.setAttribute('r', String(286 + Math.sin(t * 1.4) * 14));
      for (const n of nubes) {
        const dx = Math.sin(t * 0.45 + n.fase) * 28;
        n.el.setAttribute('cx', String(n.bx + dx));
      }
      for (const m of motas) {
        const dy = Math.sin(t * m.vel + m.fase) * m.amp;
        const dx = Math.cos(t * m.vel * 0.7 + m.fase) * (m.amp * 0.6);
        m.el.setAttribute('cx', String(m.bx + dx));
        m.el.setAttribute('cy', String(m.by + dy));
      }
    },
    golpePantalla(t, tBomba, duracion, { color = '#FFFFFF', intensidad = 0.35 } = {}) {
      if (!tBomba || tBomba > duracion * 0.85) return;
      const pLocal = (t - (tBomba - 0.08)) / 0.38;
      if (pLocal > 0 && pLocal < 1) {
        fx.flash(pLocal, { inicio: 0.05, duracion: 0.28, color, opacidad: intensidad });
        fx.lineasImpacto(pLocal, { inicio: 0.02, duracion: 0.55, color: pal.oro });
      }
    },
  };
}
