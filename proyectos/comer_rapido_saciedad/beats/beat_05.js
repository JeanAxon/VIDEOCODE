// beat_05.js — consecuencia: en los trece minutos extra la boca sigue pidiendo con el estómago ya lleno.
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
import { crearEstomago, crearNumeroGrande, crearRelojMural, crearSello, obtenerCapaFrente } from '../utileria/piezas.js';

export const beat05 = componerBeatPapel2D({
  numero: 5,
  id: 'beat_05',
  anclas: window.ANCLAS,
  subtitulos: true,
  fondo: '#101826',
  semilla: 105,
  camara: false,
  transicion: { entra: { tipo: 'X2', dir: 'der', color: '#e8796b' }, sale: { tipo: 'X4', dir: 'izq', color: '#5fb3d9' } },
  construir({ capas }) {
    const { mundo } = obtenerMundoEditorial2D(
      window.__VIDEOCODE_CTX__, 'cocina-beat_05', () => construirMundoMesa(capas.heroe), { padreSvg: capas.heroe }
    );
    const ui = obtenerCapaFrente(capas);
    const estomago = crearEstomago(ui, { x: 196, y: 700, escala: 0.72 });
    const bocados = crearNumeroGrande(ui, { x: 540, y: 260, tamano: 88, color: '#f8f4ea', acento: '#f2c14e', fondo: '#101826e6' });
    const reloj = crearRelojMural(ui, { x: 545, y: 470, radio: 62, acento: '#e8796b' });
    const etiqueta = crearSello(ui, { x: 196, y: 800, texto: 'ESTÓMAGO LLENO', tamano: 24, fondo: '#f8f4ea', color: '#22303f', radio: 66 });
    return { mundo, estomago, bocados, reloj, etiqueta };
  },
  render(el, t, { duracion }) {
    const dur = duracion || 7.033;
    const p = lim(t / dur, 0, 1);
    const m = el.mundo;
    m.estado.platoRapido = 0.92;
    m.estado.rapido.expresion = p < 0.6 ? 'alegre' : 'sorpresa';
    m.estado.rapido.giroCabeza = 0.1;
    m.estado.lento.expresion = 'neutral';
    m.estado.lento.giroCabeza = -0.2;
    m.actualizar(t, dur);
    m.escena.grupo.setAttribute('opacity', '0.6');

    const bocado = p < 0.12 ? 0 : Math.min(5, 1 + Math.floor((p - 0.12) / 0.15));
    el.bocados.fijar(bocado, 'BOCADOS');
    el.estomago.fijar(lim(0.35 + p * 0.6, 0, 1));
    el.reloj.fijar(0, 7 + p * 6);
    const pop = 0.9 + 0.1 * lim((p - 0.1) / 0.2, 0, 1);
    el.bocados.grupo.setAttribute('transform', `translate(540,260) scale(${pop.toFixed(3)})`);

    const a = calcularPlanoPersonaje(m.rapido, 'plano_medio', { x: 168, sueloY: 1000, direccion: 1, aireMirada: 28, zoom: 1.25 });
    const b = calcularPlanoPersonaje(m.rapido, 'primer_plano', { x: 168, sueloY: 1000, direccion: 1, aireMirada: 24, zoom: 1.62 });
    let cam = interpolarCamaraContinua(a, b, suavizar(p));
    cam = aplicarRespiracionCamara(cam, t, { amplitudX: 6.5, amplitudY: 4.5, frecuencia: 0.9 });
    aplicarCamaraContinua(m.escena, cam);
  },
});
