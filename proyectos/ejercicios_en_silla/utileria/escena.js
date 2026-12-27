// Un solo maniquí y un solo juego de rótulos para los seis beats; cada beat solo dice qué textos y qué cuenta lleva.
import { crearManiqui } from './cuerpo.js';
import { estado, suave } from './movimiento.js';

const VUELTA = 2 * Math.PI * 88;
let maniqui = null; let nodos = null;

export async function prepararEscena(contenedor) {
  await Promise.all([700, 800].map((g) => document.fonts.load(`${g} 40px 'Bricolage Grotesque'`)));
  maniqui = crearManiqui(contenedor);
  contenedor.insertAdjacentHTML('beforeend', `<div id="rotulos">
    <div id="titulo"><div id="nombre"></div><div id="musculo"></div></div>
    <div id="contador"><svg viewBox="0 0 196 196"><circle cx="98" cy="98" r="88" fill="#0b2027" fill-opacity=".72" stroke="#2b525b" stroke-width="12"/>
    <circle id="aro" cx="98" cy="98" r="88" fill="none" stroke="#ff5a36" stroke-width="12" stroke-linecap="round" stroke-dasharray="${VUELTA}" transform="rotate(-90 98 98)"/></svg>
    <div id="numero"></div><div id="unidad"></div></div>
    <div id="aviso"><div><b>PARA</b> SI HAY DOLOR,</div><div>MAREO O FALTA DE AIRE</div></div></div>`);
  nodos = Object.fromEntries(['titulo', 'nombre', 'musculo', 'contador', 'aro', 'numero', 'unidad', 'aviso'].map((id) => [id, document.getElementById(id)]));
}

/**
 * repeticiones: [[empieza, termina], ...] en segundos globales; sin ellas no hay contador.
 * aviso: [entra, sale] en segundos globales.
 */
export function crearBeat({ id, inicio, duracion, titulo, zona = '', ancho = false, repeticiones = [], aviso = null }) {
  return {
    id, duracion,
    actualizar(_ctx, tLocal) {
      const t = inicio + tLocal; const n = nodos;
      maniqui.dibujar(estado(t));
      n.nombre.innerHTML = titulo; n.musculo.textContent = zona; n.titulo.classList.toggle('ancho', ancho);
      const i = repeticiones.findLastIndex(([a]) => t >= a - 1e-4 || a - inicio < 0.3); n.contador.style.visibility = i < 0 ? 'hidden' : 'visible';
      if (i >= 0) {
        const [a, b] = repeticiones[i]; const avance = (i + Math.max(0, Math.min(1, (t - a) / (b - a)))) / repeticiones.length;
        n.numero.textContent = String(i + 1); n.unidad.textContent = `DE ${repeticiones.length}`; n.aro.setAttribute('stroke-dashoffset', String(VUELTA * (1 - avance)));
      }
      n.aviso.style.opacity = aviso && t < aviso[1] ? String(suave((t - aviso[0]) / 0.2)) : '0';
    },
  };
}
