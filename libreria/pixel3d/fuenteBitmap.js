// Fuente bitmap pixel-art 5x7 nativa para @libreria/pixel3d.
// 100 % binaria (cero antialiasing) con soporte completo de español (acentos, Ñ, ¿, ¡).

const GLIFOS_5X7 = {
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
  C: ['01110', '10001', '10000', '10000', '10000', '10001', '01110'],
  D: ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  F: ['11111', '10000', '10000', '11110', '10000', '10000', '10000'],
  G: ['01110', '10001', '10000', '10111', '10001', '10001', '01110'],
  H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
  I: ['01110', '00100', '00100', '00100', '00100', '00100', '01110'],
  J: ['00111', '00010', '00010', '00010', '00010', '10010', '01100'],
  K: ['10001', '10010', '10100', '11000', '10100', '10010', '10001'],
  L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
  M: ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
  N: ['10001', '11001', '10101', '10011', '10001', '10001', '10001'],
  'Ñ': ['01110', '00000', '10001', '11001', '10101', '10011', '10001'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
  Q: ['01110', '10001', '10001', '10001', '10101', '10010', '01101'],
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
  V: ['10001', '10001', '10001', '10001', '10001', '01010', '00100'],
  W: ['10001', '10001', '10001', '10101', '10101', '11011', '10001'],
  X: ['10001', '10001', '01010', '00100', '01010', '10001', '10001'],
  Y: ['10001', '10001', '01010', '00100', '00100', '00100', '00100'],
  Z: ['11111', '00001', '00010', '00100', '01000', '10000', '11111'],
  'Á': ['00110', '01110', '10001', '11111', '10001', '10001', '10001'],
  'É': ['00110', '11111', '10000', '11110', '10000', '10000', '11111'],
  'Í': ['00110', '01110', '00100', '00100', '00100', '00100', '01110'],
  'Ó': ['00110', '01110', '10001', '10001', '10001', '10001', '01110'],
  'Ú': ['00110', '10001', '10001', '10001', '10001', '10001', '01110'],
  'Ü': ['01010', '00000', '10001', '10001', '10001', '10001', '01110'],
  '0': ['01110', '10011', '10101', '10101', '11001', '10001', '01110'],
  '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  '2': ['01110', '10001', '00001', '00110', '01000', '10000', '11111'],
  '3': ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
  '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  '6': ['01110', '10000', '11110', '10001', '10001', '10001', '01110'],
  '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  '9': ['01110', '10001', '10001', '01111', '00001', '00001', '01110'],
  ' ': ['00000', '00000', '00000', '00000', '00000', '00000', '00000'],
  '.': ['00000', '00000', '00000', '00000', '00000', '01100', '01100'],
  ',': ['00000', '00000', '00000', '00000', '00100', '00100', '01000'],
  ':': ['00000', '00100', '00100', '00000', '00100', '00100', '00000'],
  '/': ['00001', '00010', '00010', '00100', '01000', '01000', '10000'],
  '-': ['00000', '00000', '00000', '11111', '00000', '00000', '00000'],
  '+': ['00000', '00100', '00100', '11111', '00100', '00100', '00000'],
  '=': ['00000', '00000', '11111', '00000', '11111', '00000', '00000'],
  '?': ['01110', '10001', '00010', '00100', '00100', '00000', '00100'],
  '¿': ['00100', '00000', '00100', '00100', '01000', '10001', '01110'],
  '!': ['00100', '00100', '00100', '00100', '00100', '00000', '00100'],
  '¡': ['00100', '00000', '00100', '00100', '00100', '00100', '00100'],
  '▶': ['10000', '11000', '11100', '11110', '11100', '11000', '10000'],
  '%': ['11001', '11010', '00100', '00100', '01011', '10011', '00000'],
};

/** Mide el ancho en píxeles virtuales de una cadena. */
export function medirTextoPixel(texto, escala = 1, espaciado = 1) {
  if (!texto) return 0;
  const ex = typeof escala === 'object' ? escala.x : escala;
  return texto.length * (5 * ex + espaciado) - espaciado;
}

/** Dibuja texto pixelado binario exacto en el canvas 2D virtual (216x384).
 * `escala` puede ser un número (1, 2) o `{ x, y }` (ej. `{ x: 2, y: 2 }` o `{ x: 1, y: 2 }` para texto arcade alto).
 */
export function dibujarTextoPixel(
  ctx,
  texto,
  x,
  y,
  color = '#FFFFFF',
  escala = 1,
  opciones = {}
) {
  const { sombra = null, espaciado = 1, alineacion = 'left' } = opciones;
  const ex = typeof escala === 'object' ? escala.x : escala;
  const ey = typeof escala === 'object' ? escala.y : escala;
  const cadena = String(texto).toUpperCase();
  const ancho = medirTextoPixel(cadena, escala, espaciado);
  let cx = Math.round(x);
  if (alineacion === 'center') cx = Math.round(x - ancho / 2);
  else if (alineacion === 'right') cx = Math.round(x - ancho);
  const cy = Math.round(y);
  const pasoX = 5 * ex + espaciado;

  const pintar = (dx, dy, fill) => {
    ctx.fillStyle = fill;
    for (let i = 0; i < cadena.length; i++) {
      const glifo = GLIFOS_5X7[cadena[i]] || GLIFOS_5X7[' '];
      const gx = cx + i * pasoX + dx;
      for (let fila = 0; fila < 7; fila++) {
        const bits = glifo[fila];
        for (let col = 0; col < 5; col++) {
          if (bits[col] === '1') {
            ctx.fillRect(gx + col * ex, cy + fila * ey + dy, ex, ey);
          }
        }
      }
    }
  };

  if (sombra) {
    pintar(1, 1, sombra);
  }
  pintar(0, 0, color);
  return ancho;
}

/**
 * Dibuja líneas de texto con palabras resaltadas en colores distintos + efecto typewriter.
 * @param {CanvasRenderingContext2D} ctx
 * @param {Array<Array<{texto:string, color?:string}>>} lineasSegmentos
 */
export function dibujarLineasResaltadas(ctx, lineasSegmentos, xCentro, yInicio, opciones = {}) {
  const {
    escala = 1,
    espaciado = 1,
    interlineado = 11,
    colorBase = '#FFFFFF',
    charsVisibles = Infinity,
    mostrarCursor = false,
    colorCursor = '#FFFFFF',
    sombra = null,
  } = opciones;

  const ex = typeof escala === 'object' ? escala.x : escala;
  const ey = typeof escala === 'object' ? escala.y : escala;
  let restantes = charsVisibles;
  const pasoX = 5 * ex + espaciado;

  for (let idx = 0; idx < lineasSegmentos.length; idx++) {
    const segs = lineasSegmentos[idx];
    const textoCompleto = segs.map((s) => s.texto).join('');
    const anchoTotal = medirTextoPixel(textoCompleto, escala, espaciado);
    let cx = Math.round(xCentro - anchoTotal / 2);
    const cy = Math.round(yInicio + idx * interlineado);

    let cursorDibujadoEnLinea = false;

    for (const seg of segs) {
      if (restantes <= 0) break;
      const trozo = seg.texto.slice(0, restantes);
      const col = seg.color || colorBase;
      if (trozo.length > 0) {
        dibujarTextoPixel(ctx, trozo, cx, cy, col, escala, { sombra, espaciado });
        cx += trozo.length * pasoX;
      }
      restantes -= seg.texto.length;
      if (restantes <= 0 && mostrarCursor) {
        ctx.fillStyle = colorCursor;
        ctx.fillRect(cx + 1, cy, 4 * ex, 7 * ey);
        cursorDibujadoEnLinea = true;
      }
    }

    if (restantes <= 0 && !cursorDibujadoEnLinea) break;
  }
}
