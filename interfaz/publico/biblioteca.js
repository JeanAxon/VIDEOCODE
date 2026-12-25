// Portada: lo que está en producción, lo que se puede publicar y, aparte, lo publicado y lo archivado.
import { $, avisar, diaCorto, dolares, html, num, pedir, reloj, sinAcentos } from './util.js';
import { administrarVarios } from './acciones.js';

const GRUPOS = { activos: 'Activos', idea: 'Ideas', publicado: 'Publicados', archivado: 'Archivados' };
const ORDENES = { reciente: 'Más recientes', vistas: 'Más vistos', nombre: 'Por nombre' };
const eleccion = { grupo: 'activos', orden: 'reciente' };

const portada = (p, yaVisible = false) => html`<div class="portada">${p.portada ? html`<img src="${p.portada}" alt="" ${yaVisible ? '' : html`loading="lazy" decoding="async"`}>` : html`<span class="sin-imagen">${p.titulo}</span>`}</div>`;

/** Avance por etapas. Corto: solo la tira de color. */
export const avance = (p, corto = false) => p.etapas.length > 0 && html`<ol class="recorrido ${corto ? 'corto' : ''}" aria-label="Avance">${p.etapas.map((e) => html`<li class="${e.estado}" title="${e.nombre}">${corto ? '' : e.nombre}<span class="oculto"> ${corto ? e.nombre : ''} ${{ hecho: 'lista', curso: 'en curso', pendiente: 'pendiente' }[e.estado]}</span></li>`)}</ol>`;

/** Una frase: en qué va el video y si depende del dueño. */
export function situacion(p) {
  if (p.fase === 'cola') return `En la cola, puesto ${p.puesto}`;
  if (p.fase === 'idea') return 'Idea sin producir';
  if (p.esIdea) return 'Por empezar';
  if (p.eligeEstilo) return 'Te toca elegir el estilo visual';
  if (p.puedeTerminar) return 'Solo falta terminarlo';
  return p.correcciones ? `${p.haciendo}, con detalles por corregir` : p.haciendo;
}

const ruta = (p) => `#/video/${encodeURIComponent(p.id)}`;

const fila = (p) => html`<a class="fila" href="${ruta(p)}">${portada(p, true)}<div><h3>${p.titulo}</h3><p class="${p.eligeEstilo || p.puedeTerminar ? 'te-toca' : ''}">${situacion(p)}</p>${avance(p, true)}</div></a>`;

const tarjetaIdea = (p) => html`<li><a href="${ruta(p)}"><h3>${p.titulo}</h3>${p.resumen && html`<p>${p.resumen}</p>`}</a><div class="botones"><button type="button" class="boton" data-encolar="${p.id}" aria-label="Poner en la cola: ${p.titulo}">Poner en la cola</button></div></li>`;

const enCola = (p, i, todos) => html`<li><b class="numero">${p.puesto}</b><a href="${ruta(p)}"><h3>${p.titulo}</h3></a><div class="botones">
  <button type="button" class="boton" data-mover="-1" data-id="${p.id}" aria-label="Adelantar: ${p.titulo}" ${i ? '' : html`disabled`}>↑</button><button type="button" class="boton" data-mover="1" data-id="${p.id}" aria-label="Atrasar: ${p.titulo}" ${i < todos.length - 1 ? '' : html`disabled`}>↓</button></div></li>`;

function pie(p) {
  if (p.fase === 'publicado') return p.reel ? html`${num(p.reel.visualizaciones)} vistas${p.reel.dinero > 0 && ` · ${dolares(p.reel.dinero)}`}` : `Publicado el ${diaCorto(p.publicado)}`;
  if (p.fase === 'por_publicar') return p.fecha ? html`<b class="fecha-puesta">${diaCorto(p.fecha)}</b>` : 'Sin fecha';
  return p.fase === 'archivado' ? 'Archivado' : situacion(p);
}
const ficha = (p) => html`<a class="ficha" href="${ruta(p)}"><div style="position:relative">${portada(p)}${p.duracionSeg > 0 && html`<span class="duracion">${reloj(p.duracionSeg)}</span>`}</div><h3>${p.titulo}</h3><p class="numero">${pie(p)}</p></a>`;
const rejilla = (lista) => html`<div class="rejilla">${lista.map(ficha)}</div>`;

export function dibujarBiblioteca(vista, { proyectos }, busqueda) {
  const q = sinAcentos(busqueda.trim());
  if (q) {
    const hallados = proyectos.filter((p) => sinAcentos(`${p.titulo} ${p.id.replace(/_/g, ' ')}`).includes(q));
    vista.innerHTML = html`<div class="barra-lista"><h1>Resultados</h1></div>${hallados.length ? rejilla(hallados) : html`<p class="vacio">Ningún video coincide con «${busqueda.trim()}».</p>`}`;
    return;
  }
  const de = (fase) => proyectos.filter((p) => p.fase === fase);
  const produccion = de('produccion');
  // Primero los que ya tienen día, por fecha; después los demás, del más nuevo al más antiguo.
  const porPublicar = de('por_publicar').sort((a, b) => (a.fecha || '9999').localeCompare(b.fecha || '9999'));
  const cola = de('cola').sort((a, b) => a.puesto - b.puesto);
  const cuantos = { activos: produccion.length + cola.length + porPublicar.length, idea: de('idea').length, publicado: de('publicado').length, archivado: de('archivado').length };

  vista.innerHTML = html`<div class="barra-lista"><div class="filtros" role="group" aria-label="Qué videos ver">${Object.entries(GRUPOS).map(([k, t]) => html`<button type="button" data-grupo="${k}">${t} <span class="numero">${cuantos[k]}</span></button>`)}</div>
      <label id="ordenar"><span class="oculto">Ordenar</span><select id="orden">${Object.entries(ORDENES).map(([k, t]) => html`<option value="${k}">${t}</option>`)}</select></label></div><div id="lista"></div>`;

  const lista = () => {
    const activos = eleccion.grupo === 'activos';
    $('#ordenar').hidden = activos || eleccion.grupo === 'idea';
    vista.querySelectorAll('[data-grupo]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.grupo === eleccion.grupo));
    if (activos) {
      $('#lista').innerHTML = html`<section class="tramo"><h2>En producción</h2>${produccion.length ? html`<div class="en-curso">${produccion.map(fila)}</div>` : html`<p class="tenue">No hay videos en producción. Empieza uno con «Nuevo video».</p>`}</section>
        ${cola.length > 0 && html`<section class="tramo"><h2>En la cola</h2><ol class="cola">${cola.map(enCola)}</ol></section>`}
        <section class="tramo"><h2>Por publicar</h2>${porPublicar.length ? rejilla(porPublicar) : html`<p class="tenue">No hay videos terminados esperando.</p>`}</section>`;
      return;
    }
    const visibles = de(eleccion.grupo);
    const limpio = (p) => p.titulo.replace(/^[«"¿¡]+/, '');
    if (eleccion.grupo === 'idea') {
      visibles.sort((a, b) => limpio(a).localeCompare(limpio(b), 'es'));
      $('#lista').innerHTML = visibles.length ? html`<ul class="ideas">${visibles.map(tarjetaIdea)}</ul>` : html`<p class="vacio">No quedan ideas guardadas.</p>`;
      return;
    }
    if (eleccion.orden === 'vistas') visibles.sort((a, b) => (b.reel?.visualizaciones || 0) - (a.reel?.visualizaciones || 0));
    else if (eleccion.orden === 'nombre') visibles.sort((a, b) => limpio(a).localeCompare(limpio(b), 'es'));
    else if (eleccion.grupo === 'publicado') visibles.sort((a, b) => (b.publicado || '').localeCompare(a.publicado || ''));
    $('#lista').innerHTML = visibles.length ? rejilla(visibles) : html`<p class="vacio">Aquí no hay videos todavía.</p>`;
  };
  $('#orden').value = eleccion.orden;
  $('#orden').onchange = (e) => { eleccion.orden = e.target.value; lista(); };
  vista.querySelectorAll('[data-grupo]').forEach((b) => { b.onclick = () => { eleccion.grupo = b.dataset.grupo; lista(); }; });
  $('#lista').onclick = async (e) => {
    const idea = e.target.closest('[data-encolar]');
    if (idea) { administrarVarios([{ id: idea.dataset.encolar }], { cola: true }, 'En la cola. La verás en «Activos».'); return; }
    const b = e.target.closest('[data-mover]');
    if (!b) return;
    try { await pedir(`proyecto/${encodeURIComponent(b.dataset.id)}/mover`, { paso: Number(b.dataset.mover) }); } catch (err) { avisar(err.message); }
    dispatchEvent(new Event('refrescar'));
  };
  lista();
}
