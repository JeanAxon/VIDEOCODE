// Página de un video: verlo a la izquierda y, a la derecha, lo que el dueño puede decidir según su fase.
import { $, abrirVisor, avisar, copiar, diaCorto, dolares, html, num, pedir, reloj, sinVersion } from './util.js';
import { avance, situacion } from './biblioteca.js';
import { capturasHtml, prepararCapturas } from './capturas.js';
import { eliminar, nuevaVersion } from './acciones.js';
import { ponerEnCola, quitarDeCola } from './cola.js';
import { SECCION, abrirMenu, mover } from './secciones.js';
import { mensajeContinuar, mensajeEmpezar, mensajeOficial, mensajeTextos } from './mensajes.js';

/** Cambios del guion sin guardar: sobreviven a los refrescos. */
const borrador = { id: null, version: 0, cambios: new Map() };
export const hayBorrador = () => borrador.cambios.size > 0;
export const olvidarBorrador = () => { borrador.cambios.clear(); };

const abierto = { id: null, guion: false, red: null, nota: '' }; // lo que el dueño tenía desplegado o escrito
const PEGAR = 'Mensaje copiado. Pégalo en una sesión nueva de Claude.';

const voz = new Audio();
let botonVoz = null;
function callar() { voz.pause(); if (botonVoz) { botonVoz.setAttribute('aria-pressed', 'false'); botonVoz.textContent = 'Escuchar'; } botonVoz = null; }
voz.onended = callar;

const lateral = ({ ficha: p }) => html`
  ${p.video ? html`<video id="video" controls preload="metadata" src="${p.video}" ${p.portada ? html`poster="${p.portada}"` : ''}></video>${p.fase === 'produccion' && html`<p class="tenue">Es el video que ya había. El nuevo aún no está terminado.</p>`}` : html`<div class="portada">${p.portada ? html`<img src="${p.portada}" alt="Imagen de ${p.titulo}">` : html`<span class="sin-imagen">Aún no hay imágenes</span>`}</div>`}
  <dl class="datos numero">${p.duracionSeg > 0 && html`<dt>Duración</dt><dd>${reloj(p.duracionSeg)}</dd>`}${p.usd > 0 && html`<dt>Costo de IA</dt><dd>~${dolares(p.usd)}</dd>`}</dl>`;

/* ------------------------------------------------------------------ bloques de cada fase */

const nota = (titulo, boton, clase, ayuda, hacer = 'continuar') => html`<section class="bloque"><h2><label for="nota">${titulo}</label></h2><textarea id="nota" class="campo nota" rows="3" placeholder="${ayuda}">${abierto.nota}</textarea>
  <div class="botones"><button type="button" class="boton ${clase}" data-hacer="${hacer}">${boton}</button></div><p class="tenue">Se copia un mensaje listo para pegar en una sesión nueva de Claude.</p></section>`;

const enProduccion = ({ ficha: p, muestras }) => html`
  <section class="bloque"><p class="situacion ${p.porCorregir || p.eligeEstilo || p.puedeTerminar ? 'te-toca' : ''}">${situacion(p)}</p>${avance(p)}</section>
  ${muestras && html`<section class="bloque"><h2>Muestras de estilo</h2><button type="button" class="muestra" data-hacer="ampliar"><img src="${muestras}" alt="Muestras de estilo del video, una junto a otra"></button></section>`}
  ${p.porCorregir ? html`${nota('Pedir las correcciones', 'Pedir las correcciones a Claude', 'principal', p.version.nota ? 'Algo más que corregir (opcional)' : 'Qué quieres corregir')}${p.puedeTerminar && html`<section class="bloque"><h2>¿No hay nada que corregir?</h2><div class="botones"><button type="button" class="boton" data-trabajo="terminar" data-proyecto="${p.id}">Terminarla tal como está</button></div><p class="tenue">Vuelve a hacer el mismo video con las piezas mejoradas de VIDEOCODE.</p></section>`}` : p.puedeTerminar ? html`<section class="bloque"><p>Se hará la última revisión y se creará el video completo. No se publica nada.</p><div class="botones"><button type="button" class="boton principal" data-trabajo="terminar" data-proyecto="${p.id}">Terminar el video</button></div></section>${nota('¿Quieres cambiar algo antes?', 'Pedir el cambio', '', 'Por ejemplo: el final va muy rápido')}` : nota(p.eligeEstilo ? '¿Qué estilo eliges?' : 'Seguir con este video', p.eligeEstilo ? 'Enviar mi elección' : 'Continuar el video', 'principal', p.eligeEstilo ? 'Por ejemplo: el segundo, con más color' : 'Indicaciones para Claude (opcional)')}`;

const fechaPublicar = ({ ficha: p }, proyectos) => {
  const choque = p.fecha && proyectos.find((x) => x.id !== p.id && x.fecha === p.fecha && x.fase === 'por_publicar');
  return html`<section class="bloque"><h2><label for="fecha">Día para publicarlo</label></h2><div class="botones"><input type="date" id="fecha" class="campo" value="${p.fecha || ''}">${p.fecha && html`<button type="button" class="boton llano" data-hacer="quitar-fecha">Quitar fecha</button>`}<button type="button" class="boton principal" data-hacer="publicado">Ya lo publiqué</button></div>
    ${choque ? html`<p class="te-toca">Ese día ya tienes «${choque.titulo}». Es mejor publicar uno por día.</p>` : html`<p class="tenue">Es un recordatorio: el video lo subes tú.</p>`}</section>`;
};

function paraPublicar({ ficha: p, textos, videos, portadas }) {
  const comunes = textos.find((t) => t.red === 'Todas las redes');
  const redes = comunes ? [comunes.red] : textos.map((t) => t.red);
  const red = redes.includes(abierto.red) ? abierto.red : redes[0];
  const actual = textos.find((t) => t.red === red);
  const archivo = videos[red] || p.video;
  return html`<section class="bloque"><h2>${p.fase === 'publicado' ? 'Video y textos' : 'Para subirlo'}</h2>
    ${redes.length > 1 && html`<div class="filtros" role="group" aria-label="Red">${redes.map((r) => html`<button type="button" data-red="${r}" aria-pressed="${r === red}">${r}</button>`)}</div>`}
    <div class="botones">${archivo && html`<a class="boton" href="${archivo}" download>Descargar video${videos[red] ? ` para ${red}` : ''}</a>`}${portadas.map((u, i) => html`<a class="boton" href="${u}" download>Descargar portada${portadas.length > 1 ? ` ${i + 1}` : ''}</a>`)}</div>
    ${actual ? html`<div class="textos">${actual.partes.map((t, i) => html`<article><header><h3>${t.tipo}</h3><button type="button" class="boton" data-copiar="${i}" aria-label="Copiar: ${t.tipo}">Copiar</button></header><p>${t.texto}</p></article>`)}</div>` : html`<p>Este video aún no tiene textos para las redes.</p><div class="botones"><button type="button" class="boton" data-hacer="textos">Pedir los textos a Claude</button></div>`}</section>`;
}

const resultados = ({ ficha: p }) => html`<section class="bloque">${p.reel ? html`<dl class="cifras"><div><dt>Vistas</dt><dd>${num(p.reel.visualizaciones)}</dd></div><div><dt>Ingresos</dt><dd>${dolares(p.reel.dinero)}</dd></div><div><dt>Veces compartido</dt><dd>${num(p.reel.compartidos)}</dd></div>${p.reel.duracionSeg > 0 && p.reel.segPromedio > 0 && html`<div><dt>Parte que se ve, de media</dt><dd>${Math.min(100, Math.round((p.reel.segPromedio / p.reel.duracionSeg) * 100))}<small> %</small></dd></div>`}</dl>` : html`<p class="tenue">Sus vistas aparecerán cuando descargues el próximo reporte de Meta.</p>`}
  <div class="botones">${p.reel?.enlace && html`<a class="boton" href="${p.reel.enlace}" target="_blank" rel="noopener">Ver en Facebook</a>`}</div></section>`;

const textoIdea = ({ idea }) => (idea.resumen ? html`<p class="resumen-idea">${idea.resumen}</p>` : html`<p class="tenue">Esta idea todavía no tiene resumen.</p>`);
const guionIdea = ({ idea }) => idea.texto.length > 0 && html`<section class="bloque borrador"><h2>Lo que diría el video</h2><p class="tenue">Es un borrador. Los datos se comprueban antes de producirlo.</p>${idea.texto.map((t) => html`<p class="leido">${t}</p>`)}</section>`;

/* ------------------------------------------------------------------ guion */

function guionHtml({ guion, ficha: p }) {
  if (!guion?.beats.length) return '';
  const editable = ['produccion', 'por_publicar', 'prueba'].includes(p.fase);
  const valor = (b, campo) => borrador.cambios.get(b.id)?.[campo] ?? b[campo];
  return html`<details id="guion" ${abierto.guion ? html`open` : ''}><summary>Lo que dice el video</summary>${editable && html`<p class="tenue">Haz clic en un texto para corregirlo.</p>`}
    ${guion.beats.map((b, i) => html`<article class="beat" data-beat="${b.id}"><div class="lado"><b>${i + 1}</b>${b.voz && html`<button type="button" class="escuchar" data-voz="${b.voz}" aria-pressed="false" aria-label="Escuchar la parte ${i + 1}">Escuchar</button>`}</div>
      <div>${editable ? html`<textarea data-campo="texto" rows="1" aria-label="Texto de la parte ${i + 1}" spellcheck="true" lang="es">${valor(b, 'texto')}</textarea>` : html`<p class="leido">${b.texto}</p>`}${editable && b.vozVieja && html`<p class="aviso-voz">Cambiaste este texto: falta volver a grabar su voz.</p>`}</div></article>`)}
    <div class="guardar" hidden><span></span><button type="button" class="boton llano" data-hacer="descartar">Descartar</button><button type="button" class="boton principal" data-hacer="guardar">Guardar</button></div></details>`;
}

function prepararGuion(zona, datos) {
  const { guion, ficha } = datos;
  if (!guion || !$('#guion', zona)) return;
  if (borrador.id !== ficha.id || !hayBorrador()) Object.assign(borrador, { id: ficha.id, version: guion.version, cambios: new Map() });
  const originales = new Map(guion.beats.map((b) => [b.id, b]));
  const crecer = (t) => { if (!CSS.supports('field-sizing', 'content')) { t.style.height = 'auto'; t.style.height = `${t.scrollHeight}px`; } };
  const revisar = () => {
    for (const a of zona.querySelectorAll('.beat')) a.classList.toggle('cambiado', borrador.cambios.has(a.dataset.beat));
    const n = borrador.cambios.size;
    $('.guardar', zona).hidden = !n;
    $('.guardar span', zona).textContent = n === 1 ? 'Una parte sin guardar' : `${n} partes sin guardar`;
  };
  revisar();
  $('#guion', zona).ontoggle = (e) => { abierto.guion = e.target.open; if (e.target.open) zona.querySelectorAll('.beat textarea').forEach(crecer); };
  $('#guion', zona).oninput = (e) => {
    if (e.target.dataset.campo !== 'texto') return;
    crecer(e.target);
    const { beat } = e.target.closest('.beat').dataset;
    if (e.target.value === originales.get(beat).texto) borrador.cambios.delete(beat); else borrador.cambios.set(beat, { texto: e.target.value });
    revisar();
  };
}

/* ------------------------------------------------------------------ página */

export async function dibujarProyecto(vista, id, proyectos) {
  const datos = await pedir(`proyecto/${encodeURIComponent(id)}`);
  const p = datos.ficha;
  const direccion = `proyecto/${encodeURIComponent(id)}`;
  if (abierto.id !== id) Object.assign(abierto, { id, guion: false, red: null, nota: '' });
  callar();

  // El lateral solo se cambia si es distinto: así el video no se corta al refrescar.
  if (vista.dataset.video !== id || !$('.video', vista)) {
    vista.innerHTML = html`<a class="volver" href="#/">← Videos</a><div class="video"><aside></aside><div id="mando"></div></div>`;
    vista.dataset.video = id;
    vista.lado = '';
  }
  const lado = String(lateral(datos));
  const medio = $('#video', vista);
  if (vista.lado !== lado && !(medio && !medio.paused)) { $('aside', vista).innerHTML = lado; vista.lado = lado; }
  document.title = `${p.titulo} · VIDEOCODE`;

  // Una idea no tiene imagen: el texto ocupa todo.
  $('.video', vista).classList.toggle('solo-texto', p.esIdea && !p.portada);

  const mando = $('#mando', vista);
  const cosa = p.esIdea ? 'idea' : 'video';
  const pintar = () => {
    mando.innerHTML = html`<h1>${p.versiones?.length > 1 ? sinVersion(p.titulo) : p.titulo}</h1>
      ${p.versiones?.length > 1 && html`<nav class="versiones" aria-label="Versiones de este video">${p.versiones.map((v) => html`<a href="#/video/${encodeURIComponent(v.id)}" ${v.id === p.id ? html`aria-current="page"` : ''}><b>Versión ${v.numero}</b><small>${{ publicado: 'Publicado', archivado: 'Archivado' }[v.fase] || SECCION[v.fase]}</small></a>`)}</nav>`}
      ${p.version?.nota && html`<p class="tenue pedido">Qué corrige esta versión: ${p.version.nota}</p>`}
      ${p.fase === 'idea' && html`<p class="situacion">${situacion(p)}</p>`}
      ${datos.idea && textoIdea(datos)}
      ${p.cola && html`<p class="tenue"><a href="#/cola">En la cola, puesto ${p.cola.puesto}</a>: ${p.cola.pide.toLowerCase()}.</p>`}
      ${p.fase === 'idea' && nota('Producir este video', 'Empezar ahora', 'principal', 'Indicaciones para Claude (opcional)', 'empezar')}
      ${p.fase === 'produccion' && enProduccion(datos)}
      ${p.fase === 'prueba' && html`<section class="bloque"><p class="situacion">Es un video de prueba: no se publica.</p>${p.video && html`<div class="botones"><button type="button" class="boton principal" data-hacer="oficial">Me gusta, quiero publicarlo</button></div><p class="tenue">Se copia un mensaje para que Claude lo revise y lo deje listo para publicar.</p>`}</section>${nota(p.video ? '¿Quieres cambiar algo?' : 'Seguir con este video', p.video ? 'Pedir el cambio' : 'Continuar el video', p.video ? '' : 'principal', 'Indicaciones para Claude (opcional)')}`}
      ${p.fase === 'por_publicar' && html`<p class="situacion">Listo para publicar</p>${fechaPublicar(datos, proyectos)}${paraPublicar(datos)}${nota('¿Quieres cambiar algo?', 'Pedir el cambio', '', 'Por ejemplo: la música está muy alta')}`}
      ${p.fase === 'publicado' && html`<p class="situacion">Publicado${p.publicado && ` el ${diaCorto(p.publicado)}`}</p>${resultados(datos)}${capturasHtml(datos.capturas)}${(datos.textos.length > 0 || p.video) && paraPublicar(datos)}`}
      ${p.fase === 'archivado' && html`<p class="situacion">Archivado</p>`}
      ${datos.idea && guionIdea(datos)}
      ${guionHtml(datos)}
      <div class="final"><button type="button" class="boton" data-hacer="mover" aria-haspopup="menu">Mover a…</button>${p.cola ? html`<button type="button" class="boton llano" data-hacer="sacar">Quitar de la cola</button>` : !['publicado', 'archivado'].includes(p.fase) && html`<button type="button" class="boton llano" data-hacer="cola">Añadir a la cola</button>`}
        ${p.fase !== 'idea' && html`<button type="button" class="boton" data-hacer="version">Crear otra versión</button>`}<button type="button" class="boton llano" data-hacer="eliminar">Eliminar ${cosa}</button></div>`;
    prepararGuion(mando, datos);
    prepararCapturas(mando, datos, direccion);
  };
  pintar();

  const administrar = async (cambios, aviso) => {
    try { await pedir(`${direccion}/fecha`, cambios); document.activeElement?.blur(); avisar(aviso); dispatchEvent(new Event('refrescar')); } catch (e) { avisar(e.message); }
  };
  const sinVoz = () => (datos.guion?.beats || []).filter((b) => b.vozVieja).map((b) => b.id);

  const HACER = {
    continuar: () => copiar(mensajeContinuar(p, abierto.nota, sinVoz()), PEGAR),
    async empezar() { await copiar(mensajeEmpezar(p, abierto.nota), PEGAR); mover([p], 'produccion'); },
    version: () => nuevaVersion(p),
    cola: () => ponerEnCola([p]),
    sacar: () => quitarDeCola([p]),
    mover(b) { const r = b.getBoundingClientRect(); abrirMenu([p], { x: r.left, sobre: r.top }, b); },
    async eliminar() { if ((await eliminar([p])).length) location.hash = '#/'; },
    textos: () => copiar(mensajeTextos(p), PEGAR),
    ampliar: () => abrirVisor([{ nombre: 'Muestras de estilo', url: datos.muestras }], 0),
    'quitar-fecha': () => administrar({ fecha: null }, 'Fecha quitada.'),
    publicado: () => mover([p], 'publicado'),
    oficial: () => copiar(mensajeOficial(p), PEGAR),
    descartar: () => { olvidarBorrador(); pintar(); },
    async guardar(b) {
      b.disabled = true;
      try {
        datos.guion = (await pedir(`${direccion}/guion`, { version: borrador.version, cambios: [...borrador.cambios].map(([parte, c]) => ({ id: parte, ...c })) })).guion;
        olvidarBorrador();
        avisar('Guardado. Pide el cambio a Claude para que vuelva a grabar esas partes.');
        pintar();
      } catch (e) { avisar(e.message); b.disabled = false; }
    },
  };
  mando.onclick = (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.hacer) {
      if (hayBorrador() && !['guardar', 'descartar', 'ampliar'].includes(b.dataset.hacer)) { avisar('Guarda o descarta antes los cambios del texto.'); return; }
      HACER[b.dataset.hacer](b);
    } else if (b.dataset.red) { abierto.red = b.dataset.red; if (!hayBorrador()) pintar(); else avisar('Guarda o descarta antes los cambios del texto.'); } else if (b.dataset.copiar) {
      const red = $('[data-red][aria-pressed=true]', mando)?.dataset.red || datos.textos[0].red;
      const parte = datos.textos.find((t) => t.red === red).partes[Number(b.dataset.copiar)];
      copiar(parte.texto, `${parte.tipo} copiado.`);
    } else if (b.dataset.voz) {
      const mismo = b === botonVoz;
      callar();
      if (mismo) return;
      document.querySelectorAll('video').forEach((m) => m.pause());
      botonVoz = b; b.setAttribute('aria-pressed', 'true'); b.textContent = 'Parar';
      voz.src = b.dataset.voz;
      voz.play().catch(() => { if (botonVoz === b) { callar(); avisar('No se pudo reproducir esa parte.'); } });
    }
  };
  mando.oninput = (e) => { if (e.target.id === 'nota') abierto.nota = e.target.value; };
  mando.onchange = (e) => { if (e.target.id === 'fecha' && e.target.value) administrar({ fecha: e.target.value }, `Programado para el ${diaCorto(e.target.value)}.`); };
}
