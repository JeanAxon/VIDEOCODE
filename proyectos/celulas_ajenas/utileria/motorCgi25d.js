// motorCgi25d.js — Motor 2.5D cinematográfico sobre placas CGI 9:16 con cámara por frase,
// partículas bioluminiscentes con parallax determinista, pulsos de latido, sellos y escáneres.
// 100% determinista (0 Math.random, 0 requestAnimationFrame, 0 CSS transition).

function lim(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function hash01(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

/**
 * Obtiene o crea la capa 2.5D CGI (imagen 9:16 + canvas de partículas/FX en primer plano).
 * @param {object} ctx Contexto del motor VIDEOCODE
 */
export function obtenerMotorCgi25d(ctx) {
  if (ctx?.objetos?.motorCgi25d) return ctx.objetos.motorCgi25d;

  const app = document.getElementById('app') || document.body;
  let wrap = document.getElementById('capa-cgi-25d');
  if (wrap) wrap.remove();

  wrap = document.createElement('div');
  wrap.id = 'capa-cgi-25d';
  Object.assign(wrap.style, {
    position: 'absolute',
    inset: '0',
    width: '720px',
    height: '1280px',
    overflow: 'hidden',
    pointerEvents: 'none',
    zIndex: '5020',
    background: '#0B1020',
    display: 'none',
  });

  const img = document.createElement('img');
  Object.assign(img.style, {
    position: 'absolute',
    left: '0',
    top: '0',
    width: '720px',
    height: '1280px',
    objectFit: 'cover',
    transformOrigin: 'center center',
    willChange: 'transform',
  });

  const canvasFx = document.createElement('canvas');
  canvasFx.width = 720;
  canvasFx.height = 1280;
  Object.assign(canvasFx.style, {
    position: 'absolute',
    inset: '0',
    width: '720px',
    height: '1280px',
    pointerEvents: 'none',
    zIndex: '5030',
  });
  const c2d = canvasFx.getContext('2d');

  wrap.appendChild(img);
  wrap.appendChild(canvasFx);
  app.appendChild(wrap);

  // Pre-cargar las 6 placas de Tanda 1 para evitar frames en blanco al hacer scrub
  const cacheSrc = new Set();
  let srcActual = '';

  const api = {
    wrap,
    img,
    canvasFx,
    c2d,
    ocultar() {
      wrap.style.display = 'none';
      c2d.clearRect(0, 0, 720, 1280);
    },
    /**
     * Dibuja la placa CGI con cámara 2.5D determinista.
     * @param {string} rutaImagen URL relativa desde index.html (ej. './assets_cgi/beat_01.jpg')
     * @param {object} cam { x, y, zoom, rotDeg, brillo, contraste, saturacion, fondo }
     */
    mostrarPlaca(rutaImagen, cam = {}) {
      wrap.style.display = 'block';
      wrap.style.background = cam.fondo || '#0B1020';
      if (srcActual !== rutaImagen) {
        srcActual = rutaImagen;
        img.src = rutaImagen;
        cacheSrc.add(rutaImagen);
      }
      const x = cam.x || 0;
      const y = cam.y || 0;
      const zoom = cam.zoom || 1.0;
      const rot = cam.rotDeg || 0;
      img.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${zoom.toFixed(4)}) rotate(${rot.toFixed(3)}deg)`;

      const br = cam.brillo ?? 1.0;
      const ct = cam.contraste ?? 1.04;
      const sat = cam.saturacion ?? 1.08;
      img.style.filter = `brightness(${br.toFixed(3)}) contrast(${ct.toFixed(3)}) saturate(${sat.toFixed(3)})`;
      c2d.clearRect(0, 0, 720, 1280);
    },
    /**
     * Dibuja partículas bioluminiscentes 2.5D con parallax determinista.
     */
    dibujarParticulas(t, {
      cantidad = 44,
      colorA = '#FFD166',
      colorB = '#00E5FF',
      velX = 18,
      velY = -28,
      parallaxX = 0,
      parallaxY = 0,
      semilla = 1,
      radioMax = 7,
      opacidad = 0.85,
    } = {}) {
      c2d.save();
      for (let i = 0; i < cantidad; i++) {
        const s = semilla * 100 + i;
        const h1 = hash01(s * 1.3);
        const h2 = hash01(s * 2.7);
        const h3 = hash01(s * 4.1);
        const prof = 0.4 + h3 * 1.1; // profundidad parallax
        const xBase = h1 * 720 + t * velX * prof + parallaxX * prof;
        const yBase = h2 * 1280 + t * velY * prof + parallaxY * prof;
        const x = ((xBase % 760) + 760) % 760 - 20;
        const y = ((yBase % 1320) + 1320) % 1320 - 20;
        const r = (1.8 + h3 * radioMax) * (0.8 + 0.25 * Math.sin(t * 4 + i));
        const col = i % 3 === 0 ? colorB : colorA;

        const grad = c2d.createRadialGradient(x, y, 0, x, y, r * 2.6);
        grad.addColorStop(0, '#FFFFFF');
        grad.addColorStop(0.32, col);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        c2d.globalAlpha = lim(opacidad * (0.45 + 0.55 * Math.sin(t * 3.1 + i * 0.9)), 0.1, 1);
        c2d.fillStyle = grad;
        c2d.beginPath();
        c2d.arc(x, y, r * 2.6, 0, Math.PI * 2);
        c2d.fill();
      }
      c2d.restore();
    },
    /**
     * Dibuja un pulso luminoso radial sincronizado (ej. latido lub-dub del corazón o brillo ovárico).
     */
    dibujarPulsoRadial(x, y, radio, colorRgba, intensidad = 0.65) {
      if (intensidad <= 0.01) return;
      c2d.save();
      const grad = c2d.createRadialGradient(x, y, 0, x, y, radio);
      grad.addColorStop(0, colorRgba);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      c2d.globalAlpha = lim(intensidad, 0, 1);
      c2d.globalCompositeOperation = 'screen';
      c2d.fillStyle = grad;
      c2d.beginPath();
      c2d.arc(x, y, radio, 0, Math.PI * 2);
      c2d.fill();
      c2d.restore();
    },
    /**
     * Dibuja un anillo de escaneo/onda expansiva en el punto focal.
     */
    dibujarAnilloOnda(x, y, p, { radioMin = 30, radioMax = 210, color = '#FFD166', grosor = 5 } = {}) {
      if (p <= 0 || p >= 1) return;
      c2d.save();
      const r = radioMin + (radioMax - radioMin) * p;
      c2d.strokeStyle = color;
      c2d.lineWidth = grosor * (1 - p * 0.6);
      c2d.globalAlpha = (1 - p) * 0.9;
      c2d.beginPath();
      c2d.arc(x, y, r, 0, Math.PI * 2);
      c2d.stroke();
      c2d.restore();
    },
    /**
     * Dibuja un sello forense impactando con escala elástica (para beat_02 NEGATIVO).
     */
    dibujarSelloForense(texto, x, y, pEntrada, { color = '#FF3B5C', angDeg = -11 } = {}) {
      if (pEntrada <= 0.01) return;
      const p = lim(pEntrada, 0, 1);
      const esc = 1.9 - 0.9 * (1 - Math.pow(1 - p, 3));
      c2d.save();
      c2d.translate(x, y);
      c2d.rotate((angDeg * Math.PI) / 180);
      c2d.scale(esc, esc);
      c2d.globalAlpha = lim(p * 1.8, 0, 0.96);

      const w = 410;
      const h = 112;
      c2d.fillStyle = 'rgba(20, 6, 14, 0.82)';
      c2d.fillRect(-w / 2, -h / 2, w, h);
      c2d.strokeStyle = color;
      c2d.lineWidth = 10;
      c2d.strokeRect(-w / 2, -h / 2, w, h);
      c2d.strokeStyle = 'rgba(255,255,255,0.85)';
      c2d.lineWidth = 3;
      c2d.strokeRect(-w / 2 + 10, -h / 2 + 10, w - 20, h - 20);

      c2d.fillStyle = '#FFFFFF';
      c2d.font = '900 62px "Segoe UI", sans-serif';
      c2d.textAlign = 'center';
      c2d.textBaseline = 'middle';
      c2d.fillText(texto, 0, 4);
      c2d.restore();
    },
    /**
     * Dibuja una retícula circular animada sobre la lupa o el órgano enfocado.
     */
    dibujarReticula(x, y, radio, t, color = '#FFD166', opacidad = 0.75) {
      if (opacidad <= 0.01) return;
      c2d.save();
      c2d.translate(x, y);
      c2d.rotate(t * 0.7);
      c2d.strokeStyle = color;
      c2d.lineWidth = 3;
      c2d.globalAlpha = lim(opacidad, 0, 1);
      c2d.setLineDash([18, 12]);
      c2d.beginPath();
      c2d.arc(0, 0, radio, 0, Math.PI * 2);
      c2d.stroke();
      c2d.restore();
    },
    /**
     * Dibuja un flujo de chispas celulares siguiendo una curva Bezier cúbica en pantalla (ej. cordón umbilical en beat_06).
     */
    dibujarFlujoCurva(p0, p1, p2, p3, t, { cantidad = 26, color = '#FFD166', velocidad = 0.42 } = {}) {
      c2d.save();
      c2d.globalCompositeOperation = 'screen';
      for (let i = 0; i < cantidad; i++) {
        const u = ((i / cantidad) + t * velocidad) % 1;
        const mu = 1 - u;
        const x = mu * mu * mu * p0[0] + 3 * mu * mu * u * p1[0] + 3 * mu * u * u * p2[0] + u * u * u * p3[0];
        const y = mu * mu * mu * p0[1] + 3 * mu * mu * u * p1[1] + 3 * mu * u * u * p2[1] + u * u * u * p3[1];
        const jitterX = Math.sin(t * 5 + i * 1.7) * 9;
        const jitterY = Math.cos(t * 4.5 + i * 1.3) * 9;
        const r = 3.2 + Math.sin(u * Math.PI) * 5.2;

        const grad = c2d.createRadialGradient(x + jitterX, y + jitterY, 0, x + jitterX, y + jitterY, r * 2.5);
        grad.addColorStop(0, '#FFFFFF');
        grad.addColorStop(0.35, color);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        c2d.globalAlpha = 0.88 * Math.sin(u * Math.PI);
        c2d.fillStyle = grad;
        c2d.beginPath();
        c2d.arc(x + jitterX, y + jitterY, r * 2.5, 0, Math.PI * 2);
        c2d.fill();
      }
      c2d.restore();
    },
  };

  if (ctx?.objetos) ctx.objetos.motorCgi25d = api;
  return api;
}
