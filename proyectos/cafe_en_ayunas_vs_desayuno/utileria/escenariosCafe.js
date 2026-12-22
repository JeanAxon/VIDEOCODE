// Escenarios habitables y motor de cortes secos para `cafe_en_ayunas_vs_desayuno` v2
// Elimina el efecto de "ícono flotando en fondo oscuro": aporta cocina matutina, oficina de tarde,
// lámina médica con profundidad, parallax de 3 planos y helpers de corte seco determinista.
import { ease, tramo, lim, hash01, PALETA, rectRedondeado, hexARgba } from './escenaCafe.js';

/**
 * Selecciona qué micro-plano está activo en el instante t usando cortes secos reales.
 * Devuelve { indice, tPlano, pPlano, durPlano }.
 */
export function resolverPlano(t, cortes = []) {
  for (let i = 0; i < cortes.length; i++) {
    const [ini, fin] = cortes[i];
    if (t < fin || i === cortes.length - 1) {
      const dur = Math.max(0.1, fin - ini);
      const tPlano = Math.max(0, t - ini);
      return { indice: i, tPlano, pPlano: lim(tPlano / dur), durPlano: dur };
    }
  }
  return { indice: 0, tPlano: t, pPlano: 0, durPlano: 1 };
}

/** Aplica encuadre cinematográfico (zoom + foco + pan) sin rebotes artificiales. */
export function aplicarEncuadre(ctx, { x = 360, y = 590, zoom = 1, rotDeg = 0 } = {}, fn) {
  ctx.save();
  ctx.translate(360, 590);
  ctx.rotate((rotDeg * Math.PI) / 180);
  ctx.scale(zoom, zoom);
  ctx.translate(-x, -y);
  fn(ctx);
  ctx.restore();
}

/**
 * Cocina matutina habitable (7:00 AM): pared cálida, ventana con cortinas y sol diagonal,
 * azulejos sutiles, repisa con frascos, cafetera humeante y encimera de madera con perspectiva.
 */
export function dibujarEscenarioCocina(ctx, {
  t = 0, horaLuz = 0, mostrarCafetera = true, intensidadCalida = 1, tonoTarde = 0,
} = {}) {
  ctx.save();

  // Pared superior (de mañana fresca-cálida a tarde ámbar)
  const gPared = ctx.createLinearGradient(0, 0, 0, 900);
  gPared.addColorStop(0, tonoTarde > 0.3 ? '#2B2420' : '#2E2A26');
  gPared.addColorStop(0.55, tonoTarde > 0.3 ? '#3F322B' : '#403932');
  gPared.addColorStop(1, '#2D2722');
  ctx.fillStyle = gPared;
  ctx.fillRect(0, 0, 720, 1280);

  // Ventana a la derecha/fondo con cielo real matutino y desplazamiento del sol
  const vx = 430, vy = 265, vw = 235, vh = 290;
  ctx.save();
  rectRedondeado(ctx, vx, vy, vw, vh, 14);
  const gCielo = ctx.createLinearGradient(vx, vy, vx, vy + vh);
  gCielo.addColorStop(0, '#4A6FA5');
  gCielo.addColorStop(0.55, '#D89B6C');
  gCielo.addColorStop(1, '#F6D39A');
  ctx.fillStyle = gCielo;
  ctx.fill();
  ctx.clip();

  // Sol subiendo lentamente según horaLuz [0..1]
  const solY = vy + vh * (0.76 - horaLuz * 0.42);
  const solX = vx + vw * (0.35 + horaLuz * 0.32);
  const gSol = ctx.createRadialGradient(solX, solY, 8, solX, solY, 95);
  gSol.addColorStop(0, 'rgba(255,248,214,0.92)');
  gSol.addColorStop(0.4, 'rgba(255,209,102,0.45)');
  gSol.addColorStop(1, 'rgba(255,209,102,0)');
  ctx.fillStyle = gSol;
  ctx.beginPath();
  ctx.arc(solX, solY, 95, 0, Math.PI * 2);
  ctx.fill();

  // Edificios silueta exterior (profundidad real)
  ctx.fillStyle = 'rgba(42,35,34,0.55)';
  ctx.fillRect(vx + 10, vy + 185, 58, 120);
  ctx.fillRect(vx + 76, vy + 150, 48, 155);
  ctx.fillRect(vx + 132, vy + 170, 62, 135);
  ctx.fillRect(vx + 198, vy + 195, 42, 110);

  // Cortina lateral suave meciéndose con la brisa
  const brisa = Math.sin(t * 1.1) * 8;
  ctx.fillStyle = 'rgba(243,223,193,0.42)';
  ctx.beginPath();
  ctx.moveTo(vx, vy);
  ctx.lineTo(vx + 56, vy);
  ctx.quadraticCurveTo(vx + 36 + brisa, vy + vh * 0.55, vx + 48 + brisa * 0.7, vy + vh);
  ctx.lineTo(vx, vy + vh);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(vx + vw, vy);
  ctx.lineTo(vx + vw - 48, vy);
  ctx.quadraticCurveTo(vx + vw - 28 - brisa, vy + vh * 0.55, vx + vw - 42 - brisa * 0.7, vy + vh);
  ctx.lineTo(vx + vw, vy + vh);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Marco de la ventana
  ctx.strokeStyle = PALETA.cremaSombra;
  ctx.lineWidth = 8;
  rectRedondeado(ctx, vx, vy, vw, vh, 14);
  ctx.stroke();
  ctx.strokeStyle = PALETA.tinta;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(vx + vw / 2, vy);
  ctx.lineTo(vx + vw / 2, vy + vh);
  ctx.moveTo(vx, vy + vh * 0.56);
  ctx.lineTo(vx + vw, vy + vh * 0.56);
  ctx.stroke();

  // Rayos volumétricos de sol cruzando la cocina
  ctx.save();
  const gRayo = ctx.createLinearGradient(vx + vw, vy + 40, 120, 860);
  gRayo.addColorStop(0, hexARgba('#FFD88A', 0.14 * intensidadCalida));
  gRayo.addColorStop(0.55, hexARgba('#FFD88A', 0.06 * intensidadCalida));
  gRayo.addColorStop(1, 'rgba(255,216,138,0)');
  ctx.fillStyle = gRayo;
  ctx.beginPath();
  ctx.moveTo(vx + 10, vy + 10);
  ctx.lineTo(vx + vw, vy + 10);
  ctx.lineTo(310, 890);
  ctx.lineTo(30, 890);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Repisa izquierda con frascos/tazas decorativas (vida doméstica)
  rectRedondeado(ctx, 56, 360, 265, 16, 6);
  ctx.fillStyle = '#5C4332';
  ctx.fill();
  ctx.strokeStyle = PALETA.tinta;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  // Frasco café + planta
  rectRedondeado(ctx, 84, 294, 48, 66, 8);
  ctx.fillStyle = '#8A5B3A';
  ctx.fill();
  ctx.stroke();
  rectRedondeado(ctx, 88, 282, 40, 14, 4);
  ctx.fillStyle = PALETA.cremaSombra;
  ctx.fill();
  // Maceta pequeña
  ctx.fillStyle = '#B86B4B';
  ctx.beginPath();
  ctx.moveTo(156, 326); ctx.lineTo(196, 326); ctx.lineTo(190, 360); ctx.lineTo(162, 360);
  ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#5DA173';
  const hoja = Math.sin(t * 1.4) * 3;
  ctx.beginPath(); ctx.ellipse(166 + hoja, 314, 14, 8, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(188 - hoja, 312, 14, 8, 0.45, 0, Math.PI * 2); ctx.fill();

  // Azulejos del backsplash
  ctx.strokeStyle = 'rgba(255,245,228,0.065)';
  ctx.lineWidth = 1.6;
  for (let ty = 580; ty < 790; ty += 38) {
    ctx.beginPath(); ctx.moveTo(0, ty); ctx.lineTo(720, ty); ctx.stroke();
    const off = ((ty / 38) % 2) * 34;
    for (let tx = -34; tx < 740; tx += 68) {
      ctx.beginPath(); ctx.moveTo(tx + off, ty); ctx.lineTo(tx + off, ty + 38); ctx.stroke();
    }
  }

  // Cafetera humeante sobre la encimera (lado izquierdo)
  if (mostrarCafetera) {
    ctx.save();
    ctx.translate(105, 725);
    rectRedondeado(ctx, -46, -125, 92, 125, 10);
    ctx.fillStyle = '#332C28';
    ctx.fill();
    ctx.strokeStyle = PALETA.tinta;
    ctx.lineWidth = 3;
    ctx.stroke();
    // Ventana de jarra
    rectRedondeado(ctx, -28, -58, 56, 48, 8);
    ctx.fillStyle = '#24130B';
    ctx.fill();
    ctx.fillStyle = 'rgba(255,245,228,0.2)';
    ctx.fillRect(-20, -52, 8, 36);
    // Piloto ámbar
    ctx.fillStyle = PALETA.ambar;
    ctx.beginPath(); ctx.arc(28, -98, 5, 0, Math.PI * 2); ctx.fill();
    // Vapor continuo suave
    for (let i = 0; i < 2; i++) {
      const fase = (t * 0.65 + i * 0.5) - Math.floor(t * 0.65 + i * 0.5);
      const wave = Math.sin(t * 2.5 + i * 2) * 7;
      ctx.strokeStyle = `rgba(255,245,228,${Math.sin(fase * Math.PI) * 0.35})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-6 + i * 12, -130 - fase * 48);
      ctx.quadraticCurveTo(-6 + i * 12 + wave, -152 - fase * 48, -6 + i * 12, -172 - fase * 48);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Encimera de madera con profundidad real
  const gMesa = ctx.createLinearGradient(0, 720, 0, 1020);
  gMesa.addColorStop(0, '#6B4935');
  gMesa.addColorStop(0.28, '#543828');
  gMesa.addColorStop(1, '#2D1D14');
  ctx.fillStyle = gMesa;
  ctx.fillRect(0, 724, 720, 556);
  ctx.strokeStyle = '#8F6448';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, 724);
  ctx.lineTo(720, 724);
  ctx.stroke();

  // Partículas de polvo flotando en el haz de sol
  for (let i = 0; i < 14; i++) {
    const px = 80 + hash01(i * 37 + 11) * 560 + Math.sin(t * 0.7 + i) * 14;
    const py = 300 + hash01(i * 53 + 7) * 430 + Math.cos(t * 0.5 + i * 1.3) * 10;
    const op = 0.14 + 0.18 * (0.5 + 0.5 * Math.sin(t * 1.8 + i));
    ctx.fillStyle = `rgba(255,232,175,${op})`;
    ctx.beginPath();
    ctx.arc(px, py, 2 + (i % 3) * 1.1, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/**
 * Oficina / estudio por la tarde (2:00 PM): ventana con sol bajo, laptop, lámpara y reloj.
 */
export function dibujarEscenarioOficina(ctx, { t = 0, cansancio = 0.5 } = {}) {
  ctx.save();
  const gPared = ctx.createLinearGradient(0, 0, 0, 860);
  gPared.addColorStop(0, '#1D1D24');
  gPared.addColorStop(0.6, '#2B2933');
  gPared.addColorStop(1, '#211E24');
  ctx.fillStyle = gPared;
  ctx.fillRect(0, 0, 720, 1280);

  // Ventana de tarde con tono dorado-violáceo
  const vx = 445, vy = 250, vw = 215, vh = 285;
  ctx.save();
  rectRedondeado(ctx, vx, vy, vw, vh, 12);
  const gTarde = ctx.createLinearGradient(vx, vy, vx, vy + vh);
  gTarde.addColorStop(0, cansancio > 0.6 ? '#2B2748' : '#43517A');
  gTarde.addColorStop(0.65, cansancio > 0.6 ? '#7D4E6D' : '#BA7A5A');
  gTarde.addColorStop(1, '#D88D60');
  ctx.fillStyle = gTarde;
  ctx.fill();
  ctx.clip();
  ctx.fillStyle = 'rgba(25,22,32,0.58)';
  ctx.fillRect(vx + 12, vy + 160, 52, 130);
  ctx.fillRect(vx + 72, vy + 135, 62, 155);
  ctx.fillRect(vx + 144, vy + 175, 58, 115);
  ctx.restore();
  ctx.strokeStyle = '#6A6570';
  ctx.lineWidth = 7;
  rectRedondeado(ctx, vx, vy, vw, vh, 12);
  ctx.stroke();

  // Escritorio
  const gEsc = ctx.createLinearGradient(0, 720, 0, 1280);
  gEsc.addColorStop(0, '#3C3330');
  gEsc.addColorStop(1, '#1A1615');
  ctx.fillStyle = gEsc;
  ctx.fillRect(0, 724, 720, 556);
  ctx.strokeStyle = '#5E504B';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(0, 724); ctx.lineTo(720, 724); ctx.stroke();

  // Laptop sutil al fondo
  rectRedondeado(ctx, 74, 650, 170, 102, 8);
  ctx.fillStyle = '#14151B';
  ctx.fill();
  ctx.strokeStyle = '#6A7185';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = `rgba(120,175,255,${0.12 + 0.04 * Math.sin(t * 2)})`;
  ctx.fillRect(86, 662, 146, 78);

  // Motas suaves
  for (let i = 0; i < 10; i++) {
    const px = 60 + hash01(i * 41 + 3) * 600;
    const py = 280 + hash01(i * 23 + 9) * 440 + Math.sin(t * 0.9 + i) * 8;
    ctx.fillStyle = 'rgba(255,205,165,0.12)';
    ctx.beginPath(); ctx.arc(px, py, 2.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

/** Fondo de lámina editorial de libro de medicina (pergamino oscuro + grilla milimetrada fina). */
export function dibujarEscenarioLaminaMedica(ctx, { t = 0, colorAcento = PALETA.dorado } = {}) {
  ctx.save();
  const g = ctx.createRadialGradient(360, 560, 40, 360, 620, 780);
  g.addColorStop(0, '#36312D');
  g.addColorStop(0.6, '#23201E');
  g.addColorStop(1, '#161413');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 720, 1280);

  // Grilla milimetrada técnica de atlas médico
  ctx.strokeStyle = 'rgba(255,245,228,0.045)';
  ctx.lineWidth = 1;
  for (let gx = 36; gx < 700; gx += 36) {
    ctx.beginPath(); ctx.moveTo(gx, 240); ctx.lineTo(gx, 880); ctx.stroke();
  }
  for (let gy = 252; gy < 880; gy += 36) {
    ctx.beginPath(); ctx.moveTo(24, gy); ctx.lineTo(696, gy); ctx.stroke();
  }

  // Marco editorial fino de lámina anatómica
  ctx.strokeStyle = hexARgba(colorAcento, 0.24);
  ctx.lineWidth = 2;
  rectRedondeado(ctx, 32, 254, 656, 598, 18);
  ctx.stroke();

  // Escaneo horizontal suave tipo visor médico
  const scanY = 280 + (0.5 + 0.5 * Math.sin(t * 0.9)) * 540;
  const gScan = ctx.createLinearGradient(0, scanY - 22, 0, scanY + 22);
  gScan.addColorStop(0, 'rgba(255,209,102,0)');
  gScan.addColorStop(0.5, hexARgba(colorAcento, 0.08));
  gScan.addColorStop(1, 'rgba(255,209,102,0)');
  ctx.fillStyle = gScan;
  ctx.fillRect(36, scanY - 22, 648, 44);
  ctx.restore();
}

/**
 * Barra de progreso de micro-cortes opcional o destello ultra sutil en corte seco (3 frames máx).
 */
export function flashCorteSeco(ctx, tPlano, color = '#FFF5E4') {
  if (tPlano > 0.1) return;
  const op = (1 - lim(tPlano / 0.1)) * 0.14;
  ctx.save();
  ctx.fillStyle = hexARgba(color, op);
  ctx.fillRect(0, 0, 720, 1280);
  ctx.restore();
}
