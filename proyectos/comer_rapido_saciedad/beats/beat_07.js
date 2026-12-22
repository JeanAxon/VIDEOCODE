// beat_07.js — distracción: el móvil en la mesa hace que el cerebro apenas registre la comida.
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
import { crearEtiqueta, crearCerebro, crearBarra, obtenerCapaFrente } from '../utileria/piezas.js';

export const beat07 = componerBeatPapel2D({
  numero: 7,
  id: 'beat_07',
  anclas: window.ANCLAS,
  subtitulos: true,
  fondo: '#101826',
  semilla: 107,
  camara: false,
  transicion: { entra: { tipo: 'X1', dir: 'der', color: '#f2c14e' }, sale: { tipo: 'X2', dir: 'izq', color: '#5fb3d9' } },
  construir({ capas }) {
    const { mundo } = obtenerMundoEditorial2D(
      window.__VIDEOCODE_CTX__, 'cocina-beat_07', () => construirMundoMesa(capas.heroe), { padreSvg: capas.heroe }
    );
    const ui = obtenerCapaFrente(capas);
    const cerebro = crearCerebro(ui, { x: 470, y: 470, escala: 0.9 });
    const memoria = crearBarra(ui, { x: 320, y: 640, ancho: 300, alto: 26, color: '#e8796b' });
    const etiqueta = crearEtiqueta(ui, { x: 470, y: 350, texto: 'RECUERDO', tamano: 30, fondo: '#f8f4ea', color: '#22303f' });
    const etiqueta2 = crearEtiqueta(ui, { x: 470, y: 700, texto: 'CASI NADA', tamano: 28, fondo: '#e8796b', color: '#1b0d0b', opacidad: 0 });
    return { mundo, cerebro, memoria, etiqueta, etiqueta2 };
  },
  render(el, t, { duracion }) {
    const dur = duracion || 7.5;
    const p = lim(t / dur, 0, 1);
    const m = el.mundo;
    m.estado.movilVisible = true;
    m.estado.platoRapido = lim(p * 0.9, 0, 1);
    m.estado.rapido.expresion = 'neutral';
    m.estado.rapido.giroCabeza = 0.32;
    m.estado.rapido.mirarX = 0.9;
    m.estado.lento.expresion = 'neutral';
    m.actualizar(t, dur);

    el.cerebro.fijar(0.25, t);
    el.memoria.fijar(lim(p * 0.18, 0, 1));
    el.etiqueta2.grupo.setAttribute('opacity', lim((p - 0.5) / 0.2, 0, 1).toFixed(2));
    const pulso = 1 + Math.sin(t * 6) * 0.04;
    el.memoria.grupo.setAttribute('transform', `translate(320,640) scale(${pulso.toFixed(3)})`);

    const a = calcularPlanoPersonaje(m.rapido, 'plano_detalle', { x: 168, sueloY: 1000, direccion: 1, aireMirada: 26, zoom: 1.5 });
    const b = calcularPlanoPersonaje(m.rapido, 'plano_medio', { x: 168, sueloY: 1000, direccion: 1, aireMirada: 30, zoom: 1.2 });
    let cam = interpolarCamaraContinua(a, b, suavizar(p));
    cam = aplicarRespiracionCamara(cam, t, { amplitudX: 6.5, amplitudY: 4.5, frecuencia: 0.9 });
    aplicarCamaraContinua(m.escena, cam);
  },
});
