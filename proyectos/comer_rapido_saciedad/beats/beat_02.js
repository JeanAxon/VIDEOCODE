// beat_02.js — mecanismo: el estómago avisa al cerebro, pero el aviso tarda en llegar.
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
import { crearRotulo, crearCinta, crearEstomago, crearCerebro, crearFlechaSenal, obtenerCapaFrente } from '../utileria/piezas.js';

export const beat02 = componerBeatPapel2D({
  numero: 2,
  id: 'beat_02',
  anclas: window.ANCLAS,
  subtitulos: true,
  fondo: '#101826',
  semilla: 102,
  camara: false,
  transicion: { entra: { tipo: 'X1', dir: 'der', color: '#5fb3d9' }, sale: { tipo: 'X3', dir: 'arriba', color: '#e8796b' } },
  construir({ capas }) {
    const { mundo } = obtenerMundoEditorial2D(
      window.__VIDEOCODE_CTX__, 'cocina-beat_02', () => construirMundoMesa(capas.heroe), { padreSvg: capas.heroe }
    );
    const ui = obtenerCapaFrente(capas);
    const estomago = crearEstomago(ui, { x: 245, y: 640, escala: 1.0 });
    const cerebro = crearCerebro(ui, { x: 465, y: 520, escala: 0.92 });
    const flecha = crearFlechaSenal(ui, { desde: { x: 292, y: 622 }, hasta: { x: 418, y: 552 }, control: { x: 356, y: 456 } });
    const etiquetaEstomago = crearRotulo(ui, { x: 245, y: 762, texto: 'ESTÓMAGO', tamano: 30 });
    const etiquetaCerebro = crearRotulo(ui, { x: 465, y: 408, texto: 'CEREBRO', tamano: 30 });
    const estadoSenal = crearCinta(ui, { x: 360, y: 842, texto: 'SEÑAL LENTA', tamano: 30, fondo: '#5fb3d9', color: '#08222e', opacidad: 0 });
    return { mundo, estomago, cerebro, flecha, etiquetaEstomago, etiquetaCerebro, estadoSenal };
  },
  render(el, t, { duracion }) {
    const dur = duracion || 7.467;
    const p = lim(t / dur, 0, 1);
    const m = el.mundo;
    m.estado.rapido.expresion = 'neutral';
    m.estado.rapido.giroCabeza = 0.05;
    m.estado.lento.expresion = 'neutral';
    m.actualizar(t, dur);
    // El mundo queda de apoyo: el diagrama manda.
    m.escena.grupo.setAttribute('opacity', '0.32');

    el.estomago.fijar(lim(p * 0.55, 0, 1));
    el.cerebro.fijar(lim((p - 0.2) / 0.8, 0, 1), t);
    el.flecha.fijar(suavizar(lim(p / 0.85, 0, 1)));
    el.estadoSenal.grupo.setAttribute('opacity', lim((p - 0.55) / 0.2, 0, 1).toFixed(2));

    const a = calcularPlanoPersonaje(m.rapido, 'plano_medio', { x: 168, sueloY: 1000, direccion: 1, aireMirada: 30, zoom: 1.2 });
    const b = calcularPlanoPersonaje(m.rapido, 'plano_detalle', { x: 168, sueloY: 1000, direccion: 1, aireMirada: 30, zoom: 1.5 });
    let cam = interpolarCamaraContinua(a, b, suavizar(p));
    cam = aplicarRespiracionCamara(cam, t, { amplitudX: 6.5, amplitudY: 4.5, frecuencia: 0.9 });
    aplicarCamaraContinua(m.escena, cam);
  },
});
