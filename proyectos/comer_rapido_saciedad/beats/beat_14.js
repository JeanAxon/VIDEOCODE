// beat_14.js — contraste: no hace falta una dieta nueva, hace falta darle veinte minutos al cerebro.
import { componerBeatPapel2D } from '@libreria/papel2d/index.js';
import {
  crearElSvg, lim, suavizar,
  obtenerMundoEditorial2D,
  calcularPlanoPersonaje,
  interpolarCamaraContinua,
  aplicarCamaraContinua,
  aplicarRespiracionCamara,
} from '@libreria/editorial2d/index.js';
import { construirMundoMesa } from '../utileria/mesa.js';
import { crearEtiqueta, crearRelojMural, obtenerCapaFrente } from '../utileria/piezas.js';

export const beat14 = componerBeatPapel2D({
  numero: 14,
  id: 'beat_14',
  anclas: window.ANCLAS,
  subtitulos: true,
  fondo: '#101826',
  semilla: 114,
  camara: false,
  transicion: { entra: { tipo: 'X1', dir: 'izq', color: '#5fb3d9' }, sale: { tipo: 'X2', dir: 'der', color: '#f2c14e' } },
  construir({ capas }) {
    const { mundo } = obtenerMundoEditorial2D(
      window.__VIDEOCODE_CTX__, 'cocina-beat_14', () => construirMundoMesa(capas.heroe), { padreSvg: capas.heroe }
    );
    const ui = obtenerCapaFrente(capas);
    const dieta = crearEtiqueta(ui, { x: 215, y: 430, texto: 'DIETA NUEVA', tamano: 32, fondo: '#8d99a6', color: '#0b1220' });
    const tachado = crearElSvg('line', { x1: '90', y1: '430', x2: '340', y2: '430', stroke: '#e8796b', 'stroke-width': 8, 'stroke-linecap': 'round' }, ui);
    const tiempo = crearEtiqueta(ui, { x: 505, y: 430, texto: '20 MINUTOS', tamano: 32, fondo: '#f2c14e', color: '#1b1608' });
    const reloj = crearRelojMural(ui, { x: 360, y: 620, radio: 92, acento: '#5fb3d9' });
    const etiqueta = crearEtiqueta(ui, { x: 360, y: 800, texto: 'NO HACE FALTA', tamano: 30, fondo: '#f8f4ea', color: '#22303f', opacidad: 0 });
    return { mundo, dieta, tachado, tiempo, reloj, etiqueta };
  },
  render(el, t, { duracion }) {
    const dur = duracion || 7.533;
    const p = lim(t / dur, 0, 1);
    const m = el.mundo;
    m.estado.platoRapido = lim(0.35 - p * 0.2, 0, 1);
    m.estado.rapido.expresion = 'neutral';
    m.estado.rapido.giroCabeza = -0.1;
    m.actualizar(t, dur);
    m.escena.grupo.setAttribute('opacity', '0.42');

    el.reloj.fijar(0, 8 + suavizar(p) * 9);
    el.tachado.setAttribute('opacity', lim((p - 0.25) / 0.2, 0, 1).toFixed(2));
    el.tiempo.grupo.setAttribute('opacity', lim((p - 0.35) / 0.2, 0, 1).toFixed(2));
    el.etiqueta.grupo.setAttribute('opacity', lim((p - 0.55) / 0.2, 0, 1).toFixed(2));

    const a = calcularPlanoPersonaje(m.rapido, 'plano_general', { x: 360, sueloY: 1000, direccion: 1, aireMirada: 30, zoom: 1.0 });
    const b = calcularPlanoPersonaje(m.rapido, 'plano_americano', { x: 360, sueloY: 1000, direccion: 1, aireMirada: 30, zoom: 1.12 });
    let cam = interpolarCamaraContinua(a, b, suavizar(p));
    cam = aplicarRespiracionCamara(cam, t, { amplitudX: 6.5, amplitudY: 4.5, frecuencia: 0.9 });
    aplicarCamaraContinua(m.escena, cam);
  },
});
