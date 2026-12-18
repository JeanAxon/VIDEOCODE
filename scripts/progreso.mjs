// Emisor estandarizado de eventos @@PROGRESO@@ para consumo por el backend web de VIDEOCODE.
// Formato de línea en stdout:
// @@PROGRESO@@ {"fase":"render","actual":120,"total":3600,"porcentaje":3.3,"detalle":"..."}

export const PREFIJO_PROGRESO = '@@PROGRESO@@';

/**
 * Emite una línea @@PROGRESO@@ a stdout cuando el flag --json-progreso está activo.
 * @param {object} opciones
 * @param {string} opciones.fase Nombre corto de la fase en español.
 * @param {number} opciones.actual Avance actual.
 * @param {number} opciones.total Total esperado de unidades en la fase.
 * @param {string} [opciones.detalle=''] Mensaje breve de contexto.
 * @param {boolean} [opciones.activo=false] Si es false, no emite nada.
 */
export function emitirProgreso({ fase, actual, total, detalle = '', activo = false }) {
  if (!activo) return;
  const totalSeguro = Number.isFinite(total) && total > 0 ? total : 1;
  const actualSeguro = Number.isFinite(actual)
    ? Math.max(0, Math.min(totalSeguro, actual))
    : 0;
  const porcentaje = Number(((actualSeguro / totalSeguro) * 100).toFixed(1));

  const evento = {
    fase: String(fase || 'proceso'),
    actual: actualSeguro,
    total: totalSeguro,
    porcentaje,
    detalle: String(detalle || ''),
  };

  process.stdout.write(`${PREFIJO_PROGRESO} ${JSON.stringify(evento)}\n`);
}

/**
 * Crea un helper de progreso vinculado al estado del flag --json-progreso.
 * @param {boolean} activo
 */
export function crearEmisorProgreso(activo = false) {
  return (fase, actual, total, detalle = '') =>
    emitirProgreso({ fase, actual, total, detalle, activo });
}
