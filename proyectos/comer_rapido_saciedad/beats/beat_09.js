// beat_09.js — bocado grande: masticar de verdad también le da tiempo a la señal de llenura.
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
import { crearRotulo, crearBarra, obtenerCapaFrente } from '../utileria/piezas.js';

export const beat09 = componerBeatPapel2D({
  numero: 9,
  id: 'beat_09',
  anclas: window.ANCLAS,
  subtitulos: true,
  fondo: '#101826',
  semilla: 109,
  camara: false,
  transicion: { entra: { tipo: 'X3', dir: 'arriba', color: '#f2c14e' }, sale: { tipo: 'X4', dir: 'izq', color: '#5fb3d9' } },
  construir({ capas }) {
    const { mundo } = obtenerMundoEditorial2D(
      window.__VIDEOCODE_CTX__, 'cocina-beat_09', () => construirMundoMesa(capas.heroe), { padreSvg: capas.heroe }
    );
    const ui = obtenerCapaFrente(capas);
    const grupoBoca = crearElSvg('g', { transform: 'translate(360,560)' }, ui);
    const dientesSup = [];
    const dientesInf = [];
    for (let i = 0; i < 8; i += 1) {
      dientesSup.push(crearElSvg('rect', { x: (-160 + i * 40).toFixed(1), y: -30, width: 32, height: 30, rx: 8, fill: '#f8f4ea', stroke: '#c7d3d6', 'stroke-width': 2 }, grupoBoca));
      dientesInf.push(crearElSvg('rect', { x: (-160 + i * 40).toFixed(1), y: 0, width: 32, height: 30, rx: 8, fill: '#f8f4ea', stroke: '#c7d3d6', 'stroke-width': 2 }, grupoBoca));
    }
    const bocado = crearElSvg('ellipse', { cx: 0, cy: 0, rx: 70, ry: 44, fill: '#e07a3f', stroke: '#8a4b1e', 'stroke-width': 4 }, grupoBoca);
    const barra = crearBarra(ui, { x: 160, y: 760, ancho: 400, alto: 30, color: '#5fb3d9' });
    const etiqueta = crearRotulo(ui, { x: 360, y: 700, texto: 'MASTICA MÁS', tamano: 30 });
    return { mundo, grupoBoca, dientesSup, dientesInf, bocado, barra, etiqueta };
  },
  render(el, t, { duracion }) {
    const dur = duracion || 6.8;
    const p = lim(t / dur, 0, 1);
    const m = el.mundo;
    m.estado.platoRapido = 0.6;
    m.estado.rapido.expresion = 'neutral';
    m.estado.rapido.giroCabeza = 0.08;
    m.actualizar(t, dur);
    m.escena.grupo.setAttribute('opacity', '0.45');

    const masticadas = Math.floor(t * 2.4);
    const mordida = 1 - lim(p * 0.9, 0, 1);
    const apertura = 8 + Math.abs(Math.sin(masticadas * 1.7)) * 16;
    for (const d of el.dientesSup) d.setAttribute('transform', `translate(0,${(-apertura).toFixed(1)})`);
    for (const d of el.dientesInf) d.setAttribute('transform', `translate(0,${apertura.toFixed(1)})`);
    el.bocado.setAttribute('rx', (70 * (0.55 + mordida * 0.45)).toFixed(1));
    el.bocado.setAttribute('ry', (44 * (0.55 + mordida * 0.45)).toFixed(1));
    el.barra.fijar(lim(p * 1.1, 0, 1));

    const a = calcularPlanoPersonaje(m.rapido, 'plano_detalle', { x: 168, sueloY: 1000, direccion: 1, aireMirada: 24, zoom: 1.55 });
    const b = calcularPlanoPersonaje(m.rapido, 'primer_plano', { x: 168, sueloY: 1000, direccion: 1, aireMirada: 24, zoom: 1.7 });
    let cam = interpolarCamaraContinua(a, b, suavizar(p));
    cam = aplicarRespiracionCamara(cam, t, { amplitudX: 6.5, amplitudY: 4.5, frecuencia: 0.9 });
    aplicarCamaraContinua(m.escena, cam);
  },
});
