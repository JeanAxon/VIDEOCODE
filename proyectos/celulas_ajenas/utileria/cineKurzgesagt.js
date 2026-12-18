// cineKurzgesagt.js — Reglas de animación (squash & stretch, anticipación, arcos, acción secundaria)
// y cinematografía (haces volumétricos, ECG en vivo, cortes macro, pipetas, chispas balísticas, mazo judicial).

import {
  PALETA_K,
  dibujarCelulaKurzgesagt,
  hash01,
  lim,
  pulsoCardiaco,
  suave,
} from './motorKurzgesagt.js';

/**
 * Squash & stretch conservando volumen (sx * sy ≈ 1) en entradas o impactos.
 */
export function squashStretch(t, tIni, dur = 0.42, fuerza = 0.22) {
  const u = lim((t - tIni) / dur, 0, 1);
  if (u <= 0 || u >= 1) return { sx: 1, sy: 1 };
  const amort = Math.exp(-u * 5.2) * Math.sin(u * Math.PI * 3.2);
  const sy = 1 + amort * fuerza;
  const sx = 1 / Math.max(0.75, sy);
  return { sx, sy };
}

/**
 * Haces volumétricos suaves (god rays) rotando lentamente para profundidad cinematográfica.
 */
export function dibujarRayosLuz(g, cx, cy, radio, t, color = 'rgba(255, 209, 102, 0.08)', cant = 7) {
  g.save();
  g.translate(cx, cy);
  g.rotate(t * 0.08);
  for (let i = 0; i < cant; i++) {
    const ang = (i / cant) * Math.PI * 2;
    const ancho = 0.14 + (i % 2) * 0.06;
    const grad = g.createRadialGradient(0, 0, 10, 0, 0, radio);
    grad.addColorStop(0, color);
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    g.fillStyle = grad;
    g.beginPath();
    g.moveTo(0, 0);
    g.arc(0, 0, radio, ang - ancho, ang + ancho);
    g.closePath();
    g.fill();
  }
  g.restore();
}

/**
 * Trazo de electrocardiograma (ECG) en vivo sincronizado al mismo BPM del corazón.
 */
export function dibujarECGVivo(g, x, y, ancho, alto, t, bpm = 78, color = PALETA_K.oro, opacidad = 0.85) {
  g.save();
  g.globalAlpha = lim(opacidad, 0, 1);

  // Línea base tenue
  g.strokeStyle = 'rgba(148, 163, 184, 0.2)';
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(x, y);
  g.lineTo(x + ancho, y);
  g.stroke();

  // Trazo luminoso con pico P-QRS-T real
  g.strokeStyle = color;
  g.lineWidth = 3;
  g.lineJoin = 'round';
  g.lineCap = 'round';
  g.shadowColor = color;
  g.shadowBlur = 10;

  const pasos = 96;
  const freq = bpm / 60;
  g.beginPath();
  let ultX = x;
  let ultY = y;
  for (let i = 0; i <= pasos; i++) {
    const u = i / pasos;
    const px = x + u * ancho;
    const fase = (((u * 1.9 - t * freq) % 1) + 1) % 1;
    let dy = 0;
    // Onda P
    dy -= 0.16 * Math.exp(-Math.pow((fase - 0.15) / 0.035, 2));
    // Complejo QRS
    dy += 0.14 * Math.exp(-Math.pow((fase - 0.27) / 0.014, 2));
    dy -= 0.95 * Math.exp(-Math.pow((fase - 0.30) / 0.015, 2));
    dy += 0.26 * Math.exp(-Math.pow((fase - 0.335) / 0.016, 2));
    // Onda T
    dy -= 0.24 * Math.exp(-Math.pow((fase - 0.50) / 0.048, 2));

    const py = y + dy * alto;
    if (i === 0) g.moveTo(px, py);
    else g.lineTo(px, py);
    ultX = px;
    ultY = py;
  }
  g.stroke();

  // Punto brillante líder al frente del ECG
  g.fillStyle = '#FFFFFF';
  g.beginPath();
  g.arc(ultX, ultY, 4.2, 0, Math.PI * 2);
  g.fill();
  g.shadowBlur = 0;
  g.restore();
}

/**
 * Callout científico minimalista estilo Kurzgesagt (punto ancla + línea quebrada + píldora limpia).
 */
export function dibujarCallout(g, xAncla, yAncla, xTexto, yTexto, texto, color = PALETA_K.oro, pEntrada = 1) {
  if (pEntrada <= 0.02) return;
  const p = suave(pEntrada);
  g.save();
  g.globalAlpha = p;

  const xMid = xAncla + (xTexto - xAncla) * 0.45;
  g.strokeStyle = color;
  g.lineWidth = 2.2;
  g.beginPath();
  g.moveTo(xAncla, yAncla);
  g.lineTo(xMid, yTexto);
  g.lineTo(xTexto, yTexto);
  g.stroke();

  // Punto ancla pulsante
  g.fillStyle = color;
  g.beginPath();
  g.arc(xAncla, yAncla, 4.5, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = '#FFFFFF';
  g.lineWidth = 1.5;
  g.stroke();

  // Etiqueta píldora
  g.font = '800 13px "Segoe UI", system-ui, sans-serif';
  const wTxt = g.measureText(texto).width + 22;
  const esDer = xTexto >= xAncla;
  const bx = esDer ? xTexto : xTexto - wTxt;

  g.fillStyle = 'rgba(11, 18, 38, 0.88)';
  g.strokeStyle = color;
  g.lineWidth = 1.8;
  g.beginPath();
  g.roundRect(bx, yTexto - 15, wTxt, 30, 10);
  g.fill();
  g.stroke();

  g.fillStyle = '#F8FAFC';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(texto, bx + wTxt / 2, yTexto);
  g.restore();
}

/**
 * Chispas balísticas parabólicas (acción secundaria de impacto, falla de ADN o rotura).
 */
export function dibujarChispasImpacto(g, cx, cy, pImpacto, color = PALETA_K.rojoAlerta, cant = 16, semilla = 1) {
  if (pImpacto <= 0.001 || pImpacto >= 1) return;
  const alpha = 1 - pImpacto;
  g.save();
  g.globalAlpha = alpha;
  for (let i = 0; i < cant; i++) {
    const ang = (i / cant) * Math.PI * 2 + hash01(i * 13.7 + semilla) * 0.45;
    const vel = 75 + hash01(i * 5.3 + semilla) * 145;
    const px = cx + Math.cos(ang) * vel * pImpacto;
    const py = cy + Math.sin(ang) * vel * pImpacto + 130 * pImpacto * pImpacto; // gravedad real
    const r = (2.2 + hash01(i * 9.1 + semilla) * 3.2) * (1 - pImpacto * 0.55);
    g.fillStyle = i % 3 === 0 ? PALETA_K.oro : color;
    g.beginPath();
    g.arc(px, py, r, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}

/**
 * Pipeta de laboratorio animada que suelta una gota brillante hacia un tubo de ensayo + onda de salpicadura.
 */
export function dibujarPipetaYGota(g, x, yPipeta, yDestino, pCiclo, color = PALETA_K.cian) {
  if (pCiclo <= 0 || pCiclo >= 1) return;
  g.save();

  // Cuerpo de pipeta entrando suavemente desde arriba
  const pEnt = lim(pCiclo / 0.22, 0, 1);
  const pSal = 1 - lim((pCiclo - 0.78) / 0.22, 0, 1);
  const op = Math.min(pEnt, pSal);
  const yAct = yPipeta - (1 - op) * 55;

  g.globalAlpha = op;
  g.fillStyle = '#CBD5E1';
  g.strokeStyle = '#64748B';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(x - 10, yAct - 56);
  g.lineTo(x + 10, yAct - 56);
  g.lineTo(x + 5, yAct - 8);
  g.lineTo(x + 2, yAct + 8);
  g.lineTo(x - 2, yAct + 8);
  g.lineTo(x - 5, yAct - 8);
  g.closePath();
  g.fill();
  g.stroke();

  // Bulbo de goma superior
  g.fillStyle = color;
  g.beginPath();
  g.ellipse(x, yAct - 68, 13, 18, 0, 0, Math.PI * 2);
  g.fill();

  // Gota cayendo con aceleración gravitacional + estiramiento (stretch)
  const uGota = lim((pCiclo - 0.2) / 0.52, 0, 1);
  if (uGota > 0 && uGota < 1) {
    const gy = yAct + 12 + (yDestino - (yAct + 12)) * (uGota * uGota);
    const stretch = 1 + uGota * 0.55;
    g.fillStyle = color;
    g.beginPath();
    g.ellipse(x, gy, 5.5 / Math.sqrt(stretch), 7.5 * stretch, 0, 0, Math.PI * 2);
    g.fill();
  }

  // Onda de salpicadura al caer en el tubo
  const uSplash = lim((pCiclo - 0.7) / 0.28, 0, 1);
  if (uSplash > 0 && uSplash < 1) {
    g.strokeStyle = color;
    g.globalAlpha = (1 - uSplash) * 0.9;
    g.lineWidth = 2.5;
    g.beginPath();
    g.ellipse(x, yDestino, 8 + uSplash * 26, 3 + uSplash * 8, 0, 0, Math.PI * 2);
    g.stroke();
  }
  g.restore();
}

/**
 * Mazo judicial estilo Kurzgesagt con anticipación (se levanta) + golpe seco + onda de impacto.
 */
export function dibujarMazoJudicial(g, cx, cy, escala, t, tGolpe) {
  const dt = t - tGolpe;
  // Anticipación antes del golpe, bajada rápida y rebote
  let ang = -0.65;
  if (dt < -0.25) {
    ang = -0.45 - suave(lim((dt + 0.65) / 0.4)) * 0.55; // se levanta hacia atrás (anticipación!)
  } else if (dt < 0) {
    ang = -1.0 + Math.pow(lim((dt + 0.25) / 0.25), 2.2) * 1.12; // golpe veloz
  } else {
    const reb = Math.exp(-dt * 9) * Math.sin(dt * 28) * 0.16;
    ang = 0.12 - reb;
  }

  g.save();
  g.translate(cx, cy);
  g.scale(escala, escala);

  // Base de madera
  g.fillStyle = '#92400E';
  g.strokeStyle = '#F59E0B';
  g.lineWidth = 2.5;
  g.beginPath();
  g.roundRect(-42, 26, 84, 18, 7);
  g.fill();
  g.stroke();

  // Mazo pivotando desde el mango derecho
  g.save();
  g.translate(58, 16);
  g.rotate(ang);
  // Mango
  g.fillStyle = '#B45309';
  g.beginPath();
  g.roundRect(-78, -6, 88, 12, 6);
  g.fill();
  // Cabeza del mazo
  g.fillStyle = '#D97706';
  g.strokeStyle = '#FDE68A';
  g.lineWidth = 2.5;
  g.beginPath();
  g.roundRect(-86, -24, 32, 48, 8);
  g.fill();
  g.stroke();
  g.restore();

  // Onda de choque al golpear
  if (dt >= 0 && dt < 0.55) {
    const p = dt / 0.55;
    g.strokeStyle = `rgba(255, 59, 92, ${(1 - p).toFixed(3)})`;
    g.lineWidth = 4 * (1 - p * 0.5);
    g.beginPath();
    g.arc(-10, 24, 16 + p * 68, Math.PI, Math.PI * 2);
    g.stroke();
  }
  g.restore();
}

/**
 * Plano Macro Extremo del interior del miocardio (tejido muscular cardíaco + capilares + célula materna héroe).
 * Rompe la monotonía de plano medio con un corte cinematográfico inmersivo estilo Kurzgesagt.
 */
export function dibujarMacroMiocardio(g, t, opacidad = 1) {
  if (opacidad <= 0.01) return;
  const p = pulsoCardiaco(t, 78);

  g.save();
  g.globalAlpha = lim(opacidad, 0, 1);

  // Fondo cálido profundo del interior del corazón
  const gBg = g.createRadialGradient(360, 610, 40, 360, 620, 640);
  gBg.addColorStop(0, '#6B1237');
  gBg.addColorStop(0.55, '#3B0823');
  gBg.addColorStop(1, '#140412');
  g.fillStyle = gBg;
  g.fillRect(0, 0, 720, 1280);

  // Rayos dorados emanando del centro
  dibujarRayosLuz(g, 360, 600, 480, t, 'rgba(255, 209, 102, 0.09)', 8);

  // Fibras musculares del miocardio (bandas orgánicas ondulantes con pulso cardíaco)
  for (let i = 0; i < 6; i++) {
    const yBase = 290 + i * 135 + Math.sin(t * 2 + i) * 10;
    const escP = 1 + p.total * 0.025;
    g.strokeStyle = i % 2 === 0 ? 'rgba(244, 63, 94, 0.24)' : 'rgba(190, 18, 60, 0.30)';
    g.lineWidth = 44 * escP;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(-40, yBase);
    g.bezierCurveTo(200, yBase - 45, 520, yBase + 45, 760, yBase - 12);
    g.stroke();
  }

  // Enjambre de 28 micro-células en 2 planos de profundidad (glóbulos rojos + células maternas)
  for (let i = 0; i < 28; i++) {
    const vel = 42 + hash01(i * 4.7) * 58;
    const cx = (((hash01(i * 11.1) * 840 + t * vel) % 840) - 60);
    const cy = 340 + hash01(i * 17.3) * 540 + Math.sin(t * 2.5 + i) * 18;
    const r = 4.5 + hash01(i * 7.9) * 7.5;
    dibujarCelulaKurzgesagt(g, cx, cy, r, t, {
      tipo: i % 3 === 0 ? 'materna' : 'eritrocito',
      fase: i * 1.4,
      opacidad: 0.48 + hash01(i * 3.1) * 0.42,
    });
  }

  // CÉLULA MATERNA HÉROE EN PRIMER PLANO (con membrana viva, núcleo y organelos rotando)
  const hx = 360 + Math.sin(t * 1.6) * 12;
  const hy = 595 + Math.cos(t * 1.3) * 10;
  const rHero = 76 * (1 + p.total * 0.06);

  // Onda de energía dorada alrededor de la célula héroe
  const pOnda = (t * 0.9) % 1;
  g.strokeStyle = `rgba(255, 209, 102, ${(0.75 * (1 - pOnda)).toFixed(3)})`;
  g.lineWidth = 4;
  g.beginPath();
  g.arc(hx, hy, rHero + 14 + pOnda * 115, 0, Math.PI * 2);
  g.stroke();

  dibujarCelulaKurzgesagt(g, hx, hy, rHero, t, {
    tipo: 'materna',
    fase: 0.5,
    opacidad: 1,
  });

  // Organelos internos detallados orbitando dentro de la célula héroe
  for (let k = 0; k < 5; k++) {
    const ang = t * 0.9 + (k / 5) * Math.PI * 2;
    const ox = hx + Math.cos(ang) * (rHero * 0.58);
    const oy = hy + Math.sin(ang) * (rHero * 0.52);
    g.fillStyle = 'rgba(255, 248, 220, 0.72)';
    g.beginPath();
    g.ellipse(ox, oy, 9, 5, ang + 0.6, 0, Math.PI * 2);
    g.fill();
  }

  g.restore();
}

/**
 * Documento forense de prueba de ADN estilo Kurzgesagt (4 columnas de electroforesis + láser + alerta).
 * Reutilizado en beat_01 (gancho inmediato) y beat_02 (transición giro_2d hacia la silueta quimérica).
 */
export function dibujarDocumentoAdnK(g, cx, cy, escala, t, opts = {}) {
  const {
    rotDeg = -5,
    escalaX = 1,
    progresoLaser = 0.5,
    intensidadAlerta = 0,
    parpadeoRojo = 0,
    mostrarCruces = 0,
    opacidad = 1,
  } = opts;

  if (opacidad <= 0.01 || Math.abs(escalaX) <= 0.01) return;

  const w = 448;
  const h = 468;
  const hw = w / 2;
  const hh = h / 2;

  g.save();
  g.globalAlpha = lim(opacidad, 0, 1);
  g.translate(cx, cy);
  g.rotate((rotDeg * Math.PI) / 180);
  g.scale(escala * escalaX, escala);

  // Sombra proyectada y grosor 3D sutil del expediente forense
  g.fillStyle = 'rgba(2, 6, 23, 0.58)';
  g.beginPath();
  g.roundRect(-hw + 14, -hh + 18, w, h, 24);
  g.fill();

  g.fillStyle = '#1E293B';
  g.beginPath();
  g.roundRect(-hw + 5, -hh + 7, w, h, 24);
  g.fill();

  // Cuerpo de la hoja forense limpia de alto contraste
  const gHoja = g.createLinearGradient(-hw, -hh, hw, hh);
  gHoja.addColorStop(0, '#F8FAFC');
  gHoja.addColorStop(1, '#E2E8F0');
  g.fillStyle = gHoja;
  g.strokeStyle = intensidadAlerta > 0.15 ? PALETA_K.rojoAlerta : '#38BDF8';
  g.lineWidth = 4;
  g.beginPath();
  g.roundRect(-hw, -hh, w, h, 22);
  g.fill();
  g.stroke();

  // Encabezado forense oscuro
  g.save();
  g.beginPath();
  g.roundRect(-hw, -hh, w, h, 22);
  g.clip();

  const gEnc = g.createLinearGradient(-hw, -hh, hw, -hh + 90);
  gEnc.addColorStop(0, intensidadAlerta > 0.2 ? '#3B0A1E' : '#0F172A');
  gEnc.addColorStop(1, intensidadAlerta > 0.2 ? '#1E0918' : '#1E293B');
  g.fillStyle = gEnc;
  g.fillRect(-hw, -hh, w, 90);

  g.fillStyle = PALETA_K.oro;
  g.font = '900 26px "Segoe UI", system-ui, sans-serif';
  g.textAlign = 'left';
  g.textBaseline = 'middle';
  g.fillText('PRUEBA DE ADN', -hw + 24, -hh + 34);

  g.fillStyle = '#94A3B8';
  g.font = '700 14px "Segoe UI", system-ui, sans-serif';
  g.fillText('PERFIL MATERNO · 3 HIJOS', -hw + 24, -hh + 64);

  // Indicador LED de estado en esquina superior derecha
  const pulsoLed = 0.55 + 0.45 * Math.sin(t * 14);
  g.fillStyle = intensidadAlerta > 0.1 ? `rgba(255, 59, 92, ${pulsoLed.toFixed(3)})` : '#38BDF8';
  g.beginPath();
  g.arc(hw - 32, -hh + 44, 11, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = '#FFFFFF';
  g.lineWidth = 2.5;
  g.stroke();

  // 4 carriles de electroforesis (MADRE vs HIJO 1, HIJO 2, HIJO 3)
  const etiquetas = ['MADRE', 'HIJO 1', 'HIJO 2', 'HIJO 3'];
  const patrones = [
    [0.10, 0.26, 0.44, 0.68, 0.86],
    [0.18, 0.36, 0.54, 0.76, 0.92],
    [0.16, 0.34, 0.58, 0.74, 0.90],
    [0.20, 0.38, 0.56, 0.78, 0.91],
  ];
  const carrilW = 74;
  const carrilH = 262;
  const carrilTop = -hh + 132;
  const pasoX = 100;
  const inicioX = -150;

  for (let i = 0; i < 4; i++) {
    const cxCol = inicioX + i * pasoX;
    const esMadre = i === 0;

    // Título de columna
    g.fillStyle = esMadre ? '#0369A1' : intensidadAlerta > 0.15 ? '#BE123C' : '#334155';
    g.font = '900 15px "Segoe UI", system-ui, sans-serif';
    g.textAlign = 'center';
    g.fillText(etiquetas[i], cxCol, carrilTop - 18);

    // Canal de gel de electroforesis
    g.fillStyle = esMadre ? '#E0F2FE' : intensidadAlerta > 0.15 ? '#FFE4E6' : '#CBD5E1';
    g.strokeStyle = esMadre ? '#38BDF8' : intensidadAlerta > 0.15 ? 'rgba(255, 59, 92, 0.65)' : '#94A3B8';
    g.lineWidth = 2;
    g.beginPath();
    g.roundRect(cxCol - carrilW / 2, carrilTop, carrilW, carrilH, 10);
    g.fill();
    g.stroke();

    // Bandas de ADN (madre cian, hijos rojo parpadeante en alerta)
    const destello = !esMadre && parpadeoRojo > 0 ? 0.55 + 0.45 * Math.sin(t * 20 + i * 1.4) * parpadeoRojo : 1;
    for (let b = 0; b < patrones[i].length; b++) {
      const by = carrilTop + 14 + patrones[i][b] * (carrilH - 36);
      const pasada = patrones[i][b] <= progresoLaser;
      g.fillStyle = esMadre
        ? '#0284C7'
        : pasada || intensidadAlerta > 0.15
          ? `rgba(225, 29, 72, ${lim(destello, 0.35, 1).toFixed(3)})`
          : '#64748B';
      g.beginPath();
      g.roundRect(cxCol - 26, by, 52, 14, 5);
      g.fill();
    }

    // Marcas rojas de incompatibilidad sobre los 3 hijos en clímax
    if (!esMadre && mostrarCruces > 0.05) {
      g.save();
      g.globalAlpha = lim(mostrarCruces, 0, 1);
      g.strokeStyle = PALETA_K.rojoAlerta;
      g.lineWidth = 5;
      g.lineCap = 'round';
      const cyX = carrilTop + carrilH - 28;
      g.beginPath();
      g.moveTo(cxCol - 12, cyX - 12);
      g.lineTo(cxCol + 12, cyX + 12);
      g.moveTo(cxCol + 12, cyX - 12);
      g.lineTo(cxCol - 12, cyX + 12);
      g.stroke();
      g.restore();
    }
  }

  // Haz láser escáner cruzando todas las columnas de electroforesis
  if (progresoLaser >= 0 && progresoLaser <= 1) {
    const yL = carrilTop + progresoLaser * carrilH;
    const gL = g.createLinearGradient(-hw + 16, yL, hw - 16, yL);
    gL.addColorStop(0, 'rgba(255, 59, 92, 0)');
    gL.addColorStop(0.5, intensidadAlerta > 0.1 ? 'rgba(255, 59, 92, 0.95)' : 'rgba(0, 229, 255, 0.92)');
    gL.addColorStop(1, 'rgba(255, 59, 92, 0)');
    g.strokeStyle = gL;
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(-hw + 16, yL);
    g.lineTo(hw - 16, yL);
    g.stroke();
  }

  // Pie de compatibilidad genética
  const pct = Math.max(0, Math.round((1 - lim(progresoLaser * 1.35 + intensidadAlerta, 0, 1)) * 50));
  g.fillStyle = intensidadAlerta > 0.15 ? '#BE123C' : '#0F172A';
  g.fillRect(-hw, hh - 56, w, 56);
  g.fillStyle = '#FFFFFF';
  g.font = '900 20px "Segoe UI", system-ui, sans-serif';
  g.textAlign = 'center';
  g.fillText(`COMPATIBILIDAD GENÉTICA: ${pct}.00 %`, 0, hh - 28);

  g.restore();
  g.restore();
}
