// Rendimiento: qué reels funcionaron, cuánto dejaron y a qué proyecto pertenece cada uno.
import { pedirLectura } from './capturas.js';
import { $, avisar, dolares, fechaCorta, html, num, pedir, preguntar } from './util.js';

const retencion = (r) => (r.duracionSeg && r.segPromedio ? Math.min(100, (r.segPromedio / r.duracionSeg) * 100) : 0);
const COLUMNAS = [
  ['nombre', 'Reel', (r) => r.nombre], ['visualizaciones', 'Vistas', (r) => r.visualizaciones], ['retencion', 'Parte que se ve', retencion],
  ['compartidos', 'Compartidos', (r) => r.compartidos],
  ['dinero', 'Ingresos', (r) => r.dinero], ['proyecto', 'Video', (r) => r.proyecto || ''],
];
const orden = { por: 'visualizaciones', baja: true };

export async function dibujarRendimiento(vista, proyectos) {
  const { reels, archivos, capturas } = await pedir('rendimiento');
  if (!reels.length) {
    vista.innerHTML = html`<h1>Rendimiento</h1><p class="vacio">Descarga de Meta el reporte «Resumen» de tus reels y guárdalo en la carpeta «Reportes de rendimiento».</p>`;
    return;
  }
  const suma = (f) => reels.reduce((t, r) => t + f(r), 0);
  const vistas = suma((r) => r.visualizaciones);
  const conTiempo = reels.filter((r) => r.duracionSeg && r.segPromedio);
  const vistasTiempo = conTiempo.reduce((t, r) => t + r.visualizaciones, 0);
  const media = vistasTiempo ? conTiempo.reduce((t, r) => t + retencion(r) * r.visualizaciones, 0) / vistasTiempo : 0;
  const mejor = reels.reduce((a, b) => (b.visualizaciones > a.visualizaciones ? b : a));
  const maximo = mejor.visualizaciones || 1;
  const gasto = proyectos.reduce((t, p) => t + p.usd, 0);
  const medidos = proyectos.filter((p) => p.usd > 0).length;
  const parte = Math.round((mejor.visualizaciones / (vistas || 1)) * 100);

  vista.innerHTML = html`<h1 style="max-width:26ch;margin-bottom:26px">${parte >= 15 ? `Un solo reel trajo el ${parte} % de las vistas` : `${reels.length} reels suman ${num(vistas)} vistas`}</h1>
    <dl class="cifras"><div><dt>Vistas en ${reels.length} reels</dt><dd>${num(vistas)}</dd></div><div><dt>Ingresos</dt><dd>${dolares(suma((r) => r.dinero))}</dd></div>
      <div><dt>Parte del video que se ve, de media</dt><dd>${Math.round(media)}<small> %</small></dd></div><div><dt>Veces compartido</dt><dd>${num(suma((r) => r.compartidos))}</dd></div>
      ${gasto > 0 && html`<div><dt>Costo de IA de ${medidos} ${medidos === 1 ? 'video' : 'videos'}</dt><dd>~${dolares(gasto)}</dd></div>`}</dl>
    <section class="bloque"><h2>Capturas</h2>${capturas.total > 0 ? html`<p>Hay ${capturas.total === 1 ? 'una captura' : `${capturas.total} capturas`} sin leer: ${capturas.videos.map((id, i) => html`${i > 0 && ', '}<a href="#/video/${encodeURIComponent(id)}">${proyectos.find((p) => p.id === id)?.titulo || id}</a>`)}.</p><div class="botones"><button type="button" class="boton" id="leer-capturas">Pedir a Claude que las lea</button></div>` : html`<p class="tenue">Para añadir capturas de Meta, abre un video publicado.</p>`}</section>
    <div class="tabla"><table class="reels"><thead><tr>${COLUMNAS.map(([k, t], i) => html`<th data-col="${k}" class="${k === 'visualizaciones' ? 'vistas' : i > 1 && i < 5 ? 'n' : ''}"><button type="button">${t}</button></th>`)}</tr></thead><tbody></tbody></table></div>
    <p class="tenue" style="margin-top:18px">Datos de ${archivos.length === 1 ? 'un reporte' : `${archivos.length} reportes`} de Meta. Cada reel se relaciona con su video por el título: si alguno está mal, haz clic en él para corregirlo.</p>`;

  if (capturas.total) $('#leer-capturas', vista).onclick = pedirLectura;
  const titulos = new Map(proyectos.map((p) => [p.id, p.titulo]));
  const cuerpo = $('tbody', vista);
  const pintar = () => {
    const [, , valor] = COLUMNAS.find(([k]) => k === orden.por);
    const lista = [...reels].sort((a, b) => { const [x, y] = [valor(a), valor(b)]; return (typeof x === 'string' ? y.localeCompare(x, 'es') : y - x) * (orden.baja ? 1 : -1); });
    cuerpo.innerHTML = html`${lista.map((r) => html`<tr><td><a href="${r.enlace}" target="_blank" rel="noopener">${r.nombre}</a><span class="fecha">${fechaCorta(r.fecha)}</span></td>
      <td class="vistas"><div><i style="width:${((r.visualizaciones / maximo) * 100).toFixed(1)}%"></i>${num(r.visualizaciones)}</div></td><td class="n">${retencion(r) ? `${Math.round(retencion(r))} %` : '–'}</td>
      <td class="n">${num(r.compartidos)}</td><td class="n">${r.dinero ? dolares(r.dinero) : '–'}</td>
      <td><button type="button" class="enlazado" data-clave="${r.clave}">${r.proyecto ? titulos.get(r.proyecto) : 'Elegir video'}</button></td></tr>`)}`;
    vista.querySelectorAll('th').forEach((th) => { if (th.dataset.col === orden.por) th.setAttribute('aria-sort', orden.baja ? 'descending' : 'ascending'); else th.removeAttribute('aria-sort'); $('button', th).textContent = COLUMNAS.find(([k]) => k === th.dataset.col)[1] + (th.dataset.col === orden.por ? (orden.baja ? ' ↓' : ' ↑') : ''); });
  };
  $('thead', vista).onclick = (e) => {
    const col = e.target.closest('th')?.dataset.col;
    if (!col) return;
    if (orden.por === col) orden.baja = !orden.baja; else Object.assign(orden, { por: col, baja: !['nombre', 'proyecto'].includes(col) });
    pintar();
  };
  cuerpo.onclick = async (e) => {
    const clave = e.target.closest('[data-clave]')?.dataset.clave;
    if (!clave) return;
    const reel = reels.find((r) => r.clave === clave);
    const elegido = await preguntar({ titulo: '¿De qué video es este reel?', texto: reel.nombre, si: 'Guardar', cuerpo: html`<label><span class="oculto">Video</span><select name="valor" class="campo"><option value="">Ninguno</option>${[...proyectos].sort((a, b) => a.titulo.localeCompare(b.titulo, 'es')).map((p) => html`<option value="${p.id}" ${p.id === reel.proyecto ? html`selected` : ''}>${p.titulo}</option>`)}</select></label>` });
    if (elegido === null || elegido === (reel.proyecto || '')) return;
    try { await pedir('rendimiento/enlazar', { clave, proyecto: elegido || null }); avisar('Corregido.'); dispatchEvent(new Event('refrescar')); } catch (err) { avisar(err.message); }
  };
  pintar();
}
