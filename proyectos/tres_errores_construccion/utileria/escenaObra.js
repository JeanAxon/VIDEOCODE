import { crearGestorEscena } from '@libreria/estadoEscena.js';
import { aplicarAtmosfera } from '@libreria/camara3d.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from './anclasPalabras.js';
import { PALETA_OBRA } from './paletaObra.js';
import { crearMaquetaCasa } from './maquetaCasa.js';
import { crearCapas2DObra } from './capas2DObra.js';

/**
 * Gestor único de escena para el plano secuencia continuo de tres_errores_construccion.
 * Mantiene la maqueta física 3D permanentemente montada en todos los beats.
 */
export function obtenerGestorObra(ctx) {
  return crearGestorEscena(ctx, {
    clave: 'gestorObraContinuo',
    construir(c, gs) {
      const maqueta = gs.registrar('maqueta', crearMaquetaCasa(), { agregarAEscena: true, visibleBase: true });
      const contenedor = document.getElementById('app') || c.renderer?.domElement?.parentElement;
      const fxPantalla = gs.registrarOverlay('fxPantalla', crearFXPantalla(contenedor, { ctx: c }));
      const capas2D = gs.registrarOverlay('capas2D', crearCapas2DObra(contenedor));

      // Iluminación soleada de mediodía (calidad 0.57..0.68, sombras claras a 45°)
      aplicarAtmosfera(c, 'estudio_claro', {
        fondoHex: PALETA_OBRA.cielo,
        intensidadSol: 1.62,
        intensidadHemi: 1.24,
      });

      return { maqueta, fxPantalla, capas2D };
    },
    alReiniciar(reg, c) {
      reg.maqueta.grupo.visible = true;
      reg.fxPantalla.ocultarTodo();
      reg.capas2D.ocultarTodo();
      c.hud.limpiarEtiquetas3D();
    },
  });
}

/**
 * Helper compartido para preparar un frame de cualquier beat (1..14) de forma pura y determinista.
 */
export function prepararFrameObra(ctx, idBeat, tLocal, progreso) {
  const gestor = obtenerGestorObra(ctx);
  gestor.reiniciar(ctx);
  const reg = {
    maqueta: gestor.obtener('maqueta'),
    fxPantalla: gestor.obtener('fxPantalla'),
    capas2D: gestor.obtener('capas2D'),
  };

  const ancla = ANCLAS[idBeat] || { duracion: 6.0, palabras: [], sfx: {} };
  const durReal = ancla.duracion || 6.0;
  const tReal = Math.max(0, Math.min(durReal, (Number(progreso) || 0) * durReal));
  const tGlobal = Number.isFinite(ctx.tGlobal) ? ctx.tGlobal : tReal;

  reg.capas2D.mostrarVeloSuperior(0.42);
  reg.capas2D.actualizarKaraoke(idBeat, tReal);

  return {
    ...reg,
    ancla,
    durReal,
    tReal,
    tGlobal,
  };
}

/**
 * Ventana de opacidad limpia [0..1] para guías efímeras dentro de un beat.
 */
export function ventanaOp(p, inicio = 0.08, fin = 0.92, rampa = 0.08) {
  if (p <= inicio || p >= fin) return 0;
  if (p < inicio + rampa) return (p - inicio) / rampa;
  if (p > fin - rampa) return (fin - p) / rampa;
  return 1;
}

/**
 * Devuelve el primer timestamp en segundos de una palabra en ANCLAS[idBeat] (con respaldo).
 */
export function tPalabra(idBeat, textoBuscar, respaldoFrac, durReal) {
  const lista = ANCLAS[idBeat]?.palabras || [];
  const objetivo = String(textoBuscar || '').toLowerCase();
  const hallada = lista.find((w) => String(w.txt || '').toLowerCase().includes(objetivo));
  return hallada ? hallada.t0 : respaldoFrac * durReal;
}

/**
 * Muestra titular con efecto pop y garantiza halo blanco legible también en color verde.
 */
export function mostrarTitularObra(ctx, texto, color, tDesde, duracionPop = 0.16) {
  ctx.hud.mostrarTitularPop(texto, color, tDesde, duracionPop);
  const el = document.getElementById('hud-titular');
  if (el) {
    el.style.top = '5.2%';
    el.style.fontSize = String(texto || '').length > 15 ? '46px' : '52px';
    if (color !== 'negro' && color !== 'rojo' && color !== 'blanco') {
      el.style.webkitTextStroke = '3.5px rgba(255, 255, 255, 0.96)';
      el.style.paintOrder = 'stroke fill';
      el.style.textShadow =
        '-1px -1px 0 rgba(255,255,255,0.9), 1px -1px 0 rgba(255,255,255,0.9), -1px 1px 0 rgba(255,255,255,0.9), 1px 1px 0 rgba(255,255,255,0.9), 0 2px 8px rgba(255,255,255,0.65)';
    }
  }
}
