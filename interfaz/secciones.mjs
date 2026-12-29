// Las secciones de un video y los pasos entre ellas. Es el único sitio que decide dónde está cada uno y adónde puede ir:
// las pantallas solo muestran `fase` y `destinos`, y todo cambio pasa por `mover`.
//
// Manda, en este orden: archivado > publicado > prueba o producción > lo que hay hecho en el disco.
// La cola no es una sección, sino la lista de lo que toca hacer: un video está en su sección y, además, puede estar en la cola.
import { apartarComoPrueba, deshacerPrueba, leerPrueba, pasarAOficial, reponerPrueba } from '../scripts/pruebas.mjs';
import { cambiarRegistro, leerRegistro, ponerPublicado } from '../scripts/registro_canal.mjs';

/** En el orden en que avanza un video; las pantallas siguen el mismo. */
export const SECCIONES = ['idea', 'prueba', 'produccion', 'por_publicar', 'publicado', 'archivado'];
const DEL_DISCO = { idea: 'idea', listo: 'por_publicar', en_curso: 'produccion', archivo: 'archivado' };
const error = (mensaje, codigoHttp = 400) => Object.assign(new Error(mensaje), { codigoHttp });

/** `estado`: lo que hay hecho (idea, en_curso, listo o archivo). `d`: lo que decidió el dueño. */
export function faseDe({ estado, prueba, videoMs, d, enFacebook }) {
  if (d.archivado) return 'archivado';
  if (d.publicado || enFacebook) return 'publicado';
  if (prueba) return d.empezado ? 'produccion' : 'prueba';
  // Empezado: está en producción hasta que tenga un video más nuevo.
  if (d.empezado && videoMs <= Date.parse(d.empezado)) return 'produccion';
  return estado === 'archivo' && d.archivado === false ? 'produccion' : DEL_DISCO[estado];
}

/**
 * [{ seccion, motivo }] en orden; con `motivo`, no puede ir ahí. `vuelve`: es una prueba que antes era un video normal y no
 * ha cambiado, así que al salir de «De prueba» recupera lo que era sin más.
 */
export function destinosDe({ estado, prueba, vuelve, conVideo, enFacebook }) {
  const soloPrueba = prueba && !vuelve;
  const motivos = {
    por_publicar: soloPrueba ? !conVideo && 'Todavía no tiene video' : estado !== 'listo' && 'Todavía no está terminado',
    prueba: estado === 'idea' && !prueba && 'Es solo una idea',
    publicado: estado === 'idea' ? 'Es solo una idea' : soloPrueba && 'Antes debe pasar a «Por publicar»',
  };
  return SECCIONES.filter((s) => s !== 'idea' || (estado === 'idea' && !prueba))
    .map((seccion) => ({ seccion, motivo: (enFacebook && !['publicado', 'archivado'].includes(seccion) && 'Ya está en Facebook') || motivos[seccion] || null }));
}

/** Lleva un video a otra sección. `v`: { id, fase, estado, prueba, vuelve, videoMs, enFacebook, destinos }. Si algo falla, todo queda como estaba. */
export async function mover(v, destino, { dia, raiz }) {
  const { id } = v;
  const opcion = v.destinos.find((x) => x.seccion === destino);
  if (!opcion) throw error('Ese video no puede ir a esa sección.');
  if (v.fase === destino) return false;
  if (opcion.motivo) throw error(`${opcion.motivo}.`);

  const registro = leerRegistro(raiz);
  const marca = leerPrueba(id, raiz);
  const yaPublicado = Boolean(registro.publicados[id]) || v.enFacebook;
  if (destino === 'publicado' && !yaPublicado && !dia) throw error('Falta el día en que se publicó.');
  try {
    if (destino === 'prueba') { if (!v.prueba) apartarComoPrueba(id, { videoMs: v.videoMs, raiz }); }
    else if (v.prueba && destino !== 'archivado' && !deshacerPrueba(id, { videoMs: v.videoMs, raiz }) && destino === 'por_publicar') {
      try { await pasarAOficial(id, { raiz }); } catch { throw error('Todavía no pasa las revisiones para publicarse. Muévelo a «En producción» y pide a Claude que lo termine.'); }
    }
    cambiarRegistro(raiz, (r) => {
      delete r.fuera[id];
      if (['archivado', 'publicado', 'prueba'].includes(destino)) r.orden = r.orden.filter((x) => x !== id); // ya no hay nada que hacer con él
      delete r.empezados[id];
      delete r.archivados[id];
      r.movidos[id] = new Date().toISOString();
      if (destino === 'archivado') { r.archivados[id] = true; return; } // conserva si ya se publicó y cuándo
      if (destino === 'publicado') { if (!yaPublicado) ponerPublicado(r, id, dia); return; }
      delete r.publicados[id];
      if (destino === 'prueba') delete r.fechas[id];
      if (destino === 'produccion') r.empezados[id] = r.movidos[id];
    });
  } catch (e) {
    reponerPrueba(id, marca, raiz);
    throw e.codigoHttp ? e : error(e.message);
  }
  return true;
}
