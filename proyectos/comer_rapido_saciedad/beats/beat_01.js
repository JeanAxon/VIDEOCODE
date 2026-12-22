// beat_01.js — gancho: come en siete minutos y el cerebro aún no registra la comida.
import { componerBeatPapel2D } from '@libreria/papel2d/index.js';
import {
  lim, suavizar,
  obtenerMundoEditorial2D,
  calcularPlanoPersonaje,
  interpolarCamaraContinua,
  aplicarCamaraContinua,
  aplicarRespiracionCamara,
  aplicarSacudidaEditorial,
} from '@libreria/editorial2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { construirMundoMesa } from '../utileria/mesa.js';
import { crearEtiqueta, obtenerCapaFrente } from '../utileria/piezas.js';

export const beat01 = componerBeatPapel2D({
  numero: 1,
  id: 'beat_01',
  anclas: window.ANCLAS,
  subtitulos: true,
  fondo: '#101826',
  semilla: 101,
  camara: false,
  transicion: { entra: null, sale: { tipo: 'X2', dir: 'izq', color: '#f2c14e' } },
  construir({ capas }) {
    const { mundo } = obtenerMundoEditorial2D(
      window.__VIDEOCODE_CTX__, 'cocina-beat_01', () => construirMundoMesa(capas.heroe), { padreSvg: capas.heroe }
    );
    const ui = obtenerCapaFrente(capas);
    const fxPantalla = crearFXPantalla(capas.frente);
    const marca7 = crearEtiqueta(ui, { x: 360, y: 176, texto: '7 MINUTOS', tamano: 46, fondo: '#f2c14e' });
    const aviso = crearEtiqueta(ui, { x: 360, y: 258, texto: 'AÚN NO AVISA', tamano: 30, fondo: '#e8796b', color: '#1b0d0b', opacidad: 0 });
    return { mundo, marca7, aviso, fxPantalla };
  },
  render(el, t, { duracion, tBomba }) {
    const dur = duracion || 7.4;
    const p = lim(t / dur, 0, 1);
    const m = el.mundo;

    // El plato se vacía rápido y el reloj de pared corre hasta los siete minutos.
    m.estado.platoRapido = lim(p / 0.55, 0, 1);
    m.estado.relojMin = lim(p / 0.55, 0, 1) * 7;
    m.estado.rapido.expresion = p < 0.6 ? 'alegre' : 'neutral';
    m.estado.rapido.giroCabeza = p < 0.6 ? 0.12 : -0.18;
    m.estado.rapido.mirarX = 0.2;
    m.estado.lento.expresion = 'neutral';
    m.estado.lento.giroCabeza = -0.25;
    m.estado.lento.mirarX = -0.4;
    m.actualizar(t, dur);
    // Ligeramente más oscuro para el gancho (contraste de apertura y brillo dentro de rango).
    m.escena.grupo.setAttribute('opacity', '0.86');

    el.marca7.grupo.setAttribute('opacity', (0.4 + 0.6 * lim(t / 0.8, 0, 1)).toFixed(2));
    el.aviso.grupo.setAttribute('opacity', lim((p - 0.62) / 0.18, 0, 1).toFixed(2));
    el.aviso.grupo.setAttribute('transform', `translate(360,258) scale(${(0.9 + 0.1 * lim((p - 0.62) / 0.18, 0, 1)).toFixed(3)})`);
    const inicio = lim(tBomba / dur, 0, 1);
    el.fxPantalla.flash(p, { inicio, duracion: 0.08, intensidad: 0.3 });
    el.fxPantalla.lineasImpacto(p, { inicio, duracion: 0.22 });

    const entrada = calcularPlanoPersonaje(m.rapido, 'plano_general', { x: 168, sueloY: 1000, direccion: 1, aireMirada: 40, zoom: 1.0 });
    const salida = calcularPlanoPersonaje(m.rapido, 'plano_americano', { x: 168, sueloY: 1000, direccion: 1, aireMirada: 34, zoom: 1.3 });
    let cam = interpolarCamaraContinua(entrada, salida, suavizar(p));
    cam = aplicarSacudidaEditorial(cam, t, tBomba, { intensidad: 9, duracion: 0.3 });
    cam = aplicarRespiracionCamara(cam, t, { amplitudX: 6.5, amplitudY: 4.5, frecuencia: 0.9 });
    aplicarCamaraContinua(m.escena, cam);
  },
});
