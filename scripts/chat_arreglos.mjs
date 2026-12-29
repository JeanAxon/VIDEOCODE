// Arregla sin gastar mensajes los fallos mecánicos de la respuesta del chat (lo usa modo_chat.mjs).
// Solo toca lo que no cambia el sentido: escritura de nombres, signos, orden de aparición y huecos cortos de imagen.
// Datos, fuentes, comas, frases largas, rótulos y predicción vuelven siempre al chat.
import {
  ACENTOS_NOMBRES_LAB, ACTORES_DIRECTOR, CAMARAS_DIRECTOR, FORMAS_PUNTOS, OBJETOS_LAB, RELACIONES_DIRECTOR, TAMANOS_DIRECTOR, VALORES_BIBLIOTECA, VERBOS_DIRECTOR,
} from '../libreria/laboratorio2d/catalogo.js';
import { TIPOS_FILA } from '../libreria/laboratorio2d/escena.js';
import { anclasEstimadas, frasesConAcciones, hacerEscenas, hacerGuion, leerAccion, momento, numerosEnPantalla, revisar } from './chat_contenido.mjs';
import { partituraDirector } from './esquema_laboratorio.mjs';
import { cifrasHabladas } from './juez_direccion.mjs';

export const MAX_ANADIDAS = 3;

const CON_FILA = ['tocar', 'cambiar', 'subrayar', 'mostrar', 'tachar'];
const CON_DESTINO = ['conectar', 'viajar', 'transformar'];
// Escriben en claro sobre su propio color: con ámbar, verde, lima o lila no se lee y la revisión de contraste detiene el video.
const ROTULAN_SOBRE_SU_COLOR = ['tarjeta', 'tarjeta_reverso', 'calendario', 'persona'];
const COLORES_CON_LECTURA = ['azul', 'naranja'];
const OTRO_NOMBRE = { a_la_derecha_de: 'junto_a', al_lado_de: 'junto_a', arriba_de: 'encima_de', abajo_de: 'debajo_de' };
const COORDENADAS = ['x', 'y', 'escala', 'rot', 'rotacion', 'foco', 'destino', 'zoom', 'pan', 'posicion', 'coordenadas', 'reencuadre', 'tEntra'];
const VACIAS = new Set(['para', 'como', 'pero', 'entonces', 'cuando', 'donde', 'porque', 'desde', 'hasta', 'sobre', 'esta', 'este', 'esto', 'esos', 'esas']);

const idBeat = (n) => `beat_${String(n).padStart(2, '0')}`;
const llano = (s) => String(s ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const clave = (s) => llano(s).trim().replace(/[\s-]+/g, '_').replace(/[^a-z0-9_]/g, '');
const letras = (s) => llano(s).replace(/[^a-z0-9$%]/g, '');

/* ------------------------------------------------------------------ parecidos */

function distancia(a, b) {
  let fila = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i += 1) {
    const nueva = [i];
    for (let j = 1; j <= b.length; j += 1) nueva[j] = Math.min(fila[j] + 1, nueva[j - 1] + 1, fila[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    fila = nueva;
  }
  return fila[b.length];
}

/** El nombre válido al que se refiere `s`, o null si no hay uno solo claro. «billete3» nunca es «billete2». */
export function parecido(s, validos) {
  if (validos.includes(s)) return s;
  const k = clave(s);
  if (!k) return null;
  const iguales = validos.filter((v) => clave(v) === k);
  if (iguales.length) return iguales.length === 1 ? iguales[0] : null;
  const tope = k.length >= 8 ? 2 : k.length >= 4 ? 1 : 0;
  const cifras = (x) => x.replace(/\D/g, '');
  const cerca = validos.map((v) => [v, distancia(k, clave(v))]).filter(([v, d]) => d <= tope && cifras(clave(v)) === cifras(k)).sort((a, b) => a[1] - b[1]);
  return cerca.length && cerca[0][1] !== cerca[1]?.[1] ? cerca[0][0] : null;
}

/* ------------------------------------------------------------------ números y signos de la voz */

const HASTA_29 = 'cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciséis diecisiete dieciocho diecinueve veinte veintiuno veintidós veintitrés veinticuatro veinticinco veintiséis veintisiete veintiocho veintinueve'.split(' ');
const DECENAS = ['', '', '', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa'];
const CENTENAS = ['', 'ciento', 'doscientos', 'trescientos', 'cuatrocientos', 'quinientos', 'seiscientos', 'setecientos', 'ochocientos', 'novecientos'];

/** Entero de 0 a 999999 con letras. `genero`: 'm' (un, doscientos) o 'f' (una, doscientas) delante de un nombre. */
export function enLetras(n, genero = null) {
  const menosDeMil = (x, g) => {
    if (x === 100) return 'cien';
    const c = Math.floor(x / 100);
    const r = x % 100;
    const centena = g === 'f' && c > 1 ? CENTENAS[c].replace(/os$/, 'as') : CENTENAS[c];
    let resto = r < 30 ? HASTA_29[r] : `${DECENAS[Math.floor(r / 10)]}${r % 10 ? ` y ${HASTA_29[r % 10]}` : ''}`;
    if (g === 'f') resto = resto.replace(/uno$/, 'una');
    else if (g === 'm') resto = resto.replace(/veintiuno$/, 'veintiún').replace(/uno$/, 'un');
    return [centena, r || !c ? resto : ''].filter(Boolean).join(' ');
  };
  const miles = Math.floor(n / 1000);
  const r = n % 1000;
  return [miles ? (miles === 1 ? 'mil' : `${menosDeMil(miles, genero || 'm')} mil`) : '', r || !miles ? menosDeMil(r, genero) : ''].filter(Boolean).join(' ');
}

const MASCULINOS = new Set('dolares dolar pesos peso euros euro soles meses mes anos ano dias dia minutos minuto segundos segundo billetes billete bancos hijos pagos retiros'.split(' '));
const FEMENINOS = new Set('horas hora personas persona semanas semana veces vez familias familia cuotas cuota monedas moneda tarjetas tarjeta cuentas cuenta'.split(' '));

/** Escribe con letras los números que no dejan dudas. Fechas, horas, decimales, códigos y «$» se quedan para el chat. */
function numerosConLetras(texto) {
  return texto.replace(/(^|\s)(\d{1,3}(?:[.,]\d{3})+|\d{1,6})(\s?%)?(?=\.?(?:\s|$))/g, (todo, antes, num, pct, pos) => {
    const n = Number(num.replace(/[.,]/g, ''));
    if (!(n <= 999999) || /^0\d/.test(num)) return todo;
    const siguiente = llano(/^\s+(\S+)/.exec(texto.slice(pos + todo.length))?.[1]).replace(/[^a-z]/g, '');
    const genero = MASCULINOS.has(siguiente) ? 'm' : FEMENINOS.has(siguiente) ? 'f' : null;
    const depende = (n % 10 === 1 && n % 100 !== 11) || Math.floor((n % 1000) / 100) > 1 || Math.floor(n / 1000) % 1000 > 199;
    if (!pct && depende && !genero) return todo;
    return `${antes}${enLetras(n, pct ? null : genero)}${pct ? ' por ciento' : ''}`;
  });
}

export function arreglarTexto(texto) {
  let t = String(texto ?? '').replace(/[«»"“”¿¡]/g, '').replace(/[!?]+/g, '.').replace(/\s+\./g, '.').replace(/\.{2,}/g, '.').replace(/\s+/g, ' ').trim();
  t = numerosConLetras(t);
  return t.replace(/(^|\.\s+)([a-záéíóúñü])/g, (_, a, l) => a + l.toUpperCase());
}

/* ------------------------------------------------------------------ palabras de las acciones */

const palabrasDe = (texto) => String(texto).split(/\s+/).filter(Boolean);
const vecesDe = (palabras, w) => palabras.filter((p) => letras(p) === letras(w)).length;

/** La palabra del beat a la que se refería la acción, o null. */
export function palabraDicha(en, texto) {
  const palabras = palabrasDe(texto);
  const pedida = String(en ?? '').trim();
  if (clave(pedida) === 'inicio') return 'inicio';
  const [w, n] = pedida.split('#');
  const veces = vecesDe(palabras, w);
  if (letras(w) && veces) return (Number(n) || 1) <= veces ? pedida : veces > 1 ? `${w}#${veces}` : w;
  if (/\s/.test(w.trim())) return palabrasDe(w).filter((x) => vecesDe(palabras, x)).sort((a, b) => b.length - a.length)[0]?.replace(/[.]+$/, '') || null;
  if (/^\$?\d+$/.test(w)) return palabraDicha(enLetras(Number(w.replace('$', '')) % 1e6), texto.replace(/\bquinientas\b/gi, 'quinientos'));
  if (parecido(w, ['inicio'])) return 'inicio';
  const k = letras(w);
  const familia = new Map();
  for (const p of palabras) {
    const q = letras(p);
    let i = 0;
    while (i < k.length && k[i] === q[i]) i += 1;
    if (i >= 5 && i / Math.max(k.length, q.length) >= 0.6) familia.set(q, p.replace(/\.+$/, ''));
  }
  return familia.size === 1 ? [...familia.values()][0] : null;
}

/* ------------------------------------------------------------------ arreglos */

/** Números de beat escritos como «3» o «beat_03», o sin poner en la primera respuesta. Va antes de unir correcciones. */
export function ordenarNumeros(respuesta, primera) {
  if (!Array.isArray(respuesta.beats)) return respuesta;
  const faltan = respuesta.beats.every((b) => b && b.n === undefined);
  return {
    ...respuesta,
    beats: respuesta.beats.map((b, i) => {
      if (!b || typeof b !== 'object') return b;
      const m = /^\s*(?:beat[_\s]*)?0*(\d+)\s*$/i.exec(String(b.n ?? ''));
      return faltan && primera ? { ...b, n: i + 1 } : m ? { ...b, n: Number(m[1]) } : b;
    }),
  };
}

const esObjeto = (x) => x && typeof x === 'object' && !Array.isArray(x);
const misma = (p, beat, a) => p.beat === beat && p.en === a.en && p.hacer === a.hacer && p.actor === a.actor;

/**
 * Devuelve { datos, hechos: [{beat, texto}], anadidas: [{beat, en, hacer, actor}] }.
 * `soloImagen` no toca la voz (ya aprobada). `previas` son las acciones añadidas en rondas anteriores.
 */
export function arreglar(original, { anclas = null, soloImagen = false, previas = [] } = {}) {
  let datos = structuredClone(original);
  const hechos = [];
  const anotar = (beat, texto) => hechos.push({ beat, texto });
  if (!esObjeto(datos.actores) || !Array.isArray(datos.beats) || !datos.beats.every((b) => esObjeto(b) && Number.isInteger(b.n) && typeof b.texto === 'string' && Array.isArray(b.acciones))) return { datos, hechos, anadidas: [] };

  if (!soloImagen) {
    for (const b of datos.beats) {
      const t = arreglarTexto(b.texto);
      if (t !== b.texto.trim()) anotar(b.n, `La voz pasó de «${b.texto.trim()}» a «${t}»`);
      b.texto = t;
    }
  }
  escritura(datos, anotar);

  // Desde aquí, cada cambio se prueba: si no deja menos fallos, se descarta.
  const fallos = (d) => revisar(d, { anclas }).errores.length;
  let quedan = fallos(datos);
  const anadidas = previas.filter((p) => datos.beats.some((b) => b.n === p.beat && b.acciones.some((a) => misma(p, b.n, leerAccion(a)))));
  const probar = (cambiar, nueva = null) => {
    if (nueva && (anadidas.length >= MAX_ANADIDAS || anadidas.some((p) => p.beat === nueva.beat))) return false;
    const copia = structuredClone(datos);
    if (cambiar(copia) === false) return false;
    const n = fallos(copia);
    if (n >= quedan) return false;
    datos = copia;
    quedan = n;
    if (nueva) anadidas.push(nueva);
    return true;
  };
  // Tras cada cambio aceptado se vuelve a mirar desde el principio; `quedan` baja siempre, así que termina.
  while (quedan && [ordenDeAparicion, cifraQueNoSeVe, hueco].some((paso) => paso(datos, probar, anotar, anclas)));
  return { datos, hechos, anadidas };
}

function escritura(datos, anotar) {
  const cambiar = (o, k, validos, donde, beat = null, { quitar = false } = {}) => {
    if (o[k] === undefined || validos.includes(o[k])) return;
    const p = parecido(o[k], validos);
    if (p === null && !quitar) return;
    anotar(beat, p === null ? `Se quitó ${k} «${o[k]}» de ${donde}` : `«${o[k]}» quedó como «${p}» en ${donde}`);
    if (p === null) delete o[k]; else o[k] = p;
  };

  // Nombres de actores: minúsculas y sin tildes, si no chocan entre sí.
  const nombres = Object.keys(datos.actores);
  const limpios = nombres.map(clave);
  if (new Set(limpios).size === nombres.length && limpios.every((n) => /^[a-z]/.test(n))) datos.actores = Object.fromEntries(nombres.map((n, i) => [limpios[i], datos.actores[n]]));
  for (const [nombre, def] of Object.entries(datos.actores)) {
    if (!esObjeto(def)) continue;
    cambiar(def, 'tipo', Object.keys(ACTORES_DIRECTOR), nombre);
    const permitidos = ACTORES_DIRECTOR[def.tipo];
    if (!permitidos) continue;
    for (const k of Object.keys(def)) if (k !== 'tipo' && !permitidos.includes(k)) { delete def[k]; anotar(null, `Se quitó «${k}» de ${nombre}: no existe`); }
    cambiar(def, 'objeto', OBJETOS_LAB, nombre);
    for (const [k, validos] of Object.entries(VALORES_BIBLIOTECA[def.tipo] || {})) cambiar(def, k, validos, nombre);
    cambiar(def, 'acento', ACENTOS_NOMBRES_LAB, nombre, null, { quitar: true });
    cambiar(def, 'tamano', Object.keys(TAMANOS_DIRECTOR), nombre, null, { quitar: true });
    if (def.tipo === 'puntos') cambiar(def, 'forma', FORMAS_PUNTOS, nombre, null, { quitar: true });
    for (const f of Array.isArray(def.filas) ? def.filas.filter(esObjeto) : []) {
      if (typeof f.id === 'string') f.id = clave(f.id);
      cambiar(f, 'tipo', TIPOS_FILA, nombre);
      cambiar(f, 'acento', ACENTOS_NOMBRES_LAB, nombre, null, { quitar: true });
    }
    const rotula = ROTULAN_SOBRE_SU_COLOR.includes(def.objeto) || (Array.isArray(def.filas) && def.filas.some((f) => f?.tipo === 'boton' || f?.tipo === 'mensaje'));
    if (rotula && def.acento && !COLORES_CON_LECTURA.includes(def.acento)) {
      anotar(null, `${nombre} pasó de ${def.acento} a azul: su texto no se leía`);
      def.acento = 'azul';
    }
  }

  const actores = Object.keys(datos.actores);
  for (const b of datos.beats) {
    b.acciones = b.acciones.map((cruda) => {
      const a = { ...leerAccion(cruda) };
      const antes = JSON.stringify(a);
      for (const k of Object.keys(a)) {
        if (COORDENADAS.includes(k)) { delete a[k]; anotar(b.n, `Se quitó «${k}»: la posición la decide el programa`); continue; }
        const rel = RELACIONES_DIRECTOR.includes(k) ? k : OTRO_NOMBRE[k] ? OTRO_NOMBRE[k] : k.length > 5 ? parecido(k, RELACIONES_DIRECTOR) : null;
        if (rel && rel !== k) { a[rel] = a[k]; delete a[k]; }
      }
      cambiar(a, 'hacer', VERBOS_DIRECTOR, 'una acción', b.n);
      cambiar(a, 'actor', actores, 'una acción', b.n);
      cambiar(a, 'camara', CAMARAS_DIRECTOR, 'una acción', b.n, { quitar: true });
      if (a.hacer === 'reorganizar') cambiar(a, 'forma', FORMAS_PUNTOS, 'una acción', b.n);
      if (a.hacer === 'conectar') cambiar(a, 'acento', ACENTOS_NOMBRES_LAB, 'una acción', b.n, { quitar: true });
      if (a.hacer === 'accionar' && datos.actores[a.actor]?.tipo === 'personaje') {
        if (a.gesto !== undefined) cambiar(a, 'gesto', VALORES_BIBLIOTECA.personaje.gesto, a.actor, b.n, { quitar: true });
        if (a.hace !== undefined) cambiar(a, 'hace', VALORES_BIBLIOTECA.personaje.hace, a.actor, b.n, { quitar: true });
      }
      if (CON_DESTINO.includes(a.hacer)) cambiar(a, 'a', actores, 'una acción', b.n);
      const rels = RELACIONES_DIRECTOR.filter((r) => a[r] !== undefined);
      for (const r of rels) cambiar(a, r, actores, 'una acción', b.n);
      if (rels.length > 1) { for (const r of rels.slice(1)) delete a[r]; anotar(b.n, `${a.actor} tenía ${rels.length} posiciones: se dejó la primera`); }
      if (CON_FILA.includes(a.hacer) && a.fila !== undefined) {
        const def = datos.actores[a.actor];
        cambiar(a, 'fila', [...(def?.filas || []).map((f) => f?.id).filter(Boolean), ...(def?.tipo === 'cajero' ? ['ranura'] : [])], a.actor, b.n);
      }
      // El botón pulsado se pinta de verde con letra blanca, que no se lee: se acerca la cámara y cambia el rótulo.
      if (a.hacer === 'tocar') {
        const boton = datos.actores[a.actor]?.filas?.find?.((f) => f?.id === a.fila && f.tipo === 'boton');
        if (boton) {
          a.hacer = boton.confirmacion ? 'cambiar' : 'subrayar';
          if (boton.confirmacion) a.valor = boton.confirmacion;
          anotar(b.n, `El botón «${boton.texto}» ${boton.confirmacion ? `cambia a «${boton.confirmacion}»` : 'se subraya'}: pulsado no se leía`);
        }
      }
      const en = palabraDicha(a.en, b.texto);
      if (en && en !== a.en) { anotar(b.n, `La acción de ${a.actor} pasó de la palabra «${a.en}» a «${en}»`); a.en = en; }
      return JSON.stringify(a) === antes ? cruda : a;
    });
  }
}

/**
 * Encuadres que el juez da por perdidos y tienen un arreglo único: soltar una cámara fija, acercarse solo a lo nombrado
 * o ir a la fila antes de tacharla. Devuelve null si alguno necesita a quien escribe: así no se gasta una revisión a medias.
 */
export function arreglarCamara(original, fallos) {
  const datos = structuredClone(original);
  const hechos = [];
  for (const fallo of fallos.filter((f) => !f.startsWith('storyboard'))) {
    const m = /^beat_(\d+) «(.+?)» \([\d.]+ s\) (\w+) ([\w.]+): (?:no está en cuadro|sus textos están apagados)/.exec(fallo);
    const beat = m && datos.beats.find((b) => b.n === Number(m[1]));
    if (!beat) return null;
    const [quien, fila] = m[4].split('.');
    const i = beat.acciones.findIndex((x) => { const a = leerAccion(x); return a.en === m[2] && a.hacer === m[3] && [a.actor, a.a].includes(quien) && (!fila || a.fila === fila); });
    if (i < 0) return null;
    const a = { ...leerAccion(beat.acciones[i]) };
    if (a.hacer === 'tachar' && fila) {
      const antes = i > 0 ? leerAccion(beat.acciones[i - 1]) : {};
      if (antes.hacer === 'subrayar' && antes.fila === fila) return null; // ya se había probado
      beat.acciones.splice(i, 0, { en: a.en, hacer: 'subrayar', actor: quien, fila });
    } else if (a.camara === 'fija') {
      delete a.camara;
      beat.acciones[i] = a;
    } else if (!a.camara && !fila && a.actor === quien && !['conectar', 'viajar', 'transformar'].includes(a.hacer)) {
      beat.acciones[i] = { ...a, camara: 'acercar' };
    } else return null;
    hechos.push({ beat: beat.n, texto: `La cámara va a ${quien} en «${a.en}»: no se veía` });
  }
  return hechos.length ? { datos, hechos } : null;
}

/**
 * Tramos donde la imagen no cambia (la cámara ya estaba ahí y solo se subraya o resalta): lo que se nombra crece un poco.
 * El aviso cita el beat donde se agota el plazo, no donde empieza el tramo; por eso se busca por segundos.
 */
export function arreglarRitmo(original, fallos, anclas) {
  const datos = structuredClone(original);
  const hechos = [];
  for (const fallo of fallos) {
    const desde = Number(/sin novedad desde ([\d.]+) s/.exec(fallo)?.[1] ?? NaN);
    const a = partituraDirector(hacerEscenas(datos), anclas).filas.find((f) => f.t > desde + 0.3 && f.t <= desde + 1.8 && f.hacer !== 'salir');
    const beat = a && datos.beats.find((b) => idBeat(b.n) === a.beat);
    if (!beat) return null;
    const enPalabra = beat.acciones.map(leerAccion).filter((x) => x.en === a.en);
    if (enPalabra.some((x) => ['crecer', 'encoger'].includes(x.hacer))) return null; // ya se había probado
    const i = beat.acciones.findIndex((x) => { const c = leerAccion(x); return c.en === a.en && c.hacer === a.hacer && c.actor === a.actor; });
    beat.acciones.splice(i + 1, 0, { en: a.en, hacer: 'crecer', actor: a.actor, factor: 1.15, camara: 'fija' });
    hechos.push({ beat: beat.n, texto: `${a.actor} crece un poco en «${a.en}»: la imagen llevaba 2 segundos quieta` });
  }
  return hechos.length ? { datos, hechos } : null;
}

/** Recorre las acciones en orden y dice qué hay en el mundo justo antes de cada una. */
function recorrer(datos, mirar) {
  const mundo = new Set(); // lo que la revisión da por presente
  let visibles = []; // lo que se ve de verdad, lo último al final
  for (const [i, b] of datos.beats.entries()) {
    for (const [j, cruda] of b.acciones.entries()) {
      const a = leerAccion(cruda);
      if (mirar({ b, i, j, a, mundo, visibles: [...visibles] })) return true;
      if (a.hacer === 'salir') { mundo.delete(a.actor); visibles = visibles.filter((x) => x !== a.actor); continue; }
      const entra = a.hacer === 'transformar' ? a.a : a.actor;
      if (a.hacer === 'aparecer' || a.hacer === 'transformar') mundo.add(entra);
      if (mundo.has(entra)) visibles = [...visibles.filter((x) => x !== entra && !(a.hacer === 'transformar' && x === a.actor)), entra];
    }
  }
  return false;
}

function ordenDeAparicion(datos, probar, anotar) {
  return recorrer(datos, ({ b, i, j, a, mundo, visibles }) => {
    if (!VERBOS_DIRECTOR.includes(a.hacer) || !datos.actores[a.actor]) return false;
    const junto = (quien) => visibles.filter((x) => x !== quien).at(-1);
    // La posición apunta a algo que no está: se coloca junto a lo último que se ve.
    const rel = RELACIONES_DIRECTOR.find((r) => a[r] !== undefined);
    if (rel && datos.actores[a[rel]] && !mundo.has(a[rel])) {
      const otro = junto(a.actor);
      const bien = probar((d) => {
        const n = { ...a };
        delete n[rel]; delete n.fila;
        if (otro) n.junto_a = otro; else if (a.hacer !== 'aparecer') return false;
        d.beats[i].acciones[j] = n;
        return true;
      });
      if (bien) { anotar(b.n, `${a.actor} se colocó ${otro ? `junto a ${otro}` : 'solo'}: ${a[rel]} todavía no estaba`); return true; }
    }
    const usados = a.hacer === 'aparecer' ? [] : [a.actor, ...(['conectar', 'viajar'].includes(a.hacer) ? [a.a] : [])];
    const falta = usados.find((x) => datos.actores[x] && !mundo.has(x));
    if (!falta) return false;
    const entradaEn = (beat, desde) => beat.acciones.findIndex((x, k) => { const c = leerAccion(x); return k >= desde && c.hacer === 'aparecer' && c.actor === falta; });
    const luego = entradaEn(b, j + 1);
    if (luego >= 0) {
      if (probar((d) => { const [e] = d.beats[i].acciones.splice(luego, 1); d.beats[i].acciones.splice(j, 0, { ...leerAccion(e), en: a.en }); return true; })) { anotar(b.n, `${falta} aparece antes de usarse`); return true; }
      return false;
    }
    // Si entra en un beat posterior, el orden de la historia lo decide el chat.
    if (datos.beats.slice(i + 1).some((x) => entradaEn(x, 0) >= 0)) return false;
    const otro = junto(falta);
    const nueva = { en: 'inicio', hacer: 'aparecer', actor: falta, ...(otro ? { junto_a: otro } : {}), camara: 'fija' };
    // Al inicio del beat, salvo que lo que tiene al lado o su propia salida ocurran después.
    const previas = b.acciones.slice(0, j).map(leerAccion);
    const inicial = previas.every((x) => x.actor !== falta && !(['aparecer', 'transformar'].includes(x.hacer) && [x.actor, x.a].includes(otro)));
    if (!inicial) nueva.en = a.en;
    if (probar((d) => { d.beats[i].acciones.splice(inicial ? 0 : j, 0, nueva); return true; }, { beat: b.n, en: nueva.en, hacer: 'aparecer', actor: falta })) { anotar(b.n, `Se añadió la entrada de ${falta}`); return true; }
    return false;
  });
}

/** Qué se ve en un beat en el segundo `t`. */
function visiblesEn(datos, i, t, ancla) {
  let vistos = [];
  for (const [k, b] of datos.beats.entries()) {
    if (k > i) break;
    for (const cruda of b.acciones) {
      const a = leerAccion(cruda);
      if (k === i && (momento(ancla, a.en) ?? Infinity) > t) continue;
      const entra = a.hacer === 'transformar' ? a.a : a.actor;
      vistos = vistos.filter((x) => x !== entra && !(a.hacer === 'transformar' && x === a.actor));
      if (a.hacer !== 'salir' && datos.actores[entra]) vistos.push(entra);
    }
  }
  return vistos;
}

/** Mete la acción en su sitio según el segundo en que se dice su palabra. */
function insertar(beat, accion, ancla) {
  const t = momento(ancla, accion.en);
  const k = beat.acciones.findIndex((x) => (momento(ancla, leerAccion(x).en) ?? -1) > t);
  beat.acciones.splice(k < 0 ? beat.acciones.length : k, 0, accion);
}

const citar = (palabras, k) => {
  const w = palabras[k].txt.replace(/\.+$/, '');
  const n = palabras.slice(0, k + 1).filter((p) => letras(p.txt) === letras(w)).length;
  return n > 1 ? `${w}#${n}` : w;
};

function contexto(datos, anclas) {
  const guion = hacerGuion(datos);
  return { guion, escenas: hacerEscenas(datos), tiempos: anclas || anclasEstimadas(guion) };
}

function cifraQueNoSeVe(datos, probar, anotar, anclas) {
  const { escenas, tiempos } = contexto(datos, anclas);
  const enPantalla = numerosEnPantalla(escenas);
  return datos.beats.some((b, i) => {
    const ancla = tiempos[idBeat(b.n)];
    return cifrasHabladas(ancla?.palabras || []).some((c) => {
      if (!(c.dinero || c.porcentaje) || enPantalla.has(c.valor)) return false;
      const nombre = `cifra_${String(c.valor).replace(/\D/g, '_')}`;
      if (datos.actores[nombre]) return false;
      const en = citar(ancla.palabras, ancla.palabras.findIndex((p) => p.t0 === c.t0));
      const otro = visiblesEn(datos, i, c.t0, ancla).at(-1);
      const accion = { en, hacer: 'aparecer', actor: nombre, ...(otro ? { junto_a: otro } : {}) };
      const despues = llano(ancla.palabras.filter((p) => p.t0 > c.t0).slice(0, 5).map((p) => p.txt).join(' '));
      const signo = c.porcentaje ? { sufijo: '%' } : /\b(dolar|dolares|pesos)\b/.test(despues) ? { prefijo: '$' } : {};
      const bien = probar((d) => {
        d.actores[nombre] = { tipo: 'cifra', valor: c.valor, ...signo, acento: 'ambar' };
        insertar(d.beats[i], accion, ancla);
        return true;
      }, { beat: b.n, en, hacer: 'aparecer', actor: nombre });
      if (bien) anotar(b.n, `Se muestra ${signo.prefijo || ''}${c.valor}${signo.sufijo || ''} cuando la voz lo dice`);
      return bien;
    });
  });
}

function hueco(datos, probar, anotar, anclas) {
  const { guion, escenas, tiempos } = contexto(datos, anclas);
  // Tramos sin acción, en segundos de todo el video.
  let ini = 0;
  const inicios = guion.beats.map((b) => { const t = ini; ini += Number(tiempos[b.id]?.duracion) || 0; return t; });
  const tramos = partituraDirector(structuredClone(escenas), tiempos).huecos.map((h) => [h.desde, h.hasta]);
  guion.beats.forEach((b, i) => {
    const ancla = tiempos[b.id];
    if (!ancla) return;
    let k = 0;
    for (const f of frasesConAcciones(b, escenas.beats[i].acciones, ancla)) {
      if (!f.acciones.length && f.palabras >= 5) tramos.push([inicios[i] + ancla.palabras[k].t0 - 0.01, inicios[i] + ancla.palabras[k + f.palabras - 1].t0 + 0.01]);
      k += f.palabras;
    }
  });
  return tramos.some(([desde, hasta]) => {
    const centro = (desde + hasta) / 2;
    const opciones = guion.beats.flatMap((b, i) => (tiempos[b.id]?.palabras || []).map((p, k) => ({ i, k, p, t: inicios[i] + Number(p.t0) })))
      .filter((o) => o.t > desde && o.t < hasta && letras(o.p.txt).length >= 4 && !VACIAS.has(letras(o.p.txt)))
      .map((o) => {
        const ancla = tiempos[guion.beats[o.i].id];
        const vistos = visiblesEn(datos, o.i, Number(o.p.t0), ancla);
        const raiz = letras(o.p.txt).slice(0, 5);
        const nombrado = vistos.findLast((n) => [n, datos.actores[n].objeto, datos.actores[n].texto].some((x) => palabrasDe(String(x ?? '').replace(/_/g, ' ')).some((q) => letras(q).length >= 4 && letras(q).startsWith(raiz))));
        return { ...o, ancla, actor: nombrado || vistos.at(-1), nombrado: Boolean(nombrado) };
      })
      .filter((o) => o.actor)
      .sort((x, y) => y.nombrado - x.nombrado || Math.abs(x.t - centro) - Math.abs(y.t - centro));
    // Primero la palabra que deja menos fallos; a igualdad, la que nombra algo visible y está más al centro.
    const meter = (o) => (d) => { insertar(d.beats[o.i], { en: citar(o.ancla.palabras, o.k), hacer: 'resaltar', actor: o.actor }, o.ancla); return true; };
    const conFallos = opciones.map((o) => { const d = structuredClone(datos); meter(o)(d); return { ...o, fallos: revisar(d, { anclas }).errores.length }; }).sort((x, y) => x.fallos - y.fallos);
    return conFallos.some((o) => {
      const en = citar(o.ancla.palabras, o.k);
      const beat = datos.beats[o.i].n;
      const bien = probar(meter(o), { beat, en, hacer: 'resaltar', actor: o.actor });
      if (bien) anotar(beat, `Se resalta ${o.actor} en «${en}» para que no quede quieto`);
      return bien;
    });
  });
}
