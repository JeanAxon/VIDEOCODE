// Lo que se puede hacer con uno o varios videos desde distintas pantallas.
import { $, avisar, hoy, html, pedir, peso, preguntar } from './util.js';

const refrescar = () => dispatchEvent(new Event('refrescar'));

/** Pregunta qué día se publicaron. Devuelve el día, «no-se-sabe» o null si se cancela. */
export async function preguntarDia(videos) {
  const uno = videos.length === 1;
  const respuesta = preguntar({
    titulo: uno ? '¿Qué día lo publicaste?' : `¿Qué día publicaste estos ${videos.length} videos?`,
    texto: uno ? '' : 'Se guardará el mismo día para todos. Si fueron días distintos, elige «No recuerdo el día».',
    si: uno ? 'Marcar como publicado' : 'Marcar como publicados',
    cuerpo: html`<label><span class="oculto">Día</span><input type="date" class="campo" name="valor" value="${hoy()}" max="${hoy()}" required></label>
      <label class="todos"><input type="checkbox" id="sin-dia"> No recuerdo el día</label>${!uno && html`<ul class="nombres">${videos.map((v) => html`<li>${v.titulo}</li>`)}</ul>`}`,
  });
  const campo = $('#dialogo [name=valor]');
  $('#sin-dia').onchange = (e) => { campo.disabled = e.target.checked; };
  const dia = await respuesta;
  return dia !== null && campo.disabled ? 'no-se-sabe' : dia;
}

/** Pasa videos a la papelera, después de preguntar. Devuelve los que se quitaron. */
export async function eliminar(videos, bytes = 0) {
  const uno = videos.length === 1;
  const activos = videos.filter((v) => ['produccion', 'por_publicar'].includes(v.fase)).length;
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

/** Crea otra versión de un video para corregirla y la abre. La anterior no cambia. */
export async function nuevaVersion(p) {
  const otra = p.versiones?.findLast((v) => v.id !== p.id && ['produccion', 'por_publicar', 'prueba'].includes(v.fase));
  const nota = await preguntar({
    titulo: '¿Qué quieres corregir?', si: 'Crear versión',
    texto: 'Se crea una copia con el mismo guion, la misma voz y las mismas escenas. Este video se queda como está.',
    cuerpo: html`<p class="tenue">${p.titulo}</p>${otra && html`<p class="te-toca">Ya tienes la versión ${otra.numero} sin publicar. Si querías corregir esa, cancela y ábrela.</p>`}<label><span class="oculto">Qué corregir</span><textarea class="campo nota" name="valor" rows="3" placeholder="Por ejemplo: que camine más natural (opcional)"></textarea></label>`,
  });
  if (nota === null) return;
  try {
    const { id } = await pedir(`proyecto/${encodeURIComponent(p.id)}/version`, { nota });
    avisar('Versión creada. Ahora pide las correcciones a Claude.');
    refrescar();
    location.hash = `#/video/${encodeURIComponent(id)}`;
  } catch (e) { avisar(e.message); }
}
