// Helpers deterministas de cámara y HUD compartidos por los 27 beats.
import { easing, mezclar } from '@motor/escenaBase.js';

/**
 * Mueve la cámara entre dos encuadres durante todo el beat.
 * `pos` y `objetivo` son arreglos [x, y, z]; el zoom se interpola aparte.
 */
export function moverCamara(ctx, desde, hasta, progreso, curva = easing.easeInOutCubic, deriva = 0.5) {
  const f = curva(Math.max(0, Math.min(1, progreso)));
  ctx.camaraRig.posicion.set(
    mezclar(desde.pos[0], hasta.pos[0], f),
    mezclar(desde.pos[1], hasta.pos[1], f),
    mezclar(desde.pos[2], hasta.pos[2], f)
  );
  ctx.camaraRig.objetivo.set(
    mezclar(desde.objetivo[0], hasta.objetivo[0], f),
    mezclar(desde.objetivo[1], hasta.objetivo[1], f),
    mezclar(desde.objetivo[2], hasta.objetivo[2], f)
  );
  ctx.camaraRig.zoom = mezclar(desde.zoom ?? 1, hasta.zoom ?? 1, f);
  // derivaSutil ya copia posición, aplica lookAt y actualiza la proyección.
  ctx.camaraRig.derivaSutil(ctx.tGlobal, deriva);
}

/** Titular del HUD con el texto exacto de `titularSugerido` (siempre en mayúsculas). */
export function mostrarTitular(ctx, tLocal, texto, color = 'negro') {
  ctx.hud.mostrarTitularPop(String(texto).toUpperCase(), color, tLocal, 0.12);
}

/** Deja un grupo visible o invisible sin romper si no existe. */
export function ver(grupo, visible = true) {
  if (grupo) grupo.visible = visible;
  return grupo;
}
