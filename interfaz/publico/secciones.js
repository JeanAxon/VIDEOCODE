// Cambiar videos de sección o ponerlos en la cola: menú de clic derecho (o el botón ⋯) y «Deshacer».
// Adónde puede ir cada video lo decide el servidor (interfaz/secciones.mjs) y llega en `destinos`: aquí no se repiten esas reglas.
import { avisar, html, pedir, preguntar } from './util.js';
import { eliminar, nuevaVersion, preguntarDia } from './acciones.js';
import { ponerEnCola, quitarDeCola } from './cola.js';

export const SECCION = { idea: 'Ideas', prueba: 'De prueba', produccion: 'En producción', por_publicar: 'Por publicar', publicado: 'Publicados', archivado: 'Archivados' };
/** Dos niveles: el grupo y, dentro, sus secciones. Las pestañas y el menú salen de aquí. */
export const GRUPOS = [['Borradores', ['idea', 'prueba']], ['Activos', ['produccion', 'por_publicar']], ['Cerrados', ['publicado', 'archivado']]];
const DETALLE = { produccion: 'Se está haciendo', por_publicar: 'Terminado, falta subirlo' };

/** Pestañas por grupos. `extra`: { clave: [nombre, cuántos] } se añade al último grupo; `sin`: secciones que no se enseñan. */
export function pestanas(proyectos, actual, { extra = {}, sin = [] } = {}) {
  const boton = (k, nombre, n) => html`<button type="button" data-ver="${k}" aria-pressed="${k === actual}" class="${n ? '' : 'nada'}">${nombre} <span class="numero">${n}</span></button>`;
  return html`<div class="niveles" role="group" aria-label="Qué videos ver">${GRUPOS.map(([nombre, claves], i) => html`<div role="group" aria-label="${nombre}"><p>${nombre}</p><div class="filtros">${claves.filter((k) => !sin.includes(k)).map((k) => boton(k, SECCION[k], proyectos.filter((p) => p.fase === k).length))}${i === GRUPOS.length - 1 && Object.entries(extra).map(([k, [t, n]]) => boton(k, t, n))}</div></div>`)}</div>`;
}

/** Botón que abre el mismo menú sin clic derecho. */
export const botonMas = (p) => html`<button type="button" class="mas" data-menu aria-haspopup="menu" aria-label="Opciones: ${p.titulo}" title="Mover o poner en la cola">⋯</button>`;

/** Lleva videos a una sección. Devuelve true si alguno cambió. */
export async function mover(videos, destino) {
  let dia;
  if (destino === 'publicado' && videos.some((p) => !p.reel && !p.marcado)) {
    dia = await preguntarDia(videos.filter((p) => !p.reel && !p.marcado));
    if (dia === null) return false;
  }
  let r;
  try { r = await pedir('secciones/mover', { ids: videos.map((p) => p.id), destino, dia }); } catch (e) { avisar(e.message); return false; }
  const movidos = videos.filter((p) => r.movidos.includes(p.id));
  dispatchEvent(new Event('refrescar'));
  if (movidos.length) avisar(movidos.length === 1 ? `Ahora está en «${SECCION[destino]}».` : `${movidos.length} videos pasaron a «${SECCION[destino]}».`, { texto: 'Deshacer', hacer: () => deshacer(movidos) });
  if (r.rechazados.length === 1 && videos.length === 1) avisar(r.rechazados[0].motivo);
  else if (r.rechazados.length) await preguntar({ titulo: r.rechazados.length === 1 ? 'Un video se quedó donde estaba' : `${r.rechazados.length} videos se quedaron donde estaban`, si: 'Entendido', no: null, cuerpo: html`<ul class="nombres">${r.rechazados.map((x) => html`<li>${x.titulo}: ${x.motivo}</li>`)}</ul>` });
  return movidos.length > 0;
}

/** Cada video vuelve a la sección de la que salió y, si estaba en la cola, a su puesto. */
async function deshacer(videos) {
  const tandas = new Map();
  for (const p of videos) { const k = `${p.fase} ${p.fase === 'publicado' ? p.publicado || 'no-se-sabe' : ''}`; tandas.set(k, [...(tandas.get(k) || []), p]); }
  const fallos = [];
  for (const lista of tandas.values()) {
    try { fallos.push(...(await pedir('secciones/mover', { ids: lista.map((p) => p.id), destino: lista[0].fase, dia: lista[0].publicado || 'no-se-sabe' })).rechazados.map((x) => x.motivo)); } catch (e) { fallos.push(e.message); }
  }
  for (const p of videos.filter((x) => x.cola).sort((a, b) => a.cola.puesto - b.cola.puesto)) {
    try { await pedir('cola/poner', { ids: [p.id], puesto: p.cola.puesto }); } catch (e) { fallos.push(e.message); }
  }
  avisar(fallos[0] || 'Deshecho.');
  dispatchEvent(new Event('refrescar'));
}

/* ------------------------------------------------------------------ menú */

let menu = null;
let volverA = null;
function cerrar(conFoco = false) {
  menu?.remove();
  menu = null;
  if (conFoco) volverA?.focus();
}

/** Para varios videos: cuántos pueden ir a una sección y, si ninguno puede, por qué. */
function opcion(videos, seccion) {
  const casos = videos.map((p) => ({ p, d: p.destinos.find((x) => x.seccion === seccion) })).filter((c) => c.d);
  if (!casos.length) return null;
  const estan = casos.filter((c) => c.p.fase === seccion).length;
  const pueden = casos.filter((c) => c.p.fase !== seccion && !c.d.motivo).map((c) => c.p);
  const aqui = estan === videos.length;
  const nota = aqui ? 'Está aquí' : pueden.length ? (pueden.length < videos.length - estan ? `Solo ${pueden.length} de ${videos.length}` : DETALLE[seccion]) : casos.find((c) => c.d.motivo)?.d.motivo;
  return { seccion, pueden, aqui, nota: aqui && videos.length > 1 ? 'Están aquí' : nota };
}

/** Añadir o quitar de la cola: no cambia de sección. */
function opcionesCola(videos) {
  const dentro = videos.filter((p) => p.cola);
  const caben = videos.filter((p) => !p.cola && !['publicado', 'archivado'].includes(p.fase));
  const cuantos = (l) => l.length < videos.length && `Solo ${l.length} de ${videos.length}`;
  const linea = (accion, texto, nota, apagado) => html`<button type="button" role="menuitem" tabindex="-1" data-cola="${accion}" ${apagado ? html`aria-disabled="true"` : ''}><b>${texto}</b>${nota && html`<small>${nota}</small>`}</button>`;
  return { poner: caben, quitar: dentro, botones: [caben.length > 0 && linea('poner', 'Añadir a la cola', cuantos(caben)), dentro.length > 0 && linea('quitar', 'Quitar de la cola', cuantos(dentro) || `Puesto ${dentro[0].cola.puesto}`), !caben.length && !dentro.length && linea('poner', 'Añadir a la cola', videos.every((p) => p.fase === 'archivado') ? 'Está archivado' : 'Ya no queda nada por hacer', true)] };
}

/** Se abre en (x, y), o justo encima de `sobre` si se pide desde una barra de abajo. */
export function abrirMenu(videos, { x, y, sobre }, origen) {
  cerrar();
  volverA = origen;
  const grupos = GRUPOS.map(([nombre, claves]) => [nombre, claves.map((s) => opcion(videos, s)).filter(Boolean)]).filter(([, l]) => l.length);
  const linea = (o) => html`<button type="button" role="menuitem" tabindex="-1" data-destino="${o.seccion}" class="${o.aqui ? 'aqui' : ''}" ${o.pueden.length ? '' : html`aria-disabled="true"`}><b>${SECCION[o.seccion]}</b>${o.nota && html`<small>${o.nota}</small>`}</button>`;
  const cola = opcionesCola(videos);
  menu = document.createElement('div');
  menu.className = 'menu';
  menu.setAttribute('role', 'menu');
  menu.setAttribute('aria-label', 'Mover a otra sección o poner en la cola');
  menu.innerHTML = html`<p class="menu-titulo">${videos.length === 1 ? videos[0].titulo : `${videos.length} videos elegidos`}</p>
    ${grupos.map(([nombre, l]) => html`<div role="group" aria-label="${nombre}"><p class="menu-grupo">${nombre}</p>${l.map(linea)}</div>`)}
    <div role="group">${cola.botones}</div>
    <div role="group">${videos.length === 1 && videos[0].fase !== 'idea' && html`<button type="button" role="menuitem" tabindex="-1" data-version><b>Crear otra versión…</b></button>`}<button type="button" role="menuitem" tabindex="-1" data-eliminar><b>Eliminar…</b></button></div>`;
  document.body.append(menu);
  const caja = menu.getBoundingClientRect();
  menu.style.left = `${Math.max(8, Math.min(x, document.documentElement.clientWidth - caja.width - 8))}px`;
  menu.style.top = `${Math.max(8, Math.min(sobre === undefined ? y : sobre - caja.height - 6, innerHeight - caja.height - 8))}px`;
  const botones = [...menu.querySelectorAll('button')];
  (botones.find((b) => !b.hasAttribute('aria-disabled')) || botones[0]).focus({ preventScroll: true });
  menu.onclick = async (e) => {
    const b = e.target.closest('button');
    if (!b || b.hasAttribute('aria-disabled')) return;
    cerrar();
    if (b.dataset.cola) (b.dataset.cola === 'poner' ? ponerEnCola : quitarDeCola)(cola[b.dataset.cola]);
    else if (b.dataset.destino) mover(opcion(videos, b.dataset.destino).pueden, b.dataset.destino);
    else if (b.hasAttribute('data-version')) nuevaVersion(videos[0]);
    else if ((await eliminar(videos)).length && location.hash.startsWith('#/video/')) location.hash = '#/';
  };
  menu.onkeydown = (e) => {
    const i = botones.indexOf(document.activeElement);
    const ir = { ArrowDown: (i + 1) % botones.length, ArrowUp: (i - 1 + botones.length) % botones.length, Home: 0, End: botones.length - 1 }[e.key];
    if (ir !== undefined) { e.preventDefault(); botones[ir].focus(); } else if (e.key === 'Escape' || e.key === 'Tab') { e.preventDefault(); e.stopPropagation(); cerrar(true); }
  };
}

/** Conecta el menú con todo lo que lleve data-tarjeta="<id>". `lista`: los videos que hay ahora. */
export function prepararMenu(lista) {
  const abrir = (e, punto) => {
    const tarjeta = e.target.closest?.('[data-tarjeta]');
    if (!tarjeta) return false;
    // Sobre un video elegido, el menú vale para todos los elegidos.
    const marcados = tarjeta.querySelector('input:checked') ? [...document.querySelectorAll('[data-tarjeta] input:checked')].map((c) => c.closest('[data-tarjeta]').dataset.tarjeta) : [tarjeta.dataset.tarjeta];
    const videos = lista().filter((p) => marcados.includes(p.id));
    if (videos.length) abrirMenu(videos, punto, tarjeta.querySelector('[data-menu]'));
    return videos.length > 0;
  };
  document.addEventListener('contextmenu', (e) => {
    if (e.shiftKey || e.target.closest('input[type=text], textarea, video')) return; // con Mayús sale el menú del navegador
    if (menu?.contains(e.target) || abrir(e, { x: e.clientX, y: e.clientY })) e.preventDefault();
  });
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-menu]');
    if (!b) return;
    const r = b.getBoundingClientRect();
    abrir(e, { x: r.left, y: r.bottom + 4 });
  });
  document.addEventListener('pointerdown', (e) => { if (menu && !menu.contains(e.target)) cerrar(); });
  addEventListener('scroll', () => cerrar(), { passive: true });
  addEventListener('resize', () => cerrar());
  addEventListener('hashchange', () => cerrar());
}
