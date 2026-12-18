// ladrillos_props.js — props ilustrados de «Los ladrillos sin nombre» (construir_terreno_suegros).
// Escenas físicas en SVG con sub-piezas animables (`data-p`), contorno tinta 4 px y sombra dura.
// Ninguna es una caja con texto: el texto completo vive en la voz y en los subtítulos karaoke.
import {
  C,
  svgObj,
  pieza,
  piezas,
  nuevoId,
  rect,
  circ,
  elipse,
  path,
  poligono,
  linea,
  texto,
  grupo,
  hash01,
  mezclaColor,
  ease,
  mezcla,
  clamp01,
  girarSobre,
} from './ladrillos_base.js';

const K = C.tinta;
const RAD = Math.PI / 180;
const GRADOS = (r) => (r / Math.PI) * 180;

// ───────────────────────── Piezas sueltas ─────────────────────────

export function crearLadrillo(padre, { w = 86, h = 38, color = C.terracota, sombra = 6 } = {}) {
  return svgObj(padre, w + 8, h + 8, rect(4, 4, w, h, color, { rx: 4 }) + linea(14, 13, w - 6, 13, '#F49A80', { ancho: 4 }), { sombra });
}

export function crearMoneda(padre, { r = 22, color = C.doradoClaro, sombra = 5 } = {}) {
  const d = r * 2 + 8;
  return svgObj(padre, d, d, circ(r + 4, r + 4, r, color) + circ(r + 4, r + 4, r - 8, 'none', { trazo: 3 }) + texto(r + 4, r + 4 + r * 0.5, '$', { fs: r * 1.3 }), { sombra });
}

/** Llave horizontal con el ojo a la derecha; el pivote de giro es el ojo. */
export function crearLlave(padre, { color = C.dorado, sombra = 6 } = {}) {
  return svgObj(
    padre,
    270,
    110,
    circ(215, 55, 40, color) + circ(215, 55, 17, C.blanco) + rect(40, 43, 150, 24, color, { rx: 8 }) +
      rect(40, 66, 18, 30, color, { rx: 4 }) + rect(76, 66, 14, 24, color, { rx: 4 }) +
      circ(215, 55, 40, 'none', { trazo: 4 }),
    { sombra }
  );
}

/** Candado metálico con arco independiente (`P.arco`) para abrirlo de golpe. */
export function crearCandado(padre, { color = C.rojo, etiqueta = '', sombra = 6 } = {}) {
  const arco = `M54 88 v-30 a36 36 0 0 1 72 0 v30`;
  const o = svgObj(
    padre,
    180,
    190,
    grupo('arco', path(arco, 'none', { trazo: 20 }) + path(arco, 'none', { trazo: 9, stroke: C.metal })) +
      grupo('cuerpo', rect(28, 84, 124, 94, color, { rx: 16 }) + circ(90, 118, 9, K, { trazo: 2 }) + rect(85, 122, 10, 22, K, { rx: 4, trazo: 0 }) +
        (etiqueta ? rect(42, 136, 96, 28, C.blanco, { rx: 6 }) + texto(90, 156.5, etiqueta, { fs: 16, color }) : '')),
    { sombra }
  );
  const P = piezas(o, { arco: [90, 58], cuerpo: [90, 131] });
  return { ...o, P, punto: { x: 90, y: 131 } };
}

/** Destello circular tipo sello notarial con texto corto o check. */
export function crearSello(padre, { texto: t = '', color = C.rojo, d = 150, check = false, sombra = 5 } = {}) {
  const r = d / 2 - 4;
  let dib = circ(r + 4, r + 4, r, 'none', { trazo: 9, stroke: color }) +
    circ(r + 4, r + 4, r - 13, 'none', { trazo: 3, stroke: color, extra: 'stroke-dasharray="9 7"' });
  if (check) dib += path(`M${r * 0.62} ${r + 4} L${r * 0.9} ${r + 4 + r * 0.28} L${r * 1.42} ${r + 4 - r * 0.3}`, 'none', { trazo: 12, stroke: color }) ;
  if (t) dib += texto(r + 4, r + 4 + (check ? r * 0.68 : 9), t, { fs: t.length > 7 ? 22 : 30, color });
  return svgObj(padre, d, d, dib, { sombra });
}

/** Insignia verde con check que se traza sola (`.trazar(q)`). */
export function crearCheck(padre, { d = 90, color = C.verde, sombra = 5 } = {}) {
  const o = svgObj(padre, d, d, circ(d / 2, d / 2, d / 2 - 5, color) + path(`M${d * 0.28} ${d * 0.53} L${d * 0.44} ${d * 0.68} L${d * 0.74} ${d * 0.36}`, 'none', { trazo: 10, stroke: C.blanco, p: 'check', extra: 'stroke-dasharray="100" stroke-dashoffset="100"' }), { sombra });
  return { ...o, trazar(q) { o.q('[data-p="check"]').setAttribute('stroke-dashoffset', String(100 * (1 - clamp01(q)))); } };
}

/** Equis de brochazo en dos trazos reales (`.trazar(q)`). */
export function crearTachado(padre, { color = C.rojo, w = 220, h = 220, ancho = 24, sombra = 4 } = {}) {
  const L = Math.hypot(w, h) * 0.86;
  const trazo = (x1, y1, x2, y2, p) => linea(x1, y1, x2, y2, color, { ancho, p, extra: `stroke-dasharray="${L.toFixed(0)}" stroke-dashoffset="${L.toFixed(0)}"` });
  const o = svgObj(padre, w + 40, h + 40, trazo(20, 20, w + 20, h + 20, 't0') + trazo(w + 20, 20, 20, h + 20, 't1'), { sombra });
  return {
    ...o,
    trazar(q) {
      o.q('[data-p="t0"]').setAttribute('stroke-dashoffset', String(L * (1 - clamp01(q * 2))));
      o.q('[data-p="t1"]').setAttribute('stroke-dashoffset', String(L * (1 - clamp01(q * 2 - 1))));
    },
  };
}

/** Placa de etiqueta corta (2–4 palabras) dentro de un objeto. */
export function crearEtiqueta(padre, t, { fs = 22, fondo = C.blanco, color = K, borde = 4, rx = 8, sombra = 6, peso = 0.7 } = {}) {
  const w = Math.round(t.length * fs * peso + 26);
  const h = Math.round(fs * 1.4 + 12);
  return svgObj(padre, w, h, rect(borde / 2, borde / 2, w - borde, h - borde, fondo, { rx, trazo: borde }) + texto(w / 2, h / 2 + fs * 0.36, t, { fs, color }), { sombra });
}

export function crearNube(padre, { color = '#5B6472', w = 260, sombra = 5 } = {}) {
  const h = w * 0.6;
  const s = w / 260;
  return svgObj(
    padre,
    w,
    h,
    circ(70 * s, 120 * s, 46 * s, color) + circ(130 * s, 90 * s, 60 * s, color) + circ(195 * s, 122 * s, 46 * s, color) +
      rect(40 * s, 120 * s, 180 * s, 40 * s, color, { rx: 20 * s }),
    { sombra }
  );
}

/** Billete rojo de deuda con llamas en la esquina. */
export function crearBilleteDeuda(padre, { sombra = 6 } = {}) {
  return svgObj(
    padre,
    260,
    150,
    path('M232 20 q30 6 16 40 q22 -8 10 -36 q-10 -18 -26 -4 Z', C.amarillo, { trazo: 3 }) +
      rect(10, 34, 220, 104, C.rojo, { rx: 10 }) + rect(22, 46, 196, 80, 'none', { trazo: 3 }) +
      texto(120, 96, 'DEUDA', { fs: 40, color: C.blanco }) + texto(120, 120, '$ $ $', { fs: 18, color: C.blanco }),
    { sombra }
  );
}

// ───────────────────────── Casa de ladrillos ─────────────────────────

/**
 * Casa de dos pisos sobre su terreno: planta baja con placa, losa, 2º piso de 10 ladrillos
 * individuales con ventana y techo a dos aguas. Todas las piezas se animan por separado.
 */
export function crearCasaLadrillos(padre, { etiqueta = 'SUEGROS', sombra = 8 } = {}) {
  const id = nuevoId('casa');
  const BW = 86;
  const BH = 38;
  const COLUMNAS = [80, 172, 264, 356];

  // Orden de apilado: de abajo hacia arriba. El hueco central de la fila del medio es la ventana.
  const orden = [[214, 0], [214, 1], [214, 2], [214, 3], [170, 0], [170, 3], [126, 0], [126, 1], [126, 2], [126, 3]];
  let muro = rect(76, 120, 368, 138, '#F4C9B8', { rx: 6 });
  const centros = orden.map(([y, c], i) => {
    const x = COLUMNAS[c];
    muro += grupo(`ladrillo${i}`, rect(x, y, BW, BH, C.terracota, { rx: 4 }) + linea(x + 10, y + 9, x + BW - 10, y + 9, '#F49A80', { ancho: 4 }));
    return [x + BW / 2, y + BH / 2];
  });
  muro += rect(170, 166, 180, 46, C.vidrio) + linea(260, 166, 260, 212, K, { ancho: 3 }) + linea(170, 189, 350, 189, K, { ancho: 3 });
  muro += rect(170, 166, 180, 46, C.amarillo, { trazo: 0, p: 'luzPiso2', extra: 'opacity="0"' });

  const ventanita = (x, p) =>
    rect(x, 292, 66, 54, C.vidrio) + linea(x + 33, 292, x + 33, 346, K, { ancho: 3 }) + linea(x, 319, x + 66, 319, K, { ancho: 3 }) +
    rect(x, 292, 66, 54, C.amarillo, { trazo: 0, p, extra: 'opacity="0"' });
  const piso1 = rect(80, 262, 360, 148, C.cemento) +
    rect(238, 318, 44, 92, C.azulLey) + circ(274, 366, 3.5, C.dorado, { trazo: 2 }) +
    rect(212, 270, 96, 26, C.blanco) + texto(260, 289.5, etiqueta, { fs: 15 }) +
    ventanita(112, 'luz1a') + ventanita(342, 'luz1b');

  const techo = rect(352, 46, 36, 56, '#8E5A3C') +
    poligono([[52, 130], [260, 16], [468, 130]], C.techo) + linea(96, 110, 260, 22, '#D9603F', { ancho: 7 }) + rect(52, 122, 416, 12, K, { rx: 4 });

  const suelo = path(`M30 412 q22 -16 44 0${' t44 0'.repeat(9)} V430 H30 Z`, C.cesped) +
    rect(46, 424, 428, 32, C.tierra, { rx: 8 }) +
    [0, 1, 2, 3].map((i) => elipse(96 + i * 110, 440, 9, 5, '#A98452', { trazo: 0 })).join('');

  const casa = grupo('piso1', piso1) + rect(68, 250, 384, 14, K, { rx: 5, p: 'losa' }) + grupo('piso2', muro) + grupo('techo', techo);

  // Cuatro rebanadas verticales (tipo pastel) recortan la misma casa con clipPath.
  const bordes = [40, 164, 260, 356, 480];
  let clips = '';
  let rebanadas = '';
  for (let k = 0; k < 4; k += 1) {
    clips += `<clipPath id="${id}c${k}"><rect x="${bordes[k]}" y="0" width="${bordes[k + 1] - bordes[k]}" height="412"/></clipPath>`;
    rebanadas += `<g data-p="reb${k}" clip-path="url(#${id}c${k})" display="none"><use href="#${id}"/></g>`;
  }
  const o = svgObj(padre, 520, 470, `<defs><g id="${id}">${casa}</g>${clips}</defs>` + grupo('suelo', suelo) + grupo('entera', `<use href="#${id}"/>`) + rebanadas, { sombra });

  const P = piezas(o, {
    suelo: [250, 428], entera: [260, 213], reb0: [102, 213], reb1: [212, 213], reb2: [308, 213], reb3: [418, 213],
    piso1: [260, 336], losa: [260, 257], piso2: [260, 189], techo: [260, 84], luzPiso2: [260, 189], luz1a: [145, 319], luz1b: [375, 319],
  });
  centros.forEach(([cx, cy], i) => { P[`ladrillo${i}`] = pieza(o.q(`[data-p="ladrillo${i}"]`), cx, cy); });
  const muros = o.qa('[data-p^="ladrillo"] rect');
  const ventana = (nodo, q) => nodo.setAttribute('opacity', clamp01(q).toFixed(3));

  const api = {
    ...o,
    P,
    /** Apila los ladrillos del 2º piso de abajo hacia arriba (`q` 0 → 1) con caída y rebote. */
    apilarLadrillos(q) {
      const n = centros.length;
      centros.forEach(([, cy], i) => {
        const u = clamp01(q * n - i);
        P[`ladrillo${i}`].poner({ y: cy - (1 - ease.rebote(u)) * 230, op: clamp01(u * 6) });
      });
    },
    /** El 2º piso completo (muro + techo) se despega de la losa. */
    levantarSegundoPiso(q, alto = 90) {
      const giro = -3 * q;
      const p2 = girarSobre(260, 189, 260, 250, giro * RAD, 0, -alto * q);
      const tj = girarSobre(260, 84, 260, 250, giro * RAD, 0, -alto * q);
      P.piso2.poner({ x: p2.x, y: p2.y, r: giro });
      P.techo.poner({ x: tj.x, y: tj.y, r: giro });
    },
    /** Parte la casa en 4 rebanadas que se separan hacia los lados (`q` 0 = entera). */
    partirEnCuatro(q, { separacion = 56, alto = 0 } = {}) {
      const cortado = q > 0.001;
      P.entera.nodo.setAttribute('display', cortado ? 'none' : 'inline');
      [0, 1, 2, 3].forEach((k) => {
        const reb = P[`reb${k}`];
        reb.nodo.setAttribute('display', cortado ? 'inline' : 'none');
        if (cortado) reb.poner({ x: reb.cx + (k - 1.5) * separacion * q, y: reb.cy + alto * q * [0.5, 1, 1, 0.5][k], r: (k - 1.5) * 4 * q });
      });
    },
    /** Tiñe los ladrillos del 2º piso hacia otro color. */
    teñir(q, color = C.rojo) {
      muros.forEach((m) => m.setAttribute('fill', mezclaColor(C.terracota, color, q)));
    },
    /** Enciende la luz de una ventana: `'piso2'`, `'izq'` o `'der'`. */
    luz(cual, q) {
      if (cual === 'piso2') ventana(P.luzPiso2.nodo, q);
      if (cual === 'izq') ventana(P.luz1a.nodo, q);
      if (cual === 'der') ventana(P.luz1b.nodo, q);
    },
  };
  api.partirEnCuatro(0);
  return api;
}

// ───────────────────────── Grúa con escritura ─────────────────────────

/** Grúa de obra amarilla: torre, pluma con celosía, cable, escritura dorada colgada y gancho. */
export function crearGruaEscritura(padre, { sombra = 6 } = {}) {
  const HX = 320;
  let celosiaPluma = '';
  for (let x = 56; x < 596; x += 44) celosiaPluma += linea(x, 8, x + 44, 34, K, { ancho: 2.5 }) + linea(x + 44, 8, x, 34, K, { ancho: 2.5 });
  let celosiaTorre = '';
  for (let y = 86; y < 296; y += 42) celosiaTorre += linea(614, y, 654, y + 42, K, { ancho: 2.5 }) + linea(654, y, 614, y + 42, K, { ancho: 2.5 });

  const torre = rect(612, 0, 44, 300, C.amarillo, { rx: 4 }) + celosiaTorre + rect(598, 38, 72, 48, C.azulLey, { rx: 8 }) + rect(610, 46, 40, 22, C.vidrio, { rx: 4 });
  const pluma = rect(40, 4, 600, 34, C.amarillo, { rx: 6 }) + celosiaPluma + rect(636, 0, 50, 42, K, { rx: 6 });
  const gancho = grupo(
    'gancho',
    rect(-46, -80, 92, 58, '#FFF3D1', { rx: 4 }) + rect(-54, -86, 108, 14, C.dorado, { rx: 7 }) + rect(-54, -34, 108, 14, C.dorado, { rx: 7 }) +
      linea(-30, -64, 30, -64, '#B9A77A', { ancho: 3 }) + linea(-30, -52, 22, -52, '#B9A77A', { ancho: 3 }) + circ(18, -52, 9, C.rojo, { trazo: 3 }) +
      rect(-16, -14, 32, 28, C.metal, { rx: 6 }) + path('M0 14 v8 a15 15 0 1 1 -30 0 v-4', 'none', { trazo: 8 })
  );
  const o = svgObj(
    padre,
    700,
    300,
    grupo('torre', torre) + grupo('pluma', pluma) +
      `<line data-p="cable" x1="${HX}" y1="38" x2="${HX}" y2="36" stroke="${K}" stroke-width="4"/>` +
      gancho,
    { sombra }
  );
  // El gancho se dibuja alrededor de su polea (origen): su centro de pieza es (0, 0).
  const P = piezas(o, { torre: [634, 150], pluma: [340, 21], gancho: [0, 0] });
  const cable = o.q('[data-p="cable"]');

  return {
    ...o,
    P,
    /** Coloca el gancho (punto de enganche = centro de la polea); la punta del gancho queda 39 px abajo. */
    ganchoEn(x, y, { r = 0, op = 1 } = {}) {
      P.gancho.poner({ x, y, r, op });
      cable.setAttribute('x1', x.toFixed(1));
      cable.setAttribute('x2', x.toFixed(1));
      cable.setAttribute('y2', (y - 86).toFixed(1));
      cable.setAttribute('opacity', clamp01(op).toFixed(3));
    },
  };
}

// ───────────────────────── Personaje de obra ─────────────────────────

/**
 * Personaje de papel: cabeza con casco, ojos y boca cambiantes y dos brazos articulados.
 * Los ángulos de brazo están en grados desde el reposo (positivo = giro horario en pantalla).
 */
export function crearPersonajeObra(padre, { camisa = C.azulLey, casco = true, sombra = 6 } = {}) {
  const ojos = {
    normal: circ(95, 74, 5, K, { trazo: 0 }) + circ(125, 74, 5, K, { trazo: 0 }),
    feliz: path('M88 77 q7 -10 14 0', 'none', { trazo: 4.5 }) + path('M118 77 q7 -10 14 0', 'none', { trazo: 4.5 }),
    susto: circ(95, 74, 10, C.blanco, { trazo: 3 }) + circ(125, 74, 10, C.blanco, { trazo: 3 }) + circ(97, 72, 4, K, { trazo: 0 }) + circ(127, 72, 4, K, { trazo: 0 }),
    cerrar: linea(88, 74, 102, 74, K, { ancho: 4 }) + linea(118, 74, 132, 74, K, { ancho: 4 }),
  };
  const bocas = {
    sonrisa: path('M94 95 q16 15 32 0', 'none', { trazo: 4.5 }),
    o: elipse(110, 100, 8, 10, K),
    triste: path('M94 106 q16 -13 32 0', 'none', { trazo: 4.5 }),
    recta: linea(94, 100, 126, 100, K, { ancho: 4.5 }),
  };
  const variante = (prefijo, tabla) => Object.entries(tabla).map(([k, dib]) => grupo(`${prefijo}${k}`, dib, `display="none"`)).join('');
  const brazo = (x, x2) => grupo(
    `brazo${x < 110 ? 'Izq' : 'Der'}`,
    linea(x, 134, x2, 186, K, { ancho: 22 }) + linea(x, 134, x2, 186, camisa, { ancho: 12 }) + circ(x2, 186, 11, C.piel)
  );

  const o = svgObj(
    padre,
    220,
    300,
    rect(82, 214, 26, 58, C.azulLey, { rx: 8 }) + rect(112, 214, 26, 58, C.azulLey, { rx: 8 }) +
      rect(76, 266, 38, 18, K, { rx: 8 }) + rect(106, 266, 38, 18, K, { rx: 8 }) +
      rect(70, 116, 80, 104, camisa, { rx: 18 }) + rect(82, 122, 14, 92, C.amarillo, { rx: 4 }) + rect(124, 122, 14, 92, C.amarillo, { rx: 4 }) + rect(70, 186, 80, 12, C.amarillo, { trazo: 0 }) +
      circ(110, 76, 42, C.piel) +
      grupo('pelo', path('M68 70 a42 42 0 0 1 84 0 q-12 -17 -42 -17 q-30 0 -42 17 Z', '#3B2A1E'), `display="${casco ? 'none' : 'inline'}"`) +
      grupo('casco', path('M64 62 a46 46 0 0 1 92 0 Z', C.amarillo) + rect(54, 58, 112, 12, C.amarillo, { rx: 6 }), `display="${casco ? 'inline' : 'none'}"`) +
      variante('ojo', ojos) + variante('boca', bocas) +
      brazo(76, 48) + brazo(144, 176),
    { sombra }
  );
  const P = piezas(o, { brazoIzq: [76, 134], brazoDer: [144, 134] });
  const mostrar = (prefijo, cual) => Object.keys(prefijo === 'ojo' ? ojos : bocas).forEach((k) => o.q(`[data-p="${prefijo}${k}"]`).setAttribute('display', k === cual ? 'inline' : 'none'));

  const GESTOS = {
    construye: { ojo: 'normal', boca: 'sonrisa', brazos: [15, -62] },
    feliz: { ojo: 'feliz', boca: 'sonrisa', brazos: [135, -135] },
    asustado: { ojo: 'susto', boca: 'o', brazos: [150, -150] },
    rechaza: { ojo: 'normal', boca: 'recta', brazos: [118, -118] },
    toma: { ojo: 'normal', boca: 'sonrisa', brazos: [10, -95] },
    triste: { ojo: 'cerrar', boca: 'triste', brazos: [0, 0] },
    senala: { ojo: 'normal', boca: 'sonrisa', brazos: [0, -165] },
    calma: { ojo: 'normal', boca: 'sonrisa', brazos: [8, -8] },
  };
  const brazos = (izq = 0, der = 0) => {
    P.brazoIzq.poner({ r: izq });
    P.brazoDer.poner({ r: der });
  };
  return {
    ...o,
    P,
    /** Cambia cara y postura de brazos: 'construye' | 'feliz' | 'asustado' | 'rechaza' | 'toma' | 'triste' | 'senala' | 'calma'. */
    gesto(nombre) {
      const g = GESTOS[nombre] || GESTOS.calma;
      mostrar('ojo', g.ojo);
      mostrar('boca', g.boca);
      brazos(...g.brazos);
    },
    brazos,
  };
}

// ───────────────────────── Tres papeles con candado ─────────────────────────

/** Tres pergaminos notariales con cinta, sello de lacre y candado; el tercero llega encadenado con «???». */
export function crearCandadosPapel(padre, { sombra = 8 } = {}) {
  const XS = [110, 320, 530];
  const CINTA = [C.verde, C.azulLey, C.rojo];
  let dib = '';
  XS.forEach((x, i) => {
    const oscuro = i === 2;
    const hoja = oscuro ? K : '#FFF9EC';
    const tinta = oscuro ? '#3A404A' : '#D5CBB3';
    const icono = i === 0
      ? rect(x - 14, 70, 62, 42, C.mentaSolucion, { rx: 4 }) + linea(x + 17, 70, x + 17, 112, C.verde, { ancho: 3, extra: 'stroke-dasharray="6 5"' })
      : i === 1
        ? circ(x + 30, 91, 16, C.doradoClaro) + circ(x + 30, 91, 7, C.blanco, { trazo: 2 }) + rect(x - 14, 87, 30, 8, C.doradoClaro, { rx: 3 })
        : texto(x + 12, 106, '???', { fs: 42, color: C.rojo });
    const pergamino =
      rect(x - 62, 52, 124, 136, hoja, { rx: 8 }) + icono +
      rect(x - 14, 126, 72, 7, tinta, { rx: 3, trazo: 0 }) + rect(x - 14, 142, 72, 7, tinta, { rx: 3, trazo: 0 }) + rect(x - 14, 158, 48, 7, tinta, { rx: 3, trazo: 0 }) +
      rect(x - 74, 42, 148, 20, '#EADFC6', { rx: 10 }) + rect(x - 74, 178, 148, 20, '#EADFC6', { rx: 10 }) +
      rect(x - 54, 42, 18, 150, CINTA[i], { rx: 4 }) + circ(x - 45, 186, 16, CINTA[i]) +
      (oscuro
        ? [0, 1, 2, 3, 4].map((k) => elipse(x - 58 + k * 29, 66 + k * 28, 19, 11, C.metal, { extra: `transform="rotate(-42 ${x - 58 + k * 29} ${66 + k * 28})"` })).join('')
        : '');
    const arco = `M${x - 16} 224 v-16 a16 16 0 0 1 32 0 v16`;
    dib += grupo(`pergamino${i}`, pergamino) +
      grupo(`arco${i}`, path(arco, 'none', { trazo: 18 }) + path(arco, 'none', { trazo: 8, stroke: C.metal })) +
      grupo(`candado${i}`, rect(x - 28, 216, 56, 46, oscuro ? C.rojo : C.metal, { rx: 9 }) + circ(x, 234, 5, K, { trazo: 2 }) + rect(x - 3, 236, 6, 12, K, { rx: 2, trazo: 0 }));
  });
  const o = svgObj(padre, 640, 275, dib, { sombra });
  const P = {};
  XS.forEach((x, i) => {
    P[`pergamino${i}`] = pieza(o.q(`[data-p="pergamino${i}"]`), x, 120);
    P[`arco${i}`] = pieza(o.q(`[data-p="arco${i}"]`), x, 206);
    P[`candado${i}`] = pieza(o.q(`[data-p="candado${i}"]`), x, 239);
  });
  const tres = (i, fn) => ['pergamino', 'arco', 'candado'].forEach((k) => fn(P[`${k}${i}`]));

  const api = {
    ...o,
    P,
    /** Hace caer el papel `i` desde arriba (`q` 0 → 1) y encaja su candado al aterrizar. */
    entrar(i, q) {
      const u = clamp01(q);
      P[`pergamino${i}`].poner({ y: 120 - (1 - ease.rebote(u)) * 300, op: clamp01(u * 5) });
      const v = ease.back(clamp01((u - 0.6) / 0.4));
      P[`candado${i}`].poner({ s: Math.max(0.01, v), op: clamp01((u - 0.55) * 8) });
      P[`arco${i}`].poner({ s: Math.max(0.01, v), op: clamp01((u - 0.55) * 8) });
    },
    resaltar(i, { s = 1, op = 1 } = {}) {
      tres(i, (p) => p.poner({ s, op }));
    },
    atenuar(i, op) {
      tres(i, (p) => p.poner({ op }));
    },
    /** Vibración violenta del candado 3 alrededor de su sitio. */
    vibrar3(t, amp) {
      const dx = Math.sin(t * 46) * amp;
      P.arco2.poner({ x: XS[2] + dx });
      P.candado2.poner({ x: XS[2] + dx });
    },
    /** El arco del candado 3 salta abierto (`q` 0 → 1). */
    abrir3(q) {
      P.arco2.poner({ y: 206 - 16 * q, r: -38 * q, op: 1 - clamp01(q) });
    },
  };
  return api;
}

// ───────────────────────── Recibos volando ─────────────────────────

/** Abanico de 5 recibos de ferretería con brochazo rojo en dos trazos reales. */
export function crearRecibosVolando(padre, { sombra = 6 } = {}) {
  const BASE = [-36, -18, 0, 18, 36];
  let dib = '';
  const iconos = [
    rect(-30, -222, 60, 54, '#E9DCC6', { rx: 10 }) + texto(0, -186, 'C', { fs: 30 }),
    rect(-32, -218, 28, 18, C.terracota, { rx: 3 }) + rect(4, -218, 28, 18, C.terracota, { rx: 3 }) + rect(-14, -196, 28, 18, C.terracota, { rx: 3 }),
    path('M-26 -222 L26 -222 L0 -186 Z', C.metal) + rect(-6, -188, 12, 30, '#8B5E3C', { rx: 4 }),
    texto(0, -194, '$', { fs: 52, color: C.verde }),
    rect(-26, -220, 52, 44, C.azulLey, { rx: 6 }) + circ(0, -220, 20, 'none', { trazo: 4 }),
  ];
  BASE.forEach((ang, i) => {
    dib += grupo(
      `recibo${i}`,
      path('M-48 -236 H48 V-8 l-12 8 l-12 -8 l-12 8 l-12 -8 l-12 8 l-12 -8 l-12 8 l-12 -8 Z', C.blanco, { rx: 0 }) +
        rect(-48, -236, 96, 26, [C.mentaSolucion, C.celesteMapa, C.cremaDorado, '#FBE7DE', '#F7CFC5'][i], { rx: 0 }) +
        iconos[i] +
        [-150, -128, -106, -84].map((y, k) => rect(-34, y, k === 3 ? 44 : 68, 7, '#C9CFD8', { rx: 3, trazo: 0 })).join(''),
      `transform="rotate(${ang} 320 340) translate(320 340)"`
    );
  });
  const L = Math.hypot(340, 300);
  dib += `<g data-p="tachado" opacity="0">` +
    linea(150, 20, 490, 320, C.rojo, { ancho: 26, p: 't0', extra: `stroke-dasharray="${L.toFixed(0)}" stroke-dashoffset="${L.toFixed(0)}"` }) +
    linea(490, 20, 150, 320, C.rojo, { ancho: 26, p: 't1', extra: `stroke-dasharray="${L.toFixed(0)}" stroke-dashoffset="${L.toFixed(0)}"` }) + `</g>`;
  const o = svgObj(padre, 640, 380, dib, { sombra });
  const P = {};
  // Cada recibo se dibuja alrededor del pivote del abanico (320, 340): centro de pieza (0, 0).
  BASE.forEach((_, i) => { P[`recibo${i}`] = pieza(o.q(`[data-p="recibo${i}"]`), 0, 0); });
  const tachado = o.q('[data-p="tachado"]');

  const api = {
    ...o,
    P,
    /** Los 5 recibos brotan en abanico (`q` 0 → 1). */
    entrar(q) {
      BASE.forEach((ang, i) => {
        const u = ease.back(clamp01(q * 5 - i * 0.8));
        P[`recibo${i}`].poner({ x: 320, y: 340, s: Math.max(0.01, u), r: ang, op: clamp01(q * 5 - i * 0.8 + 0.1) });
      });
    },
    /** Dibuja la equis: primero el trazo 1, luego el 2. */
    tachar(q) {
      tachado.setAttribute('opacity', q > 0 ? '1' : '0');
      o.q('[data-p="t0"]').setAttribute('stroke-dashoffset', String(L * (1 - clamp01(q * 2))));
      o.q('[data-p="t1"]').setAttribute('stroke-dashoffset', String(L * (1 - clamp01(q * 2 - 1))));
    },
    /** Los recibos se inclinan sin soltarse. */
    inclinar(deg) {
      BASE.forEach((ang, i) => P[`recibo${i}`].poner({ x: 320, y: 340, r: ang + deg }));
    },
    /** Se los lleva el viento hacia la derecha, uno tras otro. */
    volarFuera(q) {
      BASE.forEach((ang, i) => {
        const u = ease.in(clamp01(q * 1.5 - i * 0.13));
        const dir = i % 2 ? 1 : -1;
        P[`recibo${i}`].poner({ x: 320 + u * 540, y: 340 - u * (150 + i * 18), r: ang + u * 80 * dir, op: 1 - clamp01((u - 0.6) / 0.4) });
      });
      tachado.setAttribute('opacity', q > 0.02 ? '0' : '1');
    },
  };
  return api;
}

// ───────────────────────── Imán bajo el suelo ─────────────────────────

/** Imán de herradura enterrado, con las líneas de campo que suben hasta la superficie. */
export function crearImanSuelo(padre, { sombra = 7 } = {}) {
  const u = 'M190 170 v60 a90 90 0 0 0 180 0 v-60';
  let campos = '';
  for (let k = 0; k < 5; k += 1) {
    const h = 96 + k * 30;
    campos += path(`M190 146 C 190 ${146 - h}, 370 ${146 - h}, 370 146`, 'none', { trazo: 5, stroke: C.rojo, p: `campo${k}`, extra: `stroke-dasharray="16 12" opacity="0"` });
  }
  const flechas = [150, 214, 278, 342, 406].map((x) => poligono([[x - 13, 100], [x + 13, 100], [x, 124]], C.rojo, { trazo: 3 })).join('');
  const o = svgObj(
    padre,
    560,
    330,
    grupo('halo', elipse(280, 236, 150, 74, 'none', { trazo: 12, stroke: C.rojo, extra: 'opacity="0"' })) +
      campos + flechas +
      path(u, 'none', { trazo: 64 }) + path(u, 'none', { trazo: 54, stroke: C.rojo, p: 'cuerpo' }) +
      linea(182, 182, 182, 228, '#FF8A78', { ancho: 9 }) +
      rect(160, 150, 60, 30, '#EEF1F5', { rx: 6 }) + rect(340, 150, 60, 30, '#EEF1F5', { rx: 6 }) +
      texto(280, 262, 'N', { fs: 26, color: C.blanco }) + texto(280, 288, 'S', { fs: 26, color: C.blanco }),
    { sombra }
  );
  const P = piezas(o, { halo: [280, 236], cuerpo: [280, 230] });
  const camposN = o.qa('[data-p^="campo"]');
  const cuerpo = o.q('[data-p="cuerpo"]');
  return {
    ...o,
    P,
    /** Las líneas de campo circulan hacia los polos (`intensidad` 0 → 1). */
    pulsarCampo(t, intensidad = 1) {
      camposN.forEach((c) => {
        c.setAttribute('stroke-dashoffset', (-t * 150).toFixed(1));
        c.setAttribute('opacity', clamp01(intensidad).toFixed(3));
      });
    },
    /** El imán se enciende: rojo vivo y halo latiente. */
    encender(t, q) {
      cuerpo.setAttribute('stroke', mezclaColor(C.rojo, '#FF7A66', q));
      P.halo.nodo.setAttribute('opacity', (clamp01(q) * (0.5 + 0.3 * Math.sin(t * 11))).toFixed(3));
    },
  };
}

// ───────────────────────── Mazo, calendario y reloj de arena ─────────────────────────

export function crearMazoYReloj(padre, { sombra = 7 } = {}) {
  const mazo = linea(0, 0, -330, 0, K, { ancho: 26 }) + linea(0, 0, -330, 0, '#A9714B', { ancho: 16 }) +
    rect(-396, -37, 128, 74, '#8B5E3C', { rx: 18 }) + rect(-396, -37, 24, 74, '#5A3A22', { rx: 8 }) + rect(-292, -37, 24, 74, '#5A3A22', { rx: 8 });
  const base = rect(326, 332, 168, 46, '#8B5E3C', { rx: 10 }) + rect(340, 316, 140, 20, K, { rx: 6 });
  const calendario = rect(62, 66, 156, 152, C.blanco, { rx: 12 }) + rect(62, 66, 156, 46, C.rojo, { rx: 12 }) + rect(62, 92, 156, 20, C.rojo, { trazo: 0 }) +
    rect(96, 54, 14, 24, C.metal, { rx: 5 }) + rect(170, 54, 14, 24, C.metal, { rx: 5 }) +
    texto(140, 100, 'AÑO', { fs: 22, color: C.blanco }) + texto(140, 196, '1', { fs: 78, p: 'anio' });
  const reloj = rect(104, 300, 92, 12, K, { rx: 5 }) + rect(104, 404, 92, 12, K, { rx: 5 }) +
    poligono([[114, 312], [186, 312], [150, 358]], C.vidrio) + poligono([[150, 358], [114, 404], [186, 404]], C.vidrio) +
    poligono([[150, 362], [132, 400], [168, 400]], C.doradoClaro, { trazo: 0 }) + path('M150 322 L161 342 L150 357 L139 342 Z', C.doradoClaro, { trazo: 0 });
  const o = svgObj(padre, 560, 460, grupo('mazo', mazo) + grupo('base', base) + grupo('calendario', calendario) + grupo('reloj', reloj), { sombra });
  const P = piezas(o, { base: [410, 347], calendario: [140, 150], reloj: [150, 358] });
  // El mazo se dibuja con el puño en el origen (la cabeza queda a la izquierda): centro de pieza (0, 0)
  // y se coloca en cada fotograma sobre su pivote. Giro negativo = la cabeza baja hacia el bloque.
  P.mazo = pieza(o.q('[data-p="mazo"]'), 0, 0);
  const PIVOTE_MAZO = { x: 620, y: 70 };
  const MAZO_REPOSO = -6;
  const MAZO_ALZADO = 22;
  // A -38° el borde inferior de la cabeza toca la cara superior del bloque (y ≈ 316–336).
  const MAZO_GOLPE = -38;
  const anio = o.q('[data-p="anio"]');
  return {
    ...o,
    P,
    /** Recorrido completo: anticipación hacia arriba (`q` < 0.45) y caída sobre el bloque (`q` = 1 toca). */
    golpearMazo(q) {
      const u = clamp01(q);
      const ang = u < 0.45 ? mezcla(MAZO_REPOSO, MAZO_ALZADO, ease.out(u / 0.45)) : mezcla(MAZO_ALZADO, MAZO_GOLPE, ease.in((u - 0.45) / 0.55));
      P.mazo.poner({ ...PIVOTE_MAZO, r: ang });
    },
    /** Vuelve a levantarse desde el golpe (`q` 0 → 1). */
    alzarMazo(q) {
      P.mazo.poner({ ...PIVOTE_MAZO, r: mezcla(MAZO_GOLPE, MAZO_REPOSO, ease.inOut(clamp01(q))) });
    },
    /** Ángulos de reposo, mazo alzado y golpe, para coreografías propias (ver `mazoEn`). */
    angulos: { reposo: MAZO_REPOSO, alzado: MAZO_ALZADO, golpe: MAZO_GOLPE },
    /** Coloca el mazo en un ángulo exacto (negativo = cabeza hacia el bloque). */
    mazoEn(grados) {
      P.mazo.poner({ ...PIVOTE_MAZO, r: grados });
    },
    anio(n) {
      anio.textContent = String(n);
    },
  };
}

/** Hojas sueltas de calendario «AÑO n» que cruzan la pantalla en arco. */
export function crearHojasCalendario(padre, n = 5) {
  return Array.from({ length: n }, (_, k) => {
    const o = svgObj(padre, 96, 82, rect(3, 3, 90, 76, C.blanco, { rx: 8 }) + rect(3, 3, 90, 24, C.rojo, { rx: 8 }) + texto(48, 21, 'AÑO', { fs: 14, color: C.blanco }) + texto(48, 64, String((k % 4) + 1), { fs: 34 }), { sombra: 4 });
    return {
      ...o,
      /** Vuela de (`x0`,`y0`) a (`x1`,`y1`) empezando en `t0`. */
      volar(t, t0, { x0, y0, x1, y1, dur = 0.9, arco = 90 } = {}) {
        const u = (t - t0) / dur;
        if (u < 0 || u >= 1) return o.poner({ op: 0 });
        o.poner({ x: mezcla(x0, x1, u), y: mezcla(y0, y1, u) - Math.sin(Math.PI * u) * arco, r: u * 420, op: 1 - clamp01((u - 0.75) / 0.25) });
      },
    };
  });
}

// ───────────────────────── Foto familiar y sobre de herencia ─────────────────────────

export function crearFotoYTestamento(padre, { sombra = 7 } = {}) {
  const figura = (x, y, r, color) => circ(x, y, r, C.piel) + rect(x - r - 2, y + r + 4, r * 2 + 4, 74, color, { rx: r }) + path(`M${x - r * 0.45} ${y + r * 0.25} q${r * 0.45} ${r * 0.4} ${r * 0.9} 0`, 'none', { trazo: 3.5 }) + circ(x - r * 0.4, y - 2, 3, K, { trazo: 0 }) + circ(x + r * 0.4, y - 2, 3, K, { trazo: 0 });
  const corazon = (x, y, s) => path(`M${x} ${y + s * 0.9} C ${x - s * 1.5} ${y - s * 0.2}, ${x - s * 0.7} ${y - s * 1.2}, ${x} ${y - s * 0.4} C ${x + s * 0.7} ${y - s * 1.2}, ${x + s * 1.5} ${y - s * 0.2}, ${x} ${y + s * 0.9} Z`, C.verde);
  const grietas = path('M160 52 l44 36 l-16 30 l46 30 l-12 34 M400 244 l-40 -34 l22 -30 l-34 -36', 'none', { trazo: 4 });
  const o = svgObj(
    padre,
    560,
    460,
    rect(130, 26, 300, 244, C.dorado, { rx: 12 }) + rect(152, 48, 256, 200, '#FFF3D1', { rx: 4 }) +
      figura(226, 118, 26, C.terracota) + figura(294, 112, 29, C.azulLey) + figura(336, 126, 21, C.verde) +
      rect(152, 48, 256, 200, '#8E9499', { trazo: 0, p: 'gris', extra: 'opacity="0"' }) +
      grupo('grietas', grietas, 'opacity="0"') +
      grupo('corazon0', corazon(172, 18, 15)) + grupo('corazon1', corazon(284, 2, 18)) + grupo('corazon2', corazon(392, 20, 14)) +
      grupo('nube0', circ(60, 50, 26, '#5B6472') + circ(96, 38, 32, '#5B6472') + circ(130, 52, 26, '#5B6472') + rect(44, 50, 120, 24, '#5B6472', { rx: 12 })) +
      grupo('nube1', circ(40, 92, 22, '#6B7482') + circ(70, 82, 27, '#6B7482') + circ(100, 94, 22, '#6B7482') + rect(28, 92, 110, 20, '#6B7482', { rx: 10 })) +
      grupo('doc0', rect(214, 250, 132, 70, '#DDE2E8')) + grupo('doc1', rect(230, 236, 132, 70, '#EEF1F5')) +
      grupo('sobre', rect(170, 296, 220, 124, K, { rx: 10 }) + poligono([[176, 304], [280, 378], [384, 304]], '#2A2E36', { trazo: 3 }) +
        rect(216, 386, 128, 26, C.blanco, { rx: 6 }) + texto(280, 405.5, 'HERENCIA', { fs: 16, color: C.rojo })) +
      grupo('lacre', circ(280, 356, 27, C.rojo) + path('M280 330 l6 18 l18 -8 l-10 16 l20 6 l-20 6 l10 16 l-18 -8 l-6 18 l-6 -18 l-18 8 l10 -16 l-20 -6 l20 -6 l-10 -16 l18 8 Z', C.rojo)),
    { sombra }
  );
  const P = piezas(o, {
    corazon0: [172, 12], corazon1: [284, -4], corazon2: [392, 14], nube0: [90, 50], nube1: [64, 92],
    doc0: [280, 285], doc1: [296, 271], sobre: [280, 358], lacre: [280, 356],
  });
  return {
    ...o,
    P,
    /** Corazones verdes flotando (`t` en segundos, `op` su visibilidad). */
    flotarCorazones(t, op = 1) {
      [0, 1, 2].forEach((i) => P[`corazon${i}`].poner({ y: [12, -4, 14][i] - Math.sin(t * 2.4 + i * 1.6) * 7, s: 1 + 0.06 * Math.sin(t * 3.1 + i), op }));
    },
    /** Las nubes cubren la foto (`q` 0 → 1) y la desaturan; luego siguen derivando con `t`. */
    nublar(t, q) {
      const e = ease.inOut(clamp01(q));
      P.nube0.poner({ x: mezcla(-140, 230, e) + Math.sin(t * 0.7) * 6, y: 50, op: clamp01(q * 2) });
      P.nube1.poner({ x: mezcla(-160, 330, e) + Math.sin(t * 0.9 + 1) * 6, y: 92, op: clamp01(q * 2) });
      o.q('[data-p="gris"]').setAttribute('opacity', (0.55 * e).toFixed(3));
      o.q('[data-p="grietas"]').setAttribute('opacity', clamp01((q - 0.55) / 0.3).toFixed(3));
    },
    /** El lacre se rompe y los documentos asoman del sobre (`q` 0 → 1). */
    abrirSobre(q) {
      const u = clamp01(q);
      P.lacre.poner({ s: 1 + u * 0.25, r: u * 18, op: 1 - clamp01(u * 1.4) });
      P.doc0.poner({ y: 285 - u * 70, r: -5 * u, op: clamp01(u * 3) });
      P.doc1.poner({ y: 271 - u * 110, r: 4 * u, op: clamp01(u * 3) });
    },
  };
}

// ───────────────────────── Sierra, manos y cadena ─────────────────────────

/** Sierra de mano vertical (mango arriba, dientes a la izquierda). */
export function crearSierra(padre, { sombra = 5 } = {}) {
  let borde = 'M40 60 H122 V420';
  for (let k = 0; k <= 32; k += 1) borde += ` L${k % 2 ? 40 : 27} ${420 - k * 11.25}`;
  return svgObj(padre, 150, 430, path(`${borde} Z`, '#DCE3EA') + rect(12, 0, 126, 64, '#8B5E3C', { rx: 18 }) + circ(75, 32, 11, '#5A3A22') + linea(62, 92, 62, 392, '#B5C0CC', { ancho: 3 }), { sombra });
}

/** Mano que se estira hacia la derecha (manga, puño y dedos). */
export function crearMano(padre, { manga = C.azulLey, sombra = 6 } = {}) {
  return svgObj(
    padre,
    320,
    130,
    rect(0, 26, 116, 74, manga, { rx: 10 }) + rect(100, 20, 24, 86, C.blanco, { rx: 6 }) +
      rect(120, 20, 150, 84, C.piel, { rx: 42 }) + elipse(214, 14, 34, 16, C.piel) +
      linea(180, 24, 180, 100, K, { ancho: 3 }) + linea(212, 20, 212, 102, K, { ancho: 3 }) + linea(244, 20, 244, 102, K, { ancho: 3 }),
    { sombra }
  );
}

// ───────────────────────── Props adicionales por beat (elementos nombrados en el guion V2) ──

/** Maleta pequeña: el personaje que se queda afuera se la lleva. */
export function crearMaleta(padre, { w = 72, h = 50, color = C.tinta, sombra = 4 } = {}) {
  const o = svgObj(
    padre,
    w + 16,
    h + 16,
    rect(8, 8, w - 14, h - 14, color, { rx: 8 }) +
      rect(8, 6, w - 14, 10, '#8E9499', { rx: 4 }) +
      rect((w + 2) / 2 - 6, 14, 12, 26, C.dorado, { rx: 4 }) +
      rect(14, 22, w - 26, 6, C.metal, { trazo: 0 }),
    { sombra }
  );
  return o;
}

/** Cartel tipo letrero de jardín (2-4 palabras, nunca párrafos). */
export function crearCartelJardin(padre, { texto: textoCartel = 'SE VENDE', color = C.rojo, fs = 26, w = 300, h = 140, sombra = 5 } = {}) {
  const o = svgObj(
    padre,
    w,
    h,
    rect(10, 10, w - 20, h - 20, C.blanco, { rx: 12 }) +
      rect(10, 10, w - 20, 44, color, { rx: 12 }) +
      texto(w / 2, 32, textoCartel, { fs, color: C.blanco }) +
      linea(w / 2, h - 16, w / 2, h - 6, C.tinta, { ancho: 6 }) +
      rect(w / 2 - 16, h - 6, 32, 16, '#8E9499', { rx: 5, trazo: 0 }),
    { sombra }
  );
  return o;
}

/** Foco de teatro: cono de luz + círculo brillante sobre el personaje central. */
export function crearFocoTeatro(padre, { color = C.amarillo, w = 460, h = 380, sombra = 0 } = {}) {
  const cono = path(`M230 45 L40 340 L420 340 Z`, color, { trazo: 0, extra: 'fill-opacity="0.22"' });
  const anillo = circ(230, 340, 72, 'none', { trazo: 7, stroke: color });
  const brillo = circ(230, 340, 30, C.blanco, { trazo: 0 });
  return svgObj(padre, w, h, cono + anillo + brillo, { sombra });
}

/** Terreno verde dividido en dos lotes independientes por una línea central. */
export function crearTerrenoDividido(padre, { w = 500, h = 340, sombra = 5 } = {}) {
  const mitad = w / 2;
  const lote = (x) => rect(x, 70, mitad - 22, h - 70, C.cesped, { rx: 10 }) + rect(x, 70, mitad - 22, 12, '#5AA850', { trazo: 0 });
  return svgObj(
    padre,
    w,
    h,
    lote(10) +
      lote(mitad + 12) +
      linea(mitad, 70, mitad, h - 10, C.tinta, { ancho: 6, p: 'division', extra: 'stroke-dasharray="20 14"' }) +
      rect(mitad - 18, h - 46, 36, 36, C.rojo, { rx: 6, p: 'tijera' }),
    { sombra }
  );
}

/** Escritura notarial grande: pergamino, líneas de escrito y sello dorado. */
export function crearEscrituraNotarial(padre, { w = 460, h = 320, color = '#FFF9EC', sello = C.dorado, sombra = 6 } = {}) {
  const cinta = rect(w / 2 - 14, h - 56, 28, 56, sello, { rx: 8 });
  const selloDibujo = circ(w / 2, h - 28, 24, sello) + circ(w / 2, h - 28, 10, C.blanco, { trazo: 0 });
  const lineas = [44, 74, 104, 134].map((y) => rect(60, y, w - 120, 7, '#E8E0CE', { trazo: 0, p: 'linea' })).join('');
  const o = svgObj(
    padre,
    w,
    h,
    rect(16, 16, w - 32, h - 96, color, { rx: 14 }) +
      rect(16, h - 80, w - 32, 64, '#F3E7C2', { rx: 10 }) +
      cinta + selloDibujo + lineas +
      texto(w / 2, h - 40, 'ESCRITURA', { fs: 20, color: C.tinta }),
    { sombra }
  );
  return o;
}

/** Tres peldaños en perspectiva (subir = trámite paso a paso). */
export function crearEscalones3(padre, { w = 380, h = 430, sombra = 6 } = {}) {
  const escalon = (x, y, ww, hh, color) =>
    rect(x, y, ww, hh, color, { rx: 6 }) + rect(x, y, ww, 10, '#9FB0C2', { trazo: 0 });
  return svgObj(
    padre,
    w,
    h,
    escalon(60, 300, 260, 70, C.cremaPlano) +
      escalon(120, 210, 200, 70, C.cremaPlano) +
      escalon(180, 120, 140, 70, C.cremaPlano) +
      rect(180, 100, 140, 20, C.verde, { rx: 6, p: 'peldaño3' }) +
      texto(250, 116, 'NOTARÍA', { fs: 18, color: C.blanco }),
    { sombra }
  );
}

/** Mano sosteniendo pluma estilográfica; la firma se traza con .trazarFirma(q). */
export function crearManoPluma(padre, { w = 440, h = 260, colorPluma = C.dorado, sombra = 6 } = {}) {
  const muñeca = rect(130, 50, 150, 80, C.piel, { rx: 20 }) + rect(240, 34, 70, 110, C.piel, { rx: 28 });
  const pluma = linea(290, 40, 390, 110, colorPluma, { ancho: 11 }) + rect(378, 100, 36, 18, colorPluma, { rx: 5 }) + rect(378, 108, 12, 26, colorPluma, { rx: 4, trazo: 0 });
  const firma = path('M295 135 q22 -14 44 0 q16 14 32 0 q-18 8 -34 0', 'none', { trazo: 6, stroke: colorPluma, p: 'firma', extra: 'fill="none"' });
  const punto = circ(359, 135, 5, colorPluma, { trazo: 0 });
  const o = svgObj(padre, w, h, muñeca + pluma + firma + punto, { sombra });
  const L = 320;
  return {
    ...o,
    trazarFirma(q) {
      const n = o.q('[data-p="firma"]');
      if (n) n.setAttribute('stroke-dashoffset', String(L * (1 - clamp01(q))));
    },
  };
}

/** Mapa simplificado de América con 4 pines (EE. UU., México, Colombia, Perú/Ecuador) animables por pieza. */
export function crearMapaPaises(padre, { w = 520, h = 460, sombra = 6 } = {}) {
  const pais = (x, y, rx, ry, color) => rect(x, y, rx * 1.5, ry, color, { trazo: 0 });
  const casita = (x, y) =>
    rect(x - 10, y - 8, 20, 14, C.terracota, { rx: 3 }) +
    poligono([[x - 12, y - 8], [x, y - 16], [x + 12, y - 8]], C.techo) +
    rect(x - 4, y + 4, 8, 8, C.vidrio, { trazo: 0 });
  const dib =
    pais(130, 290, 46, 32, C.azulLey) +
    pais(160, 400, 38, 28, C.azulLey) +
    pais(320, 490, 34, 26, C.azulLey) +
    pais(400, 570, 30, 24, C.azulLey) +
    [0, 1, 2, 3].map((i) => grupo(`pin${i}`, circ(0, 0, 13, C.rojo) + circ(0, 0, 5, C.blanco, { trazo: 0 }), `transform="translate(${140 + i * 130} ${330 + i * 90})" opacity="0"`)).join('') +
    grupo('casa0', casita(140, 330), 'opacity="0"') +
    grupo('casa1', casita(270, 420), 'opacity="0"') +
    grupo('casa2', casita(400, 510), 'opacity="0"') +
    grupo('casa3', casita(530, 600), 'opacity="0"') +
    path('M140 330 L270 420 L400 510 L530 600', 'none', { trazo: 6, stroke: C.azulLey, p: 'trazo', extra: 'fill="none" stroke-dasharray="600" stroke-dashoffset="600"' });
  const o = svgObj(padre, w, h, dib, { sombra });
  return { ...o, P: piezas(o, { pin0: [140, 330], pin1: [270, 420], pin2: [400, 510], pin3: [530, 600] }) };
}

/** Dos íconos enfrentados: casa en obra frente a llave de renta. */
export function crearIconosPregunta(padre, { w = 520, h = 190, sombra = 0 } = {}) {
  const casa = rect(40, 40, 130, 110, C.terracota, { rx: 8 }) + poligono([[40, 40], [105, 6], [170, 40]], C.techo) + rect(100, 86, 22, 64, C.azulLey) + rect(60, 60, 40, 40, '#F4C9B8', { rx: 6, p: 'obreros' });
  const llave = circ(390, 95, 28, C.dorado) + rect(308, 84, 96, 22, C.dorado, { rx: 7 }) + rect(308, 104, 16, 26, C.dorado, { rx: 4, trazo: 0 });
  return svgObj(padre, w, h, casa + llave, { sombra });
}

/** Cadena de eslabones que baja en X sobre la casa y candado gigante de embargo. */
export function crearCadenaEmbargo(padre, { sombra = 6 } = {}) {
  const eslabon = (x, y, gira) => elipse(x, y, 22, 14, C.metal, { extra: `transform="rotate(${gira} ${x} ${y})"` }) + elipse(x, y, 10, 5, '#6F7783', { trazo: 2, extra: `transform="rotate(${gira} ${x} ${y})"` });
  let dib = '';
  const DIAGONALES = [[[60, 40], [540, 420]], [[540, 40], [60, 420]]];
  const PUNTOS = [];
  DIAGONALES.forEach(([a, b], d) => {
    const ang = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
    for (let k = 0; k < 9; k += 1) {
      const u = 0.07 + k * 0.1075;
      const x = mezcla(a[0], b[0], u);
      const y = mezcla(a[1], b[1], u);
      dib += grupo(`eslabon${d * 9 + k}`, eslabon(x, y, k % 2 ? ang + 90 : ang), 'opacity="0"');
      PUNTOS.push([x, y]);
    }
  });
  dib += grupo('arco', path('M-34 0 v-28 a34 34 0 0 1 68 0 v28', 'none', { trazo: 20 }) + path('M-34 0 v-28 a34 34 0 0 1 68 0 v28', 'none', { trazo: 9, stroke: C.metal }), `transform="translate(300 250)" opacity="0"`);
  dib += grupo(
    'candado',
    rect(-66, -4, 132, 104, C.rojo, { rx: 16 }) + circ(0, 22, 9, K, { trazo: 2 }) + rect(-5, 26, 10, 24, K, { rx: 4, trazo: 0 }) +
      rect(-56, 56, 112, 32, C.blanco, { rx: 6 }) + texto(0, 78.5, 'EMBARGO', { fs: 19, color: C.rojo }),
    `transform="translate(300 250)" opacity="0"`
  );
  const o = svgObj(padre, 600, 460, dib, { sombra });
  // Arco y candado se dibujan alrededor del origen: centro de pieza (0, 0) y se colocan en x = 300.
  const P = piezas(o, { arco: [0, 0], candado: [0, 0] });
  PUNTOS.forEach(([x, y], k) => { P[`eslabon${k}`] = pieza(o.q(`[data-p="eslabon${k}"]`), x, y); });
  return {
    ...o,
    P,
    /** Los eslabones van apareciendo desde las esquinas superiores hacia el cruce (`q` 0 → 1). */
    envolver(q) {
      const kVis = clamp01(q) * 9;
      for (let k = 0; k < 9; k += 1) {
        const u = clamp01(kVis - k);
        [k, 9 + k].forEach((n) => P[`eslabon${n}`].poner({ s: Math.max(0.01, ease.back(u)), op: clamp01(u * 4) }));
      }
    },
    /** El candado cae y se cierra (`q` 0 → 1). */
    sellar(q) {
      const u = clamp01(q);
      const s = mezcla(1.7, 1, ease.out(u));
      P.candado.poner({ x: 300, s, op: clamp01(u * 4) });
      P.arco.poner({ x: 300, y: 222 - 26 * (1 - ease.out(u)), r: 40 * (1 - ease.out(u)), op: clamp01(u * 4) });
    },
    /** La cadena se tensa y vibra (`t` en segundos). */
    tensar(t, intensidad = 1) {
      const j = Math.sin(t * 34) * 2 * intensidad;
      for (let k = 0; k < 18; k += 1) {
        const p = P[`eslabon${k}`];
        const dx = Math.sign(p.cx - 300) * -6 * intensidad;
        p.poner({ x: p.cx + dx + j, y: p.cy + Math.sign(p.cy - 230) * -6 * intensidad });
      }
      P.candado.poner({ x: 300 + j * 1.4, y: 248 });
    },
  };
}
