// beat_15.js — pago: con la señal a tiempo, el plato normal llena sin repetir.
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
import { crearSello, crearRelojMural, obtenerCapaFrente } from '../utileria/piezas.js';

export const beat15 = componerBeatPapel2D({
  numero: 15,
  id: 'beat_15',
  anclas: window.ANCLAS,
  subtitulos: true,
  fondo: '#101826',
  semilla: 115,
  camara: false,
  transicion: { entra: { tipo: 'X4', dir: 'der', color: '#f2c14e' }, sale: { tipo: 'X1', dir: 'izq', color: '#4ca674' } },
  construir({ capas }) {
    const { mundo } = obtenerMundoEditorial2D(
      window.__VIDEOCODE_CTX__, 'cocina-beat_15', () => construirMundoMesa(capas.heroe), { padreSvg: capas.heroe }
    );
    const ui = obtenerCapaFrente(capas);
    const fxPantalla = crearFXPantalla(capas.frente);
    const reloj = crearRelojMural(ui, { x: 545, y: 300, radio: 62, acento: '#4ca674' });
    const check = crearElSvg('g', { transform: 'translate(360,560)', opacity: 0 }, ui);
    crearElSvg('circle', { cx: 0, cy: 0, r: 64, fill: '#4ca674', stroke: '#1d5c3a', 'stroke-width': 6 }, check);
    crearElSvg('path', { d: 'M -30 4 L -8 26 L 32 -22', fill: 'none', stroke: '#f8f4ea', 'stroke-width': 14, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, check);
    const etiqueta = crearSello(ui, { x: 360, y: 810, texto: 'LLENO A TIEMPO', tamano: 24, fondo: '#f8f4ea', color: '#22303f', radio: 62 });
    return { mundo, reloj, check, etiqueta, fxPantalla };
  },
  render(el, t, { duracion, tBomba }) {
    const dur = duracion || 7.433;
    const p = lim(t / dur, 0, 1);
    const m = el.mundo;
    m.estado.platoRapido = 0.5;
    m.estado.rapido.expresion = 'alegre';
    m.estado.rapido.giroCabeza = -0.08 + Math.sin(t * 1.3) * 0.05;
    m.estado.rapido.mirarX = 0.15;
    m.actualizar(t, dur);

    el.reloj.fijar(0, 15 + suavizar(p) * 5);
    const c = lim((p - 0.45) / 0.3, 0, 1);
    el.check.setAttribute('opacity', c.toFixed(2));
    el.check.setAttribute('transform', `translate(360,560) scale(${(0.6 + c * 0.4).toFixed(3)})`);
    const inicio = lim(tBomba / dur, 0, 1);
    el.fxPantalla.flash(p, { inicio, duracion: 0.08, intensidad: 0.3 });
    el.fxPantalla.lineasImpacto(p, { inicio, duracion: 0.22 });

    const a = calcularPlanoPersonaje(m.rapido, 'plano_medio', { x: 168, sueloY: 1000, direccion: 1, aireMirada: 28, zoom: 1.25 });
    const b = calcularPlanoPersonaje(m.rapido, 'primer_plano', { x: 168, sueloY: 1000, direccion: 1, aireMirada: 24, zoom: 1.55 });
    let cam = interpolarCamaraContinua(a, b, suavizar(p));
    cam = aplicarRespiracionCamara(cam, t, { amplitudX: 6.5, amplitudY: 4.5, frecuencia: 0.9 });
    aplicarCamaraContinua(m.escena, cam);
  },
});
