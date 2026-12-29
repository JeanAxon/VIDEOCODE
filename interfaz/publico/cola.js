// La cola: la única lista de lo que toca hacer, en orden. Es la misma que leen y cambian los agentes (npm run cola).
import { $, avisar, diaCorto, html, pedir } from './util.js';
import { SECCION, botonMas } from './secciones.js';

const refrescar = () => dispatchEvent(new Event('refrescar'));
const pedirCola = async (accion, cuerpo) => { try { await pedir(`cola/${accion}`, cuerpo); return true; } catch (e) { avisar(e.message); return false; } finally { refrescar(); } };
const plural = (l, uno, varios) => (l.length === 1 ? uno : `${l.length} videos ${varios}`);

export async function ponerEnCola(videos) {
  if (await pedirCola('poner', { ids: videos.map((p) => p.id) })) avisar(plural(videos, 'Añadido a la cola.', 'añadidos a la cola.'), { texto: 'Deshacer', hacer: () => pedirCola('quitar', { ids: videos.map((p) => p.id) }) });
}

export async function quitarDeCola(videos) {
  // Al deshacer, cada uno vuelve a su puesto: del primero al último, para que los números sigan valiendo.
  const antes = [...videos].sort((a, b) => a.cola.puesto - b.cola.puesto);
  const deshacer = async () => { for (const p of antes) if (!await pedirCola('poner', { ids: [p.id], puesto: p.cola.puesto })) return; };
  if (await pedirCola('quitar', { ids: videos.map((p) => p.id) })) avisar(plural(videos, 'Fuera de la cola. El video sigue en su sección.', 'fuera de la cola.'), { texto: 'Deshacer', hacer: deshacer });
}

const estado = (p, primero) => {
  if (primero) return 'Ahora toca';
  return p.cola.espera ? 'Espera sitio: antes hay que medir los publicados' : '';
};

const renglon = (p, i, todos, primero) => html`<li data-tarjeta="${p.id}" draggable="true" class="${p === primero ? 'ahora' : ''}"><b class="numero">${p.cola.puesto}</b>
  <div class="portada">${p.portada && html`<img src="${p.portada}" alt="" loading="lazy" draggable="false">`}</div>
  <div>${estado(p, p === primero) && html`<p class="${p === primero ? 'te-toca' : 'tenue'}">${estado(p, p === primero)}</p>`}<h3><a href="#/video/${encodeURIComponent(p.id)}" draggable="false">${p.titulo}</a></h3><p>${p.cola.pide}${p.fecha && ` · ${diaCorto(p.fecha)}`} <span class="tenue">· ${SECCION[p.fase]}</span></p></div>
  <div class="botones"><button type="button" class="boton" data-puesto="${p.cola.puesto - 1}" aria-label="Adelantar: ${p.titulo}" ${i ? '' : html`disabled`}>↑</button><button type="button" class="boton" data-puesto="${p.cola.puesto + 1}" aria-label="Atrasar: ${p.titulo}" ${i < todos.length - 1 ? '' : html`disabled`}>↓</button><button type="button" class="boton" data-quitar aria-label="Quitar de la cola: ${p.titulo}" title="Quitar de la cola">✕</button>${botonMas(p)}</div></li>`;

export function dibujarCola(vista, { proyectos }) {
  const cola = proyectos.filter((p) => p.cola).sort((a, b) => a.cola.puesto - b.cola.puesto);
  const primero = cola.find((p) => !p.cola.espera);
  vista.innerHTML = html`<div class="barra-lista"><h1>La cola</h1></div>
    <p class="tenue explica">Lo que toca hacer, en orden. Arrastra un video o usa las flechas para cambiarlo de puesto. Los agentes siguen esta misma lista.</p>
    ${cola.length ? html`<ol class="cola">${cola.map((p, i) => renglon(p, i, cola, primero))}</ol>` : html`<p class="vacio">No hay nada pendiente. En «Videos», haz clic derecho sobre uno para añadirlo.</p>`}`;

  const de = (nodo) => cola.find((p) => p.id === nodo.closest('[data-tarjeta]')?.dataset.tarjeta);
  vista.onclick = async (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.puesto) {
      const { id } = de(b);
      const sube = Number(b.dataset.puesto) < de(b).cola.puesto;
      await pedirCola('poner', { ids: [id], puesto: Number(b.dataset.puesto) });
      // El foco sigue al video para poder pulsar otra vez.
      setTimeout(() => { const li = document.querySelector(`[data-tarjeta="${CSS.escape(id)}"]`); const f = li && [...li.querySelectorAll('[data-puesto]')]; (f?.[sube ? 0 : 1]?.disabled ? f[sube ? 1 : 0] : f?.[sube ? 0 : 1])?.focus(); }, 400);
    } else if (b.hasAttribute('data-quitar')) quitarDeCola([de(b)]);
  };

  const lista = $('.cola', vista);
  if (!lista) return;
  let llevo = null;
  const limpiar = () => lista.querySelectorAll('.antes, .despues, .llevo').forEach((x) => x.classList.remove('antes', 'despues', 'llevo'));
  const sitio = (e) => { const li = e.target.closest('li'); if (!li) return null; const c = li.getBoundingClientRect(); return { li, despues: e.clientY > c.top + c.height / 2 }; };
  lista.ondragstart = (e) => { llevo = de(e.target); e.target.classList.add('llevo'); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', llevo.id); };
  lista.ondragover = (e) => {
    if (!llevo) return;
    e.preventDefault();
    const s = sitio(e);
    lista.querySelectorAll('.antes, .despues').forEach((x) => x.classList.remove('antes', 'despues'));
    if (s) s.li.classList.add(s.despues ? 'despues' : 'antes');
  };
  lista.ondrop = (e) => {
    const s = sitio(e);
    if (!llevo || !s) return;
    e.preventDefault();
    let puesto = de(s.li).cola.puesto + (s.despues ? 1 : 0);
    if (puesto > llevo.cola.puesto) puesto--; // al salir de su sitio, los de detrás suben uno
    if (puesto !== llevo.cola.puesto) pedirCola('poner', { ids: [llevo.id], puesto });
  };
  lista.ondragend = () => { llevo = null; limpiar(); };
}
