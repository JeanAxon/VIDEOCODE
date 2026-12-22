// Utilería visual de estudio 2.5D para `cafe_en_ayunas_vs_desayuno`
// Estética: Editorial Café Cálido de alto contraste (espresso profundo + crema + ámbar + coral + salvia + cian)
// Todas las primitivas son 100 % deterministas (sin Math.random ni Date.now).
import { ease, tramo, lim, mezcla, hash01 } from '@libreria/papel2d/index.js';
import {
  evaluarRelojVelocidad,
  impulsoAmortiguado,
  calcularActitudOrganica,
  crearSplineC2,
} from '@motor/camaraPlanos.js';
import { calcularOndaChoqueRadial } from '@libreria/vfxMovimiento.js';

export { ease, tramo, lim, mezcla, hash01, evaluarRelojVelocidad, impulsoAmortiguado, crearSplineC2 };

export const PALETA = Object.freeze({
  fondoOscuro: '#191817',
  fondoMedio: '#2E2926',
  fondoCentro: '#473E38',
  crema: '#FFF5E4',
  cremaMedia: '#F3DFC1',
  cremaSombra: '#D9BC94',
  espresso: '#261209',
  cafeMedio: '#5A301B',
  cafeClaro: '#8A4F2F',
  dorado: '#FFD166',
  ambar: '#FF9F1C',
  naranja: '#FF6B2B',
  coral: '#FF4D5A',
  rojo: '#D62839',
  verde: '#2EC4B6',
  verdeVivo: '#38D39F',
  cian: '#4CC9F0',
  aguaClara: '#B8ECFF',
  adenosina: '#9B8AFB',
  adenosinaOsc: '#5B3FE0',
  tinta: '#1E110B',
});

export function titularEditorial(texto, palabraAcento = '', opciones = {}) {
  return {
    texto,
    palabraAcento,
    colorAcento: PALETA.dorado,
    fuente: "'Plus Jakarta Sans', 'Inter', system-ui, sans-serif",
    peso: 800,
    mayus: false,
    trazo: 0,
    relleno: PALETA.crema,
    sombra: { dx: 0, dy: 8, blur: 24, color: 'rgba(10,4,2,0.72)' },
    fuenteAcento: "'Instrument Serif', Georgia, serif",
    estiloAcento: 'italic',
    pesoAcento: 400,
    escalaAcento: 1.28,
    fs: 46,
    y: 132,
    ancho: 608,
    factorAncho: 0.62,
    sobrio: true,
    ...opciones,
  };
}

export const SUBTITULO_S2 = Object.freeze({
  estilo: 'cristal_editorial',
  colorActivo: PALETA.dorado,
  colorBase: 'rgba(255,245,228,0.88)',
  fondoCristal: 'rgba(24,13,8,0.78)',
});

export function crearLienzoCapa(padre, zIndex = 1) {
  const cv = document.createElement('canvas');
  cv.width = 720;
  cv.height = 1280;
  Object.assign(cv.style, {
    position: 'absolute',
    inset: '0',
    width: '720px',
    height: '1280px',
    pointerEvents: 'none',
    zIndex: String(zIndex),
  });
  padre.appendChild(cv);
  return { cv, ctx: cv.getContext('2d') };
}

export function montarEscenarioCafe(capas, { semilla = 1, acentoFondo = PALETA.ambar } = {}) {
  const f = crearLienzoCapa(capas.fondo, 1);
  const m = crearLienzoCapa(capas.medio, 2);
  const h = crearLienzoCapa(capas.heroe, 3);
  const fr = crearLienzoCapa(capas.frente, 4);

  const motas = Array.from({ length: 22 }, (_, i) => ({
    x: 50 + hash01(semilla * 29 + i * 11) * 620,
    y: 250 + hash01(semilla * 43 + i * 17) * 660,
    r: 2.5 + hash01(semilla * 61 + i * 19) * 8.5,
    vel: 0.45 + hash01(semilla * 73 + i * 23) * 1.15,
    fase: hash01(semilla * 89 + i * 31) * Math.PI * 2,
    col: i % 3 === 0 ? PALETA.dorado : i % 3 === 1 ? PALETA.ambar : PALETA.cremaMedia,
    plano: i % 4 === 0 ? 'frente' : 'medio',
  }));

  function actualizarBase(t, { tImpacto = -10, intensidadCam = 1, colorHalo = acentoFondo, zoomExtra = 0 } = {}) {
    const act = calcularActitudOrganica(t, {
      amplitudPx: 8 * intensidadCam,
      profundidadRel: 0.014 * intensidadCam,
      rollGrados: 0.55 * intensidadCam,
      fase: semilla * 1.37,
    });
    const imp = tImpacto >= 0 ? impulsoAmortiguado(t, tImpacto, 0.28) : 0;
    const cam = {
      x: act.xPx + imp * 7,
      y: act.yPx + imp * 9,
      escala: 1 + act.zRel + zoomExtra + Math.abs(imp) * 0.02,
      rollRad: ((act.rollGrados + imp * 0.65) * Math.PI) / 180,
      imp,
    };

    // Capa FONDO
    const cf = f.ctx;
    cf.clearRect(0, 0, 720, 1280);
    const gf = cf.createRadialGradient(360 + cam.x * 0.35, 560 + cam.y * 0.35, 60, 360, 640, 820);
    gf.addColorStop(0, PALETA.fondoCentro);
    gf.addColorStop(0.55, PALETA.fondoMedio);
    gf.addColorStop(1, PALETA.fondoOscuro);
    cf.fillStyle = gf;
    cf.fillRect(0, 0, 720, 1280);

    // Anillos editoriales tipo mancha de taza sutil
    cf.save();
    cf.strokeStyle = 'rgba(255,209,102,0.065)';
    cf.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      const rr = 210 + i * 115 + Math.sin(t * 0.6 + i) * 10;
      cf.beginPath();
      cf.arc(360 - cam.x * 0.2, 590 - cam.y * 0.2, rr, 0, Math.PI * 2);
      cf.stroke();
    }
    // Grilla sutil de puntos cálidos
    cf.fillStyle = 'rgba(255,245,228,0.055)';
    const offY = (t * 8) % 44;
    for (let gx = 36; gx < 700; gx += 44) {
      for (let gy = 260; gy < 920; gy += 44) {
        cf.beginPath();
        cf.arc(gx, gy - offY * 0.25, 1.5, 0, Math.PI * 2);
        cf.fill();
      }
    }
    cf.restore();

    // Capa MEDIO (halo de escena + motas bokeh)
    const cm = m.ctx;
    cm.clearRect(0, 0, 720, 1280);
    const gm = cm.createRadialGradient(360, 585, 25, 360, 585, 370);
    gm.addColorStop(0, hexARgba(colorHalo, 0.26));
    gm.addColorStop(0.6, hexARgba(colorHalo, 0.08));
    gm.addColorStop(1, 'rgba(0,0,0,0)');
    cm.fillStyle = gm;
    cm.fillRect(0, 0, 720, 1280);

    for (const p of motas) {
      if (p.plano !== 'medio') continue;
      const py = p.y - ((t * 22 * p.vel + p.fase * 18) % 660) + 120;
      const px = p.x + Math.sin(t * p.vel + p.fase) * 18 + cam.x * 0.4;
      const op = 0.14 + 0.18 * (0.5 + 0.5 * Math.sin(t * 2.1 + p.fase));
      cm.fillStyle = hexARgba(p.col, op);
      cm.beginPath();
      cm.arc(px, py, p.r, 0, Math.PI * 2);
      cm.fill();
    }

    // Capa FRENTE (bokeh cercano + viñeta óptica)
    const cfr = fr.ctx;
    cfr.clearRect(0, 0, 720, 1280);
    for (const p of motas) {
      if (p.plano !== 'frente') continue;
      const py = p.y - ((t * 36 * p.vel + p.fase * 24) % 700) + 150;
      const px = p.x + Math.cos(t * p.vel * 0.9 + p.fase) * 24 - cam.x * 0.7;
      const op = 0.1 + 0.14 * (0.5 + 0.5 * Math.sin(t * 1.8 + p.fase));
      cfr.fillStyle = hexARgba(p.col, op);
      cfr.beginPath();
      cfr.arc(px, py, p.r * 1.45, 0, Math.PI * 2);
      cfr.fill();
    }
    const gv = cfr.createRadialGradient(360, 595, 290, 360, 620, 760);
    gv.addColorStop(0, 'rgba(0,0,0,0)');
    gv.addColorStop(1, 'rgba(18,17,16,0.48)');
    cfr.fillStyle = gv;
    cfr.fillRect(0, 0, 720, 1280);

    // Limpiar lienzo héroe para el render del beat
    h.ctx.clearRect(0, 0, 720, 1280);
    return { ch: h.ctx, cm, cfr, cam };
  }

  return { f, m, h, fr, actualizarBase };
}

export function conCamara(ctx, cam, fn) {
  ctx.save();
  ctx.translate(360 + cam.x, 590 + cam.y);
  ctx.rotate(cam.rollRad);
  ctx.scale(cam.escala, cam.escala);
  ctx.translate(-360, -590);
  fn(ctx);
  ctx.restore();
}

export function hexARgba(hex, alpha = 1) {
  const h = hex.replace('#', '');
  const n = parseInt(h, 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${alpha})`;
}

export function rectRedondeado(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

export function dibujarEtiqueta(ctx, {
  x, y, texto, ancho = 180, alto = 46,
  fondo = 'rgba(28,15,9,0.9)', borde = PALETA.dorado,
  colorTexto = PALETA.crema, op = 1, escala = 1, fs = 22,
} = {}) {
  if (op <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = op;
  ctx.translate(x, y);
  ctx.scale(escala, escala);
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 5;
  rectRedondeado(ctx, -ancho / 2, -alto / 2, ancho, alto, alto / 2);
  ctx.fillStyle = fondo;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.lineWidth = 2.6;
  ctx.strokeStyle = borde;
  ctx.stroke();

  ctx.font = `800 ${fs}px 'Plus Jakarta Sans', 'Inter', system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = colorTexto;
  ctx.fillText(texto, 0, 1);
  ctx.restore();
}

export function dibujarOndaChoque(ctx, { x, y, t, tImpacto, color = PALETA.dorado, radioMax = 180 } = {}) {
  if (t < tImpacto || t > tImpacto + 0.75) return;
  const dt = t - tImpacto;
  const p = lim(dt / 0.75);
  const onda = calcularOndaChoqueRadial(p * radioMax, t, tImpacto, radioMax / 0.75);
  const r = 16 + p * radioMax;
  ctx.save();
  ctx.globalAlpha = (1 - p) * (0.65 + Math.abs(onda) * 0.2);
  ctx.strokeStyle = color;
  ctx.lineWidth = 8 * (1 - p) + 1.5;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

export function dibujarGotaAcido(ctx, { x, y, r = 16, stretch = 1.15, color = PALETA.ambar, op = 1 } = {}) {
  if (op <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = op;
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.moveTo(0, -r * 1.4 * stretch);
  ctx.bezierCurveTo(r * 1.15, -r * 0.1, r * 1.05, r * 1.05, 0, r * 1.05);
  ctx.bezierCurveTo(-r * 1.05, r * 1.05, -r * 1.15, -r * 0.1, 0, -r * 1.4 * stretch);
  ctx.closePath();
  const g = ctx.createRadialGradient(-r * 0.25, r * 0.15, r * 0.15, 0, r * 0.2, r * 1.35);
  g.addColorStop(0, '#FFF1A8');
  g.addColorStop(0.45, color);
  g.addColorStop(1, PALETA.naranja);
  ctx.fillStyle = g;
  ctx.shadowColor = hexARgba(color, 0.55);
  ctx.shadowBlur = 12;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = 'rgba(255,255,255,0.72)';
  ctx.beginPath();
  ctx.ellipse(-r * 0.28, r * 0.18, r * 0.18, r * 0.34, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Taza de cerámica editorial con plato, asa, crema y vapor animado */
export function dibujarTazaCafe(ctx, {
  x, y, escala = 1, t = 0, vapor = 1, colorLiquido = '#3B1B0D',
  inclinacion = 0, badge = null, badgeColor = PALETA.coral, op = 1,
} = {}) {
  if (op <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = op;
  ctx.translate(x, y);
  ctx.scale(escala, escala);
  ctx.rotate((inclinacion * Math.PI) / 180);

  // Sombra base
  ctx.fillStyle = 'rgba(0,0,0,0.34)';
  ctx.beginPath();
  ctx.ellipse(0, 82, 118, 22, 0, 0, Math.PI * 2);
  ctx.fill();

  // Plato
  const gPlato = ctx.createLinearGradient(-115, 60, 115, 86);
  gPlato.addColorStop(0, PALETA.crema);
  gPlato.addColorStop(0.55, PALETA.cremaMedia);
  gPlato.addColorStop(1, PALETA.cremaSombra);
  ctx.fillStyle = gPlato;
  ctx.beginPath();
  ctx.ellipse(0, 68, 114, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(38,18,9,0.22)';
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Asa
  ctx.strokeStyle = PALETA.cremaMedia;
  ctx.lineWidth = 22;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(82, -2, 34, -Math.PI * 0.52, Math.PI * 0.52);
  ctx.stroke();
  ctx.strokeStyle = PALETA.cremaSombra;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(82, -2, 34, -Math.PI * 0.45, Math.PI * 0.45);
  ctx.stroke();

  // Cuerpo de la taza
  const gTaza = ctx.createLinearGradient(-84, -48, 84, 64);
  gTaza.addColorStop(0, '#FFFFFF');
  gTaza.addColorStop(0.28, PALETA.crema);
  gTaza.addColorStop(0.78, PALETA.cremaMedia);
  gTaza.addColorStop(1, PALETA.cremaSombra);
  ctx.fillStyle = gTaza;
  ctx.beginPath();
  ctx.moveTo(-82, -48);
  ctx.lineTo(-68, 42);
  ctx.quadraticCurveTo(0, 82, 68, 42);
  ctx.lineTo(82, -48);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = PALETA.tinta;
  ctx.lineWidth = 3.2;
  ctx.stroke();

  // Banda decorativa en taza
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-76, 4);
  ctx.quadraticCurveTo(0, 22, 76, 4);
  ctx.lineTo(73, 22);
  ctx.quadraticCurveTo(0, 38, -73, 22);
  ctx.closePath();
  ctx.fillStyle = badge ? badgeColor : PALETA.cafeClaro;
  ctx.globalAlpha = 0.25;
  ctx.fill();
  ctx.restore();

  // Boca y café interior
  ctx.fillStyle = PALETA.cremaMedia;
  ctx.beginPath();
  ctx.ellipse(0, -48, 82, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETA.tinta;
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = colorLiquido;
  ctx.beginPath();
  ctx.ellipse(0, -46, 72, 18, 0, 0, Math.PI * 2);
  ctx.fill();

  // Espiral de crema
  ctx.strokeStyle = 'rgba(255,220,168,0.45)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(-6 + Math.sin(t * 1.4) * 3, -46, 36, 7.5, 0, 0.4, Math.PI * 1.85);
  ctx.stroke();

  // Brillo cerámico
  ctx.fillStyle = 'rgba(255,255,255,0.58)';
  rectRedondeado(ctx, -60, -18, 12, 48, 6);
  ctx.fill();

  // Vapor animado
  if (vapor > 0.02) {
    ctx.save();
    for (let i = 0; i < 3; i++) {
      const fase = (t * 0.9 + i * 0.33) % 1;
      const sx = -26 + i * 26;
      const sy = -66 - fase * 92;
      const wave = Math.sin(t * 3.2 + i * 2.1) * 14;
      ctx.globalAlpha = Math.sin(fase * Math.PI) * 0.58 * vapor;
      ctx.strokeStyle = PALETA.crema;
      ctx.lineWidth = 7 - fase * 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(sx, sy + 36);
      ctx.bezierCurveTo(sx + wave, sy + 18, sx - wave, sy + 2, sx + wave * 0.5, sy - 20);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Sello opcional sobre la taza (ej: "DECAF")
  if (badge) {
    rectRedondeado(ctx, -48, -10, 96, 34, 17);
    ctx.fillStyle = badgeColor;
    ctx.fill();
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = PALETA.crema;
    ctx.stroke();
    ctx.font = "900 18px 'JetBrains Mono', monospace";
    ctx.fillStyle = PALETA.crema;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(badge, 0, 8);
  }
  ctx.restore();
}

/** Reloj editorial analógico + lectura digital */
export function dibujarRelojEditorial(ctx, {
  x, y, r = 74, hora = 7, minuto = 0, textoDigital = '7:00 AM',
  colorAcento = PALETA.dorado, progresoAnillo = 0, op = 1,
} = {}) {
  if (op <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = op;
  ctx.translate(x, y);

  ctx.shadowColor = 'rgba(0,0,0,0.48)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 8;
  ctx.fillStyle = '#20110B';
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  ctx.strokeStyle = 'rgba(255,245,228,0.22)';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(0, 0, r - 4, 0, Math.PI * 2);
  ctx.stroke();

  if (progresoAnillo > 0) {
    ctx.strokeStyle = colorAcento;
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 0, r - 4, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * lim(progresoAnillo));
    ctx.stroke();
  }

  // Marcas horarias
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    const ri = i % 3 === 0 ? r - 20 : r - 15;
    ctx.strokeStyle = i % 3 === 0 ? PALETA.crema : 'rgba(255,245,228,0.45)';
    ctx.lineWidth = i % 3 === 0 ? 3.5 : 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * ri, Math.sin(a) * ri);
    ctx.lineTo(Math.cos(a) * (r - 10), Math.sin(a) * (r - 10));
    ctx.stroke();
  }

  // Manecillas
  const angH = (((hora % 12) + minuto / 60) / 12) * Math.PI * 2 - Math.PI / 2;
  const angM = (minuto / 60) * Math.PI * 2 - Math.PI / 2;
  ctx.strokeStyle = PALETA.crema;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(Math.cos(angH) * r * 0.44, Math.sin(angH) * r * 0.44);
  ctx.stroke();

  ctx.strokeStyle = colorAcento;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(Math.cos(angM) * r * 0.64, Math.sin(angM) * r * 0.64);
  ctx.stroke();

  ctx.fillStyle = PALETA.crema;
  ctx.beginPath();
  ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
  ctx.fill();

  if (textoDigital) {
    rectRedondeado(ctx, -64, r - 8, 128, 34, 17);
    ctx.fillStyle = colorAcento;
    ctx.fill();
    ctx.font = "900 18px 'JetBrains Mono', monospace";
    ctx.fillStyle = PALETA.tinta;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(textoDigital, 0, r + 9);
  }
  ctx.restore();
}

/** Estómago en corte rayos X: vacío + ácido + irritación vs colchón de comida */
export function dibujarEstomagoRayosX(ctx, {
  x, y, escala = 1, t = 0, nivelAcido = 0.28, nivelIrritacion = 0,
  nivelComida = 0, mostrarReflujo = 0, op = 1,
} = {}) {
  if (op <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = op;
  ctx.translate(x, y);
  ctx.scale(escala, escala);

  // Halo de irritación si la mucosa arde
  if (nivelIrritacion > 0.05) {
    const pulso = 0.85 + 0.15 * Math.sin(t * 9);
    const gr = ctx.createRadialGradient(0, 20, 40, 0, 20, 175 * pulso);
    gr.addColorStop(0, hexARgba(PALETA.coral, 0.42 * nivelIrritacion));
    gr.addColorStop(1, 'rgba(255,77,90,0)');
    ctx.fillStyle = gr;
    ctx.beginPath();
    ctx.arc(0, 20, 175 * pulso, 0, Math.PI * 2);
    ctx.fill();
  }

  // Ruta anatómica del estómago en J
  function trazarEstomago(pad = 0) {
    ctx.beginPath();
    ctx.moveTo(-42 - pad * 0.4, -155);
    ctx.lineTo(-42 - pad * 0.4, -75);
    ctx.bezierCurveTo(-132 - pad, -68, -142 - pad, 78, -28, 128 + pad);
    ctx.bezierCurveTo(64 + pad, 168 + pad, 132 + pad, 108, 122 + pad, 36);
    ctx.bezierCurveTo(116 + pad, -10, 72, -32, 34, -22);
    ctx.bezierCurveTo(4, -14, -4, -36, -2, -75);
    ctx.lineTo(-2 + pad * 0.4, -155);
    ctx.closePath();
  }

  // Capa externa protectora
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 22;
  ctx.shadowOffsetY = 10;
  trazarEstomago(14);
  const gExt = ctx.createLinearGradient(-120, -120, 120, 140);
  gExt.addColorStop(0, nivelIrritacion > 0.2 ? '#FF758F' : '#F4A6A0');
  gExt.addColorStop(1, nivelIrritacion > 0.2 ? '#A4133C' : '#9E4750');
  ctx.fillStyle = gExt;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.lineWidth = 4;
  ctx.strokeStyle = PALETA.tinta;
  ctx.stroke();
  ctx.restore();

  // Interior recortado
  ctx.save();
  trazarEstomago(0);
  ctx.clip();

  // Fondo interno de la cavidad
  const gInt = ctx.createLinearGradient(0, -155, 0, 145);
  gInt.addColorStop(0, '#2B141A');
  gInt.addColorStop(0.5, '#4A1F28');
  gInt.addColorStop(1, '#3A151D');
  ctx.fillStyle = gInt;
  ctx.fillRect(-160, -170, 320, 340);

  // Pliegues gástricos sutiles
  ctx.strokeStyle = 'rgba(255,180,180,0.16)';
  ctx.lineWidth = 5;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.arc(-10 + i * 16, 40 + i * 12, 68 - i * 8, 0.3, Math.PI * 0.92);
    ctx.stroke();
  }

  // Colchón de comida sólida (cuando hay desayuno)
  if (nivelComida > 0.02) {
    const cyCom = 115 - nivelComida * 72;
    const gCom = ctx.createLinearGradient(0, cyCom - 20, 0, 145);
    gCom.addColorStop(0, PALETA.verdeVivo);
    gCom.addColorStop(0.55, PALETA.dorado);
    gCom.addColorStop(1, '#C98A3A');
    ctx.fillStyle = gCom;
    ctx.beginPath();
    ctx.moveTo(-150, 160);
    ctx.lineTo(-150, cyCom);
    for (let px = -150; px <= 150; px += 25) {
      ctx.quadraticCurveTo(px + 12.5, cyCom - 10 + Math.sin(t * 2 + px * 0.1) * 4, px + 25, cyCom);
    }
    ctx.lineTo(150, 160);
    ctx.closePath();
    ctx.fill();
    // Grano / fibra visual
    ctx.fillStyle = 'rgba(46,196,182,0.55)';
    for (let i = 0; i < 9; i++) {
      const gx = -85 + i * 21;
      const gy = cyCom + 16 + (i % 3) * 14;
      ctx.beginPath();
      ctx.arc(gx, gy, 5.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Nivel de ácido burbujeante
  if (nivelAcido > 0.02) {
    const ySup = 132 - lim(nivelAcido) * 155 - (nivelComida * 26);
    const gAc = ctx.createLinearGradient(0, ySup, 0, 150);
    gAc.addColorStop(0, '#FFE066');
    gAc.addColorStop(0.45, PALETA.ambar);
    gAc.addColorStop(1, nivelIrritacion > 0.35 ? PALETA.coral : PALETA.naranja);
    ctx.fillStyle = gAc;
    ctx.globalAlpha = nivelComida > 0.3 ? 0.55 : 0.92;
    ctx.beginPath();
    ctx.moveTo(-155, 165);
    for (let px = -155; px <= 155; px += 12) {
      const ola = Math.sin(px * 0.055 + t * 5.2) * (6 + nivelIrritacion * 5);
      ctx.lineTo(px, ySup + ola);
    }
    ctx.lineTo(155, 165);
    ctx.closePath();
    ctx.fill();

    // Burbujas activas
    ctx.globalAlpha = 0.85;
    for (let i = 0; i < 10; i++) {
      const bx = -80 + hash01(i * 19 + 5) * 160;
      const prog = (t * (0.6 + hash01(i * 7) * 0.7) + hash01(i * 3)) % 1;
      const by = 135 - prog * lim(nivelAcido) * 140;
      if (by > ySup + 4) {
        ctx.fillStyle = 'rgba(255,255,220,0.68)';
        ctx.beginPath();
        ctx.arc(bx, by, 3.5 + (i % 3) * 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Flechas / ola de reflujo subiendo por el esófago (punta hacia arriba)
  if (mostrarReflujo > 0.05) {
    ctx.save();
    ctx.globalAlpha = mostrarReflujo;
    const ry = -55 - ((t * 95) % 88);
    ctx.fillStyle = PALETA.coral;
    ctx.beginPath();
    ctx.moveTo(-22, ry - 26);
    ctx.lineTo(-36, ry - 4);
    ctx.lineTo(-8, ry - 4);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-22, ry + 4);
    ctx.lineTo(-34, ry + 26);
    ctx.lineTo(-10, ry + 26);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Borde rojo interno si está irritado
  if (nivelIrritacion > 0.05) {
    trazarEstomago(-3);
    ctx.strokeStyle = hexARgba(PALETA.coral, 0.72 * nivelIrritacion * (0.75 + 0.25 * Math.sin(t * 10)));
    ctx.lineWidth = 10;
    ctx.stroke();
  }

  ctx.restore();
  ctx.restore();
}

/** Plato de desayuno sólido (tostada integral, aguacate y huevo) */
export function dibujarPlatoDesayuno(ctx, { x, y, escala = 1, t = 0, op = 1 } = {}) {
  if (op <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = op;
  ctx.translate(x, y + Math.sin(t * 2) * 3);
  ctx.scale(escala, escala);

  ctx.shadowColor = 'rgba(0,0,0,0.4)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 8;
  ctx.fillStyle = PALETA.crema;
  ctx.beginPath();
  ctx.ellipse(0, 12, 108, 66, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = PALETA.tinta;
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.strokeStyle = PALETA.cremaSombra;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(0, 12, 82, 48, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Tostada integral
  ctx.save();
  ctx.translate(-32, -4);
  ctx.rotate(-0.18);
  rectRedondeado(ctx, -34, -26, 68, 56, 12);
  ctx.fillStyle = '#C98A4B';
  ctx.fill();
  ctx.strokeStyle = '#6F4219';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#70C167';
  rectRedondeado(ctx, -26, -14, 52, 24, 10);
  ctx.fill();
  ctx.restore();

  // Huevo (proteína)
  ctx.save();
  ctx.translate(28, 12);
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.ellipse(0, 0, 38, 30, 0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETA.cremaSombra;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = PALETA.ambar;
  ctx.beginPath();
  ctx.arc(4, -2, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  ctx.beginPath();
  ctx.arc(-2, -7, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.restore();
}

/** Vaso de agua cristalina animado */
export function dibujarVasoAgua(ctx, { x, y, escala = 1, t = 0, nivel = 0.78, op = 1 } = {}) {
  if (op <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = op;
  ctx.translate(x, y);
  ctx.scale(escala, escala);

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-48, -74);
  ctx.lineTo(-38, 72);
  ctx.lineTo(38, 72);
  ctx.lineTo(48, -74);
  ctx.closePath();
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fill();
  ctx.clip();

  const yAgua = 72 - lim(nivel) * 124;
  const gAgua = ctx.createLinearGradient(0, yAgua, 0, 76);
  gAgua.addColorStop(0, PALETA.aguaClara);
  gAgua.addColorStop(0.45, PALETA.cian);
  gAgua.addColorStop(1, '#0077B6');
  ctx.fillStyle = gAgua;
  ctx.beginPath();
  ctx.moveTo(-55, 80);
  for (let px = -55; px <= 55; px += 10) {
    ctx.lineTo(px, yAgua + Math.sin(px * 0.1 + t * 5) * 4);
  }
  ctx.lineTo(55, 80);
  ctx.closePath();
  ctx.fill();

  for (let i = 0; i < 6; i++) {
    const prog = (t * 0.8 + i * 0.19) % 1;
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath();
    ctx.arc(-22 + (i % 3) * 20, 68 - prog * 95, 3 + (i % 2) * 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  ctx.strokeStyle = PALETA.crema;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-48, -74);
  ctx.lineTo(-38, 72);
  ctx.lineTo(38, 72);
  ctx.lineTo(48, -74);
  ctx.closePath();
  ctx.stroke();

  ctx.fillStyle = 'rgba(255,255,255,0.38)';
  ctx.fillRect(-34, -56, 8, 108);
  ctx.restore();
}

/** Curva editorial de cortisol (y energía estable verde opcional) */
export function dibujarCurvaCortisol(ctx, {
  x, y, ancho = 560, alto = 320, t = 0, progreso = 1,
  choqueCafeina = 0, curvaVerde = 0, op = 1,
} = {}) {
  if (op <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = op;
  ctx.translate(x - ancho / 2, y - alto / 2);

  // Marco editorial translúcido
  rectRedondeado(ctx, 0, 0, ancho, alto, 26);
  ctx.fillStyle = 'rgba(20,10,6,0.78)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,209,102,0.35)';
  ctx.lineWidth = 2.4;
  ctx.stroke();

  const padL = 46, padR = 32, padT = 44, padB = 56;
  const gw = ancho - padL - padR;
  const gh = alto - padT - padB;

  // Líneas de grilla
  ctx.strokeStyle = 'rgba(255,245,228,0.12)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i <= 3; i++) {
    const gy = padT + (i / 3) * gh;
    ctx.beginPath();
    ctx.moveTo(padL, gy);
    ctx.lineTo(padL + gw, gy);
    ctx.stroke();
  }

  // Etiquetas eje X
  const marcas = ['7 AM', '45 min', '11 AM', '2 PM'];
  ctx.font = "700 18px 'JetBrains Mono', monospace";
  ctx.fillStyle = 'rgba(255,245,228,0.72)';
  ctx.textAlign = 'center';
  marcas.forEach((m, i) => {
    const mx = padL + (i / (marcas.length - 1)) * gw;
    ctx.fillText(m, mx, alto - 22);
  });

  // Curva principal (cortisol o pico + bajón)
  const pasos = 64;
  const maxPaso = Math.floor(pasos * lim(progreso));
  if (maxPaso > 1) {
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i <= maxPaso; i++) {
      const u = i / pasos;
      const px = padL + u * gw;
      let val = Math.exp(-Math.pow((u - 0.32) / 0.22, 2)) * 0.78 + 0.14;
      if (choqueCafeina > 0.05) {
        const pico = Math.exp(-Math.pow((u - 0.3) / 0.09, 2)) * 0.32 * choqueCafeina;
        const temblor = u > 0.15 && u < 0.48 ? Math.sin(u * 90 + t * 24) * 0.045 * choqueCafeina : 0;
        const bajon = u > 0.55 ? -Math.pow((u - 0.55) / 0.45, 1.3) * 0.42 * choqueCafeina : 0;
        val = lim(val + pico + temblor + bajon, 0.06, 1.0);
      }
      const py = padT + (1 - val) * gh;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = choqueCafeina > 0.3 ? PALETA.coral : PALETA.dorado;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.shadowColor = choqueCafeina > 0.3 ? hexARgba(PALETA.coral, 0.6) : hexARgba(PALETA.dorado, 0.5);
    ctx.shadowBlur = 14;
    ctx.stroke();
    ctx.restore();
  }

  // Curva verde estable (solución)
  if (curvaVerde > 0.05) {
    const mV = Math.floor(pasos * lim(curvaVerde));
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i <= mV; i++) {
      const u = i / pasos;
      const px = padL + u * gw;
      const val = 0.62 + Math.sin(u * Math.PI * 1.4 + t * 1.6) * 0.08 + (u > 0.3 ? 0.07 : 0);
      const py = padT + (1 - val) * gh;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = PALETA.verdeVivo;
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.shadowColor = hexARgba(PALETA.verdeVivo, 0.65);
    ctx.shadowBlur = 16;
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

/** Metáfora física: presa/muro de cafeína reteniendo esferas de adenosina (cansancio) */
export function dibujarTrampaAdenosina(ctx, {
  x, y, ancho = 540, alto = 310, t = 0, acumulado = 0.7, rotura = 0, op = 1,
} = {}) {
  if (op <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = op;
  ctx.translate(x - ancho / 2, y - alto / 2);

  // Marco oscuro
  rectRedondeado(ctx, 0, 0, ancho, alto, 26);
  ctx.fillStyle = 'rgba(20,12,28,0.82)';
  ctx.fill();
  ctx.strokeStyle = hexARgba(PALETA.adenosina, 0.45);
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Piso
  ctx.fillStyle = 'rgba(255,245,228,0.12)';
  ctx.fillRect(24, alto - 34, ancho - 48, 4);

  // Muro de cafeína proporcional al ancho de la caja
  const muroX = ancho * 0.5 + rotura * (ancho * 0.14);
  const incl = rotura * 0.36;
  ctx.save();
  ctx.translate(muroX, alto - 34);
  ctx.rotate(incl);
  const mw = Math.max(26, ancho * 0.072);
  rectRedondeado(ctx, -mw / 2, -190, mw, 190, 10);
  const gM = ctx.createLinearGradient(-mw / 2, 0, mw / 2, 0);
  gM.addColorStop(0, PALETA.cafeClaro);
  gM.addColorStop(0.5, PALETA.dorado);
  gM.addColorStop(1, PALETA.cafeMedio);
  ctx.fillStyle = gM;
  ctx.fill();
  ctx.strokeStyle = PALETA.crema;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.restore();

  // Esferas de adenosina acumulándose y saliendo al romperse el muro
  const total = 18;
  const visibles = Math.max(4, Math.floor(total * lim(acumulado)));
  const rEsf = ancho < 420 ? 14 : 18;
  const pasoX = ancho < 420 ? 32 : 44;
  const baseX = ancho < 420 ? 44 : 92;
  for (let i = 0; i < visibles; i++) {
    const col = i % 4;
    const fila = Math.floor(i / 4);
    const vib = Math.sin(t * 9 + i * 1.7) * (2.5 + rotura * 4.5);
    let bx = baseX + col * pasoX + vib;
    let by = alto - 58 - fila * (rEsf * 2.15) + Math.cos(t * 7 + i) * 2;
    if (rotura > 0.02) {
      bx += rotura * (ancho * 0.28 + (i % 5) * (ancho * 0.04));
      by += Math.pow(rotura, 1.4) * ((i % 3) * 16);
    }
    bx = Math.min(bx, ancho - 42);
    by = Math.min(by, alto - 52);

    ctx.fillStyle = i % 2 === 0 ? PALETA.adenosina : PALETA.adenosinaOsc;
    ctx.beginPath();
    ctx.arc(bx, by, rEsf, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.font = `900 ${Math.round(rEsf * 0.72)}px 'JetBrains Mono', monospace`;
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Z', bx, by + 1);
  }

  // Receptor cerebral a la derecha
  ctx.save();
  ctx.translate(ancho - 92, alto / 2 + 12);
  ctx.strokeStyle = rotura > 0.35 ? PALETA.coral : PALETA.verdeVivo;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(0, 0, 42, 0.3, Math.PI * 1.7);
  ctx.stroke();
  ctx.font = "800 16px 'Plus Jakarta Sans', sans-serif";
  ctx.fillStyle = PALETA.crema;
  ctx.textAlign = 'center';
  ctx.fillText(rotura > 0.35 ? 'FATIGA' : 'BLOQUEO', 0, 6);
  ctx.restore();

  ctx.restore();
}

/** Batería de energía editorial */
export function dibujarBateriaEnergia(ctx, {
  x, y, ancho = 190, alto = 290, nivel = 0.2, t = 0, etiqueta = '2:00 PM', op = 1,
} = {}) {
  if (op <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = op;
  ctx.translate(x, y);

  // Terminal superior
  rectRedondeado(ctx, -36, -alto / 2 - 20, 72, 24, 8);
  ctx.fillStyle = PALETA.cremaSombra;
  ctx.fill();

  // Carcasa
  rectRedondeado(ctx, -ancho / 2, -alto / 2, ancho, alto, 26);
  ctx.fillStyle = '#1D100B';
  ctx.fill();
  ctx.strokeStyle = PALETA.crema;
  ctx.lineWidth = 5;
  ctx.stroke();

  const color = nivel < 0.32 ? PALETA.coral : nivel < 0.62 ? PALETA.dorado : PALETA.verdeVivo;
  const parpadeo = nivel < 0.3 ? (0.72 + 0.28 * Math.sin(t * 10)) : 1;

  // Segmentos
  const segs = 5;
  const segH = (alto - 52) / segs - 8;
  for (let i = 0; i < segs; i++) {
    const sy = alto / 2 - 22 - (i + 1) * (segH + 8);
    const activo = (i + 0.2) / segs <= nivel;
    rectRedondeado(ctx, -ancho / 2 + 22, sy, ancho - 44, segH, 10);
    ctx.fillStyle = activo ? hexARgba(color, parpadeo) : 'rgba(255,245,228,0.08)';
    ctx.fill();
  }

  ctx.font = "900 22px 'JetBrains Mono', monospace";
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.fillText(etiqueta, 0, alto / 2 + 34);
  ctx.restore();
}

/** Tarjeta calendario para prueba de 3 mañanas */
export function dibujarCalendarioPrueba(ctx, { x, y, ancho = 540, alto = 250, marcados = 3, t = 0, op = 1 } = {}) {
  if (op <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = op;
  ctx.translate(x - ancho / 2, y - alto / 2);

  rectRedondeado(ctx, 0, 0, ancho, alto, 26);
  ctx.fillStyle = PALETA.crema;
  ctx.fill();
  ctx.strokeStyle = PALETA.tinta;
  ctx.lineWidth = 4;
  ctx.stroke();

  // Cabecera
  rectRedondeado(ctx, 0, 0, ancho, 66, 24);
  ctx.fillStyle = PALETA.cafeMedio;
  ctx.fill();
  ctx.font = "900 26px 'Plus Jakarta Sans', sans-serif";
  ctx.fillStyle = PALETA.crema;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('PRUEBA DE 3 MAÑANAS', ancho / 2, 34);

  const colW = (ancho - 72) / 3;
  for (let i = 0; i < 3; i++) {
    const cx = 36 + i * colW + colW / 2;
    const cy = 154;
    const ok = i + 1 <= Math.floor(marcados + 0.01);
    const pop = ok ? 1 + Math.sin(t * 6 + i) * 0.04 : 1;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(pop, pop);
    rectRedondeado(ctx, -64, -56, 128, 112, 18);
    ctx.fillStyle = ok ? hexARgba(PALETA.verdeVivo, 0.22) : 'rgba(30,17,11,0.08)';
    ctx.fill();
    ctx.strokeStyle = ok ? PALETA.verdeVivo : 'rgba(30,17,11,0.28)';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.font = "800 20px 'JetBrains Mono', monospace";
    ctx.fillStyle = PALETA.tinta;
    ctx.fillText(`DÍA ${i + 1}`, 0, -24);

    if (ok) {
      ctx.strokeStyle = PALETA.verdeVivo;
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(-22, 14);
      ctx.lineTo(-4, 32);
      ctx.lineTo(26, -2);
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();
}

/** Silueta humana editorial (acidez / nerviosa / calma) */
export function dibujarSiluetaMatutina(ctx, { x, y, escala = 1, t = 0, modo = 'acidez', op = 1 } = {}) {
  if (op <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = op;
  ctx.translate(x, y);
  ctx.scale(escala, escala);

  const colorAura = modo === 'acidez' ? PALETA.coral : modo === 'nerviosa' ? PALETA.ambar : PALETA.verdeVivo;
  const gr = ctx.createRadialGradient(0, 10, 20, 0, 10, 165);
  gr.addColorStop(0, hexARgba(colorAura, 0.34 + 0.1 * Math.sin(t * 6)));
  gr.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gr;
  ctx.beginPath();
  ctx.arc(0, 10, 165, 0, Math.PI * 2);
  ctx.fill();

  // Cuerpo
  ctx.fillStyle = PALETA.cremaMedia;
  ctx.strokeStyle = PALETA.tinta;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, -86, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(-88, 128);
  ctx.quadraticCurveTo(-84, -18, 0, -24);
  ctx.quadraticCurveTo(84, -18, 88, 128);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Señal física interior
  const pulso = 1 + 0.14 * Math.sin(t * 8);
  ctx.save();
  ctx.translate(0, 44);
  ctx.scale(pulso, pulso);
  ctx.fillStyle = hexARgba(colorAura, 0.85);
  ctx.beginPath();
  ctx.arc(0, 0, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.restore();
}

/** Teléfono editorial compartiendo el video */
export function dibujarTelefonoCompartir(ctx, { x, y, escala = 1, t = 0, progresoEnvio = 0.5, op = 1 } = {}) {
  if (op <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = op;
  ctx.translate(x, y);
  ctx.scale(escala, escala);

  rectRedondeado(ctx, -110, -195, 220, 390, 34);
  ctx.fillStyle = '#180E0A';
  ctx.fill();
  ctx.strokeStyle = PALETA.crema;
  ctx.lineWidth = 5;
  ctx.stroke();

  rectRedondeado(ctx, -96, -162, 192, 324, 20);
  ctx.fillStyle = PALETA.fondoCentro;
  ctx.fill();

  // Mini taza en pantalla
  dibujarTazaCafe(ctx, { x: 0, y: -26, escala: 0.62, t, vapor: 0.8 });

  // Botón enviar
  rectRedondeado(ctx, -74, 78, 148, 46, 23);
  ctx.fillStyle = PALETA.verdeVivo;
  ctx.fill();
  ctx.font = "900 19px 'Plus Jakarta Sans', sans-serif";
  ctx.fillStyle = PALETA.tinta;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('COMPARTIR', 0, 102);

  // Avioncito saliendo en arco
  const p = lim(progresoEnvio);
  const ax = 40 + p * 185;
  const ay = 90 - Math.sin(p * Math.PI * 0.9) * 180;
  ctx.save();
  ctx.translate(ax, ay);
  ctx.rotate(-0.55);
  ctx.scale(0.9 + p * 0.25, 0.9 + p * 0.25);
  ctx.fillStyle = PALETA.dorado;
  ctx.beginPath();
  ctx.moveTo(26, 0);
  ctx.lineTo(-22, -16);
  ctx.lineTo(-10, 0);
  ctx.lineTo(-22, 16);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.restore();
}

/**
 * Ilustración estilo libro de medicina: persona expresiva con ventana anatómica
 * en el torso (esófago desde la garganta + costillas sutiles + estómago rayos X)
 * y gestos faciales/corporales reales según el momento narrativo.
 *
 * modos: 'tomando_cafe' | 'curioso' | 'acidez' | 'calma'
 */
export function dibujarPersonaCorteMedico(ctx, {
  x, y, escala = 1, t = 0, modo = 'curioso',
  nivelAcido = 0.25, nivelIrritacion = 0, nivelComida = 0,
  mostrarReflujo = 0, progresoGesto = 1, mostrarGotas = 0, op = 1,
} = {}) {
  if (op <= 0.01) return;
  const g = lim(progresoGesto);
  const respira = Math.sin(t * 2.2) * 3.5;
  const encorvado = modo === 'acidez' ? g * 7 : 0;
  const inclCabeza = modo === 'acidez'
    ? g * 0.09 + Math.sin(t * 5.2) * 0.02
    : modo === 'curioso'
      ? 0.05 + Math.sin(t * 1.8) * 0.02
      : modo === 'tomando_cafe'
        ? -0.05 * g
        : Math.sin(t * 1.4) * 0.02;

  ctx.save();
  ctx.globalAlpha = op;
  ctx.translate(x, y + encorvado * 0.5);
  ctx.scale(escala, escala);

  // Halo suave detrás de la persona
  const colorAura = modo === 'acidez'
    ? PALETA.coral
    : modo === 'calma'
      ? PALETA.verdeVivo
      : PALETA.dorado;
  const gr = ctx.createRadialGradient(0, -10, 35, 0, -10, 215);
  gr.addColorStop(0, hexARgba(colorAura, modo === 'acidez' ? 0.26 + 0.08 * Math.sin(t * 8) : 0.16));
  gr.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gr;
  ctx.beginPath();
  ctx.arc(0, -10, 215, 0, Math.PI * 2);
  ctx.fill();

  // Sombra suave bajo el torso
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(0, 178, 128, 20, 0, 0, Math.PI * 2);
  ctx.fill();

  // --- BRAZO IZQUIERDO (fondo) ---
  ctx.save();
  ctx.translate(-92, -62 + respira * 0.4);
  if (modo === 'curioso') {
    // Señala suavemente hacia la ventana del estómago
    ctx.rotate(-0.35 + g * 0.28);
  } else if (modo === 'acidez') {
    ctx.rotate(0.28);
  } else if (modo === 'calma') {
    ctx.rotate(0.18 + Math.sin(t * 1.8) * 0.05);
  } else {
    ctx.rotate(0.2);
  }
  rectRedondeado(ctx, -20, 0, 40, 122, 20);
  ctx.fillStyle = '#3B5460';
  ctx.fill();
  ctx.lineWidth = 3.2;
  ctx.strokeStyle = PALETA.tinta;
  ctx.stroke();
  // Mano izquierda
  ctx.fillStyle = '#E8B38C';
  ctx.beginPath();
  ctx.arc(0, 128, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // --- TORSO (camisa médica/editorial azul-pizarra suave) ---
  ctx.save();
  ctx.translate(0, respira * 0.4);
  const gTorso = ctx.createLinearGradient(-115, -90, 115, 170);
  gTorso.addColorStop(0, '#5A7B8A');
  gTorso.addColorStop(0.55, '#435F6C');
  gTorso.addColorStop(1, '#2D414A');
  ctx.beginPath();
  ctx.moveTo(-42, -98);
  ctx.quadraticCurveTo(-110, -90, -118, -22);
  ctx.lineTo(-104, 168);
  ctx.quadraticCurveTo(0, 184, 104, 168);
  ctx.lineTo(118, -22);
  ctx.quadraticCurveTo(110, -90, 42, -98);
  ctx.closePath();
  ctx.fillStyle = gTorso;
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = PALETA.tinta;
  ctx.stroke();

  // Cuello de camisa
  ctx.fillStyle = PALETA.cremaMedia;
  ctx.beginPath();
  ctx.moveTo(-38, -98);
  ctx.lineTo(-12, -72);
  ctx.lineTo(-42, -62);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(38, -98);
  ctx.lineTo(12, -72);
  ctx.lineTo(42, -62);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // --- VENTANA DE CORTE ANATÓMICO (estilo libro de medicina) ---
  ctx.save();
  // Borde exterior crema de ilustración médica
  ctx.beginPath();
  ctx.ellipse(0, 32, 82, 112, 0, 0, Math.PI * 2);
  ctx.fillStyle = PALETA.crema;
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = PALETA.tinta;
  ctx.stroke();

  // Cavidad interna recortada
  ctx.beginPath();
  ctx.ellipse(0, 32, 74, 104, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#241116';
  ctx.fill();
  ctx.clip();

  // Fondo anatómico cálido oscuro
  const gCav = ctx.createLinearGradient(0, -76, 0, 140);
  gCav.addColorStop(0, '#2B131A');
  gCav.addColorStop(0.5, '#3E1A22');
  gCav.addColorStop(1, '#261015');
  ctx.fillStyle = gCav;
  ctx.fillRect(-90, -80, 180, 230);

  // Arcos sutiles de costillas (lectura inmediata de interior del cuerpo)
  ctx.strokeStyle = 'rgba(255,240,214,0.2)';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    const ry = -32 + i * 24;
    ctx.beginPath();
    ctx.moveTo(-78, ry - 10);
    ctx.quadraticCurveTo(-52, ry + 6, -34, ry + 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(78, ry - 10);
    ctx.quadraticCurveTo(52, ry + 6, 34, ry + 2);
    ctx.stroke();
  }

  // Esófago continuo bajando desde la garganta hacia el estómago
  ctx.fillStyle = '#C96A75';
  ctx.strokeStyle = PALETA.tinta;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.rect(-19, -86, 20, 82);
  ctx.fill();
  ctx.stroke();

  // Estómago real embebido DENTRO de la persona
  dibujarEstomagoRayosX(ctx, {
    x: 2, y: 48, escala: 0.48, t,
    nivelAcido, nivelIrritacion, nivelComida, mostrarReflujo,
  });

  // Gotas de ácido cayendo por el esófago interno (si aplica)
  if (mostrarGotas > 0.05) {
    const f = lim(mostrarGotas);
    const gy = -66 + Math.pow(f, 1.35) * 92;
    dibujarGotaAcido(ctx, { x: -9, y: gy, r: 7.5, op: Math.sin(f * Math.PI) * 0.95 });
    const f2 = lim((mostrarGotas - 0.28) / 0.72);
    if (f2 > 0.05) {
      dibujarGotaAcido(ctx, { x: -6, y: -66 + Math.pow(f2, 1.35) * 92, r: 6, op: Math.sin(f2 * Math.PI) * 0.9 });
    }
  }

  // Brillo vítreo sutil de lámina médica
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.ellipse(-26, -18, 22, 42, -0.45, Math.PI * 0.9, Math.PI * 1.65);
  ctx.stroke();

  ctx.restore(); // fin ventana anatómica

  // Anillo rojo sutil si arde el pecho
  if (modo === 'acidez' && nivelIrritacion > 0.15) {
    ctx.save();
    const pr = 1 + 0.06 * Math.sin(t * 9);
    ctx.translate(0, 32);
    ctx.scale(pr, pr);
    ctx.strokeStyle = hexARgba(PALETA.coral, 0.55 * nivelIrritacion);
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(0, 0, 88, 118, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore(); // fin torso

  // --- CUELLO Y CABEZA EXPRESIVA ---
  ctx.save();
  ctx.translate(0, -104 + respira * 0.5 + encorvado * 0.6);
  ctx.rotate(inclCabeza);

  // Cuello
  ctx.fillStyle = '#DCA076';
  ctx.strokeStyle = PALETA.tinta;
  ctx.lineWidth = 3.2;
  rectRedondeado(ctx, -20, -24, 40, 40, 12);
  ctx.fill();
  ctx.stroke();

  // Orejas
  ctx.fillStyle = '#E8B38C';
  ctx.beginPath(); ctx.arc(-44, -64, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(44, -64, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  // Cabeza
  const gPiel = ctx.createRadialGradient(-12, -80, 10, 0, -64, 52);
  gPiel.addColorStop(0, '#FAD4B6');
  gPiel.addColorStop(0.65, '#EDB992');
  gPiel.addColorStop(1, '#D69469');
  ctx.fillStyle = gPiel;
  ctx.beginPath();
  ctx.ellipse(0, -66, 44, 50, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 3.6;
  ctx.strokeStyle = PALETA.tinta;
  ctx.stroke();

  // Cabello moderno limpio
  ctx.fillStyle = '#2B1B14';
  ctx.beginPath();
  ctx.moveTo(-45, -72);
  ctx.bezierCurveTo(-48, -124, 48, -126, 45, -72);
  ctx.quadraticCurveTo(30, -96, 8, -94);
  ctx.quadraticCurveTo(-18, -92, -32, -86);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Rubor sutil en mejillas
  ctx.fillStyle = modo === 'acidez' ? 'rgba(255,77,90,0.3)' : 'rgba(244,143,120,0.22)';
  ctx.beginPath(); ctx.ellipse(-24, -54, 10, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(24, -54, 10, 6, 0, 0, Math.PI * 2); ctx.fill();

  // Cejas expresivas
  ctx.strokeStyle = '#2B1B14';
  ctx.lineWidth = 4.2;
  ctx.lineCap = 'round';
  if (modo === 'acidez') {
    // Fruncidas de dolor/ardor
    ctx.beginPath(); ctx.moveTo(-26, -80); ctx.lineTo(-9, -71); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(26, -80); ctx.lineTo(9, -71); ctx.stroke();
  } else if (modo === 'curioso') {
    ctx.beginPath(); ctx.moveTo(-26, -80); ctx.quadraticCurveTo(-17, -86, -8, -80); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(8, -78); ctx.quadraticCurveTo(17, -82, 26, -77); ctx.stroke();
  } else if (modo === 'tomando_cafe') {
    const alza = g * 5;
    ctx.beginPath(); ctx.moveTo(-26, -78 - alza); ctx.quadraticCurveTo(-17, -83 - alza, -9, -78 - alza); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(9, -78 - alza); ctx.quadraticCurveTo(17, -83 - alza, 26, -78 - alza); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.moveTo(-25, -80); ctx.quadraticCurveTo(-17, -84, -9, -80); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(9, -80); ctx.quadraticCurveTo(17, -84, 25, -80); ctx.stroke();
  }

  // Ojos
  ctx.strokeStyle = PALETA.tinta;
  ctx.fillStyle = PALETA.tinta;
  ctx.lineWidth = 3.2;
  if (modo === 'acidez') {
    // Ojos entrecerrados de incomodidad (><)
    ctx.beginPath(); ctx.moveTo(-22, -68); ctx.lineTo(-12, -63); ctx.lineTo(-22, -58); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(22, -68); ctx.lineTo(12, -63); ctx.lineTo(22, -58); ctx.stroke();
  } else if (modo === 'calma') {
    // Ojos felices relajados
    ctx.beginPath(); ctx.arc(-16, -63, 7, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
    ctx.beginPath(); ctx.arc(16, -63, 7, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
  } else {
    const mirarY = modo === 'curioso' ? 3 : 0;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.ellipse(-16, -64, 7.5, 6.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(16, -64, 7.5, 6.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = PALETA.tinta;
    ctx.beginPath(); ctx.arc(-16, -64 + mirarY, 3.8, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(16, -64 + mirarY, 3.8, 0, Math.PI * 2); ctx.fill();
  }

  // Nariz sutil
  ctx.strokeStyle = '#C48158';
  ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(0, -64); ctx.quadraticCurveTo(5, -53, 0, -50); ctx.stroke();

  // Boca expresiva
  ctx.strokeStyle = PALETA.tinta;
  ctx.lineWidth = 3.2;
  if (modo === 'acidez') {
    // Mueca de ardor
    ctx.beginPath();
    ctx.moveTo(-14, -36);
    ctx.quadraticCurveTo(0, -47, 14, -36);
    ctx.stroke();
  } else if (modo === 'calma') {
    // Sonrisa tranquila
    ctx.beginPath();
    ctx.moveTo(-15, -42);
    ctx.quadraticCurveTo(0, -28, 15, -42);
    ctx.stroke();
  } else if (modo === 'curioso') {
    // "Oh" sutil
    ctx.fillStyle = '#7A2E34';
    ctx.beginPath();
    ctx.ellipse(0, -39, 7, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    // Tomando café / ligera sorpresa
    ctx.fillStyle = '#7A2E34';
    ctx.beginPath();
    ctx.ellipse(0, -40, 6 + g * 2, 3 + g * 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Gota de sudor en modo acidez
  if (modo === 'acidez') {
    const sy = -92 + Math.sin(t * 3.5) * 4;
    ctx.fillStyle = PALETA.aguaClara;
    ctx.beginPath();
    ctx.moveTo(32, sy - 9);
    ctx.bezierCurveTo(40, sy + 2, 38, sy + 10, 32, sy + 10);
    ctx.bezierCurveTo(26, sy + 10, 24, sy + 2, 32, sy - 9);
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore(); // fin cabeza

  // --- BRAZO DERECHO (gesto principal) ---
  ctx.save();
  if (modo === 'acidez') {
    // Mano apretándose el pecho / esternón (gesto universal de acidez)
    ctx.translate(92, -56 + respira * 0.4);
    const vib = Math.sin(t * 14) * 0.025 * g;
    ctx.rotate(1.06 + vib);
    rectRedondeado(ctx, -19, 0, 38, 108, 19);
    ctx.fillStyle = '#4A6978';
    ctx.fill();
    ctx.lineWidth = 3.2;
    ctx.strokeStyle = PALETA.tinta;
    ctx.stroke();
    // Palma presionada en el pecho
    ctx.fillStyle = '#E8B38C';
    ctx.beginPath();
    ctx.ellipse(0, 114, 21, 16, 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (modo === 'tomando_cafe') {
    // Brazo derecho levantando una mini taza cálida hacia la boca
    ctx.translate(92, -58 + respira * 0.4);
    ctx.rotate(1.88 + g * 0.22);
    rectRedondeado(ctx, -19, 0, 38, 102, 19);
    ctx.fillStyle = '#4A6978';
    ctx.fill();
    ctx.lineWidth = 3.2;
    ctx.strokeStyle = PALETA.tinta;
    ctx.stroke();
    ctx.fillStyle = '#E8B38C';
    ctx.beginPath();
    ctx.arc(0, 108, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Mini taza en mano
    ctx.save();
    ctx.translate(6, 128);
    ctx.rotate(-2.1);
    dibujarTazaCafe(ctx, { x: 0, y: 0, escala: 0.34, t, vapor: 0.9 });
    ctx.restore();
  } else if (modo === 'calma') {
    // Pulgar arriba / gesto positivo tranquilo
    ctx.translate(94, -56 + respira * 0.4);
    ctx.rotate(-0.48 + Math.sin(t * 2.2) * 0.05);
    rectRedondeado(ctx, -19, 0, 38, 104, 19);
    ctx.fillStyle = '#4A6978';
    ctx.fill();
    ctx.lineWidth = 3.2;
    ctx.strokeStyle = PALETA.tinta;
    ctx.stroke();
    // Mano + pulgar
    ctx.fillStyle = '#E8B38C';
    ctx.beginPath();
    ctx.arc(0, 108, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    rectRedondeado(ctx, -7, 118, 14, 24, 7);
    ctx.fill();
    ctx.stroke();
  } else {
    // Brazo derecho relajado acompañando explicación
    ctx.translate(92, -60 + respira * 0.4);
    ctx.rotate(-0.22 + Math.sin(t * 2) * 0.05);
    rectRedondeado(ctx, -19, 0, 38, 118, 19);
    ctx.fillStyle = '#4A6978';
    ctx.fill();
    ctx.lineWidth = 3.2;
    ctx.strokeStyle = PALETA.tinta;
    ctx.stroke();
    ctx.fillStyle = '#E8B38C';
    ctx.beginPath();
    ctx.arc(0, 124, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();

  ctx.restore();
}
