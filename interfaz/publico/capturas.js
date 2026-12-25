// Capturas de rendimiento de un video: añadirlas con el botón, arrastrándolas o pegándolas, verlas y quitarlas.
import { $, abrirVisor, avisar, copiar, diaCorto, html, num, pedir, preguntar } from './util.js';
import { mensajeCapturas } from './mensajes.js';

const TIPOS = ['image/png', 'image/jpeg', 'image/webp'];
let recibir = null; // qué hacer con las imágenes que lleguen a la página abierta
let vigente = null; // datos del bloque que está en pantalla
let enCurso = 0;
/** Hay capturas guardándose ahora mismo. */
export const subiendo = () => enCurso > 0;

export const pedirLectura = () => copiar(mensajeCapturas(), 'Mensaje copiado. Pégalo en una sesión nueva de Claude.');

const resumen = (l) => [l.vistas !== null && `${num(l.vistas)} vistas`, l.retencion !== null && `se ve el ${Math.round(l.retencion)} % de media`, l.caida !== null && `donde más gente se va es en el segundo ${Math.round(l.caida)}`].filter(Boolean).join(', ');

/** Con `soloAgregar` no se ofrece pedir la lectura: se usa al verificar, donde se añaden las de muchos videos seguidos. */
export function capturasHtml({ lista, lectura }, { soloAgregar = false } = {}) {
  const sinLeer = lista.filter((c) => !c.leida).length;
  return html`<section class="bloque" id="capturas"><h2>Capturas de rendimiento</h2>
    ${lectura && resumen(lectura) && html`<p>Última lectura, ${diaCorto(lectura.dia)}: ${resumen(lectura)}.</p>`}
    ${lista.length > 0 && html`<div class="capturas">${lista.map((c, i) => html`<figure><button type="button" data-captura="ver" data-i="${i}"><img src="${c.url}" loading="lazy" alt="Captura del ${diaCorto(c.dia)}"></button>
      <figcaption><span>${diaCorto(c.dia)}<br>${c.leida ? 'Leída' : 'Sin leer'}</span><button type="button" class="enlazado" data-captura="quitar" data-i="${i}" aria-label="Quitar la captura ${i + 1}">Quitar</button></figcaption></figure>`)}</div>`}
    <div class="soltar"><button type="button" class="boton" data-captura="pegar">Pegar captura</button><button type="button" class="boton" data-captura="elegir">Elegir archivos</button><input type="file" accept="${TIPOS.join()}" multiple hidden><p class="tenue">${soloAgregar ? 'O pégalas con Ctrl + V' : 'También puedes usar Ctrl + V o arrastrarlas aquí. La más útil es la curva de retención.'}</p></div>
    ${sinLeer > 0 && !soloAgregar && html`<div class="botones"><button type="button" class="boton principal" data-captura="leer">Pedir a Claude que las lea</button></div><p class="tenue">Se copia un mensaje. Claude lee de una vez las capturas nuevas de todos tus videos.</p>`}</section>`;
}

/** Da vida al bloque. Solo se redibuja él, para no perder lo que se esté escribiendo en la página. */
export function prepararCapturas(mando, datos, direccion, { alAgregar = () => {}, ...opciones } = {}) {
  recibir = null;
  vigente = datos;
  if (!$('#capturas', mando)) return;
  const repintar = (capturas) => {
    datos.capturas = capturas;
    if (vigente !== datos) return; // ya se está viendo otro video
    const bloque = $('#capturas', mando);
    if (bloque) { bloque.outerHTML = capturasHtml(capturas, opciones); conectar(); }
  };
  const subir = async (archivos) => {
    const validas = archivos.filter((a) => TIPOS.includes(a.type));
    const rechazadas = archivos.length - validas.length;
    let nuevas = 0, repetidas = 0;
    const fallos = new Set(rechazadas ? ['Solo se pueden añadir imágenes PNG, JPG o WebP.'] : []);
    const boton = $('[data-captura=pegar]', mando);
    if (validas.length && boton) { boton.disabled = true; boton.textContent = 'Guardando…'; }
    enCurso += 1;
    let ultimas = datos.capturas;
    for (const a of validas) {
      const dia = new Date(a.lastModified || Date.now()).toLocaleDateString('sv');
      try {
        const r = await pedir(`${direccion}/capturas?${new URLSearchParams({ nombre: a.name, dia })}`, a);
        ultimas = r.capturas;
        if (r.nueva) { nuevas += 1; alAgregar(r.archivo); } else repetidas += 1;
      } catch (e) { fallos.add(e.message); }
    }
    enCurso -= 1;
    repintar(ultimas);
    if (nuevas) avisar(nuevas === 1 ? 'Captura guardada.' : `${nuevas} capturas guardadas.`);
    if (repetidas) avisar(repetidas === 1 ? 'Una captura ya estaba.' : `${repetidas} capturas ya estaban.`);
    fallos.forEach(avisar);
  };
  /** El botón hace falta porque Ctrl + V no llega a la página si el último clic fue dentro del reel de Facebook. */
  const pegar = async () => {
    let elementos;
    try { elementos = await navigator.clipboard.read(); } catch { avisar('El navegador no dejó leer lo copiado. Usa Ctrl + V.'); return; }
    const imagenes = [];
    for (const el of elementos) { const tipo = el.types.find((t) => TIPOS.includes(t)); if (tipo) imagenes.push(new File([await el.getType(tipo)], 'pegada', { type: tipo })); }
    if (imagenes.length) subir(imagenes); else avisar('No hay ninguna imagen copiada.');
  };
  function conectar() {
    const bloque = $('#capturas', mando);
    const selector = $('input[type=file]', bloque);
    selector.onchange = () => { if (selector.files.length) subir([...selector.files]); };
    bloque.onclick = async (e) => {
      const b = e.target.closest('[data-captura]');
      if (!b) return;
      const { lista } = datos.capturas;
      const i = Number(b.dataset.i);
      if (b.dataset.captura === 'elegir') selector.click();
      else if (b.dataset.captura === 'pegar') pegar();
      else if (b.dataset.captura === 'leer') pedirLectura();
      else if (b.dataset.captura === 'ver') abrirVisor(lista.map((c) => ({ nombre: `Captura del ${diaCorto(c.dia)}`, url: c.url })), i);
      else if (await preguntar({ titulo: '¿Quitar esta captura?', texto: lista[i].leida ? 'Claude ya la leyó: sus datos se conservan.' : 'Claude no la tendrá en cuenta.', si: 'Quitar' })) {
        try { repintar((await pedir(`${direccion}/quitar-captura`, { nombre: lista[i].nombre })).capturas); avisar('Captura quitada.'); } catch (err) { avisar(err.message); }
      }
    };
  }
  conectar();
  recibir = subir;
}

const activa = () => (recibir && $('#capturas') && !$('dialog[open]') ? $('#capturas') : null);
const conArchivos = (e) => e.dataTransfer?.types.includes('Files');
document.addEventListener('dragover', (e) => { if (conArchivos(e) && activa()) { e.preventDefault(); activa().classList.add('encima'); } });
document.addEventListener('dragleave', (e) => { if (!e.relatedTarget) $('#capturas')?.classList.remove('encima'); });
document.addEventListener('drop', (e) => {
  if (!conArchivos(e) || !activa()) return;
  e.preventDefault();
  activa().classList.remove('encima');
  recibir([...e.dataTransfer.files]);
});
document.addEventListener('paste', (e) => {
  const imagenes = [...(e.clipboardData?.files || [])];
  if (imagenes.length && activa()) { e.preventDefault(); recibir(imagenes); }
});
