import { PALETA } from '@motor/materiales.js';

/**
 * Cintillo desactivado (pantalla limpia sin letrero fijo).
 */
export function crearCintilloModelo() {
  return {
    mostrar() {},
  };
}

/**
 * Restablece de forma explícita y 100% determinista el estado visual completo
 * al inicio de cada beat. Elimina hooks frágiles y garantiza que window.irAFrame()
 * funcione en cualquier frame arbitrario.
 *
 * @param {object} ctx Contexto del timeline
 * @param {object} opciones
 * @param {'oficina'|'celda'|'estudio_claro'} opciones.fondo
 * @param {boolean} [opciones.cintillo=true]
 */
export function configurarEstadoEscena(ctx, { fondo = 'estudio_claro', cintillo = true } = {}) {
  const { objetos } = ctx;

  // 1. Entorno de iluminación y color de fondo (CERO fondos negros)
  if (fondo === 'oficina') {
    ctx.configurarEntorno({
      fondoHex: 0xdce5ee,
      luzSolIntensidad: 1.32,
      luzHemiIntensidad: 0.82,
      mostrarCesped: false,
    });
  } else if (fondo === 'celda') {
    ctx.configurarEntorno({
      fondoHex: 0xc5d8ea,
      luzSolIntensidad: 1.32,
      luzHemiIntensidad: 0.82,
      mostrarCesped: false,
    });
  } else {
    ctx.configurarEntorno({
      fondoHex: 0xdce5ee,
      luzSolIntensidad: 1.30,
      luzHemiIntensidad: 0.82,
      mostrarCesped: false,
    });
  }

  // 2. Visibilidad exclusiva de los escenarios principales
  if (objetos.oficina) objetos.oficina.grupo.visible = fondo === 'oficina';
  if (objetos.celda) objetos.celda.grupo.visible = fondo === 'celda';

  // 3. Ocultar todos los letreros 3D por defecto (cada beat enciende los suyos)
  if (objetos.letreros) {
    for (const l of Object.values(objetos.letreros)) {
      l.mesh.visible = false;
    }
  }

  // 4. Ocultar objetos escénicos adicionales por defecto (cada beat enciende los suyos)
  if (objetos.pantallaVideo) objetos.pantallaVideo.visible = false;
  if (objetos.telefonoCelda) objetos.telefonoCelda.visible = false;
  if (objetos.espacio) {
    objetos.espacio.puente.visible = false;
    objetos.espacio.destino.visible = false;
  }
  if (objetos.barraDato) {
    for (const b of objetos.barraDato) {
      b.visible = false;
    }
  }
  if (objetos.sillaVacia) objetos.sillaVacia.visible = false;

  // 5. Apagar FX temporales por defecto
  if (objetos.polvoCentro) objetos.polvoCentro.grupo.visible = false;
  if (objetos.polvoIzq) objetos.polvoIzq.grupo.visible = false;
  if (objetos.polvoDer) objetos.polvoDer.grupo.visible = false;

  // 6. Cintillo
  if (objetos.cintillo) objetos.cintillo.mostrar(cintillo);

  // 7. Limpiar etiquetas 3D del frame anterior
  ctx.hud.limpiarEtiquetas3D();
}
