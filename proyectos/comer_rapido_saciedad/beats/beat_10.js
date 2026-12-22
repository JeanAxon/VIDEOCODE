// beat_10.js — memoria: comer distraído deja un recuerdo débil y vuelves a picar antes.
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
import { crearRotulo, crearCinta, crearCerebro, crearEstomago, obtenerCapaFrente } from '../utileria/piezas.js';

export const beat10 = componerBeatPapel2D({
  numero: 10,
  id: 'beat_10',
  anclas: window.ANCLAS,
  subtitulos: true,
  fondo: '#101826',
  semilla: 110,
  camara: false,
  transicion: { entra: { tipo: 'X2', dir: 'der', color: '#e8796b' }, sale: { tipo: 'X1', dir: 'izq', color: '#f2c14e' } },
  construir({ capas }) {
    const { mundo } = obtenerMundoEditorial2D(
      window.__VIDEOCODE_CTX__, 'cocina-beat_10', () => construirMundoMesa(capas.heroe), { padreSvg: capas.heroe }
    );
    const ui = obtenerCapaFrente(capas);
    const cerebro = crearCerebro(ui, { x: 470, y: 470, escala: 0.85 });
    const tarjeta = crearElSvg('g', { transform: 'translate(470,610)' }, ui);
    const marco = crearElSvg('rect', { x: -90, y: -52, width: 180, height: 104, rx: 12, fill: '#f8f4ea', stroke: '#22303f', 'stroke-width': 4, opacity: 0.9 }, tarjeta);
    const foto = crearElSvg('rect', { x: -74, y: -36, width: 148, height: 72, rx: 8, fill: '#e8796b', opacity: 0.4 }, tarjeta);
    const estomago = crearEstomago(ui, { x: 220, y: 690, escala: 0.7, color: '#e8796b' });
    const senal = crearElSvg('ellipse', { cx: 220, cy: 690, rx: 26, ry: 18, fill: 'none', stroke: '#e8796b', 'stroke-width': 4, opacity: 0 }, ui);
    const etiqueta = crearRotulo(ui, { x: 470, y: 350, texto: 'RECUERDO DÉBIL', tamano: 30 });
    const etiqueta2 = crearCinta(ui, { x: 220, y: 790, texto: 'HAMBRE OTRA VEZ', tamano: 28, fondo: '#e8796b', color: '#1b0d0b' });
    return { mundo, cerebro, tarjeta, marco, foto, estomago, senal, etiqueta, etiqueta2 };
  },
  render(el, t, { duracion }) {
    const dur = duracion || 7.6;
    const p = lim(t / dur, 0, 1);
    const m = el.mundo;
    m.estado.platoRapido = lim(0.2 + p * 0.6, 0, 1);
    m.estado.rapido.expresion = 'sorpresa';
    m.estado.rapido.giroCabeza = -0.2;
    m.estado.rapido.mirarX = -0.2;
    m.actualizar(t, dur);
    m.escena.grupo.setAttribute('opacity', '0.42');

    el.cerebro.fijar(0.2, t);
    el.cerebro.masa.setAttribute('transform', `scale(${(1 + Math.sin(t * 3.1) * 0.035).toFixed(3)})`);
    el.estomago.fijar(0.25 + Math.abs(Math.sin(t * 2.2)) * 0.2);
    const pulso = 0.5 + 0.5 * Math.sin(t * 2.8);
    el.senal.setAttribute('rx', (24 + pulso * 26).toFixed(1));
    el.senal.setAttribute('ry', (16 + pulso * 18).toFixed(1));
    el.senal.setAttribute('opacity', ((1 - pulso) * 0.6).toFixed(2));
    el.foto.setAttribute('opacity', (0.4 - p * 0.3).toFixed(2));
    el.tarjeta.setAttribute('transform', `translate(470,${(610 + Math.sin(t * 2.3) * 10).toFixed(1)}) rotate(${(Math.sin(t * 1.5) * 6).toFixed(2)})`);

    const a = calcularPlanoPersonaje(m.rapido, 'plano_medio', { x: 168, sueloY: 1000, direccion: 1, aireMirada: 28, zoom: 1.25 });
    const b = calcularPlanoPersonaje(m.rapido, 'plano_holandes', { x: 168, sueloY: 1000, direccion: 1, aireMirada: 28, zoom: 1.4, rot: 2.2 });
    let cam = interpolarCamaraContinua(a, b, lim(t / dur, 0, 1), 'lineal');
    cam = aplicarRespiracionCamara(cam, t, { amplitudX: 6.5, amplitudY: 4.5, frecuencia: 0.9 });
    aplicarCamaraContinua(m.escena, cam);
  },
});
