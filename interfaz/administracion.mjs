// Lo que el dueño decide sobre un video sin cambiarlo de sección: el día para publicarlo.
// La cola se cambia con ponerEnCola y quitarDeCola (scripts/cola.mjs), igual que hacen los agentes.
// Cambiar de sección es cosa de secciones.mjs. Todo se guarda en el registro común (scripts/registro_canal.mjs).
import { cambiarRegistro, esDia, leerRegistro } from '../scripts/registro_canal.mjs';

const error = (mensaje) => Object.assign(new Error(mensaje), { codigoHttp: 400 });

export function crearAdministracion({ raiz }) {
  /** Devuelve decisiones(id): una sola lectura para toda la biblioteca. */
  function leer() {
    const r = leerRegistro(raiz);
    return (id) => ({ archivado: r.archivados[id], publicado: r.publicados[id], fecha: r.fechas[id], empezado: r.empezados[id] });
  }

  /** Día para publicarlo; null lo quita. */
  function ponerFecha(id, fecha) {
    if (fecha !== null && !esDia(fecha)) throw error('Esa fecha no es válida.');
    cambiarRegistro(raiz, (r) => { if (fecha) r.fechas[id] = fecha; else delete r.fechas[id]; });
  }

  return { leer, ponerFecha };
}
