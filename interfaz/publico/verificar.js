// Verificar: comprobar qué video es cada reel de Facebook, y ordenar los proyectos (secciones, cola y papelera).
import { $, avisar, diaCorto, fechaCorta, html, num, pedir, peso, preguntar, reloj, sinAcentos } from './util.js';
import { eliminar } from './acciones.js';
import { SECCION, abrirMenu, botonMas, mover, pestanas } from './secciones.js';
import { capturasHtml, prepararCapturas, subiendo } from './capturas.js';

const CERCA_SEG = 12;
/** Lo que el dueño tenía abierto o elegido: sobrevive a los refrescos. */
const estado = { reel: null, desde: null, propuesta: undefined, saltados: new Set(), ver: 'pendientes', proyectos: 'por_publicar', elegidos: new Set(), pegadas: [], lista: false, midiendo: null };

const base = (id) => id.replace(/_(v\d+|original|definitivo|p\d+|en)$/i, '');
const refrescar = () => dispatchEvent(new Event('refrescar'));

/** Publicados sin ninguna captura, del más reciente al más antiguo. No hace falta que su reel esté en el reporte de Meta. */
const sinCapturas = (proyectos, cuantas) => proyectos.filter((p) => p.fase === 'publicado' && !cuantas[p.id]).sort((a, b) => (b.publicado || '').localeCompare(a.publicado || ''));

const cabecera = (seccion, pendientes, faltan) => html`<nav class="filtros pestanas" aria-label="Verificar">
  <a href="#/verificar" ${seccion === 'reels' ? html`aria-current="page"` : ''}>Reels de Facebook${pendientes > 0 && html` <span class="numero">${pendientes}</span>`}</a>
  <a href="#/verificar/capturas" ${seccion === 'capturas' ? html`aria-current="page"` : ''}>Faltan capturas${faltan > 0 && html` <span class="numero">${faltan}</span>`}</a>
  <a href="#/verificar/proyectos" ${seccion === 'proyectos' ? html`aria-current="page"` : ''}>Ordenar videos</a></nav>`;

export const dibujarVerificar = (vista, seccion, proyectos) => ({ proyectos: dibujarProyectos, capturas: dibujarCapturas }[seccion] || dibujarReels)(vista, proyectos);

/* ------------------------------------------------------------------ reels */

function comparacionDuracion(reel, p) {
  if (!p.duracionSeg || !reel.duracionSeg) return '';
  const d = Math.abs(p.duracionSeg - reel.duracionSeg);
  if (d <= 3) return 'Duran lo mismo';
  return d <= CERCA_SEG ? 'Duran casi lo mismo' : html`<b class="te-toca">Duran distinto</b>`;
}

const incrustado = (enlace) => `https://www.facebook.com/plugins/video.php?${new URLSearchParams({ href: enlace, show_text: 'false', width: '300', height: '533' })}`;

function ladoLocal(p, partes, versiones, fotogramas) {
  if (!p) return html`<div class="pantalla"><p class="sin-video">No encontré cuál es</p></div>`;
  const imagen = p.video ? html`<video controls preload="metadata" src="${p.video}" ${p.portada ? html`poster="${p.portada}"` : ''}></video>`
    : p.portada ? html`<img src="${p.portada}" alt="Imagen de ${p.titulo}">` : html`<p class="sin-video">Ya no está en esta PC</p>`;
  return html`<div class="pantalla">${imagen}</div>
    <h3><a href="#/video/${encodeURIComponent(p.id)}">${p.titulo}</a></h3><p class="tenue">${p.duracionSeg > 0 && reloj(p.duracionSeg)}</p>
    ${versiones > 0 && html`<button type="button" class="enlazado" data-hacer="otro">${versiones === 1 ? 'Hay otra versión' : `Hay ${versiones} versiones más`}</button>`}
    ${!p.video && fotogramas.length > 0 && html`<div class="fotogramas">${fotogramas.map((f) => html`<a href="${f}" target="_blank"><img src="${f}" alt="Otro momento de ${p.titulo}" loading="lazy"></a>`)}</div>`}
    ${partes.length > 0 && html`<details class="dice" ${p.video ? '' : html`open`}><summary>Lo que dice</summary><p>${partes.join(' ')}</p></details>`}`;
}

/** Elegir con imágenes: primero las otras versiones, luego los que duran parecido. Devuelve el id, null si no lo tiene o undefined si cancela. */
function elegirVideo(reel, proyectos, actual) {
  const d = $('#dialogo');
  const lejos = (x) => (x.duracionSeg ? Math.abs(x.duracionSeg - reel.duracionSeg) : Infinity);
  const version = (x) => (actual && base(x.id) === base(actual.id) ? 0 : 1);
  const lista = proyectos.filter((x) => x.id !== actual?.id).sort((a, b) => version(a) - version(b) || (lejos(a) === lejos(b) ? 0 : lejos(a) - lejos(b)));
  d.classList.add('elegir');
  d.innerHTML = html`<form method="dialog"><h2>¿Qué video es?</h2><p class="tenue">${reel.nombre} · ${reloj(reel.duracionSeg)}</p>
    <input type="search" class="campo" placeholder="Buscar" aria-label="Buscar un video" autocomplete="off" autofocus>
    <div class="opciones">${lista.map((x) => html`<button value="${x.id}"><span class="portada">${x.portada ? html`<img src="${x.portada}" alt="" loading="lazy">` : ''}</span><b>${x.titulo}</b><small>${x.duracionSeg > 0 && reloj(x.duracionSeg)}</small></button>`)}<p class="vacio" hidden>Ninguno se llama así.</p></div>
    <div class="botones"><button class="boton" value="ninguno:">No lo tengo</button><button class="boton llano" value="">Cancelar</button></div></form>`;
  const buscador = $('input', d);
  buscador.oninput = () => {
    const palabras = sinAcentos(buscador.value).split(/[^a-z0-9]+/).filter(Boolean);
    let hay = 0;
    lista.forEach((x, i) => { const texto = ` ${sinAcentos(`${x.titulo} ${x.inicio || ''}`).replace(/[^a-z0-9]+/g, ' ')}`; const si = palabras.every((t) => texto.includes(` ${t}`)); d.querySelectorAll('.opciones button')[i].hidden = !si; hay += si; });
    $('.vacio', d).hidden = hay > 0;
  };
  d.onkeydown = (e) => { if (e.key === 'Enter' && e.target === buscador) e.preventDefault(); }; // Intro no debe elegir el primero sin querer
  d.returnValue = '';
  d.showModal();
  return new Promise((bien) => {
    d.addEventListener('close', () => { d.classList.remove('elegir'); bien(d.returnValue === '' ? undefined : d.returnValue === 'ninguno:' ? null : d.returnValue); }, { once: true });
  });
}

async function dibujarReels(vista, proyectos) {
  const lugar = location.hash;
  const { reels, reporte, capturas: { cuantas = {} } } = await pedir('rendimiento');
  const faltan = sinCapturas(proyectos, cuantas).length;
  const porId = new Map(proyectos.map((p) => [p.id, p]));
  const lista = [...reels].sort((a, b) => b.fecha.localeCompare(a.fecha));
  const pendientes = lista.filter((r) => !r.manual);
  const hechos = lista.length - pendientes.length;

  // El reel abierto: el que eligió el dueño o el primero sin verificar que no haya dejado para después.
  let reel = lista.find((r) => r.clave === estado.reel);
  if (!reel) {
    estado.propuesta = undefined;
    // Se sigue desde el último que se vio: así «Anterior» lleva al que se acaba de confirmar.
    const i = lista.findIndex((r) => r.clave === estado.desde) + 1;
    const enOrden = [...lista.slice(i), ...lista.slice(0, i)].filter((r) => !r.manual);
    reel = enOrden.find((r) => !estado.saltados.has(r.clave));
    if (!reel) { estado.saltados.clear(); [reel] = enOrden; }
  }
  const lugarReel = reel ? lista.indexOf(reel) : lista.findIndex((r) => r.clave === estado.desde) + 1 || lista.length;
  const p = reel && porId.get(estado.propuesta ?? reel.proyecto);
  const detalle = p && await pedir(`proyecto/${encodeURIComponent(p.id)}`).catch(() => null);
  if (location.hash !== lugar) return; // el dueño ya está en otra pantalla
  if (!lista.length) {
    vista.innerHTML = html`${cabecera('reels', 0, faltan)}<p class="vacio">Descarga de Meta el reporte «Resumen» de tus reels y guárdalo en la carpeta «Reportes de rendimiento».</p>`;
    return;
  }

  const partes = (detalle?.guion?.beats || []).map((b) => b.texto);
  const versiones = p ? proyectos.filter((x) => x.id !== p.id && base(x.id) === base(p.id)).length : 0;
  const repetido = p && lista.find((r) => r.clave !== reel.clave && r.proyecto === p.id);
  const cerrado = reel?.manual && estado.propuesta === undefined; // ya verificado y sin cambios a medias
  const enlazadoA = (r) => (r.eliminado ? 'Su video está eliminado' : porId.get(r.proyecto)?.titulo || (r.manual ? 'No lo tienes' : 'Sin encontrar'));
  const pregunta = !reel ? 'Todo verificado' : cerrado ? (p ? 'Ya lo verificaste' : enlazadoA(reel)) : p ? '¿Es el mismo video?' : '¿Qué video es?';
  const pistas = p ? [comparacionDuracion(reel, p), repetido && html`<b class="te-toca">Ya está en otro reel: «${repetido.nombre}»</b>`].filter(Boolean) : [];
  const boton = (hacer, texto, clase = '') => html`<button type="button" class="boton ${clase}" data-hacer="${hacer}">${texto}</button>`;

  vista.innerHTML = html`${cabecera('reels', pendientes.length, faltan)}
    <div class="pregunta"><h1>${pregunta}</h1><div class="botones pasar">${[['anterior', '← Anterior', lugarReel > 0], ['siguiente', 'Siguiente →', lugarReel < lista.length - 1]].map(([k, t, hay]) => html`<button type="button" class="boton" data-hacer="${k}" ${hay ? '' : html`disabled`}>${t}</button>`)}</div><p class="progreso"><progress max="${lista.length}" value="${hechos}" aria-label="Reels verificados"></progress><span class="numero">${hechos} de ${lista.length} verificados</span></p></div>
    ${reel && html`<section class="comparar" aria-label="Comparar"><div class="dos">
        <article><h2>Facebook</h2><div class="pantalla"><p class="sin-video">Si no carga, ábrelo en Facebook</p>${reel.enlace && html`<iframe src="${incrustado(reel.enlace)}" title="Reel en Facebook" loading="lazy" allow="encrypted-media; picture-in-picture" allowfullscreen></iframe>`}</div>
          <h3>${reel.nombre}</h3><p class="tenue">${reloj(reel.duracionSeg)} · ${diaCorto(reel.fecha)}</p>${reel.enlace && html`<a class="tenue" href="${reel.enlace}" target="_blank" rel="noopener">Abrir en Facebook</a>`}</article>
        <article><h2>Tu video</h2>${ladoLocal(p, partes, versiones, detalle?.fotogramas || [])}</article></div>
      <div class="decidir">${pistas.length > 0 && html`<p>${pistas.map((x) => html`<span>${x}</span>`)}</p>`}
        <div class="botones">${cerrado ? html`${pendientes.length > 0 && boton('saltar', 'Ir al pendiente', 'principal')}${boton('revisar', 'Cambiar')}`
    : html`${p ? html`${boton('si', 'Sí, es el mismo', 'principal')}${boton('otro', 'No, es otro')}` : html`${boton('otro', 'Elegir video', 'principal')}${boton('ninguno', 'No lo tengo')}`}${pendientes.length > 1 && boton('saltar', 'Saltar', 'llano')}`}</div></div></section>
      ${detalle && capturasHtml(detalle.capturas, { soloAgregar: true })}`}
    <details class="todos-reels" ${estado.lista || !reel ? html`open` : ''}><summary>Todos los reels</summary>
      <div class="filtros" role="group" aria-label="Qué reels ver">${[['pendientes', 'Por verificar', pendientes.length], ['hechos', 'Verificados', hechos]].map(([k, t, n]) => html`<button type="button" data-ver="${k}" aria-pressed="${estado.ver === k}">${t} <span class="numero">${n}</span></button>`)}</div>
      <ul class="lista-reels">${lista.filter((r) => (estado.ver === 'hechos') === r.manual).map((r) => html`<li><button type="button" data-reel="${r.clave}" ${r === reel ? html`aria-current="true"` : ''}><b>${r.nombre}</b><span>${enlazadoA(r)}</span><small>${fechaCorta(r.fecha)}${cuantas[r.proyecto] > 0 && ` · ${cuantas[r.proyecto] === 1 ? 'una captura' : `${cuantas[r.proyecto]} capturas`}`}</small></button></li>`)}</ul>
      ${reporte > 0 && html`<p class="tenue">Reporte de Meta del ${fechaCorta(reporte)}.</p>`}</details>`;
  const plegable = $('.todos-reels', vista);
  plegable.ontoggle = () => { if (reel) estado.lista = plegable.open; };

  prepararCapturas(vista, detalle, p && `proyecto/${encodeURIComponent(p.id)}`, { soloAgregar: true, alAgregar: (nombre) => estado.pegadas.push({ reel: reel.clave, proyecto: p.id, nombre }) });

  /** Las capturas pegadas con este reel siguen al proyecto que se confirme; sin proyecto, se quitan. */
  const llevarCapturas = async (destino) => {
    const mias = estado.pegadas.filter((c) => c.reel === reel.clave);
    estado.pegadas = estado.pegadas.filter((c) => c.reel !== reel.clave);
    const movidas = mias.filter((c) => c.proyecto === destino);
    for (const c of mias) {
      if (c.proyecto === destino) continue;
      const de = `proyecto/${encodeURIComponent(c.proyecto)}`;
      if (destino) movidas.push({ ...c, proyecto: destino });
      try { await (destino ? pedir(`${de}/mover-captura`, { nombre: c.nombre, destino }) : pedir(`${de}/quitar-captura`, { nombre: c.nombre })); } catch (e) { if (e.codigo !== 404) throw e; } // 404: el dueño ya la había quitado
    }
    return movidas;
  };
  const abrir = async (cambios, arriba = true) => { Object.assign(estado, cambios); await dibujarReels(vista, proyectos); if (arriba) scrollTo(0, 0); };
  const guardar = async (cambio, aviso) => {
    if (subiendo()) { avisar('Espera un momento: se está guardando una captura.'); return; }
    try {
      await pedir('rendimiento/enlazar', { clave: reel.clave, ...cambio });
      const movidas = cambio.olvidar ? [] : await llevarCapturas(cambio.proyecto);
      const { clave } = reel;
      // Al deshacer vuelve a quedar en pantalla con el video que se había elegido y sus capturas pegadas.
      const deshacer = async () => {
        try { await pedir('rendimiento/enlazar', { clave, olvidar: true }); } catch (e) { avisar(e.message); return; }
        estado.pegadas.push(...movidas);
        Object.assign(estado, { reel: clave, propuesta: cambio.proyecto || undefined });
        if (location.hash !== lugar) location.hash = lugar;
        refrescar();
        scrollTo(0, 0);
      };
      Object.assign(estado, { desde: clave, reel: cambio.olvidar ? clave : null, propuesta: undefined });
      if (aviso) avisar(aviso, { texto: 'Deshacer', hacer: deshacer });
      refrescar();
      scrollTo(0, 0);
    } catch (e) { avisar(e.message); }
  };
  /** Recorre todos los reels, verificados o no, y deja el foco en el botón para seguir pasando. */
  const pasar = async (boton, paso) => {
    await abrir({ reel: lista[lugarReel + paso].clave, propuesta: undefined });
    $(`[data-hacer=${boton}]`, vista)?.focus({ preventScroll: true });
  };
  const HACER = {
    si: () => guardar({ proyecto: p.id }, 'Verificado.'),
    async ninguno() {
      const n = estado.pegadas.filter((c) => c.reel === reel.clave).length;
      if (n && !await preguntar({ titulo: '¿Seguro que no lo tienes?', texto: `${n === 1 ? 'La captura que pegaste se quitará' : `Las ${n} capturas que pegaste se quitarán`}, porque no hay un video donde guardarlas.`, si: 'No lo tengo' })) return;
      guardar({ proyecto: null }, 'Anotado: no lo tienes.');
    },
    revisar: () => guardar({ olvidar: true }),
    saltar() { estado.saltados.add(reel.clave); abrir({ desde: reel.clave, reel: null, propuesta: undefined }); },
    anterior: () => pasar('anterior', -1),
    siguiente: () => pasar('siguiente', 1),
    async otro() {
      const id = await elegirVideo(reel, proyectos, p);
      if (id === null) HACER.ninguno();
      else if (id) abrir({ reel: reel.clave, propuesta: id });
    },
  };
  vista.onclick = (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.hacer) HACER[b.dataset.hacer]();
    else if (b.dataset.captura) return; // las atiende capturas.js
    else if (b.dataset.ver) abrir({ ver: b.dataset.ver }, false);
    else if (b.dataset.reel) abrir({ reel: b.dataset.reel, propuesta: undefined });
  };
}

/* ------------------------------------------------------------------ capturas */

async function dibujarCapturas(vista, proyectos) {
  const lugar = location.hash;
  const { reels, capturas: { cuantas = {} } } = await pedir('rendimiento');
  const faltan = sinCapturas(proyectos, cuantas);
  // El video abierto se queda en pantalla aunque ya tenga una captura: suelen subirse varias seguidas.
  const p = proyectos.find((x) => x.id === estado.midiendo && x.fase === 'publicado') || faltan[0];
  const detalle = p && await pedir(`proyecto/${encodeURIComponent(p.id)}`);
  if (location.hash !== lugar) return;
  estado.midiendo = p?.id || null;
  const otros = faltan.filter((x) => x !== p);
  const dia = (x) => (x.publicado ? `Publicado el ${diaCorto(x.publicado)}` : 'Publicado');
  vista.innerHTML = html`${cabecera('capturas', reels.filter((r) => !r.manual).length, faltan.length)}
    ${p ? html`<div class="pregunta"><h1>${p.titulo}</h1>${otros.length > 0 && html`<div class="botones"><button type="button" class="boton" data-medir="${(faltan[faltan.indexOf(p) + 1] || otros[0]).id}">Siguiente →</button></div>`}<p class="tenue">${dia(p)}</p></div>
      ${capturasHtml(detalle.capturas)}` : html`<p class="vacio">Todos los publicados tienen capturas.</p>`}
    ${otros.length > 0 && html`<section class="bloque"><h2>También les faltan</h2><ul class="lista-reels">${otros.map((x) => html`<li><button type="button" data-medir="${x.id}"><b>${x.titulo}</b><span>${dia(x)}</span></button></li>`)}</ul></section>`}`;
  prepararCapturas(vista, detalle, p && `proyecto/${encodeURIComponent(p.id)}`);
  vista.onclick = async (e) => {
    const b = e.target.closest('[data-medir]');
    if (!b) return;
    if (subiendo()) { avisar('Espera un momento: se está guardando una captura.'); return; }
    estado.midiendo = b.dataset.medir;
    await dibujarCapturas(vista, proyectos);
    scrollTo(0, 0);
  };
}

/* ------------------------------------------------------------------ proyectos */

async function dibujarProyectos(vista, proyectos) {
  const lugar = location.hash;
  const [{ papelera, espacio }, { reels, capturas: { cuantas = {} } }] = await Promise.all([pedir('papelera'), pedir('rendimiento')]);
  if (location.hash !== lugar) return;
  const enPapelera = estado.proyectos === 'papelera';
  const claveDe = (v) => v.clave || v.id;
  const bytesDe = (v) => v.bytes ?? espacio[v.id] ?? 0;
  const suma = (l) => l.reduce((t, v) => t + bytesDe(v), 0);
  // Por nombre interno: así las versiones de un mismo video quedan juntas.
  const visibles = enPapelera ? papelera : proyectos.filter((p) => p.fase === estado.proyectos).sort((a, b) => base(a.id).localeCompare(base(b.id)) || a.id.localeCompare(b.id));
  const claves = new Set(visibles.map(claveDe));
  for (const c of estado.elegidos) if (!claves.has(c)) estado.elegidos.delete(c);
  const verificados = new Set(reels.filter((r) => r.manual).map((r) => r.proyecto));
  const nota = (p) => {
    if (enPapelera) return `Eliminado el ${fechaCorta(p.eliminado)}`;
    if (p.fase === 'archivado') return '';
    if (p.fase === 'prueba') return p.video ? 'Tiene video' : 'Aún sin video';
    if (p.fase !== 'publicado') return SECCION[p.fase];
    return p.reel ? `${num(p.reel.visualizaciones)} vistas${verificados.has(p.id) ? '' : ' · por verificar'}` : 'Sin datos de Facebook';
  };

  vista.innerHTML = html`${cabecera('proyectos', reels.filter((r) => !r.manual).length, sinCapturas(proyectos, cuantas).length)}<h1 class="oculto">Ordenar videos</h1>
    ${pestanas(proyectos, estado.proyectos, { sin: ['idea'], extra: { papelera: ['Papelera', papelera.length] } })}
    <div class="barra-lista"><h2>${enPapelera ? 'Papelera' : SECCION[estado.proyectos]}</h2>
      ${visibles.length > 0 && html`<label class="todos"><input type="checkbox" id="todos"> Elegir todos</label>`}</div>
    ${visibles.length ? html`<ul class="proyectos">${visibles.map((v) => html`<li ${enPapelera ? '' : html`data-tarjeta="${v.id}"`}><label><input type="checkbox" value="${claveDe(v)}" ${estado.elegidos.has(claveDe(v)) ? html`checked` : ''}><span class="oculto">Elegir ${v.titulo}</span></label>
        <div class="portada">${v.portada && html`<img src="${v.portada}" alt="" loading="lazy">`}</div>
        <div><h3>${enPapelera ? v.titulo : html`<a href="#/video/${encodeURIComponent(v.id)}">${v.titulo}</a>`}</h3>${v.inicio && html`<p class="inicio">${v.inicio}</p>`}${nota(v) && html`<p class="tenue">${nota(v)}</p>`}</div>
        <p class="numero medida">${v.duracionSeg > 0 && html`${reloj(v.duracionSeg)}<br>`}${peso(bytesDe(v))}</p>${!enPapelera && botonMas(v)}</li>`)}</ul>` : html`<p class="vacio">${enPapelera ? 'La papelera está vacía.' : 'Aquí no hay videos.'}</p>`}
    <div class="guardar" id="elegidos" hidden><span></span>${enPapelera ? html`<button type="button" class="boton" data-lote="recuperar">Recuperar</button><button type="button" class="boton" data-lote="borrar">Borrar para siempre</button>`
      : html`${!['prueba', 'publicado'].includes(estado.proyectos) && html`<button type="button" class="boton" data-lote="publicados">Marcar como publicados</button>`}<button type="button" class="boton" data-lote="mover" aria-haspopup="menu">Mover a…</button><button type="button" class="boton" data-lote="eliminar">Eliminar</button>`}</div>`;

  const elegidos = () => visibles.filter((v) => estado.elegidos.has(claveDe(v)));
  const contar = () => {
    const l = elegidos();
    $('#elegidos', vista).hidden = !l.length;
    $('#elegidos span', vista).textContent = `${l.length === 1 ? 'Un video elegido' : `${l.length} videos elegidos`} · ${peso(suma(l))}`;
    const todos = $('#todos', vista);
    if (todos) { todos.checked = l.length === visibles.length; todos.indeterminate = l.length > 0 && l.length < visibles.length; }
  };
  contar();
  vista.onchange = (e) => {
    const marcar = (casilla, si) => { casilla.checked = si; if (si) estado.elegidos.add(casilla.value); else estado.elegidos.delete(casilla.value); };
    if (e.target.id === 'todos') vista.querySelectorAll('.proyectos input').forEach((c) => marcar(c, e.target.checked));
    else if (e.target.matches('.proyectos input')) marcar(e.target, e.target.checked);
    contar();
  };

  const enPapel = async (accion, cuerpos, aviso) => {
    try { for (const c of cuerpos) await pedir(`papelera/${accion}`, c); avisar(aviso); } catch (e) { avisar(e.message); }
    estado.elegidos.clear();
    refrescar();
  };
  const LOTE = {
    publicados: (l) => mover(l, 'publicado'),
    mover(l, boton) { const r = boton.getBoundingClientRect(); abrirMenu(l, { x: r.left, sobre: r.top }, boton); },
    eliminar: (l) => eliminar(l, suma(l)),
    recuperar: (l) => enPapel('recuperar', l.map((v) => ({ clave: v.clave })), 'Recuperado.'),
    async borrar(l) {
      const si = await preguntar({ titulo: l.length === 1 ? '¿Borrar este video para siempre?' : `¿Borrar ${l.length} videos para siempre?`, texto: `Se liberan ${peso(suma(l))}. Esto no se puede deshacer.`, si: 'Borrar para siempre', cuerpo: html`<ul class="nombres">${l.map((v) => html`<li>${v.titulo}</li>`)}</ul>` });
      if (si) enPapel('borrar', [{ claves: l.map((v) => v.clave) }], 'Borrado.');
    },
  };
  vista.onclick = (e) => {
    const b = e.target.closest('button');
    if (b?.dataset.ver) { estado.proyectos = b.dataset.ver; estado.elegidos.clear(); dibujarProyectos(vista, proyectos); } else if (b?.dataset.lote) LOTE[b.dataset.lote](elegidos(), b);
  };
}
