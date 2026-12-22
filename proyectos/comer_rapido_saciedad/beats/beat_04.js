// beat_04.js — primer micro-pago: tu cerebro tarda unos veinte minutos; comer en siete pierde trece.
import { componerBeatPapel2D } from '@libreria/papel2d/index.js';
import {
  crearElSvg, lim, suavizar,
  obtenerMundoEditorial2D,
  calcularPlanoPersonaje,
  interpolarCamaraContinua,
  aplicarCamaraContinua,
  aplicarRespiracionCamara,
} from '@libreria/editorial2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { construirMundoMesa } from '../utileria/mesa.js';
import { crearRelojMural, crearEtiqueta, obtenerCapaFrente } from '../utileria/piezas.js';

function polar(cx, cy, r, minutos) {
  const a = ((minutos * 6 - 90) * Math.PI) / 180;
  return { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r };
}

function arco(cx, cy, r, desdeMin, hastaMin) {
  const a = polar(cx, cy, r, desdeMin);
  const b = polar(cx, cy, r, hastaMin);
  const grande = hastaMin - desdeMin > 30 ? 1 : 0;
  return `M ${a.x.toFixed(1)} ${a.y.toFixed(1)} A ${r} ${r} 0 ${grande} 1 ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
}

export const beat04 = componerBeatPapel2D({
  numero: 4,
  id: 'beat_04',
  anclas: window.ANCLAS,
  subtitulos: true,
  fondo: '#101826',
  semilla: 104,
  camara: false,
  transicion: { entra: { tipo: 'X1', dir: 'izq', color: '#5fb3d9' }, sale: { tipo: 'X2', dir: 'der', color: '#f2c14e' } },
  construir({ capas }) {
    const { mundo } = obtenerMundoEditorial2D(
      window.__VIDEOCODE_CTX__, 'cocina-beat_04', () => construirMundoMesa(capas.heroe), { padreSvg: capas.heroe }
    );
    const ui = obtenerCapaFrente(capas);
    const fxPantalla = crearFXPantalla(capas.frente);
    const cx = 360;
    const cy = 545;
    const reloj = crearRelojMural(ui, { x: cx, y: cy, radio: 168, acento: '#e8796b' });
    const arco7 = crearElSvg('path', { d: arco(cx, cy, 196, 0, 7), fill: 'none', stroke: '#e8796b', 'stroke-width': 14, 'stroke-linecap': 'round' }, ui);
    const arco13 = crearElSvg('path', { d: arco(cx, cy, 196, 7, 20), fill: 'none', stroke: '#5fb3d9', 'stroke-width': 14, 'stroke-linecap': 'round' }, ui);
    const p7 = polar(cx, cy, 232, 7);
    const p20 = polar(cx, cy, 232, 20);
    const et7 = crearEtiqueta(ui, { x: p7.x, y: p7.y, texto: '7', tamano: 38, fondo: '#e8796b', color: '#1b0d0b' });
    const et20 = crearEtiqueta(ui, { x: p20.x, y: p20.y, texto: '20', tamano: 38, fondo: '#5fb3d9', color: '#08222e' });
    const trece = crearEtiqueta(ui, { x: 360, y: 815, texto: '13 MINUTOS PERDIDOS', tamano: 32, fondo: '#f2c14e', color: '#1b1608', opacidad: 0 });
    return { mundo, reloj, arco7, arco13, et7, et20, trece, fxPantalla };
  },
  render(el, t, { duracion, tBomba }) {
    const dur = duracion || 8.633;
    const p = lim(t / dur, 0, 1);
    const m = el.mundo;
    m.estado.rapido.expresion = 'sorpresa';
    m.estado.rapido.giroCabeza = 0.15;
    m.estado.lento.expresion = 'neutral';
    m.actualizar(t, dur);
    m.escena.grupo.setAttribute('opacity', '0.38');

    const minutos = suavizar(lim(p / 0.9, 0, 1)) * 20;
    el.reloj.fijar(0, minutos);
    el.arco7.setAttribute('opacity', lim(p / 0.2, 0, 1).toFixed(2));
    el.arco13.setAttribute('opacity', lim((p - 0.3) / 0.25, 0, 1).toFixed(2));
    el.trece.grupo.setAttribute('opacity', lim((p - 0.45) / 0.2, 0, 1).toFixed(2));
    const pop = 0.92 + 0.08 * lim((p - 0.45) / 0.2, 0, 1);
    el.trece.grupo.setAttribute('transform', `translate(360,815) scale(${pop.toFixed(3)})`);
    const inicio = lim(tBomba / dur, 0, 1);
    el.fxPantalla.flash(p, { inicio, duracion: 0.08, intensidad: 0.28 });
    el.fxPantalla.lineasImpacto(p, { inicio, duracion: 0.22 });

    const a = calcularPlanoPersonaje(m.rapido, 'plano_general', { x: 360, sueloY: 1000, direccion: 1, aireMirada: 30, zoom: 0.95 });
    const b = calcularPlanoPersonaje(m.rapido, 'plano_americano', { x: 360, sueloY: 1000, direccion: 1, aireMirada: 30, zoom: 1.15 });
    let cam = interpolarCamaraContinua(a, b, suavizar(p));
    cam = aplicarRespiracionCamara(cam, t, { amplitudX: 6.5, amplitudY: 4.5, frecuencia: 0.9 });
    aplicarCamaraContinua(m.escena, cam);
  },
});
