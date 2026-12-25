// Lo que se puede hacer con uno o varios videos desde distintas pantallas.
import { avisar, html, pedir, peso, preguntar } from './util.js';

const refrescar = () => dispatchEvent(new Event('refrescar'));

export async function administrarVarios(videos, cambios, aviso) {
  try { for (const v of videos) await pedir(`proyecto/${encodeURIComponent(v.id)}/administrar`, cambios); avisar(aviso); } catch (e) { avisar(e.message); }
  refrescar();
}

/** Pasa videos a la papelera, después de preguntar. Devuelve los que se quitaron. */
export async function eliminar(videos, bytes = 0) {
  const uno = videos.length === 1;
  const activos = videos.filter((v) => ['produccion', 'cola', 'por_publicar'].includes(v.fase)).length;
  const texto = `${bytes ? `Ocupa${uno ? '' : 'n'} ${peso(bytes)}. ` : ''}Irá${uno ? '' : 'n'} a la papelera, en «Verificar», y desde ahí se puede${uno ? '' : 'n'} recuperar.${activos ? ` Atención: ${uno ? 'todavía no está publicado' : `${activos} sin publicar`}.` : ''}`;
  if (!await preguntar({ titulo: uno ? '¿Eliminar este video?' : `¿Eliminar ${videos.length} videos?`, texto, si: 'Eliminar', cuerpo: html`<ul class="nombres">${videos.map((v) => html`<li>${v.titulo}</li>`)}</ul>` })) return [];
  let r;
  try { r = await pedir('papelera/tirar', { ids: videos.map((v) => v.id) }); } catch (e) { avisar(e.message); refrescar(); return []; }
  if (r.quitados.length) avisar(`${r.quitados.length === 1 ? 'Un video pasó' : `${r.quitados.length} videos pasaron`} a la papelera.`);
  if (r.bloqueados.length) {
    await preguntar({ titulo: r.bloqueados.length === 1 ? 'Un video no se puede eliminar' : `${r.bloqueados.length} videos no se pueden eliminar`, texto: 'Si estorban, puedes archivarlos.', si: 'Entendido', no: null, cuerpo: html`<ul class="nombres">${r.bloqueados.map((b) => html`<li>${b.titulo}: ${b.motivo}.</li>`)}</ul>` });
  }
  refrescar();
  return r.quitados;
}
