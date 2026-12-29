// Arranque, navegación, trabajos en marcha y refresco de datos.
import { $, avisar, copiar, escapar, html, pedir, preguntar, reloj } from './util.js';
import { dibujarBiblioteca } from './biblioteca.js';
import { dibujarCola } from './cola.js';
import { dibujarProyecto, hayBorrador, olvidarBorrador } from './proyecto.js';
import { dibujarRendimiento } from './rendimiento.js';
import { prepararMenu } from './secciones.js';
import { dibujarVerificar } from './verificar.js';
import { mensajeContinuar, mensajeNuevo } from './mensajes.js';

const vista = $('#vista');
const buscador = $('#buscar');
let datos = { proyectos: [] };
let huella = '';
let hashActual = location.hash;
let turno = 0;

/** Las ideas no tienen nada que comparar ni medir. */
const producidos = () => datos.proyectos.filter((p) => !p.esIdea);
const partes = () => location.hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent);

/* ------------------------------------------------------------------ navegación */

async function dibujar({ nueva = false } = {}) {
  const este = ++turno;
  const [seccion, id] = partes();
  document.querySelectorAll('[data-seccion]').forEach((a) => { if (a.dataset.seccion === (['cola', 'rendimiento', 'verificar'].includes(seccion) ? seccion : 'videos')) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  if (seccion !== 'video') { delete vista.dataset.video; document.title = { cola: 'Cola · VIDEOCODE', rendimiento: 'Rendimiento · VIDEOCODE', verificar: 'Verificar · VIDEOCODE' }[seccion] || 'VIDEOCODE'; }
  if (nueva) { vista.onclick = null; vista.onchange = null; } // cada pantalla pone los suyos
  try {
    if (seccion === 'video' && id) await dibujarProyecto(vista, id, datos.proyectos);
    else if (seccion === 'cola') dibujarCola(vista, datos);
    else if (seccion === 'rendimiento') await dibujarRendimiento(vista, producidos());
    else if (seccion === 'verificar') await dibujarVerificar(vista, id, producidos());
    else dibujarBiblioteca(vista, datos, buscador.value);
  } catch (e) {
    if (este === turno) { delete vista.dataset.video; vista.innerHTML = html`<p class="vacio">${e.message}</p><p style="text-align:center"><a class="boton" href="#/">Volver a los videos</a></p>`; }
  }
  if (este === turno && nueva) scrollTo(0, 0);
  bloquearBotones();
}

addEventListener('hashchange', async () => {
  const antes = hashActual.split('/').slice(0, 3).join('/');
  const ahora = location.hash.split('/').slice(0, 3).join('/');
  if (antes !== ahora && hayBorrador()) {
    const destino = location.hash;
    history.replaceState(null, '', hashActual);
    if (!await preguntar({ titulo: 'Tienes cambios sin guardar en el texto', texto: 'Si sales ahora se pierden.', si: 'Salir sin guardar' })) return;
    olvidarBorrador();
    location.hash = destino;
    return;
  }
  hashActual = location.hash;
  dibujar({ nueva: antes !== ahora });
});
addEventListener('beforeunload', (e) => { if (hayBorrador()) e.preventDefault(); });

/** Pide datos frescos y redibuja solo si algo cambió y no se está escribiendo ni leyendo una ventana. */
async function refrescar({ forzar = false } = {}) {
  let nuevos;
  try { nuevos = await pedir('biblioteca'); } catch (e) { if (!datos.proyectos.length) vista.innerHTML = html`<p class="vacio">${e.message}</p>`; return; }
  const h = JSON.stringify(nuevos);
  if (h === huella && !forzar) return;
  huella = h;
  datos = nuevos;
  $('#cuantos-cola').textContent = datos.proyectos.filter((p) => p.cola).length || '';
  const escribiendo = hayBorrador() || (vista.contains(document.activeElement) && document.activeElement.matches('input, textarea, select')) || document.querySelector('dialog[open]');
  if (!escribiendo) await dibujar();
}
addEventListener('refrescar', () => refrescar({ forzar: true }));
document.addEventListener('visibilitychange', () => { if (!document.hidden) refrescar(); });
addEventListener('focus', () => refrescar());

/* ------------------------------------------------------------------ buscador */

let espera;
buscador.addEventListener('input', () => {
  clearTimeout(espera);
  espera = setTimeout(() => { if (['', 'inicio'].includes(partes()[0])) dibujar(); else if (buscador.value) location.hash = '#/'; }, 90);
});
document.addEventListener('keydown', (e) => {
  if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.target.matches('input, textarea, select') && !document.querySelector('dialog[open]')) { e.preventDefault(); buscador.focus(); buscador.select(); }
  if (e.key === 'Escape') { if (e.target === buscador) { buscador.value = ''; buscador.blur(); if (!partes()[0]) dibujar(); } }
});

/* ------------------------------------------------------------------ trabajos */

const panel = $('#trabajo');
let trabajo = null;
let cronometro;

function bloquearBotones() {
  const ocupado = trabajo?.estado === 'en_marcha';
  document.querySelectorAll('[data-trabajo]').forEach((b) => { b.disabled = ocupado; b.title = ocupado ? 'Espera a que termine el otro video' : ''; });
}

const RESULTADO = { bien: 'Video terminado', fallo: 'El video no se pudo terminar', detenido: 'Se detuvo' };

/** Barra inferior: qué video se está terminando y cómo acabó. El detalle técnico queda para Claude. */
function dibujarTrabajo() {
  clearInterval(cronometro);
  panel.hidden = !trabajo;
  document.body.classList.toggle('con-trabajo', Boolean(trabajo));
  if (!trabajo) return;
  const marcha = trabajo.estado === 'en_marcha';
  const video = datos.proyectos.find((p) => p.id === trabajo.proyecto);
  panel.className = `trabajo ${trabajo.estado}`;
  panel.innerHTML = html`<div class="resumen"><span class="punto"></span><b>${marcha ? (trabajo.deteniendo ? 'Deteniendo…' : 'Terminando el video') : RESULTADO[trabajo.estado]}</b><span class="numero" id="tiempo"></span>
    <p>${video?.titulo}</p>${video && html`<a class="boton llano" href="#/video/${encodeURIComponent(video.id)}">Ver video</a>`}
    ${trabajo.estado === 'fallo' && html`<button type="button" class="boton principal" data-arreglar>Pedir a Claude que lo arregle</button>`}
    ${marcha ? html`<button type="button" class="boton" data-detener ${trabajo.deteniendo ? html`disabled` : ''}>Detener</button>` : html`<button type="button" class="boton" data-cerrar-trabajo>Cerrar</button>`}</div>`;
  const tiempo = () => { $('#tiempo').textContent = reloj(((trabajo.fin || Date.now()) - trabajo.inicio) / 1000); };
  tiempo();
  if (marcha) cronometro = setInterval(tiempo, 1000);
  bloquearBotones();
}

panel.addEventListener('click', async (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.hasAttribute('data-cerrar-trabajo')) { sessionStorage.setItem('trabajo_visto', trabajo.n); trabajo = null; dibujarTrabajo(); } else if (b.hasAttribute('data-arreglar')) {
    const video = datos.proyectos.find((p) => p.id === trabajo.proyecto);
    if (video) copiar(mensajeContinuar(video, 'Intenté terminar el video desde la interfaz y falló. Corrige lo que lo impide.'), 'Mensaje copiado. Pégalo en una sesión nueva de Claude.');
  } else if (b.hasAttribute('data-detener')) {
    if (await preguntar({ titulo: '¿Detener el video?', texto: 'Lo que ya quedó listo se conserva.', si: 'Detener' })) pedir('trabajos/detener', {}).catch((err) => avisar(err.message));
  }
});

async function terminar(proyecto) {
  if (hayBorrador()) { avisar('Guarda o descarta antes los cambios del texto.'); return; }
  const video = datos.proyectos.find((p) => p.id === proyecto);
  const { ocupado } = await pedir('colab').catch(() => ({}));
  const texto = `${video.titulo}. Puede tardar; mientras tanto, deja abierto VIDEOCODE.${ocupado ? ' Ahora hay otro video en marcha: este esperará su turno.' : ''}`;
  if (!await preguntar({ titulo: '¿Terminar este video?', texto, si: 'Terminar el video' })) return;
  try { await pedir('trabajos/lanzar', { clave: 'terminar', proyecto }); } catch (e) { avisar(e.message); }
}

function conectarAvisos() {
  const canal = new EventSource('/api/avisos');
  canal.addEventListener('inicio', (e) => {
    const t = JSON.parse(e.data);
    // Al abrir solo interesa lo que sigue en marcha o acaba de terminar, salvo que ya se haya cerrado.
    const reciente = t && (t.estado === 'en_marcha' || (Date.now() - t.fin < 15 * 60000 && sessionStorage.getItem('trabajo_visto') !== String(t.n)));
    trabajo = reciente ? t : null;
    dibujarTrabajo();
  });
  canal.addEventListener('trabajo', (e) => {
    const t = JSON.parse(e.data);
    trabajo = t;
    dibujarTrabajo();
    if (t.estado !== 'en_marcha') { avisar(`${RESULTADO[t.estado]}.`); refrescar({ forzar: true }); }
  });
}

/* ------------------------------------------------------------------ clics comunes */

document.addEventListener('click', (e) => {
  const t = e.target.closest('[data-trabajo]');
  if (t) terminar(t.dataset.proyecto);
});
$('#nuevo').addEventListener('click', async () => {
  const tema = await preguntar({ titulo: '¿De qué quieres el video?', texto: 'Se copia un mensaje para que Claude lo empiece.', si: 'Copiar mensaje', cuerpo: html`<label><span class="oculto">Tema</span><textarea class="campo nota" name="valor" rows="3" required placeholder="El tema, la idea o la pregunta"></textarea></label>` });
  if (tema?.trim()) copiar(mensajeNuevo(tema), 'Mensaje copiado. Pégalo en una sesión nueva de Claude.');
});
// Una miniatura que no se pudo crear deja el título en su lugar.
document.addEventListener('error', (e) => { if (e.target.matches?.('.portada img')) e.target.outerHTML = '<span class="sin-imagen">' + escapar(e.target.closest('.cola') ? '' : e.target.closest('a')?.querySelector('h3')?.textContent.trim().slice(0, 80) || 'Sin imagen') + '</span>'; }, true);

prepararMenu(() => datos.proyectos);
await refrescar();
conectarAvisos();
