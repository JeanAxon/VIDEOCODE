// beat_03.js — mecanismo: hormonas de llenura del intestino que también tardan.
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
import { crearSello, crearRotulo, crearCinta, crearCerebro, crearIntestino, crearFlechaSenal, obtenerCapaFrente } from '../utileria/piezas.js';

export const beat03 = componerBeatPapel2D({
  numero: 3,
  id: 'beat_03',
  anclas: window.ANCLAS,
  subtitulos: true,
  fondo: '#101826',
  semilla: 103,
  camara: false,
  transicion: { entra: { tipo: 'X3', dir: 'abajo', color: '#f2c14e' }, sale: { tipo: 'X1', dir: 'der', color: '#5fb3d9' } },
  construir({ capas }) {
    const { mundo } = obtenerMundoEditorial2D(
      window.__VIDEOCODE_CTX__, 'cocina-beat_03', () => construirMundoMesa(capas.heroe), { padreSvg: capas.heroe }
    );
    const ui = obtenerCapaFrente(capas);
    const intestino = crearIntestino(ui, { x: 330, y: 660, escala: 1.05 });
    const cerebro = crearCerebro(ui, { x: 470, y: 470, escala: 0.86 });
    const flecha = crearFlechaSenal(ui, { desde: { x: 384, y: 636 }, hasta: { x: 436, y: 512 }, control: { x: 470, y: 590 }, color: '#e8796b' });
    const etiqueta = crearSello(ui, { x: 330, y: 770, texto: 'HORMONAS', tamano: 26, fondo: '#e8796b', color: '#1b0d0b', radio: 62 });
    const etiqueta2 = crearRotulo(ui, { x: 470, y: 360, texto: 'CEREBRO', tamano: 30 });
    const espera = crearCinta(ui, { x: 360, y: 845, texto: 'TAMPOCO ES AL INSTANTE', tamano: 28, fondo: '#f2c14e', color: '#1b1608', opacidad: 0 });
    return { mundo, intestino, cerebro, flecha, etiqueta, etiqueta2, espera };
  },
  render(el, t, { duracion }) {
    const dur = duracion || 8.3;
    const p = lim(t / dur, 0, 1);
    const m = el.mundo;
    m.estado.rapido.expresion = 'neutral';
    m.estado.rapido.giroCabeza = -0.08;
    m.estado.lento.expresion = 'neutral';
    m.actualizar(t, dur);
    m.escena.grupo.setAttribute('opacity', '0.32');

    el.intestino.fijar(lim(p * 1.1, 0, 1), t);
    el.cerebro.fijar(lim((p - 0.3) / 0.7, 0, 1), t);
    el.flecha.fijar(suavizar(lim((p - 0.15) / 0.75, 0, 1)));
    el.espera.grupo.setAttribute('opacity', lim((p - 0.6) / 0.2, 0, 1).toFixed(2));

    const a = calcularPlanoPersonaje(m.lento, 'plano_americano', { x: 552, sueloY: 1000, direccion: -1, aireMirada: 32, zoom: 1.1 });
    const b = calcularPlanoPersonaje(m.lento, 'plano_medio', { x: 552, sueloY: 1000, direccion: -1, aireMirada: 26, zoom: 1.35 });
    let cam = interpolarCamaraContinua(a, b, suavizar(p));
    cam = aplicarRespiracionCamara(cam, t, { amplitudX: 6.5, amplitudY: 4.5, frecuencia: 0.9 });
    aplicarCamaraContinua(m.escena, cam);
  },
});
