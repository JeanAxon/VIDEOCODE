// beat_08.js — prueba: quien come despacio picotea menos tres horas después (estudio pequeño).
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
import { crearEtiqueta, crearBarra, obtenerCapaFrente } from '../utileria/piezas.js';

export const beat08 = componerBeatPapel2D({
  numero: 8,
  id: 'beat_08',
  anclas: window.ANCLAS,
  subtitulos: true,
  fondo: '#101826',
  semilla: 108,
  camara: false,
  transicion: { entra: { tipo: 'X2', dir: 'izq', color: '#5fb3d9' }, sale: { tipo: 'X2', dir: 'der', color: '#e8796b' } },
  construir({ capas }) {
    const { mundo } = obtenerMundoEditorial2D(
      window.__VIDEOCODE_CTX__, 'cocina-beat_08', () => construirMundoMesa(capas.heroe), { padreSvg: capas.heroe }
    );
    const ui = obtenerCapaFrente(capas);
    const fxPantalla = crearFXPantalla(capas.frente);
    const etRapido = crearEtiqueta(ui, { x: 240, y: 430, texto: '6 MIN', tamano: 34, fondo: '#e8796b', color: '#1b0d0b' });
    const etLento = crearEtiqueta(ui, { x: 240, y: 610, texto: '24 MIN', tamano: 34, fondo: '#5fb3d9', color: '#08222e' });
    const barraRapida = crearBarra(ui, { x: 330, y: 420, ancho: 320, alto: 40, color: '#e8796b' });
    const barraLenta = crearBarra(ui, { x: 330, y: 600, ancho: 320, alto: 40, color: '#5fb3d9' });
    const resultado = crearEtiqueta(ui, { x: 360, y: 790, texto: '25 % MENOS PICOTEO', tamano: 30, fondo: '#f2c14e', color: '#1b1608', opacidad: 0 });
    return { mundo, etRapido, etLento, barraRapida, barraLenta, resultado, fxPantalla };
  },
  render(el, t, { duracion, tBomba }) {
    const dur = duracion || 8.733;
    const p = lim(t / dur, 0, 1);
    const m = el.mundo;
    m.estado.platoRapido = 1;
    m.estado.platoLento = 0.5;
    m.estado.rapido.expresion = 'neutral';
    m.estado.lento.expresion = 'alegre';
    m.actualizar(t, dur);
    m.escena.grupo.setAttribute('opacity', '0.4');

    el.barraRapida.fijar(suavizar(lim(p / 0.6, 0, 1)));
    el.barraLenta.fijar(suavizar(lim(p / 0.6, 0, 1)) * 0.75);
    el.resultado.grupo.setAttribute('opacity', lim((p - 0.55) / 0.2, 0, 1).toFixed(2));
    const inicio = lim(tBomba / dur, 0, 1);
    el.fxPantalla.flash(p, { inicio, duracion: 0.08, intensidad: 0.26 });
    el.fxPantalla.lineasImpacto(p, { inicio, duracion: 0.22 });

    const a = calcularPlanoPersonaje(m.lento, 'plano_americano', { x: 552, sueloY: 1000, direccion: -1, aireMirada: 28, zoom: 1.15 });
    const b = calcularPlanoPersonaje(m.lento, 'plano_medio', { x: 552, sueloY: 1000, direccion: -1, aireMirada: 24, zoom: 1.4 });
    let cam = interpolarCamaraContinua(a, b, suavizar(p));
    cam = aplicarRespiracionCamara(cam, t, { amplitudX: 6.5, amplitudY: 4.5, frecuencia: 0.9 });
    aplicarCamaraContinua(m.escena, cam);
  },
});
