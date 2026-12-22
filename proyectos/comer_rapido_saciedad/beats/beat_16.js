// beat_16.js — cierre compartible: mándaselo a quien termina antes que todos en la mesa.
import { componerBeatPapel2D } from '@libreria/papel2d/index.js';
import {
  lim, suavizar,
  obtenerMundoEditorial2D,
  calcularPlanoPersonaje,
  interpolarCamaraContinua,
  aplicarCamaraContinua,
  aplicarRespiracionCamara,
} from '@libreria/editorial2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { construirMundoMesa } from '../utileria/mesa.js';
import { crearCinta, crearAvionPapel, obtenerCapaFrente } from '../utileria/piezas.js';

export const beat16 = componerBeatPapel2D({
  numero: 16,
  id: 'beat_16',
  anclas: window.ANCLAS,
  subtitulos: true,
  fondo: '#101826',
  semilla: 116,
  camara: false,
  transicion: { entra: { tipo: 'X1', dir: 'der', color: '#4ca674' }, sale: null },
  construir({ capas }) {
    const { mundo } = obtenerMundoEditorial2D(
      window.__VIDEOCODE_CTX__, 'cocina-beat_16', () => construirMundoMesa(capas.heroe), { padreSvg: capas.heroe }
    );
    const ui = obtenerCapaFrente(capas);
    const fxPantalla = crearFXPantalla(capas.frente);
    const avion = crearAvionPapel(ui, { x: 250, y: 640, escala: 1.0 });
    const etiqueta = crearCinta(ui, { x: 360, y: 240, texto: 'PARA QUIEN COME RÁPIDO', tamano: 30, fondo: '#f8f4ea', color: '#22303f', opacidad: 0 });
    return { mundo, avion, etiqueta, fxPantalla };
  },
  render(el, t, { duracion, tBomba }) {
    const dur = duracion || 7.067;
    const p = lim(t / dur, 0, 1);
    const m = el.mundo;
    m.estado.platoRapido = 1;
    m.estado.platoLento = lim(0.3 + p * 0.4, 0, 1);
    m.estado.rapido.expresion = 'alegre';
    m.estado.rapido.giroCabeza = 0.25;
    m.estado.rapido.mirarX = 0.7;
    m.estado.lento.expresion = 'alegre';
    m.estado.lento.giroCabeza = -0.1;
    m.actualizar(t, dur);

    const vuelo = suavizar(lim(p / 0.8, 0, 1));
    el.avion.grupo.setAttribute('transform', `translate(${(250 + vuelo * 330).toFixed(1)},${(640 - vuelo * 260 - Math.sin(vuelo * Math.PI) * 60).toFixed(1)}) rotate(${(-18 - vuelo * 14).toFixed(1)}) scale(1.0)`);
    el.etiqueta.grupo.setAttribute('opacity', lim((p - 0.5) / 0.25, 0, 1).toFixed(2));
    const inicio = lim(tBomba / dur, 0, 1);
    el.fxPantalla.flash(p, { inicio, duracion: 0.08, intensidad: 0.22 });
    el.fxPantalla.lineasImpacto(p, { inicio, duracion: 0.22 });

    const a = calcularPlanoPersonaje(m.rapido, 'plano_americano', { x: 360, sueloY: 1000, direccion: 1, aireMirada: 30, zoom: 1.15 });
    const b = calcularPlanoPersonaje(m.rapido, 'plano_general', { x: 360, sueloY: 1000, direccion: 1, aireMirada: 30, zoom: 0.96 });
    let cam = interpolarCamaraContinua(a, b, suavizar(p));
    cam = aplicarRespiracionCamara(cam, t, { amplitudX: 6.5, amplitudY: 4.5, frecuencia: 0.9 });
    aplicarCamaraContinua(m.escena, cam);
  },
});
