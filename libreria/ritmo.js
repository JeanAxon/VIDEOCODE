// Primitivas deterministas de ritmo, ventanas temporales, sincronización con anclas y entradas 3D/2D.
// Regla anti-colisión: no re-exporta `ease`, `tramo` ni `sfxEn` (reservados para `@libreria/papel2d/fx2d.js`).
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';

const curvaEntradaCubica = (x) => x * x * x;

function acotar01(valor) {
  const n = Number(valor);
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(1, n));
}

function numeroSeguro(valor, respaldo = 0) {
  const n = Number(valor);
  return Number.isFinite(n) ? n : respaldo;
}

function hashDeterminista(semilla) {
  const s = Math.sin(numeroSeguro(semilla, 0) * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

function normalizarTextoBusqueda(texto) {
  return String(texto || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9$]+/g, ' ')
    .trim();
}

function vectorDireccion3D(direccion) {
  switch (direccion) {
    case 'abajo':
      return [0, -1, 0];
    case 'izq':
    case 'izquierda':
      return [-1, 0, 0];
    case 'der':
    case 'derecha':
      return [1, 0, 0];
    case 'frente':
      return [0, 0, 1];
    case 'atras':
    case 'fondo':
      return [0, 0, -1];
    case 'arriba':
    default:
      return [0, 1, 0];
  }
}

function vectorDireccion2D(direccion) {
  switch (direccion) {
    case 'arriba':
      return [0, -1];
    case 'izq':
    case 'izquierda':
      return [-1, 0];
    case 'der':
    case 'derecha':
      return [1, 0];
    case 'abajo':
    default:
      return [0, 1];
  }
}

/**
 * Calcula una envolvente de opacidad determinista [0..1] dentro de [inicio, fin] con rampas suaves.
 *
 * @param {number} p Progreso [0..1] o tiempo en segundos (en la misma unidad que inicio/fin).
 * @param {object} [opciones={}]
 * @returns {number}
 */
export function ventanaOpacidad(
  p,
  {
    inicio = 0.12,
    fin = 0.88,
    rampaIn = 0.08,
    rampaOut = 0.08,
    curvaIn = easing.easeOutCubic,
    curvaOut = curvaEntradaCubica,
  } = {}
) {
  const t = numeroSeguro(p, 0);
  const a = numeroSeguro(inicio, 0.12);
  const b = numeroSeguro(fin, 0.88);
  if (b <= a || t <= a || t >= b) return 0;

  const span = b - a;
  let rIn = Math.max(0, numeroSeguro(rampaIn, 0.08));
  let rOut = Math.max(0, numeroSeguro(rampaOut, 0.08));
  if (rIn + rOut > span) {
    const escala = span / (rIn + rOut);
    rIn *= escala;
    rOut *= escala;
  }

  const entrada = rIn > 0 ? progresoTramo(t, a, a + rIn, curvaIn) : 1;
  const salida = rOut > 0 ? 1 - progresoTramo(t, b - rOut, b, curvaOut) : 1;
  return acotar01(entrada * salida);
}

/**
 * Genera un pulso determinista 0 → 1 → 0 en el tramo [inicio, inicio + duracion].
 *
 * @param {number} p Progreso [0..1] o tiempo en segundos.
 * @param {object} [opciones={}]
 * @returns {number}
 */
export function pulso(
  p,
  { inicio = 0, duracion = 0.25, curva = easing.easeOutCubic, proporcionSubida = 0.35 } = {}
) {
  const t = numeroSeguro(p, 0);
  const a = numeroSeguro(inicio, 0);
  const dur = numeroSeguro(duracion, 0.25);
  if (dur <= 0 || t <= a || t >= a + dur) return 0;

  const prop = Math.max(0.05, Math.min(0.95, numeroSeguro(proporcionSubida, 0.35)));
  const pico = a + dur * prop;
  if (t <= pico) {
    return acotar01(progresoTramo(t, a, pico, curva));
  }
  return acotar01(1 - progresoTramo(t, pico, a + dur, curva));
}

/**
 * Calcula el progreso escalonado (stagger) determinista para el elemento `indice` de `total`
 * dentro del intervalo [inicio, fin], garantizando que el primero arranque en `inicio` y el último cierre en `fin`.
 *
 * @param {number} indice Índice 0-based del elemento.
 * @param {number} total Cantidad total de elementos.
 * @param {number} p Progreso [0..1] o tiempo en segundos.
 * @param {object} [opciones={}]
 * @returns {number}
 */
export function escalonar(
  indice,
  total,
  p,
  { inicio = 0.05, fin = 0.75, solape = 0.45, curva = easing.easeOutBack } = {}
) {
  const n = Math.max(1, Math.floor(numeroSeguro(total, 1)));
  const i = Math.max(0, Math.min(n - 1, Math.floor(numeroSeguro(indice, 0))));
  const a = numeroSeguro(inicio, 0.05);
  const b = numeroSeguro(fin, 0.75);
  if (n === 1 || b <= a) return progresoTramo(numeroSeguro(p, 0), a, b, curva);

  const sol = Math.max(0, Math.min(0.95, numeroSeguro(solape, 0.45)));
  const durItem = (b - a) / (1 + (n - 1) * (1 - sol));
  const desfase = durItem * (1 - sol);
  const iniItem = a + i * desfase;
  return progresoTramo(numeroSeguro(p, 0), iniItem, iniItem + durItem, curva);
}

/**
 * Oscilación sinusoidal determinista (útil para flotación, respiración o vibración).
 * `frecuencia` se expresa en radianes/segundo (p. ej. 2 ≈ 0.32 Hz suave).
 *
 * @param {number} t Tiempo en segundos (`tLocal` o `ctx.tGlobal`).
 * @param {object} [opciones={}]
 * @returns {number}
 */
export function oscilacion(t, { frecuencia = 2, amplitud = 1, fase = 0, semilla = 0 } = {}) {
  const tiempo = numeroSeguro(t, 0);
  const freq = numeroSeguro(frecuencia, 2);
  const amp = numeroSeguro(amplitud, 1);
  const faseBase = numeroSeguro(fase, 0);
  const faseSemilla = semilla ? hashDeterminista(semilla) * Math.PI * 2 : 0;
  return Math.sin(tiempo * freq + faseBase + faseSemilla) * amp;
}

/**
 * Crea un sincronizador puro en segundos a partir del objeto estático `ANCLAS` (de `anclasPalabras.js`).
 * Acepta tanto el mapa completo `ANCLAS` + `idONumBeat`, como directamente el objeto del beat (`ANCLAS.beat_05`).
 *
 * @param {object} anclas Objeto `ANCLAS` completo o entrada individual de un beat.
 * @param {string|number} [idONumBeat=1] Identificador (`'beat_05'`) o número (`5`).
 */
export function crearSincronizadorAnclas(anclas, idONumBeat = 1) {
  const id =
    typeof idONumBeat === 'string'
      ? idONumBeat
      : `beat_${String(Math.max(1, Math.floor(numeroSeguro(idONumBeat, 1)))).padStart(2, '0')}`;

  const esObjetoBeatDirecto =
    anclas && typeof anclas === 'object' && !anclas[id] && (Array.isArray(anclas.palabras) || Number.isFinite(anclas.duracion));

  const A = esObjetoBeatDirecto ? anclas : (anclas && anclas[id]) || {};
  const duracion = Number.isFinite(A.duracion) && A.duracion > 0 ? A.duracion : 5;
  const sfxMapa = A.sfx && typeof A.sfx === 'object' ? A.sfx : {};

  const todosSfx = Object.values(sfxMapa)
    .flatMap((v) => (Array.isArray(v) ? v : [v]))
    .filter((v) => Number.isFinite(v))
    .sort((x, y) => x - y);

  const bombaSfx = Array.isArray(sfxMapa.bomba_riser_hit)
    ? sfxMapa.bomba_riser_hit[0]
    : Number.isFinite(sfxMapa.bomba_riser_hit)
      ? sfxMapa.bomba_riser_hit
      : undefined;

  const tBomba = Number.isFinite(A.tBomba)
    ? A.tBomba
    : Number.isFinite(bombaSfx)
      ? bombaSfx
      : Number((duracion * 0.4).toFixed(3));

  /** Devuelve el tiempo en segundos de un SFX por nombre e índice de ocurrencia. */
  function sfx(nombre, respaldo = duracion * 0.5, indice = 0) {
    const entrada = sfxMapa[nombre];
    if (Array.isArray(entrada)) {
      return Number.isFinite(entrada[indice]) ? entrada[indice] : respaldo;
    }
    return Number.isFinite(entrada) ? entrada : respaldo;
  }

  /** Devuelve el n-ésimo tiempo SFX ordenado cronológicamente dentro del beat. */
  function sfxOrdenado(indice = 0, respaldo = duracion * 0.5) {
    return indice >= 0 && indice < todosSfx.length ? todosSfx[indice] : respaldo;
  }

  /** Busca una palabra o frase en `A.palabras` y devuelve `{ t0, t1, encontrada }`. */
  function palabra(buscar, ocurrencia = 0) {
    const lista = Array.isArray(A.palabras) ? A.palabras : [];
    const objetivo = normalizarTextoBusqueda(buscar);
    const tokens = objetivo.split(' ').filter(Boolean);
    if (!lista.length || !tokens.length) {
      return { t0: Number((duracion * 0.45).toFixed(3)), t1: Number((duracion * 0.55).toFixed(3)), encontrada: false };
    }

    let halladas = 0;
    for (let i = 0; i <= lista.length - tokens.length; i += 1) {
      let coincide = true;
      for (let j = 0; j < tokens.length; j += 1) {
        if (!normalizarTextoBusqueda(lista[i + j]?.txt).includes(tokens[j])) {
          coincide = false;
          break;
        }
      }
      if (coincide) {
        if (halladas === ocurrencia) {
          const t0 = numeroSeguro(lista[i]?.t0, duracion * 0.45);
          const t1 = numeroSeguro(lista[i + tokens.length - 1]?.t1, t0 + 0.35);
          return { t0, t1, encontrada: true };
        }
        halladas += 1;
      }
    }

    return { t0: Number((duracion * 0.45).toFixed(3)), t1: Number((duracion * 0.55).toFixed(3)), encontrada: false };
  }

  /** Devuelve una ventana temporal lista para `ventanaOpacidad` o `progresoTramo` alrededor de una palabra. */
  function ventanaPalabra(buscar, { ocurrencia = 0, margenAntes = 0.05, margenDespues = 0.15 } = {}) {
    const hallada = palabra(buscar, ocurrencia);
    const inicio = Math.max(0, hallada.t0 - numeroSeguro(margenAntes, 0.05));
    const fin = Math.min(duracion, Math.max(inicio + 0.05, hallada.t1 + numeroSeguro(margenDespues, 0.15)));
    return { inicio, fin, duracion: Number((fin - inicio).toFixed(3)), encontrada: hallada.encontrada };
  }

  return {
    id,
    A,
    duracion,
    tBomba,
    sfxMapa,
    sfx,
    sfxOrdenado,
    palabra,
    ventanaPalabra,
  };
}

function leerTriada(valor, respaldo) {
  if (Array.isArray(valor)) {
    return [numeroSeguro(valor[0], respaldo[0]), numeroSeguro(valor[1], respaldo[1]), numeroSeguro(valor[2], respaldo[2])];
  }
  if (valor && typeof valor === 'object') {
    return [numeroSeguro(valor.x, respaldo[0]), numeroSeguro(valor.y, respaldo[1]), numeroSeguro(valor.z, respaldo[2])];
  }
  if (Number.isFinite(valor)) {
    return [valor, valor, valor];
  }
  return respaldo;
}

/**
 * Aplica una entrada determinista a cualquier `THREE.Object3D` sin acumular derivas al hacer scrub.
 *
 * @param {object} obj3D Malla o grupo 3D (`position`, `rotation`, `scale`, `visible`).
 * @param {number} p Progreso normalizado [0..1].
 * @param {object} [opciones={}]
 * @returns {number} Factor aplicado según la curva.
 */
export function aplicarEntrada3D(
  obj3D,
  p,
  {
    tipo = 'pop',
    direccion = 'arriba',
    distancia = 1.6,
    escalaBase = 1,
    posicionBase = null,
    rotacionBase = null,
    curva = easing.easeOutBack,
  } = {}
) {
  if (!obj3D || !obj3D.position || !obj3D.scale) return 0;

  if (!obj3D.userData) obj3D.userData = {};
  if (!obj3D.userData._posBaseEntrada) {
    obj3D.userData._posBaseEntrada = [obj3D.position.x, obj3D.position.y, obj3D.position.z];
  }
  if (!obj3D.userData._rotBaseEntrada && obj3D.rotation) {
    obj3D.userData._rotBaseEntrada = [obj3D.rotation.x, obj3D.rotation.y, obj3D.rotation.z];
  }

  const posBase = posicionBase ? leerTriada(posicionBase, obj3D.userData._posBaseEntrada) : obj3D.userData._posBaseEntrada;
  const rotBase = rotacionBase
    ? leerTriada(rotacionBase, obj3D.userData._rotBaseEntrada || [0, 0, 0])
    : obj3D.userData._rotBaseEntrada || [0, 0, 0];
  const escBase = leerTriada(escalaBase, [1, 1, 1]);

  const u = acotar01(p);
  if (u <= 0.001) {
    obj3D.visible = false;
    obj3D.position.set(posBase[0], posBase[1], posBase[2]);
    if (obj3D.rotation) obj3D.rotation.set(rotBase[0], rotBase[1], rotBase[2]);
    obj3D.scale.set(0.001, 0.001, 0.001);
    return 0;
  }

  obj3D.visible = true;
  const fnCurva = typeof curva === 'function' ? curva : easing.easeOutBack;
  const q = fnCurva(u);
  const [dx, dy, dz] = vectorDireccion3D(direccion);
  const dist = numeroSeguro(distancia, 1.6);

  if (tipo === 'caida') {
    const qCaida = (curva === easing.easeOutBack ? easing.easeOutBounce : fnCurva)(u);
    const s = Math.max(0.001, mezclar(0.82, 1, acotar01(u * 2.5)));
    obj3D.position.set(
      mezclar(posBase[0] + dx * dist, posBase[0], qCaida),
      mezclar(posBase[1] + dy * dist, posBase[1], qCaida),
      mezclar(posBase[2] + dz * dist, posBase[2], qCaida)
    );
    if (obj3D.rotation) obj3D.rotation.set(rotBase[0], rotBase[1], rotBase[2]);
    obj3D.scale.set(escBase[0] * s, escBase[1] * s, escBase[2] * s);
    return qCaida;
  }

  if (tipo === 'deslizar') {
    const qDes = (curva === easing.easeOutBack ? easing.easeOutCubic : fnCurva)(u);
    obj3D.position.set(
      mezclar(posBase[0] + dx * dist, posBase[0], qDes),
      mezclar(posBase[1] + dy * dist, posBase[1], qDes),
      mezclar(posBase[2] + dz * dist, posBase[2], qDes)
    );
    if (obj3D.rotation) obj3D.rotation.set(rotBase[0], rotBase[1], rotBase[2]);
    obj3D.scale.set(escBase[0], escBase[1], escBase[2]);
    return qDes;
  }

  if (tipo === 'giro') {
    const s = Math.max(0.001, mezclar(0.25, 1, q));
    obj3D.position.set(posBase[0], posBase[1], posBase[2]);
    if (obj3D.rotation) {
      obj3D.rotation.set(rotBase[0], rotBase[1] + mezclar(Math.PI * 0.5, 0, q), rotBase[2]);
    }
    obj3D.scale.set(escBase[0] * s, escBase[1] * s, escBase[2] * s);
    return q;
  }

  // 'pop' o 'escala'
  const qEsc = tipo === 'escala' && curva === easing.easeOutBack ? easing.easeOutCubic(u) : q;
  const s = Math.max(0.001, qEsc);
  obj3D.position.set(posBase[0], posBase[1], posBase[2]);
  if (obj3D.rotation) obj3D.rotation.set(rotBase[0], rotBase[1], rotBase[2]);
  obj3D.scale.set(escBase[0] * s, escBase[1] * s, escBase[2] * s);
  return qEsc;
}

/**
 * Aplica una entrada determinista a objetos 2D (`obj2D.poner({ x, y, s, r, op })`, compatible con `@libreria/papel2d`).
 * También devuelve el estado calculado `{ x, y, s, r, op }` para composición pura.
 *
 * @param {object|null} obj2D Objeto con método `.poner()` o `null` si se usa solo para calcular el estado.
 * @param {number} p Progreso normalizado [0..1].
 * @param {object} [opciones={}]
 * @returns {{ x:number, y:number, s:number, r:number, op:number }}
 */
export function aplicarEntrada2D(
  obj2D,
  p,
  {
    tipo = 'pop',
    direccion = 'abajo',
    distancia = 60,
    x = 360,
    y = 560,
    s = 1,
    r = 0,
    opacidadMax = 1,
    curva = easing.easeOutBack,
  } = {}
) {
  const u = acotar01(p);
  const opMax = acotar01(opacidadMax);

  if (u <= 0.001) {
    const oculto = { x, y, s: 0, r, op: 0 };
    if (obj2D && typeof obj2D.poner === 'function') obj2D.poner(oculto);
    return oculto;
  }

  const fnCurva = typeof curva === 'function' ? curva : easing.easeOutBack;
  const [dx, dy] = vectorDireccion2D(direccion);
  const dist = numeroSeguro(distancia, 60);

  let estado;
  if (tipo === 'deslizar') {
    const q = (curva === easing.easeOutBack ? easing.easeOutCubic : fnCurva)(u);
    estado = {
      x: mezclar(x + dx * dist, x, q),
      y: mezclar(y + dy * dist, y, q),
      s,
      r,
      op: acotar01(u * 2.4) * opMax,
    };
  } else if (tipo === 'sello') {
    const q = fnCurva(u);
    estado = {
      x,
      y,
      s: Math.max(0.01, mezclar(s * 1.45, s, q)),
      r: r + mezclar(-8, 0, q),
      op: acotar01(u * 4.5) * opMax,
    };
  } else if (tipo === 'rebote') {
    const q = (curva === easing.easeOutBack ? easing.easeOutBounce : fnCurva)(u);
    estado = {
      x: mezclar(x + dx * dist, x, q),
      y: mezclar(y + dy * dist, y, q),
      s: Math.max(0.01, mezclar(s * 0.82, s, acotar01(u * 2))),
      r,
      op: acotar01(u * 3) * opMax,
    };
  } else {
    // 'pop'
    const q = fnCurva(u);
    estado = {
      x,
      y,
      s: Math.max(0.01, mezclar(0.01, s, q)),
      r,
      op: acotar01(u * 3.2) * opMax,
    };
  }

  if (obj2D && typeof obj2D.poner === 'function') {
    obj2D.poner(estado);
  }
  return estado;
}
