// Utilería visual de estudio 2.5D para `cuantas_veces_lavarse_dientes`
// Tema: `ciencia_vibrante` (optica_cine) + Combo 1 (Plus Jakarta Sans + Instrument Serif Itálica) + S2 (cristal_editorial)
// Movimientos nuevos: evaluarRelojVelocidad, impulsoAmortiguado, calcularActitudOrganica, crearSplineC2, calcularOndaChoqueRadial
import { ease, tramo, lim, mezcla, hash01 } from '@libreria/papel2d/index.js';
import {
  evaluarRelojVelocidad,
  impulsoAmortiguado,
  calcularActitudOrganica,
  crearSplineC2,
} from '@motor/camaraPlanos.js';
import { calcularOndaChoqueRadial } from '@libreria/vfxMovimiento.js';

export const PALETA = Object.freeze({
  fondoCentro: '#0077B6',
  fondoMedio: '#023E8A',
  fondoOscuro: '#08122E',
  turquesa: '#00F5D4',
  cian: '#00BBF9',
  dorado: '#FFD166',
  coral: '#FF595E',
  naranja: '#FF9F1C',
  enciaClara: '#FF758F',
  enciaMedia: '#E63962',
  enciaOscura: '#7A1536',
  esmalteClaro: '#FFFFFF',
  esmalteMedio: '#E8F9FF',
  esmalteSombra: '#9AD4F2',
  dentinaClara: '#FFF4C4',
  dentinaMedia: '#FFD166',
  dentinaOscura: '#EE964B',
  tinta: '#081B3A',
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
    relleno: '#FFFFFF',
    sombra: { dx: 0, dy: 8, blur: 24, color: 'rgba(3,10,34,0.62)' },
    fuenteAcento: "'Instrument Serif', Georgia, serif",
    estiloAcento: 'italic',
    pesoAcento: 400,
    escalaAcento: 1.32,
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
  colorBase: 'rgba(241,247,255,0.86)',
  fondoCristal: 'rgba(7,18,46,0.72)',
});

/** Crea un lienzo canvas 720×1280 en la capa indicada. */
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

/**
 * Monta las 4 capas vivas del tema `ciencia_vibrante`:
 * - fondo: degradado cobalto + grilla de puntos + haz volumétrico + anillos orbitales
 * - medio: halo radial de escena + partículas bokeh con paralaje
 * - heroe: lienzo principal 2.5D con cámara orgánica + impulsos amortiguados
 * - frente: destellos de primer plano + viñeta óptica sutil
 */
export function montarEscenarioDental(capas, { semilla = 1, acentoFondo = PALETA.turquesa, intensidadHaz = 0.16 } = {}) {
  const f = crearLienzoCapa(capas.fondo, 1);
  const m = crearLienzoCapa(capas.medio, 2);
  const h = crearLienzoCapa(capas.heroe, 3);
  const fr = crearLienzoCapa(capas.frente, 4);

  const particulas = Array.from({ length: 18 }, (_, i) => ({
    x: 60 + hash01(semilla * 31 + i * 7) * 600,
    y: 260 + hash01(semilla * 47 + i * 13) * 620,
    r: 3 + hash01(semilla * 59 + i * 19) * 11,
    vel: 0.7 + hash01(semilla * 71 + i * 23) * 1.4,
    fase: hash01(semilla * 83 + i * 29) * Math.PI * 2,
    col: i % 3 === 0 ? PALETA.turquesa : i % 3 === 1 ? PALETA.dorado : PALETA.cian,
    plano: i % 4 === 0 ? 'frente' : 'medio',
  }));

  function actualizarBase(t, { tImpacto = -10, intensidadCam = 1, colorHalo = acentoFondo, zoomExtra = 0 } = {}) {
    const act = calcularActitudOrganica(t, {
      amplitudPx: 9 * intensidadCam,
      profundidadRel: 0.015 * intensidadCam,
      rollGrados: 0.65 * intensidadCam,
      fase: semilla * 1.3,
    });
    const imp = tImpacto >= 0 ? impulsoAmortiguado(t, tImpacto, 0.30) : 0;
    const cam = {
      x: act.xPx + imp * 8,
      y: act.yPx + imp * 10,
      escala: 1 + act.zRel + zoomExtra + Math.abs(imp) * 0.022,
      rollRad: ((act.rollGrados + imp * 0.7) * Math.PI) / 180,
      imp,
    };

    // 1) CAPA FONDO
    const cf = f.ctx;
    cf.clearRect(0, 0, 720, 1280);
    const gBg = cf.createRadialGradient(375, 560, 40, 360, 620, 760);
    gBg.addColorStop(0, PALETA.fondoCentro);
    gBg.addColorStop(0.48, PALETA.fondoMedio);
    gBg.addColorStop(1, PALETA.fondoOscuro);
    cf.fillStyle = gBg;
    cf.fillRect(0, 0, 720, 1280);

    // Grilla sutil de laboratorio
    cf.fillStyle = 'rgba(114, 239, 221, 0.14)';
    const offX = (cam.x * 0.22) % 36;
    const offY = (cam.y * 0.22) % 36;
    for (let gx = 18 + offX; gx < 720; gx += 36) {
      for (let gy = 18 + offY; gy < 1280; gy += 36) {
        cf.beginPath();
        cf.arc(gx, gy, 1.3, 0, Math.PI * 2);
        cf.fill();
      }
    }

    // Haz de luz volumétrico diagonal
    cf.save();
    const gHaz = cf.createLinearGradient(0, 160, 560, 960);
    gHaz.addColorStop(0, `rgba(114, 239, 221, ${intensidadHaz})`);
    gHaz.addColorStop(1, 'rgba(114, 239, 221, 0)');
    cf.fillStyle = gHaz;
    cf.beginPath();
    cf.moveTo(-40 + cam.x * 0.3, 150);
    cf.lineTo(270 + cam.x * 0.3, 150);
    cf.lineTo(580 + cam.x * 0.3, 980);
    cf.lineTo(210 + cam.x * 0.3, 980);
    cf.closePath();
    cf.fill();
    cf.restore();

    // 2) CAPA MEDIO (halo central + anillos orbitales + bokeh)
    const cm = m.ctx;
    cm.clearRect(0, 0, 720, 1280);
    const gAura = cm.createRadialGradient(360, 585, 20, 360, 585, 340);
    gAura.addColorStop(0, `${colorHalo}66`);
    gAura.addColorStop(0.55, 'rgba(0, 187, 249, 0.16)');
    gAura.addColorStop(1, 'rgba(0, 187, 249, 0)');
    cm.fillStyle = gAura;
    cm.beginPath();
    cm.arc(360, 585, 340, 0, Math.PI * 2);
    cm.fill();

    // Anillos orbitales rotando en sentidos opuestos
    cm.save();
    cm.translate(360 + cam.x * 0.35, 585 + cam.y * 0.35);
    cm.rotate(t * 0.14);
    cm.strokeStyle = 'rgba(114, 239, 221, 0.22)';
    cm.lineWidth = 2.4;
    cm.setLineDash([18, 14]);
    cm.beginPath();
    cm.arc(0, 0, 290, 0, Math.PI * 2);
    cm.stroke();
    cm.restore();

    cm.save();
    cm.translate(360 + cam.x * 0.35, 585 + cam.y * 0.35);
    cm.rotate(-t * 0.2);
    cm.strokeStyle = 'rgba(255, 209, 102, 0.24)';
    cm.lineWidth = 2;
    cm.setLineDash([8, 12]);
    cm.beginPath();
    cm.arc(0, 0, 234, 0, Math.PI * 2);
    cm.stroke();
    cm.restore();

    // Partículas en capa medio y frente
    const cfr = fr.ctx;
    cfr.clearRect(0, 0, 720, 1280);
    for (const p of particulas) {
      const px = p.x + Math.sin(t * p.vel + p.fase) * 14 - cam.x * (p.plano === 'frente' ? 0.7 : 0.4);
      const py = p.y + Math.cos(t * p.vel * 0.8 + p.fase) * 12 - cam.y * (p.plano === 'frente' ? 0.7 : 0.4);
      const target = p.plano === 'frente' ? cfr : cm;
      target.save();
      target.globalAlpha = p.plano === 'frente' ? 0.24 : 0.32;
      target.fillStyle = p.col;
      target.beginPath();
      target.arc(px, py, p.r, 0, Math.PI * 2);
      target.fill();
      target.globalAlpha = p.plano === 'frente' ? 0.55 : 0.75;
      target.beginPath();
      target.arc(px, py, Math.max(2.2, p.r * 0.38), 0, Math.PI * 2);
      target.fill();
      target.restore();
    }

    // Viñeta óptica cine sutil en capa frente
    const gVig = cfr.createRadialGradient(360, 590, 320, 360, 590, 720);
    gVig.addColorStop(0, 'rgba(3, 8, 24, 0)');
    gVig.addColorStop(1, 'rgba(3, 8, 24, 0.45)');
    cfr.fillStyle = gVig;
    cfr.fillRect(0, 0, 720, 1280);

    // 3) Preparar CAPA HÉROE con transform de cámara orgánica
    const ch = h.ctx;
    ch.clearRect(0, 0, 720, 1280);
    return { ch, cm, cfr, cam };
  }

  return { f, m, h, fr, actualizarBase };
}

/** Aplica el transform de cámara sobre el contexto héroe (centrado en 360, 590). */
export function conCamara(ctx, cam, fn) {
  ctx.save();
  ctx.translate(360 + cam.x, 590 + cam.y);
  ctx.scale(cam.escala, cam.escala);
  ctx.rotate(cam.rollRad);
  ctx.translate(-360, -590);
  fn(ctx);
  ctx.restore();
}

/**
 * Dibuja el diente molar 2.5D anatómicamente INSERTADO DENTRO DE LA ENCÍA.
 * - Lado derecho: encía opaca abrazando el cuello del diente con sombra de oclusión y brillo húmedo.
 * - Lado izquierdo (si `corteRayosX = true`): corte anatómico con dentina, túbulos, pulpa viva y encía translúcida.
 */
export function dibujarDienteEnEncia(ctx, {
  cx = 360,
  cy = 585,
  escala = 1,
  t = 0,
  corteRayosX = true,
  nivelAcido = 0,       // 0..1 mancha ácida en corona derecha
  nivelGrietas = 0,     // 0..1 desgaste/grietas
  retraccionEncia = 0,  // px hacia abajo (0..28)
  escudoFluor = 0,      // 0..1 brillo protector cristalino
  nivelPlaca = 0,       // 0..1 película bacteriana
  colorEnciaExtra = null,
} = {}) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(escala, escala);
  ctx.translate(-360, -585);

  const yRet = retraccionEncia;

  // 1) ENCÍA POSTERIOR (detrás del diente)
  ctx.save();
  ctx.translate(0, yRet * 0.45);
  ctx.shadowColor = 'rgba(3, 8, 28, 0.55)';
  ctx.shadowBlur = 26;
  ctx.shadowOffsetY = 16;
  ctx.fillStyle = '#9E1B44';
  ctx.beginPath();
  ctx.moveTo(96, 738);
  ctx.quadraticCurveTo(210, 648, 360, 682);
  ctx.quadraticCurveTo(510, 648, 624, 738);
  ctx.lineTo(624, 856);
  ctx.quadraticCurveTo(360, 884, 96, 856);
  ctx.closePath();
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.fillStyle = 'rgba(90, 12, 36, 0.55)';
  ctx.beginPath();
  ctx.ellipse(360, 698, 138, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 2) DIENTE (raíces bajan profundamente dentro de la encía)
  const trazarSiluetaDiente = () => {
    ctx.beginPath();
    ctx.moveTo(214, 456);
    ctx.bezierCurveTo(202, 384, 268, 352, 328, 380);
    ctx.bezierCurveTo(350, 390, 370, 390, 392, 380);
    ctx.bezierCurveTo(452, 352, 518, 384, 506, 456);
    ctx.bezierCurveTo(497, 532, 482, 602, 474, 690);
    ctx.bezierCurveTo(468, 756, 448, 804, 416, 802);
    ctx.bezierCurveTo(388, 800, 380, 736, 360, 736);
    ctx.bezierCurveTo(340, 736, 332, 800, 304, 802);
    ctx.bezierCurveTo(272, 804, 252, 756, 246, 690);
    ctx.bezierCurveTo(238, 602, 223, 532, 214, 456);
    ctx.closePath();
  };

  // Rim light turquesa trasero
  ctx.save();
  ctx.strokeStyle = escudoFluor > 0.2 ? PALETA.turquesa : 'rgba(0, 245, 212, 0.45)';
  ctx.lineWidth = 8 + escudoFluor * 8;
  ctx.shadowColor = PALETA.turquesa;
  ctx.shadowBlur = 18 + escudoFluor * 20;
  trazarSiluetaDiente();
  ctx.stroke();
  ctx.restore();

  // Cuerpo de esmalte porcelana
  ctx.save();
  ctx.shadowColor = 'rgba(3, 8, 28, 0.52)';
  ctx.shadowBlur = 22;
  ctx.shadowOffsetY = 14;
  const gEsm = ctx.createLinearGradient(210, 360, 510, 780);
  gEsm.addColorStop(0, PALETA.esmalteClaro);
  gEsm.addColorStop(0.45, PALETA.esmalteMedio);
  gEsm.addColorStop(1, PALETA.esmalteSombra);
  ctx.fillStyle = gEsm;
  trazarSiluetaDiente();
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = PALETA.tinta;
  ctx.lineWidth = 5;
  ctx.stroke();

  // Brillo superior de porcelana
  ctx.strokeStyle = 'rgba(255,255,255,0.92)';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(226, 452);
  ctx.bezierCurveTo(216, 396, 274, 368, 328, 392);
  ctx.bezierCurveTo(350, 402, 370, 402, 392, 392);
  ctx.bezierCurveTo(446, 368, 504, 396, 494, 452);
  ctx.stroke();

  // Corte anatómico izquierdo (Dentina + Túbulos + Pulpa viva)
  if (corteRayosX) {
    const gDent = ctx.createLinearGradient(240, 400, 360, 760);
    gDent.addColorStop(0, PALETA.dentinaClara);
    gDent.addColorStop(0.55, PALETA.dentinaMedia);
    gDent.addColorStop(1, PALETA.dentinaOscura);
    ctx.fillStyle = gDent;
    ctx.beginPath();
    ctx.moveTo(244, 468);
    ctx.bezierCurveTo(238, 416, 286, 394, 336, 414);
    ctx.bezierCurveTo(348, 420, 356, 420, 360, 420);
    ctx.lineTo(360, 714);
    ctx.bezierCurveTo(338, 714, 330, 778, 306, 780);
    ctx.bezierCurveTo(284, 782, 270, 742, 266, 688);
    ctx.bezierCurveTo(258, 606, 250, 536, 244, 468);
    ctx.closePath();
    ctx.fill();

    // Túbulos de dentina
    ctx.strokeStyle = 'rgba(217, 119, 36, 0.34)';
    ctx.lineWidth = 2.2;
    const tubulos = [
      [254, 465, 288, 485], [256, 502, 290, 518],
      [260, 542, 294, 552], [266, 584, 298, 590], [272, 626, 302, 628],
    ];
    for (const [x1, y1, x2, y2] of tubulos) {
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    }

    // Pulpa viva con pulso
    const pulso = 0.8 + Math.sin(t * 3.2) * 0.16;
    const gPulp = ctx.createLinearGradient(300, 470, 330, 740);
    gPulp.addColorStop(0, '#FF7096');
    gPulp.addColorStop(1, '#C9184A');
    ctx.save();
    ctx.globalAlpha = pulso;
    ctx.fillStyle = gPulp;
    ctx.beginPath();
    ctx.moveTo(294, 522);
    ctx.bezierCurveTo(294, 480, 328, 464, 358, 480);
    ctx.lineTo(358, 648);
    ctx.bezierCurveTo(342, 648, 332, 722, 316, 748);
    ctx.bezierCurveTo(302, 720, 300, 626, 294, 522);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 214, 224, 0.8)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(326, 510);
    ctx.quadraticCurveTo(332, 600, 318, 730);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(114, 239, 221, 0.82)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(340, 500);
    ctx.quadraticCurveTo(345, 574, 338, 638);
    ctx.stroke();
    ctx.restore();
  }

  // Reflejo especular lado derecho
  ctx.strokeStyle = 'rgba(255,255,255,0.72)';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(454, 495);
  ctx.quadraticCurveTo(448, 565, 438, 636);
  ctx.stroke();

  // Película de placa bacteriana (si nivelPlaca > 0)
  if (nivelPlaca > 0.02) {
    ctx.save();
    ctx.globalAlpha = lim(nivelPlaca) * 0.88;
    const gPl = ctx.createLinearGradient(360, 580, 480, 680);
    gPl.addColorStop(0, '#FDE047');
    gPl.addColorStop(1, '#EA580C');
    ctx.fillStyle = gPl;
    ctx.beginPath();
    ctx.moveTo(360, 625);
    ctx.quadraticCurveTo(422, 610, 476, 630);
    ctx.lineTo(472, 678);
    ctx.quadraticCurveTo(416, 688, 360, 678);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Mancha ácida + grietas en corona derecha
  if (nivelAcido > 0.02) {
    ctx.save();
    ctx.translate(442, 412);
    const scAc = 0.25 + lim(nivelAcido) * 0.75;
    ctx.scale(scAc, scAc);
    ctx.translate(-442, -412);
    ctx.globalAlpha = lim(nivelAcido);
    const gAc = ctx.createLinearGradient(380, 370, 505, 465);
    gAc.addColorStop(0, '#FFF3B0');
    gAc.addColorStop(0.45, PALETA.naranja);
    gAc.addColorStop(1, '#FF4D4D');
    ctx.fillStyle = gAc;
    ctx.beginPath();
    ctx.moveTo(380, 385);
    ctx.bezierCurveTo(442, 360, 508, 390, 504, 454);
    ctx.bezierCurveTo(472, 468, 426, 458, 392, 434);
    ctx.bezierCurveTo(380, 420, 376, 402, 380, 385);
    ctx.closePath();
    ctx.fill();

    if (nivelGrietas > 0.02) {
      ctx.strokeStyle = '#7F1D1D';
      ctx.lineWidth = 2.5 + lim(nivelGrietas) * 2.4;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.globalAlpha = lim(nivelGrietas);
      ctx.beginPath();
      ctx.moveTo(408, 410); ctx.lineTo(428, 430); ctx.lineTo(420, 446);
      ctx.moveTo(446, 398); ctx.lineTo(460, 422); ctx.lineTo(480, 428);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Escudo cristalino de flúor sobre la corona
  if (escudoFluor > 0.02) {
    ctx.save();
    ctx.globalAlpha = lim(escudoFluor) * 0.65;
    const gFl = ctx.createLinearGradient(220, 370, 500, 640);
    gFl.addColorStop(0, 'rgba(0, 245, 212, 0.55)');
    gFl.addColorStop(0.5, 'rgba(255, 255, 255, 0.25)');
    gFl.addColorStop(1, 'rgba(0, 187, 249, 0.45)');
    ctx.fillStyle = gFl;
    trazarSiluetaDiente();
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  // 3) ENCÍA FRONTAL (ENVUELVE Y ABRAZA EL CUELLO DEL DIENTE)
  ctx.save();
  ctx.translate(0, yRet);
  const gEnc = ctx.createLinearGradient(0, 660, 0, 870);
  gEnc.addColorStop(0, colorEnciaExtra || PALETA.enciaClara);
  gEnc.addColorStop(0.42, PALETA.enciaMedia);
  gEnc.addColorStop(1, PALETA.enciaOscura);

  if (corteRayosX) {
    // Lado izquierdo translúcido (deja ver la raíz anclada)
    ctx.save();
    ctx.globalAlpha = 0.46;
    ctx.fillStyle = gEnc;
    ctx.beginPath();
    ctx.moveTo(96, 738);
    ctx.quadraticCurveTo(170, 658, 248, 672);
    ctx.quadraticCurveTo(305, 686, 360, 676);
    ctx.lineTo(360, 858);
    ctx.quadraticCurveTo(215, 872, 96, 856);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.strokeStyle = 'rgba(255, 158, 187, 0.82)';
    ctx.lineWidth = 3.5;
    ctx.setLineDash([6, 5]);
    ctx.beginPath();
    ctx.moveTo(96, 738);
    ctx.quadraticCurveTo(170, 658, 248, 672);
    ctx.quadraticCurveTo(305, 686, 360, 676);
    ctx.stroke();
    ctx.restore();

    // Lado derecho opaco abrazando el cuello del diente
    ctx.fillStyle = gEnc;
    ctx.beginPath();
    ctx.moveTo(360, 676);
    ctx.quadraticCurveTo(416, 686, 472, 668);
    ctx.quadraticCurveTo(552, 654, 624, 738);
    ctx.lineTo(624, 856);
    ctx.quadraticCurveTo(500, 872, 360, 858);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#590D22';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Sombra de oclusión en collarín gingival derecho
    ctx.strokeStyle = 'rgba(89, 13, 34, 0.42)';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(360, 676);
    ctx.quadraticCurveTo(418, 690, 476, 668);
    ctx.stroke();

    // Brillo húmedo del collarín
    ctx.strokeStyle = 'rgba(255, 194, 209, 0.72)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(364, 686);
    ctx.quadraticCurveTo(422, 698, 480, 678);
    ctx.quadraticCurveTo(550, 672, 606, 736);
    ctx.stroke();

    // Línea divisoria rayos X vertical
    ctx.save();
    ctx.strokeStyle = PALETA.turquesa;
    ctx.lineWidth = 3;
    ctx.setLineDash([7, 6]);
    ctx.beginPath();
    ctx.moveTo(360, 386 - yRet);
    ctx.lineTo(360, 856);
    ctx.stroke();
    ctx.restore();
  } else {
    // Encía completa opaca abrazando todo el cuello del diente
    ctx.fillStyle = gEnc;
    ctx.beginPath();
    ctx.moveTo(96, 738);
    ctx.quadraticCurveTo(170, 654, 248, 668);
    ctx.quadraticCurveTo(360, 692, 472, 668);
    ctx.quadraticCurveTo(552, 654, 624, 738);
    ctx.lineTo(624, 856);
    ctx.quadraticCurveTo(360, 876, 96, 856);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#590D22';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 194, 209, 0.72)';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(118, 736);
    ctx.quadraticCurveTo(185, 672, 250, 678);
    ctx.quadraticCurveTo(360, 702, 470, 678);
    ctx.quadraticCurveTo(540, 672, 604, 736);
    ctx.stroke();
  }
  ctx.restore();

  ctx.restore();
}

/** Dibuja el cepillo dental ergonómico 2.5D con cerdas flexibles. */
export function dibujarCepillo(ctx, { x = 470, y = 410, rotDeg = -18, flexCerda = -6, escala = 1, colorMango = '#EF233C' } = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(escala, escala);
  ctx.rotate((rotDeg * Math.PI) / 180);

  ctx.shadowColor = 'rgba(3, 8, 28, 0.55)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 12;

  // Mango
  const gM = ctx.createLinearGradient(40, 20, 290, 58);
  gM.addColorStop(0, '#FF758F');
  gM.addColorStop(0.5, colorMango);
  gM.addColorStop(1, '#9B1031');
  ctx.fillStyle = gM;
  ctx.strokeStyle = PALETA.tinta;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(40, 20, 256, 38, 19);
  ctx.fill();
  ctx.stroke();
  ctx.shadowColor = 'transparent';

  // Grip turquesa
  ctx.fillStyle = PALETA.turquesa;
  ctx.beginPath();
  ctx.roundRect(86, 28, 134, 12, 6);
  ctx.fill();

  // Cabezal blanco
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.roundRect(-52, 16, 102, 44, 16);
  ctx.fill();
  ctx.stroke();

  // Cerdas con flexión dinámica
  ctx.lineWidth = 5.5;
  ctx.lineCap = 'round';
  const xs = [-38, -25, -12, 1, 14, 27, 40];
  xs.forEach((cx, i) => {
    ctx.strokeStyle = i % 2 === 0 ? PALETA.turquesa : PALETA.cian;
    const fx = cx + flexCerda;
    ctx.beginPath();
    ctx.moveTo(cx, 16);
    ctx.quadraticCurveTo((cx + fx) / 2 - 4, -4, fx, -20);
    ctx.stroke();
  });
  ctx.restore();
}

/** Dibuja una gota líquida brillante (ácido ámbar o agua cristalina) con squash & stretch. */
export function dibujarGota(ctx, { x, y, r = 20, stretch = 1, color1 = '#FFF3B0', color2 = '#FF9F1C', color3 = '#FF4D4D', op = 1 } = {}) {
  if (op <= 0.02) return;
  ctx.save();
  ctx.globalAlpha = lim(op);
  ctx.translate(x, y);
  ctx.scale(1 / Math.sqrt(Math.max(0.5, stretch)), stretch);
  ctx.shadowColor = color2;
  ctx.shadowBlur = 16;
  const g = ctx.createLinearGradient(0, -r * 1.5, 0, r);
  g.addColorStop(0, color1);
  g.addColorStop(0.5, color2);
  g.addColorStop(1, color3);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, -r * 1.55);
  ctx.bezierCurveTo(0, -r * 1.55, r, -r * 0.1, r, r * 0.4);
  ctx.arc(0, r * 0.4, r, 0, Math.PI, false);
  ctx.bezierCurveTo(-r, -r * 0.1, 0, -r * 1.55, 0, -r * 1.55);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = color1;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Reflejo especular interno
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.beginPath();
  ctx.ellipse(-r * 0.3, r * 0.35, r * 0.22, r * 0.4, -0.32, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Dibuja una cápsula/callout limpia de datos (>= 28 px de texto equivalente en legibilidad). */
export function dibujarEtiqueta(ctx, {
  x, y, texto, ancho = 176, alto = 54,
  fondo = 'rgba(7, 18, 46, 0.86)', borde = PALETA.turquesa, colorTexto = '#FFFFFF',
  fs = 24, op = 1, escala = 1,
} = {}) {
  if (op <= 0.02) return;
  ctx.save();
  ctx.globalAlpha = lim(op);
  ctx.translate(x, y);
  ctx.scale(escala, escala);
  ctx.shadowColor = 'rgba(3, 8, 28, 0.5)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 8;
  ctx.fillStyle = fondo;
  ctx.strokeStyle = borde;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(-ancho / 2, -alto / 2, ancho, alto, 15);
  ctx.fill();
  if (borde) ctx.stroke();
  ctx.shadowColor = 'transparent';
  ctx.fillStyle = colorTexto;
  ctx.font = `800 ${fs}px "Plus Jakarta Sans", system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(texto, 0, 1);
  ctx.restore();
}

/** Dibuja onda de choque radial usando el módulo nuevo `vfxMovimiento.js`. */
export function dibujarOndaChoque(ctx, { x, y, t, tImpacto, color = PALETA.dorado, radioMax = 180 } = {}) {
  const dt = t - tImpacto;
  if (dt <= 0 || dt > 0.85) return;
  const u = dt / 0.85;
  const amp = calcularOndaChoqueRadial(0.5, t, tImpacto, 5.2);
  const r = 16 + u * radioMax + Math.abs(amp) * 14;
  const op = (1 - u) * 0.85;
  ctx.save();
  ctx.globalAlpha = op;
  ctx.strokeStyle = color;
  ctx.lineWidth = 5 * (1 - u) + 1;
  ctx.shadowColor = color;
  ctx.shadowBlur = 14;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

/** Dibuja un reloj circular luminoso (30 min, 2:00, 12-24h, 3s). */
export function dibujarRelojCircular(ctx, {
  x, y, r = 74, progreso = 0.5, textoCentro = '30m', subtexto = '',
  colorArco = PALETA.dorado, fondo = 'rgba(7, 18, 46, 0.88)', op = 1,
} = {}) {
  if (op <= 0.02) return;
  ctx.save();
  ctx.globalAlpha = lim(op);
  ctx.translate(x, y);
  ctx.shadowColor = 'rgba(3, 8, 28, 0.55)';
  ctx.shadowBlur = 20;
  ctx.fillStyle = fondo;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowColor = 'transparent';

  // Pista
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(0, 0, r - 10, 0, Math.PI * 2);
  ctx.stroke();

  // Arco progreso
  ctx.strokeStyle = colorArco;
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.shadowColor = colorArco;
  ctx.shadowBlur = 14;
  ctx.beginPath();
  ctx.arc(0, 0, r - 10, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * lim(progreso));
  ctx.stroke();
  ctx.shadowColor = 'transparent';

  // Texto
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `800 ${Math.round(r * 0.44)}px "Plus Jakarta Sans", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(textoCentro, 0, subtexto ? -8 : 2);
  if (subtexto) {
    ctx.fillStyle = colorArco;
    ctx.font = `700 ${Math.round(r * 0.22)}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText(subtexto, 0, r * 0.34);
  }
  ctx.restore();
}

/** Dibuja virutas parabólicas deterministas saltando desde un punto de fricción. */
export function dibujarVirutas(ctx, { x, y, t, tInicio, cantidad = 9 } = {}) {
  if (t <= tInicio) return;
  ctx.save();
  for (let i = 0; i < cantidad; i++) {
    const lt = ((t - tInicio) + i * 0.14) % 0.9;
    const ang = -0.3 - (i / cantidad) * 2.2;
    const vx = x + Math.cos(ang) * (35 + lt * (95 + (i % 3) * 35));
    const vy = y + Math.sin(ang) * (25 + lt * (110 + (i % 4) * 25)) + lt * lt * 120;
    const op = Math.sin(lim(lt / 0.9) * Math.PI);
    ctx.globalAlpha = op * 0.95;
    ctx.fillStyle = i % 3 === 0 ? PALETA.dorado : i % 3 === 1 ? '#FFFFFF' : PALETA.turquesa;
    ctx.shadowColor = ctx.fillStyle;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(vx, vy, 3.2 + (i % 3) * 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Dibuja un rostro editorial 2.5D de adulto 40+ iluminado en la paleta `ciencia_vibrante`.
 * Permite acciones reales: cepillándose, acercando vaso de agua, escupiendo espuma o sonriendo sano.
 */
export function dibujarRostro40(ctx, {
  x = 360,
  y = 585,
  escala = 1,
  t = 0,
  expresion = 'neutral', // 'neutral' | 'tenso' | 'sonrisa' | 'alerta' | 'escupir'
  espejo = true,
  enrojecerEncia = false,
  conEspuma = 0,         // 0..1 espuma blanca en labios/dientes
  brilloDientes = 0,     // 0..1 destellos sanos
  colorCamisa = '#1D4E89',
} = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(escala, escala);

  // Espejo de baño iluminado detrás (si aplica)
  if (espejo) {
    ctx.save();
    ctx.shadowColor = 'rgba(0, 245, 212, 0.28)';
    ctx.shadowBlur = 28;
    const gEsp = ctx.createLinearGradient(-200, -210, 200, 210);
    gEsp.addColorStop(0, '#0E3A60');
    gEsp.addColorStop(0.55, '#092442');
    gEsp.addColorStop(1, '#06152B');
    ctx.fillStyle = gEsp;
    ctx.strokeStyle = PALETA.turquesa;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, -10, 208, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.shadowColor = 'transparent';
    // Reflejo diagonal del cristal
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, -10, 204, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.beginPath();
    ctx.moveTo(-140, -220); ctx.lineTo(-55, -220); ctx.lineTo(130, 210); ctx.lineTo(45, 210);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.restore();
  }

  const respY = Math.sin(t * 2.2) * 3;
  ctx.translate(0, respY);

  // Hombros / torso
  ctx.save();
  ctx.fillStyle = colorCamisa;
  ctx.strokeStyle = PALETA.tinta;
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(-136, 195);
  ctx.bezierCurveTo(-132, 114, -74, 86, 0, 86);
  ctx.bezierCurveTo(74, 86, 132, 114, 136, 195);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Cuello
  const gCuello = ctx.createLinearGradient(0, 40, 0, 100);
  gCuello.addColorStop(0, '#D6946C');
  gCuello.addColorStop(1, '#B8754E');
  ctx.fillStyle = gCuello;
  ctx.beginPath();
  ctx.roundRect(-28, 42, 56, 58, 18);
  ctx.fill();
  ctx.stroke();

  // Orejas
  const gPiel = ctx.createLinearGradient(0, -120, 0, 65);
  gPiel.addColorStop(0, '#F6C8A8');
  gPiel.addColorStop(0.65, '#E4A882');
  gPiel.addColorStop(1, '#CC8B65');
  ctx.fillStyle = gPiel;
  ctx.beginPath(); ctx.ellipse(-74, -22, 15, 24, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(74, -22, 15, 24, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  // Cabeza con rim-light sutil turquesa
  ctx.shadowColor = 'rgba(0, 245, 212, 0.25)';
  ctx.shadowBlur = 18;
  ctx.fillStyle = gPiel;
  ctx.beginPath();
  ctx.roundRect(-70, -120, 140, 178, 66);
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.stroke();

  // Cabello adulto con canas elegantes en las sienes (identidad 40+)
  ctx.fillStyle = '#1E2534';
  ctx.beginPath();
  ctx.moveTo(-74, -46);
  ctx.bezierCurveTo(-80, -122, -36, -150, 8, -146);
  ctx.bezierCurveTo(58, -142, 80, -110, 74, -44);
  ctx.bezierCurveTo(60, -84, 34, -98, -6, -96);
  ctx.bezierCurveTo(-40, -94, -62, -80, -74, -46);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Mechones plateados 40+ en las sienes
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 6.5;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-70, -58); ctx.quadraticCurveTo(-64, -76, -46, -82); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(70, -58); ctx.quadraticCurveTo(64, -76, 46, -82); ctx.stroke();

  // Cejas según expresión
  ctx.strokeStyle = '#1E2534';
  ctx.lineWidth = 6;
  ctx.beginPath();
  if (expresion === 'tenso' || expresion === 'alerta') {
    ctx.moveTo(-44, -52); ctx.quadraticCurveTo(-24, -44, -8, -50);
    ctx.moveTo(10, -50); ctx.quadraticCurveTo(26, -44, 46, -52);
  } else if (expresion === 'sonrisa') {
    ctx.moveTo(-44, -52); ctx.quadraticCurveTo(-24, -64, -8, -54);
    ctx.moveTo(10, -54); ctx.quadraticCurveTo(26, -64, 46, -52);
  } else {
    ctx.moveTo(-44, -50); ctx.quadraticCurveTo(-24, -58, -8, -50);
    ctx.moveTo(10, -54); ctx.quadraticCurveTo(28, -64, 46, -52);
  }
  ctx.stroke();

  // Ojos con parpadeo determinista cada ~3.4 s
  const parp = (t % 3.4) > 3.28 ? 0.15 : 1;
  ctx.fillStyle = '#0F172A';
  ctx.beginPath(); ctx.ellipse(-26, -26, 7.5, 7.5 * parp, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(28, -26, 7.5, 7.5 * parp, 0, 0, Math.PI * 2); ctx.fill();
  if (parp > 0.5) {
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.arc(-28, -28, 2.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(26, -28, 2.5, 0, Math.PI * 2); ctx.fill();
  }

  // Nariz y líneas suaves de expresión 40+
  ctx.strokeStyle = '#A86A48';
  ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.moveTo(2, -24); ctx.lineTo(8, 2); ctx.lineTo(-4, 6); ctx.stroke();
  ctx.strokeStyle = 'rgba(168, 106, 72, 0.55)';
  ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.moveTo(-42, 4); ctx.quadraticCurveTo(-38, 18, -32, 24); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(42, 4); ctx.quadraticCurveTo(38, 18, 32, 24); ctx.stroke();

  // Boca + Dientes visibles
  if (expresion === 'sonrisa') {
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = PALETA.tinta;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(-36, 16);
    ctx.quadraticCurveTo(0, 14, 36, 16);
    ctx.quadraticCurveTo(28, 46, 0, 46);
    ctx.quadraticCurveTo(-28, 46, -36, 16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Líneas sutiles de dientes
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 1.8;
    for (const dx of [-18, -6, 6, 18]) {
      ctx.beginPath(); ctx.moveTo(dx, 17); ctx.lineTo(dx, 38); ctx.stroke();
    }
    if (brilloDientes > 0.1) {
      ctx.fillStyle = PALETA.dorado;
      ctx.globalAlpha = lim(brilloDientes) * (0.65 + Math.sin(t * 6) * 0.35);
      ctx.beginPath();
      ctx.arc(24, 22, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  } else if (expresion === 'escupir') {
    // Labios fruncidos expulsando espuma
    ctx.fillStyle = '#C96A6B';
    ctx.strokeStyle = PALETA.tinta;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(0, 26, 14, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else {
    // Boca entreabierta mostrando encía + dientes
    ctx.fillStyle = enrojecerEncia ? '#EF4444' : '#F4728A';
    ctx.strokeStyle = PALETA.tinta;
    ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.roundRect(-30, 16, 60, 26, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.roundRect(-26, 21, 52, 17, 7); ctx.fill();
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-24, 30); ctx.lineTo(24, 30); ctx.stroke();
  }

  // Espuma dental blanca sobre los labios si conEspuma > 0
  if (conEspuma > 0.05) {
    ctx.save();
    ctx.globalAlpha = lim(conEspuma);
    ctx.fillStyle = '#FFFFFF';
    for (const [bx, by, br] of [[-26, 24, 10], [-14, 34, 8], [16, 32, 9], [28, 22, 8], [0, 36, 7]]) {
      ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  ctx.restore();
  ctx.restore();
}

/**
 * Dibuja una boca/sonrisa abierta en primer plano con arcada superior e inferior completas
 * encajadas firmemente dentro de sus encías rosadas.
 */
export function dibujarArcadaCompleta(ctx, {
  cx = 360,
  cy = 585,
  escala = 1,
  t = 0,
  escudoFluor = 0,
  enrojecerEncia = false,
  brillo = 0.7,
} = {}) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(escala, escala);

  // Marco de labios / cavidad bucal limpia (estética clínica moderna, cero grotesco)
  ctx.shadowColor = 'rgba(3, 8, 28, 0.58)';
  ctx.shadowBlur = 28;
  ctx.shadowOffsetY = 14;
  const gLabio = ctx.createLinearGradient(0, -170, 0, 170);
  gLabio.addColorStop(0, '#E86A82');
  gLabio.addColorStop(0.5, '#C94462');
  gLabio.addColorStop(1, '#9E2A47');
  ctx.fillStyle = gLabio;
  ctx.strokeStyle = PALETA.tinta;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-250, 0);
  ctx.bezierCurveTo(-190, -178, 190, -178, 250, 0);
  ctx.bezierCurveTo(190, 178, -190, 178, -250, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.shadowColor = 'transparent';

  // Interior de la boca (clip)
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-224, 0);
  ctx.bezierCurveTo(-168, -142, 168, -142, 224, 0);
  ctx.bezierCurveTo(168, 142, -168, 142, -224, 0);
  ctx.closePath();
  ctx.fillStyle = '#2B0D1D';
  ctx.fill();
  ctx.clip();

  // Dientes superiores (6 piezas)
  const gD = ctx.createLinearGradient(0, -90, 0, 20);
  gD.addColorStop(0, '#FFFFFF');
  gD.addColorStop(0.75, '#E4F7FF');
  gD.addColorStop(1, '#BCE6FA');
  ctx.fillStyle = gD;
  ctx.strokeStyle = '#1E3A5F';
  ctx.lineWidth = 3;
  const posX = [-150, -90, -30, 30, 90, 150];
  for (const dx of posX) {
    ctx.beginPath();
    ctx.roundRect(dx - 27, -96, 54, 92, [12, 12, 18, 18]);
    ctx.fill();
    ctx.stroke();
  }

  // Dientes inferiores (6 piezas)
  for (const dx of posX) {
    ctx.beginPath();
    ctx.roundRect(dx - 25, 16, 50, 88, [16, 16, 10, 10]);
    ctx.fill();
    ctx.stroke();
  }

  // Encía superior abrazando el cuello de todos los dientes superiores
  ctx.fillStyle = enrojecerEncia ? '#EF4444' : '#F4728A';
  ctx.beginPath();
  ctx.moveTo(-240, -160);
  ctx.lineTo(240, -160);
  ctx.lineTo(240, -76);
  for (let i = posX.length - 1; i >= 0; i--) {
    const dx = posX[i];
    ctx.quadraticCurveTo(dx + 28, -58, dx, -76);
    ctx.quadraticCurveTo(dx - 28, -58, dx - 30, -76);
  }
  ctx.lineTo(-240, -76);
  ctx.closePath();
  ctx.fill();

  // Encía inferior abrazando el cuello de los dientes inferiores
  ctx.beginPath();
  ctx.moveTo(-240, 160);
  ctx.lineTo(240, 160);
  ctx.lineTo(240, 82);
  for (let i = posX.length - 1; i >= 0; i--) {
    const dx = posX[i];
    ctx.quadraticCurveTo(dx + 26, 68, dx, 84);
    ctx.quadraticCurveTo(dx - 26, 68, dx - 28, 84);
  }
  ctx.lineTo(-240, 82);
  ctx.closePath();
  ctx.fill();

  // Halo de flúor / brillo sano si escudoFluor > 0
  if (escudoFluor > 0.05) {
    ctx.fillStyle = `rgba(0, 245, 212, ${(lim(escudoFluor) * 0.25).toFixed(2)})`;
    ctx.fillRect(-230, -150, 460, 300);
  }

  // Destellos de esmalte limpio
  if (brillo > 0.1) {
    const bx = -120 + ((t * 90) % 240);
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath();
    ctx.moveTo(bx, -110); ctx.lineTo(bx + 36, -110); ctx.lineTo(bx - 12, 110); ctx.lineTo(bx - 48, 110);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Brillo especular sobre el labio inferior
  ctx.strokeStyle = 'rgba(255, 214, 224, 0.55)';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-75, 134);
  ctx.quadraticCurveTo(0, 150, 75, 134);
  ctx.stroke();

  ctx.restore();
}

export { evaluarRelojVelocidad, impulsoAmortiguado, calcularActitudOrganica, crearSplineC2, calcularOndaChoqueRadial, ease, tramo, lim, mezcla, hash01 };
