// Punto de entrada único de la plantilla @libreria/pixel3d para explicadores 3D Pixel-Art Cutaway.
export * from './fuenteBitmap.js';
export * from './motorPixel3D.js';
export * from './hudRetro.js';
export * from './camaraCine.js';
export * from './fisicaVerificador.js';

import { crearMotorPixel3D } from './motorPixel3D.js';

/**
 * Monta un proyecto explicativo 3D Pixel-Art determinista con soporte completo para:
 * - window.irAFrame(frame, fps) (captura Playwright/FFmpeg)
 * - window.VIDEOCODE_CONTROL (puente interactivo del panel)
 * - Reproducción automática en bucle al abrir en navegador
 */
export function montarProyectoPixel3D({
  contenedor = document.getElementById('app') || document.body,
  duracion = 28.8,
  fps = 30,
  fov = 36,
  construir,
  actualizar,
}) {
  const motor = crearMotorPixel3D(contenedor, { fov });
  const estadoEscena = construir(motor);

  let tiempoActual = 0;
  let reproduciendo = false;
  let rafId = null;
  let ultimoMs = null;

  function renderEnTiempo(tSeg) {
    // Wrap exacto en bucle [0, duracion)
    const t = ((tSeg % duracion) + duracion) % duracion;
    tiempoActual = t;
    const hooks = actualizar(motor, estadoEscena, t, duracion) || {};
    motor.renderizarFrame(hooks);
  }

  // API determinista para captura frame a frame
  window.irAFrame = (frame, fpsExterno = fps) => {
    reproduciendo = false;
    if (rafId) cancelAnimationFrame(rafId);
    const t = frame / fpsExterno;
    renderEnTiempo(t);
    return { frame, tiempo: t };
  };

  window.VIDEOCODE_DURACION = duracion;
  window.VIDEOCODE_FPS = fps;
  window.VIDEOCODE_LISTO = true;

  window.VIDEOCODE_CONTROL = {
    irATiempo: ({ segundos = 0 } = {}) => {
      reproduciendo = false;
      renderEnTiempo(segundos);
    },
    reproducir: () => {
      if (reproduciendo) return;
      reproduciendo = true;
      ultimoMs = performance.now();
      const paso = (ahora) => {
        if (!reproduciendo) return;
        const dt = Math.min(0.1, (ahora - ultimoMs) / 1000);
        ultimoMs = ahora;
        renderEnTiempo(tiempoActual + dt);
        rafId = requestAnimationFrame(paso);
      };
      rafId = requestAnimationFrame(paso);
    },
    pausar: () => {
      reproduciendo = false;
      if (rafId) cancelAnimationFrame(rafId);
    },
    obtenerEstado: () => ({
      tiempoActual,
      duracionTotal: duracion,
      fps,
      reproduciendo,
    }),
  };

  // Frame 0 inmediato
  renderEnTiempo(0);

  // Si no se abre en modo captura (?captura=1), reproducir en bucle en el navegador
  const params = new URLSearchParams(window.location.search);
  if (!params.has('captura') && !params.has('headless')) {
    window.VIDEOCODE_CONTROL.reproducir();
  }

  return { motor, estadoEscena, renderEnTiempo };
}
