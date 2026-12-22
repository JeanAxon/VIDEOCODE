// beat_13.js — acción 3: móvil lejos del plato; el cerebro por fin registra lo comido.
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
import { crearRotulo, crearCerebro, crearDestellos, crearBarra, obtenerCapaFrente } from '../utileria/piezas.js';

export const beat13 = componerBeatPapel2D({
  numero: 13,
  id: 'beat_13',
  anclas: window.ANCLAS,
  subtitulos: true,
  fondo: '#101826',
  semilla: 113,
  camara: false,
  transicion: { entra: { tipo: 'X2', dir: 'der', color: '#e8796b' }, sale: { tipo: 'X4', dir: 'izq', color: '#f2c14e' } },
  construir({ capas }) {
    const { mundo } = obtenerMundoEditorial2D(
      window.__VIDEOCODE_CTX__, 'cocina-beat_13', () => construirMundoMesa(capas.heroe), { padreSvg: capas.heroe }
    );
    const ui = obtenerCapaFrente(capas);
    const cerebro = crearCerebro(ui, { x: 470, y: 460, escala: 0.88 });
    const memoria = crearBarra(ui, { x: 320, y: 600, ancho: 300, alto: 26, color: '#4ca674' });
    const destellos = crearDestellos(ui, { x: 240, y: 690, cantidad: 9, radio: 86, color: '#ffd166' });
    const etiqueta = crearRotulo(ui, { x: 470, y: 340, texto: 'SÍ LO REGISTRA', tamano: 30 });
    return { mundo, cerebro, memoria, destellos, etiqueta };
  },
  render(el, t, { duracion }) {
    const dur = duracion || 6.833;
    const p = lim(t / dur, 0, 1);
    const m = el.mundo;
    m.estado.movilVisible = p < 0.2;
    m.estado.platoRapido = lim(0.45 - p * 0.3, 0, 1);
    m.estado.rapido.expresion = 'alegre';
    m.estado.rapido.giroCabeza = 0.1;
    m.estado.rapido.mirarX = 0.25;
    m.actualizar(t, dur);
    m.escena.grupo.setAttribute('opacity', (0.45 + p * 0.55).toFixed(2));

    el.cerebro.fijar(lim(p * 1.2, 0, 1), t);
    el.memoria.fijar(lim(p * 1.1, 0, 1));
    el.destellos.fijar(lim((p - 0.15) / 0.5, 0, 1), t);

    const a = calcularPlanoPersonaje(m.rapido, 'plano_detalle', { x: 168, sueloY: 1000, direccion: 1, aireMirada: 26, zoom: 1.5 });
    const b = calcularPlanoPersonaje(m.rapido, 'plano_medio', { x: 168, sueloY: 1000, direccion: 1, aireMirada: 30, zoom: 1.25 });
    let cam = interpolarCamaraContinua(a, b, suavizar(p));
    cam = aplicarRespiracionCamara(cam, t, { amplitudX: 6.5, amplitudY: 4.5, frecuencia: 0.9 });
    aplicarCamaraContinua(m.escena, cam);
  },
});
