// Planos declarativos del Laboratorio 2D (@libreria/laboratorio2d/planos.js).
// Un beat de escenas.json (motor "laboratorio2d") elige una plantilla y llena DATOS.
// El motor resuelve encuadre, cámara, ritmo y subtítulos; el modelo nunca da coordenadas.
//
// Cada beat son 2 planos con corte seco (A → B). El corte cae en la palabra `corte` de los datos
// o, si no hay, al 42 % del beat (en el beat 1 a los 1,3 s para tener 2 cambios en 3 s).
// Dentro de cada plano entra algo nuevo como mucho cada ~1,5 s.
import { componerBeatPapel2D } from '../papel2d/compositor.js';
import { LAB, svgEl, lienzo, lim, ease, tiempoDe, acento } from './estilo.js';
import { crearFondoLab, FONDOS_LAB } from './fondos.js';
import { crearObjetoLab, OBJETOS_LAB } from './objetos.js';
import {
  crearEtiquetaLab,
  crearLlamadaLab,
  crearFichaLab,
  crearNumeroLab,
  crearMatrizLab,
  crearTrazoLab,
  crearComparacionLab,
  crearNubeLab,
  crearTitularLab,
} from './piezas.js';
import { crearSubtitulosLab } from './subtitulos.js';

import { PLANTILLAS_LAB, VERSION_ESCENAS_DIRECTOR } from './catalogo.js';
import { construirBeatsDirector, fotoDeEscenas } from './director.js';

export { PLANTILLAS_LAB };
export const VERSION_LAB = 'laboratorio2d/1';

/* ------------------------------------------------------------- utilidades */

function exigir(cond, msg) {
  if (!cond) throw new Error(`[laboratorio2d] ${msg}`);
}

function validarObjeto(obj, idBeat, campo = 'objeto') {
  exigir(obj && typeof obj === 'object', `${idBeat}: falta "${campo}" con { tipo }.`);
  exigir(OBJETOS_LAB.includes(obj.tipo), `${idBeat}: ${campo}.tipo "${obj.tipo}" inválido. Usa: ${OBJETOS_LAB.join(', ')}.`);
}

/**
 * Cámara de un plano: grupo SVG con escala/encuadre propios, deriva lenta y un "empujón"
 * breve en el golpe. `foco` es el punto (lienzo) que queda en `destino`.
 *
 * Ritmo garantizado: dentro de `ventana` [t0, t1] ningún tramo pasa de ~2,6 s sin un corte.
 * Los reencuadres de diseño (`reencuadres`) mandan; los huecos largos se rellenan con cortes
 * de relleno que alternan entre el encuadre vigente y uno multiplicado por `factorRelleno`.
 */
const MAX_SIN_CORTE = 2.6;
const PASO_RELLENO = 2.2;

function crearPlano(svg, {
  escala = 1,
  foco = [360, 520],
  destino = [360, 520],
  deriva = 0.07,
  golpe = null,
  dur = 6,
  reencuadre = null,
  reencuadres = [],
  ventana = null,
  factorRelleno = 1.25,
} = {}) {
  const g = svgEl('g', {}, svg);
  const lista = [reencuadre, ...reencuadres].filter(Boolean).sort((a, b) => a.t - b.t);
  if (ventana) {
    const [a, b] = ventana;
    const marcas = [a, ...lista.map((r) => r.t).filter((t) => t > a && t < b), b];
    for (let i = 0; i < marcas.length - 1; i += 1) {
      let t0 = marcas[i];
      const t1 = marcas[i + 1];
      while (t1 - t0 > MAX_SIN_CORTE) {
        t0 += Math.min(PASO_RELLENO, (t1 - t0) / 2);
        lista.push({ t: t0, relleno: true });
      }
    }
    lista.sort((x, y) => x.t - y.t);
  }
  /** Estado de cámara en t: encuadre de diseño vigente y si hay un relleno activo. */
  function estado(t) {
    let e = { factor: 1, foco, destino };
    let dentro = false;
    for (const r of lista) {
      if (t < r.t) break;
      if (r.relleno) dentro = !dentro;
      else {
        e = { factor: r.factor, foco: r.foco || foco, destino: r.destino || destino };
        dentro = false;
      }
    }
    return { ...e, dentro };
  }
  return {
    g,
    estado,
    poner(t, visible, tInicio = 0) {
      g.setAttribute('display', visible ? 'inline' : 'none');
      if (!visible) return;
      const u = Math.max(0, t - tInicio);
      // Deriva lineal hasta el final del beat: la cámara nunca se congela.
      let s = escala * (1 + deriva * lim(u / Math.max(1, dur)));
      const panY = -14 * lim(u / Math.max(1, dur));
      if (golpe !== null && t >= golpe) s *= 1 + 0.035 * Math.exp(-(t - golpe) * 7) * Math.sin(Math.min(1, (t - golpe) * 9) * Math.PI);
      const e = estado(t);
      s *= e.factor * (e.dentro ? factorRelleno : 1);
      // Si el relleno deshace el reencuadre (vuelve al plano general), vuelve también al encuadre base.
      const general = e.dentro && Math.abs(e.factor * factorRelleno - 1) < 0.02;
      const [fx, fy] = general ? foco : e.foco;
      const [dx, dy] = general ? destino : e.destino;
      g.setAttribute('transform', `translate(${dx} ${(dy + panY).toFixed(2)}) scale(${s.toFixed(4)}) translate(${-fx} ${-fy})`);
    },
  };
}

/** Grupo de objeto con su escala/posición base y entrada con peso. */
function colocarObjeto(padre, datosObj, { x = 360, y = 520, escala = 1, tEntra = 0, claro = false, sinSombra = false, escalaCamara = 1 } = {}) {
  const cont = svgEl('g', {}, padre);
  const obj = crearObjetoLab(cont, datosObj.tipo, { ...datosObj, claro, sinSombra });
  // Un rótulo que quedaría por debajo de 28 px reales es ilegible: se elimina (no se encoge).
  for (const el of Array.from(cont.querySelectorAll('text'))) {
    if (Number(el.getAttribute('font-size')) * escala * escalaCamara < 28) el.remove();
  }
  return {
    obj,
    actualizar(t, pAccion) {
      const p = lim((t - tEntra) / 0.5);
      const caida = (1 - ease.back(p)) * -60;
      // Solo los íconos de diagrama (sin sombra) flotan; lo que se apoya no se despega del suelo.
      const flot = sinSombra ? Math.sin(t * 1.1) * 3 : 0;
      cont.setAttribute('transform', `translate(${x} ${(y + caida + flot).toFixed(1)}) scale(${escala})`);
      cont.setAttribute('opacity', t >= tEntra ? ease.out(p).toFixed(3) : '0');
      obj.actualizar(pAccion, t);
    },
    /** Punto local del objeto → coordenadas del contenedor padre. */
    punto(nombre) {
      const pt = obj.puntos[nombre] || [0, 0];
      return [x + pt[0] * escala, y + pt[1] * escala];
    },
  };
}

/** Coordenadas de lienzo de un punto del plano (aplicando la cámara en reposo). */
function aLienzo(pt, { escala, foco, destino }) {
  return [destino[0] + (pt[0] - foco[0]) * escala, destino[1] + (pt[1] - foco[1]) * escala];
}

/** Posición de la etiqueta de una llamada: al lado contrario del punto, arriba del héroe. */
function lugarEtiqueta(pt, i) {
  // Banda superior libre (y 120–260): las etiquetas nunca tapan el objeto ni el subtítulo.
  return [60, 140 + i * 74];
}

/* ------------------------------------------------------------- plantillas */

function pObjeto(svg, d, T) {
  validarObjeto(d.objeto, T.id);
  const claro = T.claro;
  const camA = { escala: 1, foco: [360, 520], destino: [360, 520], dur: T.duracion, ventana: [0, T.corte] };
  const A = crearPlano(svg, camA);
  const objA = d.titular
    ? colocarObjeto(A.g, d.objeto, { y: 620, escala: 1.1, tEntra: 0.05, claro })
    : colocarObjeto(A.g, d.objeto, { y: 540, escala: 1.2, tEntra: 0.05, claro });
  const titular = d.titular
    ? crearTitularLab(A.g, { texto: d.titular, resaltar: d.resaltar, acento: d.objeto.acento, y: 140, fs: 70, tEntra: 0.25 })
    : null;
  const etA = d.etiqueta
    ? crearEtiquetaLab(svg, { x: 60, y: 820, texto: d.etiqueta, acento: d.objeto.acento, tEntra: Math.min(T.corte - 0.6, 0.9) })
    : null;

  const llamadas = Array.isArray(d.llamadas) ? d.llamadas.slice(0, 2) : [];
  const parteFoco = llamadas[0]?.parte;
  const objB = { x: 360, y: 520, escala: 1.0 };
  const puntoFoco = parteFoco ? colocarObjetoPunto(d.objeto, parteFoco, objB) : [360, 520];
  // El suelo (horizonte y=760) debe quedar bajo la sombra de contacto también en el primer plano.
  const sueloLocal = objetoSuelo(d.objeto);
  const ySombra = 560 + (objB.y + sueloLocal * objB.escala - puntoFoco[1]) * 1.6;
  const destinoB = [360, 560 + Math.max(0, 800 - ySombra)];
  // Relleno de ritmo en B: alterna primer plano ↔ objeto entero (las llamadas solo en primer plano).
  const camB = { escala: 1.6, foco: puntoFoco, destino: destinoB, golpe: T.golpe, dur: T.duracion, ventana: [T.corte, T.duracion], factorRelleno: 1 / 1.6 };
  const B = crearPlano(svg, camB);
  const objetoB = colocarObjeto(B.g, d.objeto, { ...objB, tEntra: -1, claro, escalaCamara: camB.escala });
  const capaLlamadas = svgEl('g', {}, svg);
  const instLlamadas = llamadas.map((ll, i) => {
    const ptLocal = objetoB.punto(ll.parte);
    const pt = aLienzo(ptLocal, camB);
    return crearLlamadaLab(capaLlamadas, {
      punto: pt,
      etiqueta: lugarEtiqueta(pt, i),
      texto: ll.texto,
      acento: i ? 'lila' : 'lima',
      tEntra: T.golpe + 0.35 + i * 1.0,
    });
  });

  return (t) => {
    const enA = t < T.corte;
    A.poner(t, enA, 0);
    B.poner(t, !enA, T.corte);
    const abierto = !enA && B.estado(t).dentro;
    capaLlamadas.setAttribute('display', enA || abierto ? 'none' : 'inline');
    // La acción del objeto ocurre una sola vez, desde el golpe.
    const pAccion = lim((t - T.golpe) / 1.4);
    objA.actualizar(t, enA ? 0.36 : pAccion);
    if (titular) {
      // El primer plano de relleno del plano A no muestra el titular (quedaría cortado arriba).
      titular.g.setAttribute('display', enA && A.estado(t).dentro ? 'none' : 'inline');
      titular.actualizar(t);
    }
    if (etA) {
      etA.g.setAttribute('display', enA ? 'inline' : 'none');
      etA.actualizar(t);
    }
    objetoB.actualizar(t, pAccion);
    instLlamadas.forEach((l) => l.actualizar(t));
  };
}

/** y local de la sombra de contacto del objeto (para apoyarlo sobre el suelo). */
function objetoSuelo(datosObj) {
  const tmp = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const o = crearObjetoLab(tmp, datosObj.tipo, datosObj);
  return o.puntos.suelo ? o.puntos.suelo[1] : 240;
}

function colocarObjetoPunto(datosObj, parte, { x, y, escala }) {
  // Construcción en vacío para leer las anclas del objeto sin dibujar.
  const tmp = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const o = crearObjetoLab(tmp, datosObj.tipo, datosObj);
  const p = o.puntos[parte] || [0, 0];
  return [x + p[0] * escala, y + p[1] * escala];
}

function pDato(svg, d, T) {
  exigir(Number.isFinite(Number(d.valor)), `${T.id}: "valor" numérico obligatorio en plantilla dato.`);
  const ac = d.acento || 'naranja';
  const A = crearPlano(svg, { escala: 1, foco: [360, 480], destino: [360, 480], dur: T.duracion, ventana: [0, T.corte], factorRelleno: 1 });
  const num = crearNumeroLab(A.g, {
    y: 400,
    valor: Number(d.valor),
    prefijo: d.prefijo || '',
    sufijo: d.sufijo || '',
    decimales: d.decimales || 0,
    contexto: d.contexto || '',
    acento: ac,
    tEntra: 0.1,
    durConteo: Math.max(0.6, Math.min(1.4, T.corte - 0.6)),
    fs: String(d.valor).length + String(d.sufijo || '').length > 7 ? 130 : 180,
  });
  // Barra de proporción (valor/total) que se llena bajo la cifra: masa visual que cambia.
  const totalBarra = Number(d.total) || (String(d.sufijo || '').includes('%') ? 100 : 0);
  const barra = totalBarra > 0 ? svgEl('g', {}, A.g) : null;
  let rellenoBarra = null;
  if (barra) {
    svgEl('rect', { x: 60, y: 540, width: 600, height: 72, rx: 36, fill: '#1C1C26', stroke: '#33333F', 'stroke-width': 2 }, barra);
    rellenoBarra = svgEl('rect', { x: 60, y: 540, width: 0, height: 72, rx: 36, fill: acento(ac).base }, barra);
  }

  const B = crearPlano(svg, {
    escala: 1, foco: [360, 540], destino: [360, 540], golpe: T.golpe, dur: T.duracion,
    // Sin reencuadre: un zoom sobre trazos finos en fondo oscuro no se lee como corte.
    // El corte de ritmo es el inserto de color a sangre (cifra gigante).
    ventana: [T.corte, T.duracion],
    factorRelleno: 1,
  });
  // Corte de relleno = cifra gigante a sangre (cambio de composición real, no un zoom tímido).
  const gigante = svgEl('g', {}, svg);
  svgEl('rect', { x: 0, y: 0, width: 720, height: 1280, fill: acento(ac).base }, gigante);
  const largoCifra = `${d.prefijo || ''}${d.valor}`.length;
  const fsGig = Math.min(330, Math.floor(640 / Math.max(1, largoCifra * 0.6)));
  svgEl('text', {
    x: 360, y: 560, 'text-anchor': 'middle', 'font-family': "'Bricolage Grotesque', 'Montserrat', sans-serif",
    'font-size': fsGig, 'font-weight': 800, 'letter-spacing': -8, fill: LAB.tinta,
  }, gigante).textContent = `${d.prefijo || ''}${d.valor}`;
  const sufGig = `${String(d.sufijo || '').trim()} ${d.contexto || ''}`.trim();
  if (sufGig) {
    svgEl('text', {
      x: 360, y: 660, 'text-anchor': 'middle', 'font-family': "'JetBrains Mono', monospace",
      'font-size': 40, 'font-weight': 700, fill: LAB.tinta,
    }, gigante).textContent = sufGig.toUpperCase();
  }
  const visual = d.visual || 'matriz';
  let pieza;
  if (visual === 'matriz') {
    const total = Number(d.total) || 100;
    const marcados = Math.max(0, Math.min(total, Number(d.marcados ?? Math.round(d.valor))));
    const columnas = total > 50 ? 10 : total > 20 ? 6 : 5;
    pieza = crearMatrizLab(B.g, { y: 640, total, marcados, columnas, paso: Math.floor(640 / columnas), acento: ac, tEntra: T.corte + 0.05, durLlenado: 1.4 });
  } else if (visual === 'trazo') {
    pieza = crearTrazoLab(B.g, { y: 600, forma: d.forma || 'sube', acento: ac === 'naranja' ? 'lima' : ac, tEntra: T.corte + 0.05, dur: 2.0 });
  } else {
    pieza = colocarObjeto(B.g, { tipo: 'cronometro', valor: Number(d.valor), acento: ac }, { y: 540, escala: 1.2, tEntra: T.corte });
  }
  // Etiquetas en capa de pantalla (no se mueven con la cámara: un reencuadre no las corta).
  const capaUI = svgEl('g', {}, svg);
  const uiA = svgEl('g', {}, capaUI);
  const uiB = svgEl('g', {}, capaUI);
  const etA = d.etiqueta ? crearEtiquetaLab(uiA, { x: 60, y: 200, texto: d.etiqueta, acento: ac, tEntra: 0.5 }) : null;
  const mini = crearEtiquetaLab(uiB, {
    x: 60,
    y: 190,
    texto: `${d.prefijo || ''}${d.valor}${d.sufijo || ''} ${d.contexto || ''}`.trim(),
    acento: ac,
    tEntra: T.corte + 0.5,
  });
  return (t) => {
    const enA = t < T.corte;
    const gig = enA ? A.estado(t).dentro : B.estado(t).dentro;
    A.poner(t, enA && !gig, 0);
    B.poner(t, !enA && !gig, T.corte);
    gigante.setAttribute('display', gig ? 'inline' : 'none');
    uiA.setAttribute('display', enA && !gig ? 'inline' : 'none');
    uiB.setAttribute('display', !enA && !gig ? 'inline' : 'none');
    num.actualizar(t);
    if (etA) etA.actualizar(t);
    if (rellenoBarra) {
      const q = ease.out(lim((t - 0.3) / Math.max(0.6, T.corte - 0.6)));
      rellenoBarra.setAttribute('width', (600 * lim(Number(d.marcados ?? d.valor) / totalBarra) * q).toFixed(1));
    }
    if (pieza.obj) pieza.actualizar(t, lim((t - T.corte) / 1.6));
    else pieza.actualizar(t);
    mini.actualizar(t);
  };
}

function pFicha(svg, d, T) {
  exigir(d.nombre, `${T.id}: "nombre" obligatorio en plantilla ficha.`);
  const A = crearPlano(svg, { escala: 1, foco: [360, 520], destino: [360, 520], dur: T.duracion, ventana: [0, T.corte] });
  const ficha = crearFichaLab(A.g, { y: 250, nombre: d.nombre, rol: d.rol || '', anio: d.anio || '', acento: d.acento || 'azul', tEntra: 0.1 });
  const obj = d.objeto ? (validarObjeto(d.objeto, T.id), colocarObjeto(A.g, d.objeto, { y: 640, escala: 0.82, tEntra: 0.7, claro: T.claro })) : null;
  const B = crearPlano(svg, {
    escala: 1, foco: [360, 520], destino: [360, 520], golpe: T.golpe, dur: T.duracion,
    reencuadre: T.duracion - T.corte >= 2.8 ? { t: T.golpe + 0.9, factor: 1.35, foco: [400, 600], destino: [360, 440] } : null,
    ventana: [T.corte, T.duracion],
  });
  let pB;
  if (d.dato && Number.isFinite(Number(d.dato.valor))) {
    pB = crearNumeroLab(B.g, { y: 520, valor: Number(d.dato.valor), prefijo: d.dato.prefijo || '', sufijo: d.dato.sufijo || '', contexto: d.dato.contexto || '', acento: d.acento || 'azul', tEntra: T.corte + 0.05 });
  } else if (d.objeto) {
    pB = colocarObjeto(B.g, d.objeto, { y: 560, escala: 1.3, tEntra: T.corte, claro: T.claro });
  } else {
    pB = crearNubeLab(B.g, { figura: 'circulo', acento: d.acento || 'azul', tEntra: T.corte });
  }
  const etB = d.etiqueta ? crearEtiquetaLab(svg, { x: 60, y: 190, texto: d.etiqueta, acento: d.acento || 'azul', tEntra: T.corte + 0.6 }) : null;
  return (t) => {
    const enA = t < T.corte;
    A.poner(t, enA, 0);
    B.poner(t, !enA, T.corte);
    ficha.actualizar(t);
    if (obj) obj.actualizar(t, 0.4);
    if (pB.obj) pB.actualizar(t, lim((t - T.golpe) / 1.4));
    else pB.actualizar(t);
    if (etB) {
      etB.g.setAttribute('display', enA ? 'none' : 'inline');
      etB.actualizar(t);
    }
  };
}

function pComparacion(svg, d, T) {
  exigir(d.izquierda && d.derecha, `${T.id}: "izquierda" y "derecha" obligatorias en comparacion.`);
  const A = crearPlano(svg, { escala: 1, foco: [360, 520], destino: [360, 520], dur: T.duracion, ventana: [0, T.corte] });
  const titular = crearTitularLab(A.g, { texto: d.titular || `${d.izquierda.etiqueta} o ${d.derecha.etiqueta}`, resaltar: d.resaltar || '', acento: d.izquierda.acento || 'naranja', y: 230, tEntra: 0.1 });
  const objs = [];
  if (d.izquierda.objeto) {
    validarObjeto(d.izquierda.objeto, T.id, 'izquierda.objeto');
    objs.push(colocarObjeto(A.g, d.izquierda.objeto, { x: 190, y: 660, escala: 0.7, tEntra: 0.3, claro: T.claro }));
  }
  if (d.derecha.objeto) {
    validarObjeto(d.derecha.objeto, T.id, 'derecha.objeto');
    objs.push(colocarObjeto(A.g, d.derecha.objeto, { x: 530, y: 660, escala: 0.7, tEntra: 0.6, claro: T.claro }));
  }
  const ladoMayor = Number(d.derecha.valor) >= Number(d.izquierda.valor) ? 1 : -1;
  const B = crearPlano(svg, {
    escala: 1, foco: [360, 560], destino: [360, 560], golpe: T.golpe, dur: T.duracion,
    reencuadre: T.duracion - T.corte >= 2.6 ? { t: T.corte + 1.9, factor: 1.5, foco: [360 + ladoMayor * 170, 480], destino: [360, 520] } : null,
    ventana: [T.corte, T.duracion],
    factorRelleno: 1 / 1.5,
  });
  const comp = crearComparacionLab(B.g, { y: 560, izquierda: d.izquierda, derecha: d.derecha, tEntra: T.corte + 0.05 });
  return (t) => {
    const enA = t < T.corte;
    A.poner(t, enA, 0);
    B.poner(t, !enA, T.corte);
    titular.actualizar(t);
    // En la comparación los objetos solo ilustran: nada de acciones (los billetes no salen volando).
    objs.forEach((o) => o.actualizar(t, o.obj.tipo === 'billetes' ? 0 : lim((t - 0.6) / 1.4)));
    comp.actualizar(t, t >= T.corte + 1.9 && !B.estado(t).dentro ? ladoMayor : 0);
  };
}

function pMecanismo(svg, d, T) {
  const pasos = Array.isArray(d.pasos) ? d.pasos.slice(0, 3) : [];
  exigir(pasos.length >= 2, `${T.id}: "pasos" necesita 2 o 3 elementos { objeto, etiqueta }.`);
  pasos.forEach((p, i) => validarObjeto(p.objeto, T.id, `pasos[${i}].objeto`));
  // Recorrido vertical en zigzag, de arriba hacia abajo (lectura natural en 9:16).
  const pos = pasos.length === 2 ? [[220, 300], [500, 640]] : [[210, 230], [510, 450], [210, 670]];
  const A = crearPlano(svg, { escala: 1, foco: [360, 450], destino: [360, 450], deriva: 0.05, golpe: T.golpe, dur: T.duracion, ventana: [0, T.corte] });
  const conector = svgEl('path', {
    d: pos.map((p, i) => `${i ? 'L' : 'M'} ${p[0]} ${p[1]}`).join(' '),
    fill: 'none', stroke: '#3A3A46', 'stroke-width': 4, 'stroke-dasharray': '10 10',
  }, A.g);
  const recorrido = svgEl('path', {
    d: pos.map((p, i) => `${i ? 'L' : 'M'} ${p[0]} ${p[1]}`).join(' '),
    fill: 'none', stroke: acento(d.acento || 'naranja').base, 'stroke-width': 6, 'stroke-dasharray': 2000, 'stroke-dashoffset': 2000,
  }, A.g);
  const escalaNodo = pasos.length === 2 ? 0.62 : 0.48;
  // El viaje ocupa casi todo el plano B: la cámara nunca se queda quieta.
  const durViaje = Math.max(2.2, (T.duracion - T.corte) * 0.85);
  const nodos = pasos.map((p, i) => colocarObjeto(A.g, p.objeto, { x: pos[i][0], y: pos[i][1], escala: escalaNodo, tEntra: 0.1 + i * 0.35, claro: T.claro, sinSombra: true }));
  const etiquetas = pasos.map((p, i) => {
    const derecha = pos[i][0] < 360;
    return crearEtiquetaLab(A.g, {
      x: derecha ? pos[i][0] + 120 : pos[i][0] - 120,
      y: pos[i][1] + 12,
      fs: 30,
      texto: p.etiqueta || '',
      ancla: derecha ? 'start' : 'end',
      acento: d.acento || 'naranja',
      tEntra: T.corte + 0.2 + (i / Math.max(1, pasos.length - 1)) * durViaje * 0.9,
    });
  });
  const viajero = svgEl('g', {}, A.g);
  svgEl('circle', { r: 26, fill: acento(d.acento || 'naranja').base, 'fill-opacity': 0.3 }, viajero);
  svgEl('circle', { r: 13, fill: acento(d.acento || 'naranja').base }, viajero);
  // Segmentos acumulados del recorrido
  const segs = [];
  let total = 0;
  for (let i = 1; i < pos.length; i += 1) {
    const L = Math.hypot(pos[i][0] - pos[i - 1][0], pos[i][1] - pos[i - 1][1]);
    segs.push({ a: pos[i - 1], b: pos[i], L, acum: total });
    total += L;
  }
  // En este plano la "cámara" no corta: el plano B es el mismo encuadre con el recorrido activo
  // (plano secuencia). El cambio visible a los T.corte es el viaje + etiquetas.
  return (t) => {
    A.poner(t, true, 0);
    // Plano B: desde el corte la cámara se cierra (×1.35) y sigue al viajero por el recorrido.
    if (t >= T.corte) {
      const pv = ease.inOut(lim((t - T.corte) / durViaje));
      const dv = pv * total;
      const sv = segs.find((sg) => dv <= sg.acum + sg.L) || segs[segs.length - 1];
      const uv = lim((dv - sv.acum) / sv.L);
      // Solo paneo vertical: a ×1.15 el ancho del diagrama (con sus etiquetas) sigue cabiendo.
      const fx = 360;
      const fy = 450 + (sv.a[1] + (sv.b[1] - sv.a[1]) * uv - 450) * 0.5;
      const s = 1.1 * (1 + 0.04 * lim((t - T.corte) / 4));
      // Corte de ritmo: cada ~2,2 s salta a un primer plano del nodo más cercano al viajero.
      const tramoB = Math.floor((t - T.corte) / 2.2);
      if (tramoB % 2 === 1) {
        const vxB = sv.a[0] + (sv.b[0] - sv.a[0]) * uv;
        const vyB = sv.a[1] + (sv.b[1] - sv.a[1]) * uv;
        let cerca = pos[0];
        pos.forEach((q) => { if (Math.hypot(q[0] - vxB, q[1] - vyB) < Math.hypot(cerca[0] - vxB, cerca[1] - vyB)) cerca = q; });
        A.g.setAttribute('transform', `translate(360 470) scale(2.3) translate(${-cerca[0]} ${-cerca[1]})`);
        etiquetas.forEach((e) => e.g.setAttribute('display', 'none'));
      } else {
        A.g.setAttribute('transform', `translate(360 430) scale(${s.toFixed(4)}) translate(${(-fx).toFixed(1)} ${(-fy).toFixed(1)})`);
        etiquetas.forEach((e) => e.g.setAttribute('display', 'inline'));
      }
    }
    nodos.forEach((n, i) => {
      const llega = T.corte + (segs[i - 1] ? (segs[i - 1].acum + segs[i - 1].L) / total : 0) * durViaje;
      n.actualizar(t, lim((t - llega) / 1.2));
    });
    const p = ease.inOut(lim((t - T.corte) / durViaje));
    recorrido.setAttribute('stroke-dashoffset', (2000 - total * p).toFixed(1));
    const dist = p * total;
    const s = segs.find((sg) => dist <= sg.acum + sg.L) || segs[segs.length - 1];
    const u = lim((dist - s.acum) / s.L);
    const vx = s.a[0] + (s.b[0] - s.a[0]) * u;
    const vy = s.a[1] + (s.b[1] - s.a[1]) * u;
    viajero.setAttribute('transform', `translate(${vx.toFixed(1)} ${vy.toFixed(1)})`);
    viajero.setAttribute('opacity', t >= T.corte ? '1' : '0');
    // Fase C viva: el halo del viajero late cuando ya llegó.
    const latido = 1 + 0.25 * Math.max(0, Math.sin((t - T.corte) * 4));
    viajero.firstChild.setAttribute('r', (26 * latido).toFixed(1));
    conector.setAttribute('opacity', lim(t / 0.6).toFixed(2));
    etiquetas.forEach((e) => e.actualizar(t));
  };
}

function pParticulas(svg, d, T) {
  const A = crearPlano(svg, { escala: 1, foco: [360, 540], destino: [360, 540], dur: T.duracion, ventana: [0, T.corte] });
  const nube = crearNubeLab(A.g, { figura: d.figura || 'circulo', acento: d.acento || 'naranja', acento2: d.acento2 || 'lila', tEntra: 0.05, dur: Math.max(1, T.corte), y: 540 });
  // Plano B: volteo editorial a papel crema (cambio total de cuadro, como las fichas de las referencias).
  const hoja = svgEl('rect', { x: -40, y: -40, width: 800, height: 1360, fill: LAB.papel }, svg);
  const B = crearPlano(svg, { escala: 0.85, foco: [360, 540], destino: [360, 600], golpe: T.golpe, dur: T.duracion, ventana: [T.corte, T.duracion], factorRelleno: 1.45 });
  const nubeB = crearNubeLab(B.g, { figura: d.figura || 'circulo', acento: d.acento || 'naranja', acento2: d.acento2 || 'lila', tEntra: -5, dur: 0.1, y: 540 });
  const titular = d.titular ? crearTitularLab(svg, { texto: d.titular, resaltar: d.resaltar, acento: d.acento, color: LAB.tinta, y: 200, tEntra: T.corte + 0.1 }) : null;
  const et = d.etiqueta ? crearEtiquetaLab(svg, { x: 60, y: 820, texto: d.etiqueta, acento: d.acento || 'naranja', color: LAB.tinta, tEntra: T.corte + 0.9 }) : null;
  return (t) => {
    const enA = t < T.corte;
    A.poner(t, enA, 0);
    B.poner(t, !enA, T.corte);
    // Corte de relleno: vuelve a la noche con la figura a sangre (cambio de cuadro completo).
    const volteo = !enA && B.estado(t).dentro;
    hoja.setAttribute('display', enA || volteo ? 'none' : 'inline');
    nube.actualizar(t);
    nubeB.actualizar(t);
    if (titular) {
      titular.g.setAttribute('display', enA || volteo ? 'none' : 'inline');
      titular.actualizar(t);
    }
    if (et) {
      et.g.setAttribute('display', volteo ? 'none' : 'inline');
      et.actualizar(t);
    }
  };
}

const CONSTRUCTORES = {
  objeto: pObjeto,
  dato: pDato,
  ficha: pFicha,
  comparacion: pComparacion,
  mecanismo: pMecanismo,
  particulas: pParticulas,
};

/* --------------------------------------------------------------- beats */

function construirBeat(beat, indice, escenas, anclas) {
  const id = beat.id || `beat_${String(indice + 1).padStart(2, '0')}`;
  exigir(CONSTRUCTORES[beat.plantilla], `${id}: plantilla "${beat.plantilla}" desconocida. Usa: ${PLANTILLAS_LAB.join(', ')}.`);
  const d = beat.datos || {};
  const variante = beat.fondo || escenas.fondo || 'noche';
  exigir(FONDOS_LAB.includes(variante), `${id}: fondo "${variante}" inválido. Usa: ${FONDOS_LAB.join(', ')}.`);
  const anclasBeat = anclas?.[id] || null;
  const duracion = Number(anclasBeat?.duracion) || 6;
  const corteDefecto = indice === 0 ? Math.min(1.3, duracion * 0.4) : duracion * 0.42;
  const corteMin = indice === 0 ? 0.8 : Math.min(1.8, duracion * 0.35);
  let corte = Math.max(corteMin, Math.min(duracion - 1.5, tiempoDe(anclasBeat, d.corte, corteDefecto)));
  // Gancho: el beat 1 necesita 2 cambios en los primeros 3 s → su primer corte nunca pasa de 1,4 s.
  if (indice === 0) corte = Math.min(corte, 1.4);
  const golpe = Math.max(corte + 0.15, Math.min(duracion - 0.8, tiempoDe(anclasBeat, d.golpe, corte + 0.5)));
  const claro = variante === 'papel';
  const T = { id, duracion, corte, golpe, claro, fondo: null };
  const conSuelo = ['objeto', 'ficha', 'comparacion'].includes(beat.plantilla) || (beat.plantilla === 'dato' && d.visual === 'cronometro');

  return componerBeatPapel2D({
    numero: indice + 1,
    id,
    anclas,
    fondo: claro ? LAB.papel : LAB.noche,
    velos: false,
    titular: false,
    bomba: undefined,
    camara: false,
    transicion: false,
    semilla: (indice + 1) * 131,
    subtitulos: beat.subtitulos === false
      ? false
      : (capa, ctxBase) => crearSubtitulosLab(capa, ctxBase.A, { enfasis: d.enfasis || [] }),
    construir({ capas }) {
      const fondo = crearFondoLab(capas.fondo, { variante, semilla: (indice + 1) * 17, suelo: conSuelo ? 760 : null });
      T.fondo = fondo;
      const svg = lienzo(capas.heroe, `plano-${id}`);
      const render = CONSTRUCTORES[beat.plantilla](svg, d, T);
      return { fondo, render };
    },
    render(o, t) {
      o.fondo.actualizar(t);
      o.render(t);
    },
  });
}

/**
 * Construye los beats deterministas para `motor/timeline.js` desde un escenas.json con
 * `"motor": "laboratorio2d"`.
 */
export function construirBeatsLaboratorio(escenas, anclas = null) {
  exigir(escenas && typeof escenas === 'object', 'escenas.json inválido.');
  // escenas/2: plano secuencia (un solo mundo, cámara continua, acciones atadas a palabras).
  if (escenas.version === VERSION_ESCENAS_DIRECTOR) return construirBeatsDirector(escenas, anclas);
  exigir(escenas.motor === 'laboratorio2d', `el motor de escenas.json debe ser "laboratorio2d" (llegó "${escenas.motor}").`);
  exigir(Array.isArray(escenas.beats) && escenas.beats.length > 0, 'escenas.beats vacío.');
  return escenas.beats.map((b, i) => {
    const beat = construirBeat(b, i, escenas, anclas);
    beat._declarativo = true;
    beat._plantilla = b.plantilla;
    beat._versionLab = VERSION_LAB;
    Object.assign(beat, fotoDeEscenas(escenas, b.id));
    return beat;
  });
}
