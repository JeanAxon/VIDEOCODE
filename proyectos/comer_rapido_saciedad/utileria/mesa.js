// mesa.js — mundo persistente de la cocina: dos comensales, mesa, reloj de pared y objetos de mesa.
// Se construye una sola vez (obtenerMundoEditorial2D) y cada beat lo reencuadra con su cámara.
import {
  crearEscenaEditorial2D,
  crearMesaEditorial2D,
  crearSillaEditorial2D,
  crearPersonajeEditorial2D,
  crearPlantaMacetaEditorial2D,
  crearElSvg,
  aplicarAtmosferaEditorial,
  lim,
  hash01,
  modPositivo,
} from '@libreria/editorial2d/index.js';
import { crearRelojMural, crearPlato, crearVaso, crearMovil, crearTenedor } from './piezas.js';

export const SUELO_Y = 980;
export const MESA_X = 360;
export const MESA_SUELO_Y = 1000;

/**
 * Construye (o reutiliza) el mundo de la cocina dentro de la capa héroe del beat.
 * Devuelve el mundo con estado mutable: cada beat fija `estado` y llama `mundo.actualizar(t)`.
 */
export function construirMundoMesa(padreSvg) {
  const escena = crearEscenaEditorial2D(padreSvg, { ambiente: 'interior_calido', sueloY: SUELO_Y });
  aplicarAtmosferaEditorial(escena, { preset: 'calido', intensidad: 0.72 });

  // --- Fondo de pared: ventana, cuadro y reloj de pared ---
  const pared = escena.capas.media;
  const ventana = crearElSvg('g', {}, pared);
  crearElSvg('rect', { x: '470', y: '250', width: '170', height: '210', rx: '12', fill: '#bcd7e8' }, ventana);
  crearElSvg('rect', { x: '470', y: '250', width: '170', height: '210', rx: '12', fill: 'none', stroke: '#6b4a35', 'stroke-width': '8' }, ventana);
  crearElSvg('line', { x1: '555', y1: '252', x2: '555', y2: '458', stroke: '#6b4a35', 'stroke-width': '6' }, ventana);
  crearElSvg('line', { x1: '472', y1: '355', x2: '638', y2: '355', stroke: '#6b4a35', 'stroke-width': '6' }, ventana);
  crearElSvg('circle', { cx: '592', cy: '312', r: '22', fill: '#fff3c4', opacity: '0.9' }, ventana);

  const reloj = crearRelojMural(pared, { x: 300, y: 315, radio: 68 });

  // Polvo ambiental continuo: mantiene vivo el mundo en todas las fases del beat.
  const polvo = crearElSvg('g', {}, escena.capas.media);
  const motas = [];
  for (let i = 0; i < 24; i += 1) {
    motas.push({
      el: crearElSvg('circle', {
        cx: 0, cy: 0,
        r: (1.4 + hash01(i * 3.1 + 2) * 2.6).toFixed(1),
        fill: i % 3 ? '#ffe6b8' : '#ffffff',
        opacity: 0,
      }, polvo),
      x: hash01(i * 7.3 + 5) * 720,
      y: 240 + hash01(i * 5.9 + 1) * 820,
      vx: 6 + hash01(i * 2.7) * 16,
      vy: 4 + hash01(i * 9.1) * 10,
      f: hash01(i * 4.3 + 8) * 2 + 0.5,
    });
  }

  // --- Suelo y mesa ---
  const mesa = crearMesaEditorial2D(escena.capas.entidades, {
    x: MESA_X, ySuelo: MESA_SUELO_Y, ancho: 430, alto: 150, color: '#9a6a43',
  });
  escena.registrarProp(mesa, { zSuelo: MESA_SUELO_Y });

  const sillaIzq = crearSillaEditorial2D(escena.capas.entidades, {
    tipo: 'silla', x: 168, ySuelo: MESA_SUELO_Y, color: '#2f6b6e', escala: 1.18, direccion: 1,
  });
  escena.registrarProp(sillaIzq, { zSuelo: MESA_SUELO_Y });

  const sillaDer = crearSillaEditorial2D(escena.capas.entidades, {
    tipo: 'silla', x: 552, ySuelo: MESA_SUELO_Y, color: '#2f6b6e', escala: 1.18, direccion: -1,
  });
  escena.registrarProp(sillaDer, { zSuelo: MESA_SUELO_Y });

  const planta = crearPlantaMacetaEditorial2D(escena.capas.entidades, {
    x: 62, ySuelo: MESA_SUELO_Y, escala: 1.1, colorHoja: '#3f7d52', colorMaceta: '#c46c47',
  });
  escena.registrarProp(planta, { zSuelo: MESA_SUELO_Y - 4 });

  // --- Comensales sentados ---
  const estado = {
    rapido: { accion: 'sentado', expresion: 'alegre', giroCabeza: 0, mirarX: 0, mirarY: 0 },
    lento: { accion: 'sentado', expresion: 'alegre', giroCabeza: 0, mirarX: 0, mirarY: 0 },
    cabecera: 0,
    platoRapido: 0,
    platoLento: 0,
    relojMin: 0,
    movilVisible: true,
    vasoVisible: true,
  };

  const marcoRapido = crearElSvg('g', {}, escena.capas.entidades);
  const rapido = crearPersonajeEditorial2D(marcoRapido, {
    preset: 'joven_urbano', escala: 0.96, direccion: 1, sueloY: MESA_SUELO_Y, x: 168, idInstancia: 'mesa-rapido',
  });
  escena.registrarPersonaje(rapido, {
    grupo: marcoRapido,
    zSuelo: MESA_SUELO_Y + 2,
    actualizar: (tSeg) => rapido.actualizar(tSeg, {
      ...estado.rapido,
      giroCabeza: (estado.rapido.giroCabeza || 0) + Math.sin(tSeg * 1.9) * 0.06,
      mirarX: (estado.rapido.mirarX || 0) + Math.sin(tSeg * 1.3) * 0.08,
      socketAsiento: { x: sillaIzq.socketAsiento.x + 4, y: sillaIzq.socketAsiento.y, ancho: sillaIzq.socketAsiento.ancho },
      socketSuperficie: mesa.socketSuperficie,
    }),
  });

  const marcoLento = crearElSvg('g', {}, escena.capas.entidades);
  const lento = crearPersonajeEditorial2D(marcoLento, {
    preset: 'adulto_mayor', escala: 0.96, direccion: -1, sueloY: MESA_SUELO_Y, x: 552, idInstancia: 'mesa-lento',
  });
  escena.registrarPersonaje(lento, {
    grupo: marcoLento,
    zSuelo: MESA_SUELO_Y + 2,
    actualizar: (tSeg) => lento.actualizar(tSeg, {
      ...estado.lento,
      giroCabeza: (estado.lento.giroCabeza || 0) + Math.sin(tSeg * 1.5 + 1) * 0.06,
      mirarX: (estado.lento.mirarX || 0) + Math.sin(tSeg * 1.1 + 2) * 0.08,
      socketAsiento: { x: sillaDer.socketAsiento.x - 4, y: sillaDer.socketAsiento.y, ancho: sillaDer.socketAsiento.ancho },
      socketSuperficie: mesa.socketSuperficie,
    }),
  });

  // --- Objetos sobre la mesa (por delante de los comensales) ---
  const capaObjetos = crearElSvg('g', {}, escena.capas.entidades);
  const yMesa = mesa.socketSuperficie.y;
  const platoRapido = crearPlato(capaObjetos, { x: 262, y: yMesa + 10, radio: 62, color: '#e8f1f2' });
  const platoLento = crearPlato(capaObjetos, { x: 458, y: yMesa + 10, radio: 58, color: '#f4ead5' });
  const vaso = crearVaso(capaObjetos, { x: 350, y: yMesa + 2, escala: 0.9 });
  const movil = crearMovil(capaObjetos, { x: 540, y: yMesa + 4, escala: 0.85 });
  const tenedorRapido = crearTenedor(capaObjetos, { x: 300, y: yMesa + 12, escala: 0.9 });
  const tenedorLento = crearTenedor(capaObjetos, { x: 420, y: yMesa + 12, escala: 0.9 });

  // Velo de contraste global del mundo (no se mueve con la cámara): mantiene el brillo medio
  // del video dentro del rango del perfil sin apagar la escena.
  crearElSvg('rect', {
    x: 0, y: 0, width: 720, height: 1280, fill: '#0b1220', opacity: '0.07', 'pointer-events': 'none',
  }, escena.contenedorSvg);

  function actualizar(tSeg, duracion = 6) {
    const dur = Number.isFinite(Number(duracion)) && Number(duracion) > 0 ? Number(duracion) : 6;
    reloj.fijar(0, estado.relojMin + tSeg * 0.35);
    for (let i = 0; i < motas.length; i += 1) {
      const mota = motas[i];
      const x = modPositivo(mota.x + tSeg * mota.vx, 760) - 20;
      const y = mota.y + Math.sin(tSeg * mota.f + i) * 18 + tSeg * mota.vy * 0.15;
      mota.el.setAttribute('cx', x.toFixed(1));
      mota.el.setAttribute('cy', y.toFixed(1));
      mota.el.setAttribute('opacity', (0.16 + 0.2 * (0.5 + 0.5 * Math.sin(tSeg * mota.f + i * 2))).toFixed(2));
    }
    platoRapido.fijar(estado.platoRapido);
    platoLento.fijar(estado.platoLento);
    movil.grupo.setAttribute('opacity', estado.movilVisible ? '1' : '0');
    vaso.grupo.setAttribute('opacity', estado.vasoVisible ? '1' : '0');
    // Tenedores en un único arco determinista por beat (sin bucles de la acción narrativa).
    const fase = lim(tSeg / dur, 0, 1);
    tenedorRapido.fijarArco(fase, { xPlato: 300, yPlato: yMesa + 12, xBoca: 226, yBoca: 700 });
    tenedorLento.fijarArco(fase, { xPlato: 420, yPlato: yMesa + 12, xBoca: 494, yBoca: 700 });
    escena.actualizar(tSeg, { velocidadSuelo: 0, direccion: 1 });
  }

  return {
    escena, estado, actualizar, reloj,
    rapido, lento, mesa, sillaIzq, sillaDer,
    marcoRapido, marcoLento, capaObjetos,
    platoRapido, platoLento, vaso, movil, tenedorRapido, tenedorLento,
    ventana, yMesa,
  };
}
