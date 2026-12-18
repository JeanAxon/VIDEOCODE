// Texturas de canvas deterministas para la utilería de dinero_banco_fallecido.
// Todo el texto va dibujado en canvas (sin fuentes externas ni aleatoriedad).
import * as THREE from 'three';

export const FUENTE = '"Futura Md BT", "Bahnschrift", "Montserrat", "Segoe UI", sans-serif';

const PALETA_TXT = {
  durazno: '#FFC9A8',
  lila: '#CDBEFF',
  menta: '#A8EBCB',
  cielo: '#A9D8FF',
  rosaChicle: '#FFB3C7',
  verde: '#19D46B',
  violeta: '#5B2EFF',
  rojo: '#FF3B30',
  naranja: '#FF9F1C',
  tinta: '#14121F',
  blanco: '#FFFFFF',
  // Uso exclusivo de la tarjeta de cuenta de Banco Pichincha:
  amarilloPichincha: '#FFDD00',
  azulPichincha: '#0F265C',
  // Alias de compatibilidad: solo tarjeta Pichincha debe usarlos como color de marca.
  azul: '#0F265C',
  amarillo: '#FFDD00',
};

export function crearTexturaLienzo(ancho, alto, dibujar) {
  const lienzo = document.createElement('canvas');
  lienzo.width = ancho;
  lienzo.height = alto;
  const c = lienzo.getContext('2d');
  dibujar(c, ancho, alto);
  const textura = new THREE.CanvasTexture(lienzo);
  textura.colorSpace = THREE.SRGBColorSpace;
  textura.anisotropy = 4;
  textura.needsUpdate = true;
  return textura;
}

export function rectRedondeado(c, x, y, ancho, alto, radio) {
  const r = Math.min(radio, ancho / 2, alto / 2);
  c.beginPath();
  c.moveTo(x + r, y);
  c.lineTo(x + ancho - r, y);
  c.quadraticCurveTo(x + ancho, y, x + ancho, y + r);
  c.lineTo(x + ancho, y + alto - r);
  c.quadraticCurveTo(x + ancho, y + alto, x + ancho - r, y + alto);
  c.lineTo(x + r, y + alto);
  c.quadraticCurveTo(x, y + alto, x, y + alto - r);
  c.lineTo(x, y + r);
  c.quadraticCurveTo(x, y, x + r, y);
  c.closePath();
}

function dividirLineas(c, texto, anchoMaximo) {
  const palabras = String(texto || '').split(/\s+/).filter(Boolean);
  const lineas = [];
  let actual = '';
  for (const palabra of palabras) {
    const prueba = actual ? `${actual} ${palabra}` : palabra;
    if (c.measureText(prueba).width > anchoMaximo && actual) {
      lineas.push(actual);
      actual = palabra;
    } else {
      actual = prueba;
    }
  }
  if (actual) lineas.push(actual);
  return lineas;
}

function dibujarParrafo(c, texto, x, y, anchoMaximo, tam, altoLinea, color, peso = 800) {
  c.fillStyle = color;
  c.font = `${peso} ${tam}px ${FUENTE}`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  const lineas = dividirLineas(c, texto, anchoMaximo);
  const inicio = y - ((lineas.length - 1) * altoLinea) / 2;
  lineas.forEach((linea, i) => c.fillText(linea, x, inicio + i * altoLinea));
  return lineas.length;
}

/**
 * Placa rectangular con cabecera de color, título, subtítulo y pie.
 * Devuelve una CanvasTexture lista para un MeshBasicMaterial.
 */
export function crearTexturaPlaca({
  ancho = 1024,
  alto = 512,
  fondo = PALETA_TXT.blanco,
  borde = PALETA_TXT.tinta,
  grosorBorde = 16,
  radio = 40,
  cabecera = '',
  colorCabecera = PALETA_TXT.violeta,
  colorCabeceraTexto = PALETA_TXT.blanco,
  titulo = '',
  subtitulo = '',
  pie = '',
  colorTitulo = PALETA_TXT.tinta,
  colorSubtitulo = PALETA_TXT.tinta,
  tamTitulo = 128,
  tamSubtitulo = 52,
  tamPie = 38,
  colorPie = '#4b5563',
  acento = null,
  logo = null,
} = {}) {
  return crearTexturaLienzo(ancho, alto, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    rectRedondeado(c, 8, 8, w - 16, h - 16, radio);
    c.fillStyle = fondo;
    c.fill();
    c.lineWidth = grosorBorde;
    c.strokeStyle = borde;
    c.stroke();

    const altoCabecera = cabecera ? h * 0.24 : 0;
    if (cabecera) {
      c.save();
      rectRedondeado(c, 8, 8, w - 16, h - 16, radio);
      c.clip();
      c.fillStyle = colorCabecera;
      c.fillRect(0, 0, w, altoCabecera + 8);
      c.restore();
      c.fillStyle = colorCabeceraTexto;
      c.font = `900 ${Math.round(altoCabecera * 0.5)}px ${FUENTE}`;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(cabecera.toUpperCase(), w / 2, altoCabecera * 0.56);
    }
    if (logo && cabecera !== undefined) {
      try {
        const anchoLogo = logo.naturalWidth || logo.width || 300;
        const altoLogo = logo.naturalHeight || logo.height || 100;
        const altoCab = h * 0.24;
        const esc = Math.min((w * 0.7) / anchoLogo, (altoCab * 0.7) / altoLogo);
        const dw = anchoLogo * esc;
        const dh = altoLogo * esc;
        rectRedondeado(c, w / 2 - dw / 2 - 18, altoCab * 0.5 - dh / 2 - 10, dw + 36, dh + 20, 14);
        c.fillStyle = '#FFFFFF';
        c.fill();
        c.drawImage(logo, w / 2 - dw / 2, altoCab * 0.5 - dh / 2, dw, dh);
      } catch (_) {
        // Se conserva el nombre en texto.
      }
    }

    if (acento) {
      c.fillStyle = acento;
      c.fillRect(w * 0.08, altoCabecera + h * 0.055, w * 0.14, Math.max(6, h * 0.014));
    }

    const zonaTitulo = cabecera ? h * 0.6 : h * 0.46;
    const altoTitulo = Math.round(tamTitulo * (h / 512));
    dibujarParrafo(c, titulo, w / 2, zonaTitulo, w * 0.86, altoTitulo, altoTitulo * 1.06, colorTitulo, 900);

    if (subtitulo) {
      const altoSub = Math.round(tamSubtitulo * (h / 512));
      dibujarParrafo(
        c,
        subtitulo,
        w / 2,
        cabecera ? h * 0.84 : h * 0.74,
        w * 0.86,
        altoSub,
        altoSub * 1.15,
        colorSubtitulo,
        800
      );
    }

    if (pie) {
      c.fillStyle = colorPie;
      c.font = `800 ${Math.round(tamPie * (h / 512))}px ${FUENTE}`;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(pie, w / 2, h * 0.93);
    }
  });
}

/** Tarjeta bancaria estilo app (Banco Pichincha, ejemplo ficticio). */
export function crearTexturaTarjeta({
  banco = 'BANCO PICHINCHA',
  titular = 'DON CARLOS',
  saldo = '$12.000',
  tipo = 'CUENTA DE AHORROS',
  numero = '•••• 4821',
  logotipo = null,
} = {}) {
  return crearTexturaLienzo(1024, 620, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    rectRedondeado(c, 6, 6, w - 12, h - 12, 54);
    c.fillStyle = PALETA_TXT.blanco;
    c.fill();
    c.lineWidth = 18;
    c.strokeStyle = PALETA_TXT.tinta;
    c.stroke();

    // Cabecera azul Pichincha (uso exclusivo de tarjeta)
    c.save();
    rectRedondeado(c, 6, 6, w - 12, h - 12, 54);
    c.clip();
    c.fillStyle = PALETA_TXT.azulPichincha;
    c.fillRect(0, 0, w, 152);
    c.restore();

    c.fillStyle = PALETA_TXT.blanco;
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    c.font = `900 54px ${FUENTE}`;
    if (!logotipo) c.fillText(banco, 56, 66);
    c.textAlign = 'right';
    c.font = `800 26px ${FUENTE}`;
    c.fillText(tipo, w - 56, 122);

    if (logotipo) {
      try {
        {
          const lw = logotipo.naturalWidth || logotipo.width || 576;
          const lh = logotipo.naturalHeight || logotipo.height || 48;
          const e = Math.min(520 / lw, 64 / lh);
          const dw = lw * e;
          const dh = lh * e;
          rectRedondeado(c, 36, 76 - dh / 2 - 12, dw + 48, dh + 24, 16);
          c.fillStyle = '#FFFFFF';
          c.fill();
          c.drawImage(logotipo, 60, 76 - dh / 2, dw, dh);
        }
      } catch (_) {
        // Sin logotipo disponible: la cabecera ya muestra el nombre en texto.
      }
    }

    // Chip amarillo Pichincha
    rectRedondeado(c, 62, 208, 118, 86, 16);
    c.fillStyle = PALETA_TXT.amarilloPichincha;
    c.fill();
    c.lineWidth = 8;
    c.strokeStyle = PALETA_TXT.tinta;
    c.stroke();
    c.beginPath();
    c.moveTo(86, 232);
    c.lineTo(156, 232);
    c.moveTo(86, 254);
    c.lineTo(156, 254);
    c.moveTo(86, 276);
    c.lineTo(156, 276);
    c.lineWidth = 5;
    c.stroke();

    c.fillStyle = '#6b7280';
    c.textAlign = 'left';
    c.font = `800 26px ${FUENTE}`;
    c.fillText('TITULAR', 210, 222);
    c.fillStyle = PALETA_TXT.tinta;
    c.font = `900 58px ${FUENTE}`;
    c.fillText(titular, 210, 272);

    c.fillStyle = '#6b7280';
    c.font = `800 26px ${FUENTE}`;
    c.fillText('SALDO DISPONIBLE', 62, 366);

    // Saldo: amarillo Pichincha con contorno de tinta para leerse sobre blanco
    c.textAlign = 'left';
    c.font = `900 156px ${FUENTE}`;
    c.lineWidth = 16;
    c.strokeStyle = PALETA_TXT.tinta;
    c.strokeText(saldo, 56, 476);
    c.fillStyle = PALETA_TXT.amarilloPichincha;
    c.fillText(saldo, 56, 476);

    c.fillStyle = PALETA_TXT.azulPichincha;
    c.textAlign = 'right';
    c.font = `900 44px ${FUENTE}`;
    c.fillText(numero, w - 56, 552);
  });
}

/** Documento vertical con título, renglones y firma. */
export function crearTexturaDocumento({
  cabecera = 'REGISTRO CIVIL',
  titulo = 'PARTIDA DE DEFUNCIÓN',
  renglones = 6,
  firma = true,
  sello = '',
  colorCabecera = PALETA_TXT.violeta,
} = {}) {
  return crearTexturaLienzo(760, 1000, (c, w, h) => {
    c.fillStyle = PALETA_TXT.blanco;
    c.fillRect(0, 0, w, h);
    c.lineWidth = 14;
    c.strokeStyle = PALETA_TXT.tinta;
    c.strokeRect(10, 10, w - 20, h - 20);

    c.fillStyle = colorCabecera;
    c.fillRect(10, 10, w - 20, 128);
    c.fillStyle = PALETA_TXT.blanco;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = `900 64px ${FUENTE}`;
    c.fillText(cabecera, w / 2, 76);

    c.fillStyle = PALETA_TXT.tinta;
    c.font = `900 70px ${FUENTE}`;
    const lineasTitulo = dividirLineas(c, titulo, w * 0.86);
    lineasTitulo.forEach((linea, i) => c.fillText(linea, w / 2, 200 + i * 80));

    c.strokeStyle = '#9ca3af';
    c.lineWidth = 6;
    const inicioY = 200 + lineasTitulo.length * 80 + 40;
    for (let i = 0; i < renglones; i++) {
      const y = inicioY + i * 62;
      c.beginPath();
      c.moveTo(70, y);
      c.lineTo(w - 70, y);
      c.stroke();
    }

    if (firma) {
      c.strokeStyle = PALETA_TXT.violeta;
      c.lineWidth = 7;
      c.beginPath();
      c.moveTo(110, h - 190);
      c.bezierCurveTo(200, h - 250, 260, h - 130, 340, h - 190);
      c.bezierCurveTo(400, h - 240, 470, h - 140, 560, h - 180);
      c.stroke();
      c.fillStyle = '#4b5563';
      c.font = `700 28px ${FUENTE}`;
      c.fillText('FIRMAS DE LOS HEREDEROS', w / 2, h - 110);
    }

    if (sello) {
      c.save();
      c.translate(w - 190, h - 300);
      c.rotate(-0.18);
      c.strokeStyle = PALETA_TXT.rojo;
      c.lineWidth = 8;
      c.strokeRect(-150, -60, 300, 120);
      c.fillStyle = PALETA_TXT.rojo;
      c.font = `900 46px ${FUENTE}`;
      c.fillText(sello, 0, 0);
      c.restore();
    }
  });
}

/** Sello circular transparente (notaría / herencia). */
export function crearTexturaSello({ texto = 'HERENCIA', color = PALETA_TXT.rojo, subtexto = '' } = {}) {
  return crearTexturaLienzo(640, 640, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.strokeStyle = color;
    c.lineWidth = 18;
    c.beginPath();
    c.arc(w / 2, h / 2, 270, 0, Math.PI * 2);
    c.stroke();
    c.lineWidth = 8;
    c.beginPath();
    c.arc(w / 2, h / 2, 232, 0, Math.PI * 2);
    c.stroke();
    c.fillStyle = color;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = `900 82px ${FUENTE}`;
    const lineas = dividirLineas(c, texto, 380);
    lineas.forEach((linea, i) => c.fillText(linea, w / 2, h / 2 - (lineas.length - 1) * 45 + i * 90));
    if (subtexto) {
      c.font = `800 40px ${FUENTE}`;
      c.fillText(subtexto, w / 2, h / 2 + 150);
    }
  });
}

/** Fila de checklist: casilla + texto en una sola línea (la fuente se reduce hasta que cabe). */
export function crearTexturaFilaChecklist({ texto = '', activo = false, hecho = false } = {}) {
  return crearTexturaLienzo(1080, 200, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    rectRedondeado(c, 4, 4, w - 8, h - 8, 30);
    c.fillStyle = hecho ? '#F1ECFF' : activo ? '#F3EEFF' : PALETA_TXT.blanco;
    c.fill();
    c.lineWidth = activo ? 10 : 6;
    c.strokeStyle = activo ? PALETA_TXT.violeta : '#9ca3af';
    c.stroke();

    rectRedondeado(c, 34, 50, 100, 100, 20);
    c.fillStyle = hecho ? PALETA_TXT.violeta : PALETA_TXT.blanco;
    c.fill();
    c.lineWidth = 8;
    c.strokeStyle = PALETA_TXT.tinta;
    c.stroke();
    if (hecho) {
      c.strokeStyle = PALETA_TXT.blanco;
      c.lineWidth = 15;
      c.lineCap = 'round';
      c.lineJoin = 'round';
      c.beginPath();
      c.moveTo(58, 100);
      c.lineTo(80, 124);
      c.lineTo(112, 76);
      c.stroke();
    }

    c.fillStyle = hecho ? '#4b5563' : PALETA_TXT.tinta;
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    let tam = 94;
    c.font = `800 ${tam}px ${FUENTE}`;
    while (tam > 56 && c.measureText(texto).width > w - 210) {
      tam -= 2;
      c.font = `800 ${tam}px ${FUENTE}`;
    }
    c.fillText(texto, 168, h / 2 + tam * 0.04);
  });
}

/** Placa simple de una sola línea, ideal para etiquetas 3D. */
export function crearTexturaEtiqueta({ texto = '', fondo = PALETA_TXT.blanco, colorTexto = PALETA_TXT.tinta } = {}) {
  return crearTexturaLienzo(640, 200, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    rectRedondeado(c, 6, 6, w - 12, h - 12, 34);
    c.fillStyle = fondo;
    c.fill();
    c.lineWidth = 10;
    c.strokeStyle = PALETA_TXT.tinta;
    c.stroke();
    c.fillStyle = colorTexto;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = `900 74px ${FUENTE}`;
    const lineas = dividirLineas(c, texto, w - 70);
    const inicio = h / 2 - ((lineas.length - 1) * 66) / 2;
    lineas.forEach((linea, i) => c.fillText(linea, w / 2, inicio + i * 66));
  });
}

/** Odómetro determinista de saldo (sin Date.now/performance.now/Math.random). */
export function crearTexturaOdometro(valor = '$0') {
  return crearTexturaLienzo(900, 260, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    rectRedondeado(c, 8, 8, w - 16, h - 16, 28);
    c.fillStyle = PALETA_TXT.blanco;
    c.fill();
    c.lineWidth = 14;
    c.strokeStyle = PALETA_TXT.tinta;
    c.stroke();
    c.fillStyle = PALETA_TXT.verde;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = `900 150px ${FUENTE}`;
    c.fillText(String(valor), w / 2, h / 2 + 8);
  });
}

export { PALETA_TXT };
