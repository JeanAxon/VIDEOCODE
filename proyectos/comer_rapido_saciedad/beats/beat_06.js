// beat_06 — dos bandos en la mesa: uno termina en siete minutos y el otro tarda veinte.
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
import { crearEtiqueta, obtenerCapaFrente } from '../utileria/piezas.js';

export const beat06 = componerBeatPapel2D({
  numero: 6,
  id: 'beat_06',
  anclas: window.ANCLAS,
  subtitulos: true,
  fondo: '#101826',
  semilla: 106,
  camara: false,
  transicion: { entra: { tipo: 'X4', dir: 'abajo', color: '#f2c14e' }, sale: { tipo: 'X1', dir: 'izq', color: '#e8796b' } },
  construir({ capas }) {
    const { mundo } = obtenerMundoEditorial2D(
      window.__VIDEOCODE_CTX__, 'cocina-beat_06', () => construirMundoMesa(capas.heroe), { padreSvg: capas.heroe }
    );
    const ui = obtenerCapaFrente(capas);
    const rapido = crearEtiqueta(ui, { x: 168, y: 300, texto: '7 MIN', tamano: 34, fondo: '#e8796b', color: '#1b0d0b' });
    const lento = crearEtiqueta(ui, { x: 552, y: 300, texto: '20 MIN', tamano: 34, fondo: '#5fb3d9', color: '#08222e' });
    const linea = crearElSvg('line', { x1: '360', y1: '270', x2: '360', y2: '820', stroke: '#f8f4ea', 'stroke-width': 3, 'stroke-dasharray': '10 12', opacity: 0.4 }, ui);
    return { mundo, rapido, lento, linea };
  },
  render(el, t, { duracion }) {
    const dur = duracion || 7.2;
    const p = lim(t / dur, 0, 1);
    const m = el.mundo;
    m.estado.platoRapido = 1;
    m.estado.platoLento = lim(p * 0.55, 0, 1);
    m.estado.rapido.expresion = 'alegre';
    m.estado.rapido.giroCabeza = 0.35;
    m.estado.rapido.mirarX = 0.8;
    m.estado.lento.expresion = 'alegre';
    m.estado.lento.giroCabeza = -0.15 + Math.sin(t * 1.4) * 0.12;
    m.estado.lento.mirarX = -0.5;
    m.actualizar(t, dur);

    el.rapido.grupo.setAttribute('transform', `translate(168,300) scale(${(0.95 + Math.sin(t * 3) * 0.05).toFixed(3)})`);
    el.lento.grupo.setAttribute('transform', `translate(552,300) scale(${(0.95 + Math.sin(t * 2.2 + 1) * 0.04).toFixed(3)})`);
    el.linea.setAttribute('opacity', (0.2 + 0.2 * lim(t / 1, 0, 1)).toFixed(2));

    const a = calcularPlanoPersonaje(m.rapido, 'plano_general', { x: 360, sueloY: 1000, direccion: 1, aireMirada: 30, zoom: 0.98 });
    const b = calcularPlanoPersonaje(m.rapido, 'plano_americano', { x: 360, sueloY: 1000, direccion: 1, aireMirada: 30, zoom: 1.12 });
    let cam = interpolarCamaraContinua(a, b, suavizar(p));
    cam = aplicarRespiracionCamara(cam, t, { amplitudX: 6.5, amplitudY: 4.5, frecuencia: 0.9 });
    aplicarCamaraContinua(m.escena, cam);
  },
});
