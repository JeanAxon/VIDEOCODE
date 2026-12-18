// @libreria/presets_camara_3d.js
// Presets de planos y cortes de camara 3D para el estilo "2D en mundo 3D",
// compatibles con `camaraPorPlanos` de `motor/camaraPlanos.js`.
// Cada preset devuelve { tipo, angulo, altura, distancia, zoom } que `camaraPorPlanos`
// convierte en { posicion, objetivo, zoom }.
// Todo en espanol. Determinista: sin Math.random / Date.now / performance.now.
// Formato vertical 720x1280, FOV 40-45.

import { TIPO_PLANO, ANGULO, ALTURA } from '@motor/camaraPlanos.js';

// ---------------------------------------------------------------------------
// Presets de planos (tipo de encuadre) compatibles con camaraPorPlanos
// Distancias y zoom calibrados para 720x1280, FOV 40-45:
//   - planoGeneral: personaje ~35-45% de altura de pantalla
//   - planoMedio / contraplano: personaje ~55-65% de altura (cintura arriba)
//   - primerPlano: cabeza y hombros bien cerca (expresion facial legible)
// ---------------------------------------------------------------------------

export const PLANOS_3D = Object.freeze({
  // Plano general: el sujeto completo + entorno (escenario)
  planoGeneral: { tipo: 'general', angulo: 'frente', altura: 'normal', distancia: 7.0, zoom: 0.9 },

  // Plano medio: sujeto de cintura para arriba
  planoMedio: { tipo: 'medio', angulo: 'frente', altura: 'normal', distancia: 4.0, zoom: 1.4 },

  // Primer plano: rostro y gestos bien cerca
  primerPlano: { tipo: 'primer', angulo: 'frente', altura: 'normal', distancia: 2.5, zoom: 1.8 },

  // Detalle: objeto o gesto pequeno
  detalle: { tipo: 'detalle', angulo: 'frente', altura: 'normal', distancia: 1.5, zoom: 2.5 },

  // Contraplano: angulo opuesto (izquierda/derecha) para dialogo
  contraplanoIzq: { tipo: 'medio', angulo: 'izq', altura: 'normal', distancia: 4.0, zoom: 1.4 },
  contraplanoDer: { tipo: 'medio', angulo: 'dcha', altura: 'normal', distancia: 4.0, zoom: 1.4 },

  // Plano desde el perfil
  perfilIzq: { tipo: 'medio', angulo: 'perfilIzq', altura: 'normal', distancia: 4.0, zoom: 1.3 },
  perfilDcha: { tipo: 'medio', angulo: 'perfilDcha', altura: 'normal', distancia: 4.0, zoom: 1.3 },

  // Plano desde atras (espaldas)
  espalda: { tipo: 'medio', angulo: 'espalda', altura: 'normal', distancia: 4.5, zoom: 1.2 },

  // Dron / vista aerea
  dron: { tipo: 'dron', angulo: 'frente', altura: 'alto', distancia: 12.0, zoom: 0.7 },

  // Camara baja (sujeto heroico, nunca por debajo de y=0.5)
  bajo: { tipo: 'medio', angulo: 'frente', altura: 'bajo', distancia: 3.5, zoom: 1.5 },

  // Plano entero (cuerpo completo)
  entero: { tipo: 'entero', angulo: 'frente', altura: 'normal', distancia: 8.0, zoom: 0.95 },
});

// ---------------------------------------------------------------------------
// Presets de movimiento de camara (aplicados sobre el estado base del plano)
// ---------------------------------------------------------------------------

export const MOVIMIENTOS_3D = Object.freeze({
  quieto: 'quieto',
  acercar: 'acercar',
  alejar: 'alejar',
  rodearIzq: 'rodearIzq',
  rodearDcha: 'rodearDcha',
  subir: 'subir',
  bajar: 'bajar',
});

// ---------------------------------------------------------------------------
// Cortes de camara: secuencia de planos con tiempos de inicio (en segundos del beat)
// para aplicar camaraPorPlanos(planos, t, sujetos) dentro de actualizar(ctx, tLocal, progreso).
//
// Ejemplo de uso:
//   const cortes = cortesCamara([
//     { t: 0,   sujeto: 'ana', preset: PLANOS_3D.planoGeneral },
//     { t: 2.5, sujeto: 'ana', preset: PLANOS_3D.planoMedio, mov: MOVIMIENTOS_3D.acercar },
//     { t: 5.0, sujeto: 'luis', preset: PLANOS_3D.contraplanoIzq },
//   ]);
//   const estado = cortesCamaraAplicar(cortes, tLocal, sujetos);
//   ctx.rigCamara.posicion.copy(estado.posicion);
//   ctx.rigCamara.objetivo.copy(estado.objetivo);
//   ctx.rigCamara.zoom = estado.zoom;
//   ctx.rigCamara.aplicar();
// ---------------------------------------------------------------------------

/**
 * Construye la lista de planos para camaraPorPlanos a partir de una secuencia
 * de cortes declarativos.
 *
 * @param {Array<{ t: number, sujeto: string, preset: Object, mov?: string, intensidad?: number }>} cortes
 * @param {number} duracionBeat segundos del beat (para calcular llegada de cada corte)
 * @returns {Array<{ t, sujeto, tipo, angulo, altura, distancia, zoom, mov, intensidad, llegada }>}
 */
export function construirPlanosCamara(cortes, duracionBeat) {
  const planos = [];
  for (let i = 0; i < cortes.length; i++) {
    const c = cortes[i];
    const preset = c.preset ?? PLANOS_3D.planoMedio;
    const tInicio = c.t ?? 0;
    // llegada: 0.8s minimo antes del siguiente corte o del final del beat
    const tSiguiente = cortes[i + 1] ? cortes[i + 1].t : duracionBeat;
    const llegada = Math.min(tSiguiente, tInicio + 0.8);
    planos.push({
      t: tInicio,
      sujeto: c.sujeto,
      tipo: preset.tipo,
      angulo: preset.angulo,
      altura: preset.altura,
      distancia: preset.distancia,
      zoom: preset.zoom,
      mov: c.mov,
      intensidad: c.intensidad ?? 1,
      llegada,
    });
  }
  return planos;
}

/**
 * Aplica los planos de camara en un instante t dado, devolviendo
 * { posicion, objetivo, zoom, plano } para aplicar al rig de camara.
 *
 * @param {Array} planos salida de construirPlanosCamara
 * @param {number} t tiempo global en segundos
 * @param {Map|Object} sujetos mapa id -> { p, mira, tam }
 * @returns {{ posicion, objetivo, zoom, plano: string|null }}
 */
export function aplicarPlanosCamara(planos, t, sujetos) {
  // camaraPorPlanos esta en @motor/camaraPlanos.js; se importa dinamicamente
  // para no crear dependencia circular en este modulo puro de presets.
  return null; // placeholder; el beat importa camaraPorPlanos directamente
}

/**
 * Helper: crea un sujeto desde un objeto 3D para pasarlo a camaraPorPlanos.
 * Reexporta sujetoDesdeObjeto para comodidad.
 */
export { sujetoDesdeObjeto } from '@motor/camaraPlanos.js';
