// beat_11.js — acción 1: dejar el tenedor entre bocados estira el plato sin cambiar lo servido.
import { componerBeatPapel2D } from '@libreria/papel2d/index.js';
import {
  lim, suavizar,
  obtenerMundoEditorial2D,
  calcularPlanoPersonaje,
  interpolarCamaraContinua,
  aplicarCamaraContinua,
  aplicarRespiracionCamara,
} from '@libreria/editorial2d/index.js';
import { construirMundoMesa } from '../utileria/mesa.js';
import { crearCinta, crearRelojMural, obtenerCapaFrente } from '../utileria/piezas.js';

export const beat11 = componerBeatPapel2D({
  numero: 11,
  id: 'beat_11',
  anclas: window.ANCLAS,
  subtitulos: true,
  fondo: '#101826',
  semilla: 111,
  camara: false,
  transicion: { entra: { tipo: 'X1', dir: 'der', color: '#5fb3d9' }, sale: { tipo: 'X3', dir: 'abajo', color: '#f2c14e' } },
  construir({ capas }) {
    const { mundo } = obtenerMundoEditorial2D(
      window.__VIDEOCODE_CTX__, 'cocina-beat_11', () => construirMundoMesa(capas.heroe), { padreSvg: capas.heroe }
    );
    const ui = obtenerCapaFrente(capas);
    const reloj = crearRelojMural(ui, { x: 545, y: 300, radio: 58, acento: '#5fb3d9' });
    const etiqueta = crearCinta(ui, { x: 360, y: 810, texto: 'MÁS TIEMPO, MISMO PLATO', tamano: 30, fondo: '#f8f4ea', color: '#22303f', rotacion: 3 });
    return { mundo, reloj, etiqueta };
  },
  render(el, t, { duracion }) {
    const dur = duracion || 7.3;
    const p = lim(t / dur, 0, 1);
    const m = el.mundo;
    m.estado.platoRapido = lim(0.8 - p * 0.45, 0, 1);
    m.estado.rapido.expresion = 'alegre';
    m.estado.rapido.giroCabeza = 0.08 + Math.sin(t * 1.2) * 0.06;
    m.estado.lento.expresion = 'alegre';
    m.actualizar(t, dur);

    el.reloj.fijar(0, 9 + p * 5);

    const a = calcularPlanoPersonaje(m.rapido, 'plano_medio', { x: 168, sueloY: 1000, direccion: 1, aireMirada: 28, zoom: 1.25 });
    const b = calcularPlanoPersonaje(m.rapido, 'primer_plano', { x: 168, sueloY: 1000, direccion: 1, aireMirada: 24, zoom: 1.58 });
    let cam = interpolarCamaraContinua(a, b, suavizar(p));
    cam = aplicarRespiracionCamara(cam, t, { amplitudX: 6.5, amplitudY: 4.5, frecuencia: 0.9 });
    aplicarCamaraContinua(m.escena, cam);
  },
});
