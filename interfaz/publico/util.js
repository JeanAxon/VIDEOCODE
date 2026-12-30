// Piezas comunes de la interfaz: plantillas seguras, peticiones, formatos y ventanas.

export const $ = (selector, base = document) => base.querySelector(selector);

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const escapar = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ESCAPES[c]);

class Seguro { constructor(t) { this.t = t; } toString() { return this.t; } }
const pintar = (v) => (v instanceof Seguro ? v.t : Array.isArray(v) ? v.map(pintar).join('') : v === null || v === undefined || v === false ? '' : escapar(v));
/** Plantilla HTML: todo valor insertado se escapa, salvo que venga de otra plantilla `html`. */
export const html = (partes, ...valores) => new Seguro(partes.reduce((s, p, i) => s + pintar(valores[i - 1]) + p));

/** Petición al servidor local: el cuerpo va como JSON, o tal cual si es una imagen. Los errores llegan con el mensaje que escribió el servidor. */
export async function pedir(ruta, cuerpo) {
  let r;
  try {
    r = await fetch(`/api/${ruta}`, cuerpo === undefined ? {} : cuerpo instanceof Blob ? { method: 'POST', headers: { 'Content-Type': cuerpo.type }, body: cuerpo } : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpo) });
  } catch { throw new Error('La interfaz no responde. Vuelve a abrir VIDEOCODE.'); }
  const datos = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(datos.error || `Error ${r.status}`), { codigo: r.status });
  return datos;
}

const entero = new Intl.NumberFormat('es-MX', { maximumFractionDigits: 0 });
export const num = (n) => entero.format(n || 0);
export const dolares = (n) => `$${(n || 0).toFixed(2)}`;
/** «1,2 GB», «340 MB» */
export const peso = (b) => (b >= 1e9 ? `${(b / 1e9).toFixed(1).replace('.', ',')} GB` : `${Math.max(1, Math.round(b / 1e6))} MB`);
export const reloj = (s) => `${Math.floor(Math.round(s) / 60)}:${String(Math.round(s) % 60).padStart(2, '0')}`;
const dia = new Intl.DateTimeFormat('es', { day: 'numeric', month: 'short', year: 'numeric' });
/** «2026-12-24» se lee como día local, no como medianoche de Londres. */
export const fechaCorta = (f) => { const d = typeof f === 'string' && f.length === 10 ? new Date(`${f}T12:00`) : new Date(f); return Number.isNaN(+d) ? '' : dia.format(d); };
const diaSemana = new Intl.DateTimeFormat('es', { weekday: 'short', day: 'numeric', month: 'short' });
/** «vie, 26 dic»; con año si no es el actual. */
export const diaCorto = (f) => (!f ? '' : f.slice(0, 4) === hoy().slice(0, 4) ? diaSemana.format(new Date(`${f}T12:00`)) : fechaCorta(f));
/** Hoy en la zona horaria del dueño, como «2026-12-25». */
export const hoy = () => new Date().toLocaleDateString('sv');
/** El título sin «Versión 2 · »: para ordenar y para lo que se le escribe a Claude. */
export const sinVersion = (t) => t.replace(/^Versión \d+ · /, '');
export const sinAcentos = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/** Aviso breve. `accion` ({ texto, hacer }) le añade un botón, por ejemplo «Deshacer». */
export function avisar(texto, accion) {
  const p = document.createElement('p');
  p.textContent = texto;
  if (accion?.hacer) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = accion.texto;
    b.onclick = () => { p.remove(); accion.hacer(); };
    p.append(b);
  }
  $('#avisos').append(p);
  setTimeout(() => p.remove(), accion?.hacer ? 9000 : Math.max(4000, texto.length * 70));
}

/** Pregunta y devuelve true, o el valor elegido si `cuerpo` tiene un campo llamado «valor»; null si se cancela. */
export function preguntar({ titulo, texto, si, no = 'Cancelar', cuerpo = '' }) {
  const d = $('#dialogo');
  d.innerHTML = html`<form method="dialog"><h2>${titulo}</h2>${texto && html`<p>${texto}</p>`}${cuerpo}
    <div class="botones">${no && html`<button class="boton" value="no" formnovalidate>${no}</button>`}<button class="boton principal" value="si">${si}</button></div></form>`;
  d.returnValue = '';
  d.showModal();
  // Intro debe aceptar, no cancelar: el primer botón de un formulario es el que se activa.
  d.onkeydown = (e) => { if (e.key === 'Enter' && e.target.matches('input, select')) { e.preventDefault(); $('[value=si]', d).click(); } };
  return new Promise((bien) => {
    d.addEventListener('close', () => {
      const campo = $('[name=valor]', d);
      bien(d.returnValue !== 'si' ? null : campo ? campo.value : true);
    }, { once: true });
  });
}

/** Imágenes a tamaño completo con flechas; clic o espacio alternan entre ajustada y tamaño real. */
export function abrirVisor(imagenes, indice) {
  const v = $('#visor');
  let i = indice, real = false;
  const dibujar = () => {
    const im = imagenes[i];
    v.innerHTML = html`<header><p>${im.nombre}</p>
      ${imagenes.length > 1 && html`<button class="boton" data-mover="-1" aria-label="Anterior">←</button><button class="boton" data-mover="1" aria-label="Siguiente">→</button>`}
      <button class="boton" data-real>${real ? 'Ajustar' : 'Tamaño real'}</button><button class="boton" data-cerrar>Cerrar</button></header>
      <div class="lienzo ${real ? 'real' : ''}"><img src="${im.url}" alt="${im.nombre}"></div>`;
  };
  const mover = (n) => { i = (i + n + imagenes.length) % imagenes.length; dibujar(); };
  v.onclick = (e) => {
    const b = e.target.closest('button, img');
    if (!b) return;
    if (b.dataset.mover) mover(Number(b.dataset.mover));
    else if (b.hasAttribute('data-cerrar')) v.close();
    else { real = !real; dibujar(); }
  };
  v.onkeydown = (e) => {
    if (e.key === 'ArrowLeft') mover(-1);
    else if (e.key === 'ArrowRight') mover(1);
    else if (e.key === ' ' && !e.target.matches('button')) { e.preventDefault(); real = !real; dibujar(); }
  };
  v.onclose = () => { v.innerHTML = ''; };
  dibujar();
  v.showModal();
}

export async function copiar(texto, aviso) {
  try { await navigator.clipboard.writeText(texto); avisar(aviso); } catch { await preguntar({ titulo: 'Copia este texto', si: 'Listo', cuerpo: html`<textarea class="campo" style="height:160px" readonly>${texto}</textarea>` }); }
}
