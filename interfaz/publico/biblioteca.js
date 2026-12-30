// Portada: los videos por secciones, en el orden en que avanzan (los grupos están en secciones.js).
import { $, diaCorto, dolares, html, num, reloj, sinAcentos, sinVersion } from './util.js';
import { ponerEnCola } from './cola.js';
import { SECCION, botonMas, pestanas } from './secciones.js';

const ORDENES = { reciente: 'Más recientes', vistas: 'Más vistos', nombre: 'Por nombre' };
const VACIO = { idea: 'No quedan ideas guardadas.', produccion: 'No hay videos en producción. Empieza uno con «Nuevo video».', por_publicar: 'No hay videos terminados esperando.' };
const eleccion = { seccion: 'produccion', orden: 'reciente' };

const portada = (p, yaVisible = false) => html`<div class="portada">${p.portada ? html`<img src="${p.portada}" alt="" ${yaVisible ? '' : html`loading="lazy" decoding="async"`}>` : html`<span class="sin-imagen">${p.titulo}</span>`}</div>`;

/** Avance por etapas. Corto: solo la tira de color. */
export const avance = (p, corto = false) => p.etapas.length > 0 && html`<ol class="recorrido ${corto ? 'corto' : ''}" aria-label="Avance">${p.etapas.map((e) => html`<li class="${e.estado}" title="${e.nombre}">${corto ? '' : e.nombre}<span class="oculto"> ${corto ? e.nombre : ''} ${{ hecho: 'lista', curso: 'en curso', pendiente: 'pendiente' }[e.estado]}</span></li>`)}</ol>`;

/** Una frase: en qué va el video y si depende del dueño. */
export function situacion(p) {
  if (p.fase === 'idea') return 'Idea sin producir';
  if (p.esIdea) return 'Por empezar';
  if (p.fase === 'prueba') return p.video ? 'Tiene video' : 'Aún sin video';
  if (p.porCorregir) return 'Falta pedir las correcciones';
  if (p.eligeEstilo) return 'Te toca elegir el estilo visual';
  if (p.puedeTerminar) return 'Solo falta terminarlo';
  return p.correcciones ? `${p.haciendo}, con detalles por corregir` : p.haciendo;
}

/** Marca de los que están en la cola, con su puesto. */
const enCola = (p) => p.cola && html`<span class="en-cola">Cola ${p.cola.puesto}</span>`;

const ruta = (p) => `#/video/${encodeURIComponent(p.id)}`;

const fila = (p) => html`<div class="tarjeta" data-tarjeta="${p.id}"><a class="fila" href="${ruta(p)}">${portada(p, true)}<div><h3>${p.titulo}</h3><p class="${p.porCorregir || p.eligeEstilo || p.puedeTerminar ? 'te-toca' : ''}">${situacion(p)} ${enCola(p)}</p>${avance(p, true)}</div></a>${botonMas(p)}</div>`;

const tarjetaIdea = (p) => html`<li data-tarjeta="${p.id}"><a href="${ruta(p)}"><h3>${p.titulo}</h3>${p.resumen && html`<p>${p.resumen}</p>`}</a><div class="botones">${p.cola ? enCola(p) : html`<button type="button" class="boton" data-encolar="${p.id}" aria-label="Añadir a la cola: ${p.titulo}">Añadir a la cola</button>`}${botonMas(p)}</div></li>`;

function pie(p) {
  if (p.fase === 'publicado') return p.reel ? html`${num(p.reel.visualizaciones)} vistas${p.reel.dinero > 0 && ` · ${dolares(p.reel.dinero)}`}` : p.publicado ? `Publicado el ${diaCorto(p.publicado)}` : 'Publicado';
  if (p.fase === 'por_publicar') return p.fecha ? html`<b class="fecha-puesta">${diaCorto(p.fecha)}</b>` : 'Sin fecha';
  return p.fase === 'archivado' ? 'Archivado' : situacion(p);
}
const ficha = (p) => html`<div class="tarjeta" data-tarjeta="${p.id}"><a class="ficha" href="${ruta(p)}"><div style="position:relative">${portada(p)}${enCola(p)}${p.duracionSeg > 0 && html`<span class="duracion">${reloj(p.duracionSeg)}</span>`}</div><h3>${p.titulo}</h3><p class="numero">${pie(p)}</p></a>${botonMas(p)}</div>`;
const rejilla = (lista) => html`<div class="rejilla">${lista.map(ficha)}</div>`;

export function dibujarBiblioteca(vista, { proyectos }, busqueda) {
  const q = sinAcentos(busqueda.trim());
  if (q) {
    const hallados = proyectos.filter((p) => sinAcentos(`${p.titulo} ${p.id.replace(/_/g, ' ')}`).includes(q));
    vista.onclick = null;
    vista.innerHTML = html`<div class="barra-lista"><h1>Resultados</h1></div>${hallados.length ? rejilla(hallados) : html`<p class="vacio">Ningún video coincide con «${busqueda.trim()}».</p>`}`;
    return;
  }
  const limpio = (p) => sinVersion(p.titulo).replace(/^[«"¿¡]+/, '');
  const porNombre = (a, b) => limpio(a).localeCompare(limpio(b), 'es') || a.numero - b.numero; // las versiones de un video, juntas y en orden
  const dibujarLista = () => {
    const { seccion, orden } = eleccion;
    const videos = proyectos.filter((p) => p.fase === seccion);
    // Las ideas y lo que falta publicar tienen su propio orden.
    const seOrdena = ['prueba', 'publicado', 'archivado'].includes(seccion) && videos.length > 1;
    if (seccion === 'idea') videos.sort(porNombre);
    else if (seccion === 'por_publicar') videos.sort((a, b) => (a.fecha || '9999').localeCompare(b.fecha || '9999')); // antes los que ya tienen día
    else if (seOrdena && orden === 'vistas') videos.sort((a, b) => (b.reel?.visualizaciones || 0) - (a.reel?.visualizaciones || 0));
    else if (seOrdena && orden === 'nombre') videos.sort(porNombre);
    else if (seccion === 'publicado') videos.sort((a, b) => (b.publicado || '').localeCompare(a.publicado || ''));
    const ordenes = Object.entries(ORDENES).filter(([k]) => k !== 'vistas' || seccion === 'publicado');
    const cuerpo = { idea: () => html`<ul class="ideas">${videos.map(tarjetaIdea)}</ul>`, produccion: () => html`<div class="en-curso">${videos.map(fila)}</div>` }[seccion] || (() => rejilla(videos));
    vista.innerHTML = html`${pestanas(proyectos, seccion)}<div id="lista"><div class="barra-lista"><h1>${SECCION[seccion]}</h1>${seOrdena && html`<label><span class="oculto">Ordenar</span><select id="orden">${ordenes.map(([k, t]) => html`<option value="${k}" ${k === orden ? html`selected` : ''}>${t}</option>`)}</select></label>`}</div>${videos.length ? cuerpo() : html`<p class="vacio">${VACIO[seccion] || 'Aquí no hay videos todavía.'}</p>`}</div>`;
  };
  vista.onchange = (e) => { if (e.target.id === 'orden') { eleccion.orden = e.target.value; dibujarLista(); } };
  vista.onclick = (e) => {
    const pestana = e.target.closest('[data-ver]');
    if (pestana) { eleccion.seccion = pestana.dataset.ver; dibujarLista(); $(`[data-ver=${eleccion.seccion}]`, vista).focus({ preventScroll: true }); return; }
    const idea = e.target.closest('[data-encolar]');
    if (idea) ponerEnCola(proyectos.filter((p) => p.id === idea.dataset.encolar));
  };
  dibujarLista();
}
