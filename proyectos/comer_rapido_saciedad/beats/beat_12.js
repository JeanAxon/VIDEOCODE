// beat_12.js — acción 2: sorbos de agua y una pausa a mitad del plato.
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
import { crearEtiqueta, crearRelojMural, obtenerCapaFrente } from '../utileria/piezas.js';

export const beat12 = componerBeatPapel2D({
  numero: 12,
  id: 'beat_12',
  anclas: window.ANCLAS,
  subtitulos: true,
  fondo: '#101826',
  semilla: 112,
  camara: false,
  transicion: { entra: { tipo: 'X3', dir: 'arriba', color: '#f2c14e' }, sale: { tipo: 'X2', dir: 'izq', color: '#5fb3d9' } },
  construir({ capas }) {
    const { mundo } = obtenerMundoEditorial2D(
      window.__VIDEOCODE_CTX__, 'cocina-beat_12', () => construirMundoMesa(capas.heroe), { padreSvg: capas.heroe }
    );
    const ui = obtenerCapaFrente(capas);
    const fxPantalla = crearFXPantalla(capas.frente);
    const reloj = crearRelojMural(ui, { x: 545, y: 300, radio: 58, acento: '#5fb3d9' });
    const pausa = crearElSvg('g', { transform: 'translate(360,300)' }, ui);
    crearElSvg('rect', { x: -26, y: -34, width: 18, height: 68, rx: 6, fill: '#f8f4ea' }, pausa);
    crearElSvg('rect', { x: 8, y: -34, width: 18, height: 68, rx: 6, fill: '#f8f4ea' }, pausa);
    const etiqueta = crearEtiqueta(ui, { x: 360, y: 810, texto: 'UN MINUTO A MITAD', tamano: 30, fondo: '#f8f4ea', color: '#22303f' });
    return { mundo, reloj, pausa, etiqueta, fxPantalla };
  },
  render(el, t, { duracion, tBomba }) {
    const dur = duracion || 7.867;
    const p = lim(t / dur, 0, 1);
    const m = el.mundo;
    m.estado.platoRapido = p < 0.35 ? 0.5 : p < 0.75 ? 0.5 : lim(0.5 - (p - 0.75) * 0.8, 0, 1);
    m.estado.rapido.expresion = 'alegre';
    m.estado.rapido.giroCabeza = p > 0.3 && p < 0.7 ? -0.3 : 0.1;
    m.estado.rapido.mirarX = 0.1;
    m.actualizar(t, dur);

    el.reloj.fijar(0, 12 + p * 6);
    const escalaPausa = p > 0.3 && p < 0.75 ? 1 : 0.6;
    el.pausa.setAttribute('transform', `translate(360,300) scale(${escalaPausa.toFixed(2)})`);
    el.pausa.setAttribute('opacity', (0.35 + (p > 0.3 && p < 0.75 ? 0.65 : 0)).toFixed(2));
    const inicio = lim(tBomba / dur, 0, 1);
    el.fxPantalla.flash(p, { inicio, duracion: 0.08, intensidad: 0.24 });
    el.fxPantalla.lineasImpacto(p, { inicio, duracion: 0.22 });

    const a = calcularPlanoPersonaje(m.rapido, 'plano_americano', { x: 168, sueloY: 1000, direccion: 1, aireMirada: 30, zoom: 1.1 });
    const b = calcularPlanoPersonaje(m.rapido, 'plano_medio', { x: 168, sueloY: 1000, direccion: 1, aireMirada: 26, zoom: 1.32 });
    let cam = interpolarCamaraContinua(a, b, suavizar(p));
    cam = aplicarRespiracionCamara(cam, t, { amplitudX: 6.5, amplitudY: 4.5, frecuencia: 0.9 });
    aplicarCamaraContinua(m.escena, cam);
  },
});
