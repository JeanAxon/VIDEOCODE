// Motor visual cinematográfico full-bleed (720x1280) para `papel_higienico_no_limpia`
// Estilo fiel al Reel original: iluminación volumétrica, azulejos con brillo, papel gofrado realista,
// shading orgánico sin bordes negros cartoon y 4 capas activas deterministas (0 Math.random).

const NS_SVG = 'http://www.w3.org/2000/svg';

function hash01(semilla) {
  const x = Math.sin(semilla * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export const FONDO_BEAT = {
  1: '#153F44',
  2: '#9E7466',
  3: '#8B6229',
  4: '#A27869',
  5: '#9C7163',
  6: '#171C28',
  7: '#232A34',
  8: '#0F2B3C',
  9: '#1E2532',
  10: '#162836',
  11: '#2A1D24',
  12: '#0B2840',
  13: '#143347',
  14: '#153A3B',
  15: '#153F44',
  16: '#102C32',
};

function crearCanvasCapa(capa, clase = 'canvas-cine') {
  let cv = capa.querySelector(`:scope > canvas.${clase}`);
  if (!cv) {
    cv = document.createElement('canvas');
    cv.className = clase;
    cv.width = 720;
    cv.height = 1280;
    cv.style.position = 'absolute';
    cv.style.inset = '0';
    cv.style.width = '720px';
    cv.style.height = '1280px';
    cv.style.pointerEvents = 'none';
    capa.appendChild(cv);
  }
  return cv;
}

function crearSvgCapa(capa) {
  let svg = capa.querySelector(':scope > svg.svg-atmo');
  if (!svg) {
    svg = document.createElementNS(NS_SVG, 'svg');
    svg.setAttribute('class', 'svg-atmo');
    svg.setAttribute('viewBox', '0 0 720 1280');
    svg.setAttribute('width', '720');
    svg.setAttribute('height', '1280');
    svg.style.position = 'absolute';
    svg.style.inset = '0';
    svg.style.width = '720px';
    svg.style.height = '1280px';
    svg.style.pointerEvents = 'none';
    capa.appendChild(svg);
  }
  return svg;
}

/**
 * 4 capas activas: fondo (luz base), medio (viñeta/halo atmosférico), heroe (canvas principal),
 * frente (partículas sutiles de luz/polvo cinemático fuera de la zona de subtítulos).
 */
export function poblarAtmosferaCine(capas, { colorLuz = '#FFFFFF', colorParticula = '#E6F7FF', semilla = 11 } = {}) {
  const svgFondo = crearSvgCapa(capas.fondo);
  const svgMedio = crearSvgCapa(capas.medio);
  const svgFrente = crearSvgCapa(capas.frente);

  // Capa fondo: gradiente sutil de ambiente
  const bgRect = document.createElementNS(NS_SVG, 'rect');
  bgRect.setAttribute('width', '720');
  bgRect.setAttribute('height', '1280');
  bgRect.setAttribute('fill', colorLuz);
  bgRect.setAttribute('opacity', '0.04');
  svgFondo.appendChild(bgRect);

  // Capa medio: viñeta cinematográfica suave
  const defs = document.createElementNS(NS_SVG, 'defs');
  const rad = document.createElementNS(NS_SVG, 'radialGradient');
  const gid = `vig-cine-${semilla}`;
  rad.setAttribute('id', gid);
  rad.setAttribute('cx', '50%');
  rad.setAttribute('cy', '48%');
  rad.setAttribute('r', '68%');
  const s1 = document.createElementNS(NS_SVG, 'stop');
  s1.setAttribute('offset', '55%');
  s1.setAttribute('stop-color', '#000000');
  s1.setAttribute('stop-opacity', '0');
  const s2 = document.createElementNS(NS_SVG, 'stop');
  s2.setAttribute('offset', '100%');
  s2.setAttribute('stop-color', '#000000');
  s2.setAttribute('stop-opacity', '0.52');
  rad.appendChild(s1);
  rad.appendChild(s2);
  defs.appendChild(rad);
  svgMedio.appendChild(defs);

  const vig = document.createElementNS(NS_SVG, 'rect');
  vig.setAttribute('width', '720');
  vig.setAttribute('height', '1280');
  vig.setAttribute('fill', `url(#${gid})`);
  svgMedio.appendChild(vig);

  // Capa frente: motas de luz flotantes (efecto lente/baño)
  const motas = [];
  for (let i = 0; i < 14; i++) {
    const x0 = 40 + hash01(semilla + i * 5) * 640;
    const y0 = 140 + hash01(semilla + i * 9) * 860;
    const r = 2 + hash01(semilla + i * 13) * 4.5;
    const fase = hash01(semilla + i * 17) * Math.PI * 2;
    const vel = 14 + hash01(semilla + i * 21) * 22;
    const c = document.createElementNS(NS_SVG, 'circle');
    c.setAttribute('cx', x0.toFixed(1));
    c.setAttribute('cy', y0.toFixed(1));
    c.setAttribute('r', r.toFixed(1));
    c.setAttribute('fill', colorParticula);
    c.setAttribute('opacity', '0.18');
    svgFrente.appendChild(c);
    motas.push({ c, x0, y0, fase, vel });
  }

  return {
    animar(t) {
      for (const m of motas) {
        const y = ((m.y0 - t * m.vel) % 980 + 980) % 980 + 90;
        const x = m.x0 + Math.sin(t * 1.3 + m.fase) * 14;
        m.c.setAttribute('cx', x.toFixed(1));
        m.c.setAttribute('cy', y.toFixed(1));
      }
    },
  };
}

// ===========================================================================
// Primitivas de dibujo volumétrico (sin contornos cartoon)
// ===========================================================================

function dibujarAzulejosBano(ctx, t = 0) {
  // Base verde petróleo con iluminación cenital realista
  const grad = ctx.createRadialGradient(360, 480, 60, 360, 640, 780);
  grad.addColorStop(0, '#3C7E82');
  grad.addColorStop(0.55, '#255B60');
  grad.addColorStop(1, '#13363B');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 720, 1280);

  const tam = 90;
  for (let y = 0; y < 1280; y += tam) {
    for (let x = 0; x < 720; x += tam) {
      const varLuz = (hash01(x * 0.13 + y * 0.29) - 0.5) * 0.08;
      ctx.fillStyle = varLuz > 0 ? `rgba(255,255,255,${varLuz.toFixed(3)})` : `rgba(0,0,0,${(-varLuz).toFixed(3)})`;
      ctx.fillRect(x + 2, y + 2, tam - 4, tam - 4);
      // Brillo superior sutil del esmalte
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      ctx.fillRect(x + 3, y + 3, tam - 6, 4);
    }
  }
  // Juntas de cemento oscuras
  ctx.strokeStyle = 'rgba(10, 28, 32, 0.55)';
  ctx.lineWidth = 3;
  for (let x = 0; x <= 720; x += tam) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 1280); ctx.stroke();
  }
  for (let y = 0; y <= 1280; y += tam) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(720, y); ctx.stroke();
  }
  // Reflejo diagonal suave moviéndose lentamente
  const sweep = ctx.createLinearGradient(0, 200 + Math.sin(t * 0.7) * 60, 720, 800);
  sweep.addColorStop(0, 'rgba(255,255,255,0)');
  sweep.addColorStop(0.5, 'rgba(200,250,255,0.07)');
  sweep.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sweep;
  ctx.fillRect(0, 0, 720, 1280);
}

function dibujarFondoPielOrganica(ctx, t = 0) {
  const cx = 360 + Math.sin(t * 0.8) * 14;
  const cy = 620 + Math.cos(t * 0.6) * 12;
  const grad = ctx.createRadialGradient(cx, cy, 40, 360, 640, 720);
  grad.addColorStop(0, '#D7A895');
  grad.addColorStop(0.55, '#B68674');
  grad.addColorStop(1, '#7D5447');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 720, 1280);

  // Grano orgánico sutil
  for (let i = 0; i < 45; i++) {
    const px = hash01(i * 19.3) * 720;
    const py = hash01(i * 31.7) * 1280;
    const pr = 18 + hash01(i * 7.1) * 44;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,230,215,0.04)' : 'rgba(60,30,20,0.05)';
    ctx.beginPath();
    ctx.arc(px, py, pr, 0, Math.PI * 2);
    ctx.fill();
  }
}

function dibujarHojaPapelRealista(ctx, x, y, w, h, ang = 0, { conMancha = false, intensidadMancha = 0.85 } = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);

  // Sombra proyectada realista
  ctx.shadowColor = 'rgba(0, 0, 0, 0.36)';
  ctx.shadowBlur = 26;
  ctx.shadowOffsetX = 6;
  ctx.shadowOffsetY = 14;

  // Gradiente sutil de celulosa blanca con volumen
  const g = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
  g.addColorStop(0, '#FFFFFF');
  g.addColorStop(0.55, '#F3F1EC');
  g.addColorStop(1, '#DDD9CF');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, 8);
  ctx.fill();

  // Quitar sombra para detalles internos
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;

  // Patrón gofrado (puntitos suaves del papel higiénico)
  ctx.fillStyle = 'rgba(155, 148, 138, 0.28)';
  const paso = 22;
  for (let py = -h / 2 + 16; py < h / 2 - 12; py += paso) {
    for (let px = -w / 2 + 16; px < w / 2 - 12; px += paso) {
      ctx.beginPath();
      ctx.arc(px, py, 2.3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Línea de corte perforada central
  ctx.strokeStyle = 'rgba(130, 125, 118, 0.45)';
  ctx.lineWidth = 2;
  ctx.setLineDash([7, 7]);
  ctx.beginPath();
  ctx.moveTo(-w / 2 + 6, 0);
  ctx.lineTo(w / 2 - 6, 0);
  ctx.stroke();
  ctx.setLineDash([]);

  // Mancha orgánica si aplica
  if (conMancha) {
    const gm = ctx.createRadialGradient(0, 0, 6, 0, 0, w * 0.32);
    gm.addColorStop(0, `rgba(92, 52, 22, ${intensidadMancha})`);
    gm.addColorStop(0.6, `rgba(128, 76, 32, ${(intensidadMancha * 0.72).toFixed(2)})`);
    gm.addColorStop(1, 'rgba(128, 76, 32, 0)');
    ctx.fillStyle = gm;
    ctx.beginPath();
    ctx.ellipse(0, 4, w * 0.32, h * 0.12, -0.08, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function dibujarPlieguesRadiales(ctx, cx, cy, radio, apertura = 0.35, t = 0, { intensidadMancha = 0.0, anguloActivo = -1 } = {}) {
  ctx.save();
  ctx.translate(cx, cy);

  // Halo de profundidad central
  const prof = ctx.createRadialGradient(0, 0, 10, 0, 0, radio * 1.15);
  prof.addColorStop(0, 'rgba(72, 32, 34, 0.85)');
  prof.addColorStop(0.45, 'rgba(125, 68, 62, 0.42)');
  prof.addColorStop(1, 'rgba(160, 108, 94, 0)');
  ctx.fillStyle = prof;
  ctx.beginPath();
  ctx.arc(0, 0, radio * 1.15, 0, Math.PI * 2);
  ctx.fill();

  const numPliegues = 14;
  for (let i = 0; i < numPliegues; i++) {
    const ang = (i * Math.PI * 2) / numPliegues + Math.sin(t * 1.4 + i) * 0.015;
    const largo = radio * (0.78 + hash01(i * 11.3) * 0.28);
    const grosor = (10 + hash01(i * 7.9) * 8) * (1 - apertura * 0.25);

    ctx.save();
    ctx.rotate(ang);
    const gp = ctx.createLinearGradient(0, 0, largo, 0);
    gp.addColorStop(0, 'rgba(65, 22, 28, 0.92)');
    gp.addColorStop(0.55, 'rgba(115, 45, 50, 0.65)');
    gp.addColorStop(1, 'rgba(155, 95, 85, 0)');
    ctx.fillStyle = gp;
    ctx.beginPath();
    ctx.moveTo(0, -grosor * 0.55);
    ctx.quadraticCurveTo(largo * 0.55, -grosor * 0.25, largo, 0);
    ctx.quadraticCurveTo(largo * 0.55, grosor * 0.25, 0, grosor * 0.55);
    ctx.closePath();
    ctx.fill();

    // Si hay mancha metida en el pliegue
    if (intensidadMancha > 0.02) {
      const boost = anguloActivo === i ? 1.35 : 0.85;
      const gMancha = ctx.createLinearGradient(0, 0, largo * 0.82, 0);
      gMancha.addColorStop(0, `rgba(98, 54, 18, ${(Math.min(1, intensidadMancha * boost)).toFixed(2)})`);
      gMancha.addColorStop(0.7, `rgba(124, 72, 26, ${(Math.min(0.85, intensidadMancha * 0.65 * boost)).toFixed(2)})`);
      gMancha.addColorStop(1, 'rgba(124, 72, 26, 0)');
      ctx.fillStyle = gMancha;
      ctx.beginPath();
      ctx.moveTo(0, -grosor * 0.45);
      ctx.lineTo(largo * 0.8, 0);
      ctx.lineTo(0, grosor * 0.45);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  // Centro oscuro suave
  const centro = ctx.createRadialGradient(0, 0, 2, 0, 0, 38 * (0.7 + apertura * 0.5));
  centro.addColorStop(0, '#2B1114');
  centro.addColorStop(0.7, '#582628');
  centro.addColorStop(1, 'rgba(88, 38, 40, 0)');
  ctx.fillStyle = centro;
  ctx.beginPath();
  ctx.arc(0, 0, 38 * (0.7 + apertura * 0.5), 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

// ===========================================================================
// ESCENA 1 (Beat 01): Azulejos de baño + Rollo 3D realista + cascada de hojas
// ===========================================================================
export function crearEscenaRolloCine(capas) {
  const cv = crearCanvasCapa(capas.heroe);
  const ctx = cv.getContext('2d');

  return {
    actualizar(t, pBomba) {
      ctx.clearRect(0, 0, 720, 1280);
      dibujarAzulejosBano(ctx, t);

      // Tira de papel desenrollándose desde atrás del rollo hacia abajo (ocupa mitad inferior)
      const shift = (t * 140) % 240;
      ctx.save();
      ctx.beginPath();
      ctx.rect(60, 440, 600, 840);
      ctx.clip();
      for (let i = -1; i < 4; i++) {
        const yHoja = 460 + i * 240 + shift;
        dibujarHojaPapelRealista(ctx, 360, yHoja, 460, 236, 0, { conMancha: i % 2 === 0, intensidadMancha: 0.72 });
      }
      ctx.restore();

      // Hojas sueltas manchadas acumulándose en ángulo (como el frame 1 del original!)
      const escHoja = 0.92 + pBomba * 0.08;
      dibujarHojaPapelRealista(ctx, 250 + Math.sin(t * 1.8) * 10, 690, 290 * escHoja, 250 * escHoja, -0.14 + Math.sin(t * 1.4) * 0.03, { conMancha: false });
      dibujarHojaPapelRealista(ctx, 470 + Math.cos(t * 2.1) * 10, 710, 295 * escHoja, 255 * escHoja, 0.16 + Math.cos(t * 1.5) * 0.03, { conMancha: true, intensidadMancha: 0.92 });

      // Rollo cilíndrico realista grande arriba
      ctx.save();
      ctx.translate(360, 415 + Math.sin(t * 2.4) * 5);
      ctx.shadowColor = 'rgba(0,0,0,0.45)';
      ctx.shadowBlur = 32;
      ctx.shadowOffsetY = 18;

      const gCil = ctx.createLinearGradient(0, -110, 0, 110);
      gCil.addColorStop(0, '#FFFFFF');
      gCil.addColorStop(0.28, '#F6F4EF');
      gCil.addColorStop(0.75, '#DCD7CD');
      gCil.addColorStop(1, '#B8B1A5');
      ctx.fillStyle = gCil;
      ctx.beginPath();
      ctx.roundRect(-245, -108, 490, 216, 48);
      ctx.fill();
      ctx.shadowColor = 'transparent';

      // Gofrado sobre el cilindro
      ctx.fillStyle = 'rgba(130, 124, 115, 0.22)';
      const offsetG = (t * 65) % 24;
      for (let py = -86 + offsetG; py < 90; py += 24) {
        for (let px = -195; px < 195; px += 24) {
          ctx.beginPath();
          ctx.arc(px, py, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Cara izquierda del rollo (tubo de cartón 3D)
      ctx.fillStyle = '#E6E1D7';
      ctx.beginPath();
      ctx.ellipse(-215, 0, 38, 108, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#8F6B46';
      ctx.beginPath();
      ctx.ellipse(-215, 0, 19, 52, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#3B2717';
      ctx.beginPath();
      ctx.ellipse(-215, 0, 12, 34, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    },
  };
}

// ===========================================================================
// ESCENA 2 (Beat 02): Hoja gigante pasando en diagonal y untando (frame 2 del original)
// ===========================================================================
export function crearEscenaUntadoCine(capas) {
  const cv = crearCanvasCapa(capas.heroe);
  const ctx = cv.getContext('2d');

  return {
    actualizar(t, pBomba) {
      ctx.clearRect(0, 0, 720, 1280);
      dibujarFondoPielOrganica(ctx, t);

      const ciclo = (Math.sin(t * 2.1 - Math.PI / 2) + 1) / 2;
      // Estela marrón que se estira al pasar el papel
      ctx.save();
      const largoEstela = 120 + ciclo * 340;
      const gUnto = ctx.createLinearGradient(170, 620, 170 + largoEstela, 620);
      gUnto.addColorStop(0, 'rgba(92, 48, 18, 0.92)');
      gUnto.addColorStop(0.7, 'rgba(118, 66, 26, 0.72)');
      gUnto.addColorStop(1, 'rgba(118, 66, 26, 0)');
      ctx.fillStyle = gUnto;
      ctx.beginPath();
      ctx.roundRect(140, 565, largoEstela, 118, 59);
      ctx.fill();
      ctx.restore();

      // Hoja de papel gigante pasando en diagonal sobre el trazo
      const hx = 190 + ciclo * 310;
      const hy = 610 + Math.sin(t * 4.2) * 18;
      dibujarHojaPapelRealista(ctx, hx, hy, 420, 290, -0.26 + ciclo * 0.14 + pBomba * 0.05);
    },
  };
}

// ===========================================================================
// ESCENA 3 (Beat 03): Bolsa azul índigo con cordón amarillo frunciéndose (frame 4 del original)
// ===========================================================================
export function crearEscenaBolsaCine(capas) {
  const cv = crearCanvasCapa(capas.heroe);
  const ctx = cv.getContext('2d');

  return {
    actualizar(t, pFruncir) {
      ctx.clearRect(0, 0, 720, 1280);

      // Fondo cálido ocre-ámbar iluminado desde el centro
      const gradBg = ctx.createRadialGradient(360, 580, 60, 360, 640, 760);
      gradBg.addColorStop(0, '#D49A48');
      gradBg.addColorStop(0.6, '#A9732B');
      gradBg.addColorStop(1, '#5D3C12');
      ctx.fillStyle = gradBg;
      ctx.fillRect(0, 0, 720, 1280);

      const tenso = Math.min(1, pFruncir) + Math.sin(t * 2.5) * 0.07;
      ctx.save();
      ctx.translate(360, 610);

      // Sombra proyectada de la bolsa
      ctx.shadowColor = 'rgba(0,0,0,0.45)';
      ctx.shadowBlur = 40;
      ctx.shadowOffsetY = 24;

      // Cuerpo orgánico de la bolsa (azul índigo-violeta con pliegues ondulados)
      const gBolsa = ctx.createRadialGradient(-40, -40, 30, 0, 0, 290);
      gBolsa.addColorStop(0, '#5E5CE6');
      gBolsa.addColorStop(0.55, '#3E39A8');
      gBolsa.addColorStop(1, '#221E6B');
      ctx.fillStyle = gBolsa;
      ctx.beginPath();
      const ondas = 14;
      for (let i = 0; i <= 120; i++) {
        const a = (i / 120) * Math.PI * 2;
        const r = 275 + Math.sin(a * ondas) * (8 + tenso * 16);
        const px = Math.cos(a) * r;
        const py = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.shadowColor = 'transparent';

      // Sombras radiales de pliegues hacia el centro
      for (let i = 0; i < ondas; i++) {
        const a = (i / ondas) * Math.PI * 2;
        ctx.save();
        ctx.rotate(a);
        const gp = ctx.createLinearGradient(80, 0, 265, 0);
        gp.addColorStop(0, 'rgba(15, 10, 55, 0.72)');
        gp.addColorStop(1, 'rgba(15, 10, 55, 0)');
        ctx.strokeStyle = gp;
        ctx.lineWidth = 8 + tenso * 8;
        ctx.beginPath();
        ctx.moveTo(75 - tenso * 20, 0);
        ctx.lineTo(260, 0);
        ctx.stroke();
        ctx.restore();
      }

      // Interior profundo de la bolsa
      const rBoca = 160 - tenso * 65;
      const gBoca = ctx.createRadialGradient(0, 0, 10, 0, 0, rBoca);
      gBoca.addColorStop(0, '#07051A');
      gBoca.addColorStop(0.75, '#19144A');
      gBoca.addColorStop(1, '#312A85');
      ctx.fillStyle = gBoca;
      ctx.beginPath();
      ctx.arc(0, 0, rBoca, 0, Math.PI * 2);
      ctx.fill();

      // Cordón amarillo-lima luminoso alrededor + tirador derecho
      const rCordon = rBoca + 24;
      ctx.strokeStyle = '#E5F238';
      ctx.lineWidth = 14;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, 0, rCordon, 0, Math.PI * 2);
      ctx.stroke();

      // Tirador jalando a la derecha
      const jale = tenso * 48;
      ctx.beginPath();
      ctx.moveTo(rCordon - 4, -14);
      ctx.lineTo(270 + jale, -28);
      ctx.moveTo(rCordon - 4, 14);
      ctx.lineTo(270 + jale, 28);
      ctx.stroke();

      // Tope negro del cordón
      ctx.fillStyle = '#1E222A';
      ctx.beginPath();
      ctx.roundRect(250 + jale, -42, 42, 84, 14);
      ctx.fill();

      ctx.restore();
    },
  };
}

// ===========================================================================
// ESCENA 4 (Beat 04): Macro de pliegues + papel aplastando como mantequilla (frames 5-6)
// ===========================================================================
export function crearEscenaPlieguesUntarCine(capas) {
  const cv = crearCanvasCapa(capas.heroe);
  const ctx = cv.getContext('2d');

  return {
    actualizar(t, pBomba) {
      ctx.clearRect(0, 0, 720, 1280);
      dibujarFondoPielOrganica(ctx, t);

      const ciclo = (Math.sin(t * 2.0 - Math.PI / 2) + 1) / 2;
      const zoom = 1 + pBomba * 0.08 + Math.sin(t * 1.6) * 0.02;

      ctx.save();
      ctx.translate(360, 620);
      ctx.scale(zoom, zoom);
      ctx.translate(-360, -620);

      // Pliegues llenándose de residuo aplastado
      dibujarPlieguesRadiales(ctx, 360, 620, 290, 0.32, t, { intensidadMancha: 0.45 + ciclo * 0.52 });

      // Mancha central aplastada que se expande al pasar la hoja
      const rCentro = 72 + ciclo * 68;
      const gCentro = ctx.createRadialGradient(360 + ciclo * 45, 620, 12, 360 + ciclo * 45, 620, rCentro);
      gCentro.addColorStop(0, 'rgba(90, 48, 16, 0.92)');
      gCentro.addColorStop(0.65, 'rgba(122, 70, 26, 0.78)');
      gCentro.addColorStop(1, 'rgba(122, 70, 26, 0)');
      ctx.fillStyle = gCentro;
      ctx.beginPath();
      ctx.ellipse(360 + ciclo * 40, 620, rCentro * 1.15, rCentro * 0.85, 0, 0, Math.PI * 2);
      ctx.fill();

      // Hoja de papel gigante pasando desde la izquierda y aplastando
      const hx = 140 + ciclo * 320;
      dibujarHojaPapelRealista(ctx, hx, 635, 440, 300, -0.06 + ciclo * 0.14);
      ctx.restore();
    },
  };
}

// ===========================================================================
// ESCENA 5 (Beat 05): Cada pasada abre un pliegue nuevo y lo mancha (frame 7)
// ===========================================================================
export function crearEscenaBuclePasadasCine(capas) {
  const cv = crearCanvasCapa(capas.heroe);
  const ctx = cv.getContext('2d');

  return {
    actualizar(t, pBomba) {
      ctx.clearRect(0, 0, 720, 1280);
      dibujarFondoPielOrganica(ctx, t);

      const pasoIdx = Math.floor(t * 2.1) % 14;
      const barrido = (t * 2.1) % 1;

      // Pliegues con el pliegue activo encendiéndose y abriéndose en cada pasada
      dibujarPlieguesRadiales(ctx, 360, 610, 305, 0.42 + Math.sin(t * 4.2) * 0.12, t, {
        intensidadMancha: 0.78,
        anguloActivo: pasoIdx,
      });

      // Resaltado punteado amarillo sobre el pliegue recién manchado (como el frame 11 del original!)
      const angRes = (pasoIdx * Math.PI * 2) / 14;
      ctx.save();
      ctx.translate(360, 610);
      ctx.rotate(angRes);
      ctx.strokeStyle = '#FDE047';
      ctx.lineWidth = 6;
      ctx.setLineDash([14, 10]);
      ctx.beginPath();
      ctx.ellipse(145, 0, 118, 34, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      // Hoja entrando en ángulo distinto en cada pasada
      const angHoja = 0.35 + (pasoIdx % 3 - 1) * 0.22;
      const hx = 140 + Math.sin(barrido * Math.PI) * 260;
      const hy = 720 - Math.sin(barrido * Math.PI) * 90;
      dibujarHojaPapelRealista(ctx, hx, hy, 410, 265, angHoja + pBomba * 0.04);
    },
  };
}

// ===========================================================================
// ESCENA 6 (Beat 06): Macro dramático de fibras de celulosa raspando (microcortes)
// ===========================================================================
export function crearEscenaMicrocortesCine(capas) {
  const cv = crearCanvasCapa(capas.heroe);
  const ctx = cv.getContext('2d');

  return {
    actualizar(t, pBomba, duracion = 7.6) {
      ctx.clearRect(0, 0, 720, 1280);
      const prog = Math.min(1, t / Math.max(1, duracion));

      // Fondo nocturno científico azul-oscuro que se enciende en carmesí progresivamente
      const gBg = ctx.createRadialGradient(360 + Math.sin(t * 1.4) * 60, 620, 40, 360, 640, 760);
      gBg.addColorStop(0, `rgba(${Math.round(70 + prog * 70)}, 24, 34, 1)`);
      gBg.addColorStop(0.55, '#1A1C2C');
      gBg.addColorStop(1, '#0C0F18');
      ctx.fillStyle = gBg;
      ctx.fillRect(0, 0, 720, 1280);

      // Zoom progresivo continuo (garantiza movimiento orgánico hasta el último frame)
      const zoom = 1.0 + prog * 0.22;
      ctx.save();
      ctx.translate(360, 650);
      ctx.scale(zoom, zoom);
      ctx.translate(-360, -650);

      // Superficie de piel en perspectiva curva (mitad inferior)
      const gPiel = ctx.createLinearGradient(0, 640, 0, 1180);
      gPiel.addColorStop(0, '#E3B29E');
      gPiel.addColorStop(0.25, '#C48875');
      gPiel.addColorStop(1, '#6E3C35');
      ctx.fillStyle = gPiel;
      ctx.beginPath();
      ctx.moveTo(-60, 680);
      ctx.quadraticCurveTo(360, 610 + Math.sin(t * 2.2) * 14, 780, 680);
      ctx.lineTo(780, 1320);
      ctx.lineTo(-60, 1320);
      ctx.closePath();
      ctx.fill();

      // Bloque macro de papel fibroso entrando y raspando progresivamente de izq a der
      const avanceX = -80 + prog * 340 + Math.sin(t * 4.8) * 55;
      ctx.save();
      ctx.translate(avanceX, 515 + Math.sin(t * 3.1) * 10);
      ctx.rotate(-0.14 + Math.sin(t * 2.6) * 0.05);
      ctx.shadowColor = 'rgba(0,0,0,0.48)';
      ctx.shadowBlur = 28;
      ctx.shadowOffsetY = 14;

      const gPapel = ctx.createLinearGradient(0, -140, 0, 150);
      gPapel.addColorStop(0, '#FFFFFF');
      gPapel.addColorStop(0.7, '#EAE5DB');
      gPapel.addColorStop(1, '#C9C1B3');
      ctx.fillStyle = gPapel;
      ctx.beginPath();
      ctx.moveTo(40, -135);
      ctx.lineTo(520, -135);
      ctx.lineTo(520, 125);
      for (let x = 520; x >= 40; x -= 24) {
        const diente = (Math.abs(x) % 48 === 0) ? 154 : 118;
        ctx.lineTo(x, diente);
      }
      ctx.closePath();
      ctx.fill();
      ctx.shadowColor = 'transparent';

      // Fibras microscópicas visibles dentro del papel
      ctx.strokeStyle = 'rgba(120, 110, 98, 0.35)';
      ctx.lineWidth = 2.5;
      for (let i = 0; i < 16; i++) {
        const fx = 70 + i * 28;
        ctx.beginPath();
        ctx.moveTo(fx, -90 + (i % 3) * 35);
        ctx.quadraticCurveTo(fx + 14, 20, fx - 8, 132);
        ctx.stroke();
      }
      ctx.restore();

      // Microcortes rojos que se van abriendo a medida que avanza el raspado
      const cortesX = [125, 225, 330, 440, 550];
      for (let i = 0; i < cortesX.length; i++) {
        const umbral = i * 0.16;
        const aparicion = Math.max(0, Math.min(1, (prog - umbral) / 0.22));
        if (aparicion <= 0.02) continue;
        const cx = cortesX[i];
        const cy = 656 - Math.sin((cx / 720) * Math.PI) * 24;
        const radioHalo = (45 + aparicion * 48) * (0.9 + Math.sin(t * 6 + i) * 0.12);
        const halo = ctx.createRadialGradient(cx, cy + 12, 4, cx, cy + 12, radioHalo);
        halo.addColorStop(0, `rgba(239, 68, 68, ${(aparicion * 0.9).toFixed(2)})`);
        halo.addColorStop(1, 'rgba(239, 68, 68, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(cx, cy + 12, radioHalo, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = `rgba(220, 38, 38, ${aparicion.toFixed(2)})`;
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(cx - 14, cy);
        ctx.lineTo(cx, cy + 20 + aparicion * 34);
        ctx.lineTo(cx + 14, cy + 2);
        ctx.stroke();
      }

      // Chispas microscópicas de fricción saltando
      for (let i = 0; i < 18; i++) {
        const sx = 90 + hash01(i * 17.1) * 540 + Math.sin(t * 7 + i) * 38;
        const sy = 640 - ((t * 145 + i * 43) % 190);
        ctx.fillStyle = `rgba(254, 202, 202, ${(0.35 + pBomba * 0.55).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, 3.5 + (i % 4), 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    },
  };
}


// ===========================================================================
// Helper: fondo azul eléctrico orgánico (como frames 8-9 del original)
// ===========================================================================
function dibujarFondoAzulElectrico(ctx, t = 0) {
  const gBg = ctx.createRadialGradient(360, 560, 50, 360, 640, 780);
  gBg.addColorStop(0, '#1B4973');
  gBg.addColorStop(0.55, '#102B48');
  gBg.addColorStop(1, '#071526');
  ctx.fillStyle = gBg;
  ctx.fillRect(0, 0, 720, 1280);

  // Venas/ondas orgánicas luminosas desplazándose suavemente
  ctx.save();
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.16)';
  ctx.lineWidth = 5;
  for (let i = 0; i < 7; i++) {
    ctx.beginPath();
    const yBase = 160 + i * 165;
    for (let x = 0; x <= 720; x += 36) {
      const y = yBase + Math.sin(x * 0.015 + t * 1.4 + i * 1.3) * 32 + Math.cos(x * 0.03 - t * 1.1) * 14;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.restore();
}

// ===========================================================================
// ESCENA 7 (Beat 07): La prueba de la mano con lodo vs servilleta seca
// ===========================================================================
export function crearEscenaManoLodoCine(capas) {
  const cv = crearCanvasCapa(capas.heroe);
  const ctx = cv.getContext('2d');

  return {
    actualizar(t, pBomba, duracion = 6.36) {
      ctx.clearRect(0, 0, 720, 1280);
      const prog = Math.min(1, t / Math.max(1, duracion));

      // Fondo pizarra-ámbar cinematográfico
      const gBg = ctx.createRadialGradient(360, 590, 60, 360, 640, 760);
      gBg.addColorStop(0, '#3D4858');
      gBg.addColorStop(0.6, '#232B36');
      gBg.addColorStop(1, '#12161E');
      ctx.fillStyle = gBg;
      ctx.fillRect(0, 0, 720, 1280);

      // Palma de mano estilizada 3D-shaded al centro
      ctx.save();
      ctx.translate(360, 635 + Math.sin(t * 1.8) * 8);
      ctx.scale(1 + prog * 0.06, 1 + prog * 0.06);
      ctx.shadowColor = 'rgba(0,0,0,0.45)';
      ctx.shadowBlur = 36;
      ctx.shadowOffsetY = 18;

      const gMano = ctx.createRadialGradient(-30, -40, 20, 0, 0, 260);
      gMano.addColorStop(0, '#F0C5AE');
      gMano.addColorStop(0.6, '#D69E82');
      gMano.addColorStop(1, '#9E6A52');
      ctx.fillStyle = gMano;

      // Palma
      ctx.beginPath();
      ctx.roundRect(-115, -45, 230, 215, 68);
      ctx.fill();
      // 4 dedos arriba + pulgar
      const dedos = [
        { x: -95, y: -190, w: 46, h: 170, r: -0.08 },
        { x: -34, y: -220, w: 48, h: 195, r: -0.02 },
        { x: 28, y: -210, w: 48, h: 185, r: 0.03 },
        { x: 88, y: -165, w: 44, h: 150, r: 0.1 },
      ];
      for (const d of dedos) {
        ctx.save();
        ctx.translate(d.x, d.y + d.h / 2);
        ctx.rotate(d.r);
        ctx.beginPath();
        ctx.roundRect(-d.w / 2, -d.h / 2, d.w, d.h, 23);
        ctx.fill();
        ctx.restore();
      }
      // Pulgar
      ctx.save();
      ctx.translate(-138, 52);
      ctx.rotate(-0.58);
      ctx.beginPath();
      ctx.roundRect(-24, -75, 48, 138, 24);
      ctx.fill();
      ctx.restore();
      ctx.shadowColor = 'transparent';

      // Mancha de lodo oscuro en la palma que se esparce al pasar la servilleta
      const ciclo = (Math.sin(t * 2.4 - Math.PI / 2) + 1) / 2;
      const anchoLodo = 95 + ciclo * 95;
      const gLodo = ctx.createRadialGradient(-10 + ciclo * 35, 45, 10, -10 + ciclo * 35, 45, anchoLodo);
      gLodo.addColorStop(0, 'rgba(72, 42, 18, 0.94)');
      gLodo.addColorStop(0.65, 'rgba(98, 58, 26, 0.78)');
      gLodo.addColorStop(1, 'rgba(98, 58, 26, 0)');
      ctx.fillStyle = gLodo;
      ctx.beginPath();
      ctx.ellipse(-10 + ciclo * 30, 45, anchoLodo, 72, -0.1, 0, Math.PI * 2);
      ctx.fill();

      // Servilleta seca intentando frotar y solo ensuciando más
      dibujarHojaPapelRealista(ctx, -90 + ciclo * 210, 40 + Math.sin(t * 4.8) * 12, 220, 175, -0.18 + ciclo * 0.28, {
        conMancha: true,
        intensidadMancha: 0.55 + ciclo * 0.35,
      });
      ctx.restore();

      // Signo de interrogación luminoso sutil arriba
      ctx.save();
      ctx.globalAlpha = 0.22 + pBomba * 0.65;
      ctx.fillStyle = '#FDE047';
      ctx.font = '900 130px Montserrat, sans-serif';
      ctx.textAlign = 'center';
      ctx.shadowColor = 'rgba(253, 224, 71, 0.55)';
      ctx.shadowBlur = 24;
      ctx.fillText('?', 565, 310 + Math.sin(t * 3.5) * 10);
      ctx.restore();
    },
  };
}

// ===========================================================================
// ESCENA 8 (Beat 08): Dos mundos — Agua (Argentina/Japón) vs Montaña de rollos
// ===========================================================================
export function crearEscenaDosMundosCine(capas) {
  const cv = crearCanvasCapa(capas.heroe);
  const ctx = cv.getContext('2d');

  return {
    actualizar(t, pBomba, duracion = 8.5) {
      ctx.clearRect(0, 0, 720, 1280);
      const prog = Math.min(1, t / Math.max(1, duracion));

      // Mitad superior: mundo azul agua (Argentina · Japón)
      const gSup = ctx.createRadialGradient(360, 340, 40, 360, 340, 520);
      gSup.addColorStop(0, '#1D648A');
      gSup.addColorStop(0.65, '#0F3854');
      gSup.addColorStop(1, '#081D2E');
      ctx.fillStyle = gSup;
      ctx.fillRect(0, 0, 720, 640);

      // Mitad inferior: mundo ámbar-oscuro de rollos de papel
      const gInf = ctx.createRadialGradient(360, 920, 40, 360, 920, 520);
      gInf.addColorStop(0, '#5E4229');
      gInf.addColorStop(0.65, '#332316');
      gInf.addColorStop(1, '#1A120C');
      ctx.fillStyle = gInf;
      ctx.fillRect(0, 640, 720, 640);

      // Ondas de agua luminosas arriba (2 focos: Argentina izq, Japón der)
      const focos = [
        { x: 205, y: 365, nombre: 'ARGENTINA' },
        { x: 515, y: 365, nombre: 'JAPÓN' },
      ];
      for (let i = 0; i < focos.length; i++) {
        const f = focos[i];
        for (let k = 0; k < 3; k++) {
          const r = 38 + ((t * 58 + k * 42 + i * 20) % 130);
          const op = Math.max(0, 1 - r / 168);
          ctx.strokeStyle = `rgba(125, 211, 252, ${(op * 0.7).toFixed(2)})`;
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.arc(f.x, f.y, r, 0, Math.PI * 2);
          ctx.stroke();
        }
        // Gota de agua 3D luminosa
        const gGota = ctx.createRadialGradient(f.x - 10, f.y - 12, 4, f.x, f.y, 44);
        gGota.addColorStop(0, '#E0F2FE');
        gGota.addColorStop(0.5, '#38BDF8');
        gGota.addColorStop(1, '#0369A1');
        ctx.fillStyle = gGota;
        ctx.beginPath();
        ctx.moveTo(f.x, f.y - 52);
        ctx.quadraticCurveTo(f.x + 42, f.y + 5, f.x, f.y + 42);
        ctx.quadraticCurveTo(f.x - 42, f.y + 5, f.x, f.y - 52);
        ctx.fill();

        ctx.fillStyle = '#E0F2FE';
        ctx.font = '800 30px Montserrat, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(f.nombre, f.x, f.y + 94);
      }

      // Línea divisoria luminosa al centro
      const gDiv = ctx.createLinearGradient(0, 640, 720, 640);
      gDiv.addColorStop(0, 'rgba(56,189,248,0)');
      gDiv.addColorStop(0.5, 'rgba(255,255,255,0.85)');
      gDiv.addColorStop(1, 'rgba(251,191,36,0)');
      ctx.fillStyle = gDiv;
      ctx.fillRect(0, 637, 720, 6);

      // Pirámide de rollos de papel apilándose y lluvia continua de rollos en Fase C
      const posRollos = [
        [200, 910], [360, 910], [520, 910],
        [280, 815], [440, 815],
        [360, 725],
      ];
      for (let i = 0; i < posRollos.length; i++) {
        const [rx, ry] = posRollos[i];
        const caida = Math.max(0, 1 - Math.min(1, (prog * 1.4 - i * 0.08) / 0.25));
        const yAct = ry - caida * 110 + Math.sin(t * 2.8 + i) * 7;
        ctx.save();
        ctx.translate(rx + Math.sin(t * 1.9 + i) * 6, yAct);
        ctx.shadowColor = 'rgba(0,0,0,0.4)';
        ctx.shadowBlur = 16;
        ctx.shadowOffsetY = 8;
        const gR = ctx.createLinearGradient(-64, 0, 64, 0);
        gR.addColorStop(0, '#FFFFFF');
        gR.addColorStop(0.7, '#E8E2D5');
        gR.addColorStop(1, '#C5BDB0');
        ctx.fillStyle = gR;
        ctx.beginPath();
        ctx.roundRect(-66, -42, 132, 84, 18);
        ctx.fill();
        ctx.shadowColor = 'transparent';
        ctx.fillStyle = '#8F6B46';
        ctx.beginPath();
        ctx.ellipse(-44, 0, 11, 24, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Rollos nuevos cayendo continuamente por la mitad inferior hasta el final
      for (let k = 0; k < 4; k++) {
        const fx = 120 + k * 165 + Math.sin(t * 2 + k) * 28;
        const fy = 665 + ((t * 175 + k * 115) % 410);
        ctx.save();
        ctx.translate(fx, fy);
        ctx.rotate(t * 1.6 + k);
        ctx.globalAlpha = 0.72;
        ctx.fillStyle = '#F5F2EA';
        ctx.beginPath();
        ctx.roundRect(-34, -22, 68, 44, 10);
        ctx.fill();
        ctx.fillStyle = '#8F6B46';
        ctx.beginPath();
        ctx.ellipse(-20, 0, 6, 13, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Contador sutil abajo
      const rollos = Math.round(120 + prog * 1880 + pBomba * 150);
      ctx.fillStyle = '#FDE68A';
      ctx.font = '800 32px Montserrat, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${rollos.toLocaleString('es-ES')} ROLLOS`, 360, 1020);
    },
  };
}

// ===========================================================================
// ESCENA 9 (Beat 09): Rayos X azul cian — Postura a 90° doblando el intestino
// ===========================================================================
export function crearEscenaPostura90Cine(capas) {
  const cv = crearCanvasCapa(capas.heroe);
  const ctx = cv.getContext('2d');

  return {
    actualizar(t, pBomba, duracion = 6.5) {
      ctx.clearRect(0, 0, 720, 1280);
      const prog = Math.min(1, t / Math.max(1, duracion));
      dibujarFondoAzulElectrico(ctx, t);

      // Barrido continuo de escáner rayos-X (movimiento vivo de Fase C)
      const yScan = 160 + ((t * 220) % 860);
      const gScan = ctx.createLinearGradient(0, yScan - 45, 0, yScan + 45);
      gScan.addColorStop(0, 'rgba(56, 189, 248, 0)');
      gScan.addColorStop(0.5, 'rgba(125, 211, 252, 0.34)');
      gScan.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = gScan;
      ctx.fillRect(0, yScan - 45, 720, 90);

      ctx.save();
      ctx.translate(360 + prog * 35, 610 - prog * 28);
      ctx.scale(1 + prog * 0.3, 1 + prog * 0.3);

      // Silueta rayos-X sentada a 90 grados (azul translúcido luminoso)
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.55)';
      ctx.lineWidth = 44;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      // Espalda vertical + muslo horizontal + pierna abajo
      ctx.beginPath();
      ctx.moveTo(-75, -210);
      ctx.lineTo(-75, 25);
      ctx.lineTo(125, 25);
      ctx.lineTo(125, 215);
      ctx.stroke();

      // Cabeza luminosa
      const gCab = ctx.createRadialGradient(-75, -275, 10, -75, -275, 58);
      gCab.addColorStop(0, 'rgba(186, 230, 253, 0.85)');
      gCab.addColorStop(1, 'rgba(56, 189, 248, 0.2)');
      ctx.fillStyle = gCab;
      ctx.beginPath();
      ctx.arc(-75, -275, 54, 0, Math.PI * 2);
      ctx.fill();

      // Conducto interno doblado (rojo brillante en el codo de 90°)
      ctx.strokeStyle = '#EF4444';
      ctx.lineWidth = 24;
      ctx.shadowColor = 'rgba(239, 68, 68, 0.75)';
      ctx.shadowBlur = 22;
      ctx.beginPath();
      ctx.moveTo(-75, -105);
      ctx.quadraticCurveTo(-75, 18, -22, 42);
      ctx.quadraticCurveTo(-82, 74, -55, 150);
      ctx.stroke();
      ctx.shadowColor = 'transparent';

      // Arco indicador de 90° pulsando en rojo-amarillo
      const pulso = 0.65 + Math.sin(t * 6) * 0.35;
      ctx.strokeStyle = `rgba(253, 224, 71, ${pulso.toFixed(2)})`;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(-75, 25, 92, -Math.PI / 2, 0);
      ctx.stroke();

      ctx.fillStyle = '#FDE047';
      ctx.font = '900 54px Montserrat, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('90°', 32, -45 + pBomba * 6);
      ctx.restore();
    },
  };
}

// ===========================================================================
// ESCENA 10 (Beat 10): La manguera doblada por una banda muscular
// ===========================================================================
export function crearEscenaMangueraCine(capas) {
  const cv = crearCanvasCapa(capas.heroe);
  const ctx = cv.getContext('2d');

  return {
    actualizar(t, pBomba, duracion = 6.2) {
      ctx.clearRect(0, 0, 720, 1280);
      const prog = Math.min(1, t / Math.max(1, duracion));
      dibujarFondoAzulElectrico(ctx, t);

      const apriete = 0.35 + prog * 0.55 + Math.sin(t * 4.5) * 0.08;
      const codoX = 360 - apriete * 115;

      // Manguera orgánica translúcida vertical que se dobla en el centro
      ctx.save();
      ctx.shadowColor = 'rgba(56, 189, 248, 0.45)';
      ctx.shadowBlur = 28;
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 78;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(360, 190);
      ctx.quadraticCurveTo(360, 440, codoX, 610);
      ctx.quadraticCurveTo(360, 780, 360, 1020);
      ctx.stroke();

      // Interior oscuro del conducto
      ctx.shadowColor = 'transparent';
      ctx.strokeStyle = '#0B2338';
      ctx.lineWidth = 48;
      ctx.beginPath();
      ctx.moveTo(360, 190);
      ctx.quadraticCurveTo(360, 440, codoX, 610);
      ctx.quadraticCurveTo(360, 780, 360, 1020);
      ctx.stroke();

      // Partículas de flujo frenándose arriba del estrangulamiento
      for (let i = 0; i < 10; i++) {
        const yFlujo = 220 + ((t * 140 + i * 38) % 340);
        const xFlujo = 360 - Math.max(0, (yFlujo - 400) / 210) * apriete * 95;
        ctx.fillStyle = '#F59E0B';
        ctx.beginPath();
        ctx.arc(xFlujo + Math.sin(i * 3) * 8, yFlujo, 12, 0, Math.PI * 2);
        ctx.fill();
      }

      // Banda muscular roja rodeando y jalando hacia la izquierda
      ctx.strokeStyle = '#EF4444';
      ctx.lineWidth = 28;
      ctx.shadowColor = 'rgba(239, 68, 68, 0.8)';
      ctx.shadowBlur = 24;
      ctx.beginPath();
      ctx.moveTo(60, 565);
      ctx.quadraticCurveTo(codoX + 70, 610, 60, 655);
      ctx.stroke();

      // Flecha de tensión roja a la izquierda
      ctx.fillStyle = '#FCA5A5';
      const arrowX = 110 - pBomba * 22 - Math.sin(t * 6) * 8;
      ctx.beginPath();
      ctx.moveTo(arrowX, 610);
      ctx.lineTo(arrowX + 42, 582);
      ctx.lineTo(arrowX + 42, 638);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    },
  };
}

// ===========================================================================
// ESCENA 11 (Beat 11): Doble esfuerzo — ondas de presión y restos atrapados
// ===========================================================================
export function crearEscenaEsfuerzoCine(capas) {
  const cv = crearCanvasCapa(capas.heroe);
  const ctx = cv.getContext('2d');

  return {
    actualizar(t, pBomba, duracion = 5.5) {
      ctx.clearRect(0, 0, 720, 1280);
      const prog = Math.min(1, t / Math.max(1, duracion));

      // Fondo rojo-vino con halo central luminoso de alto contraste
      const gBg = ctx.createRadialGradient(360, 600, 35, 360, 640, 760);
      gBg.addColorStop(0, '#D49A84');
      gBg.addColorStop(0.32, '#7A333A');
      gBg.addColorStop(0.68, '#2C151D');
      gBg.addColorStop(1, '#120A0E');
      ctx.fillStyle = gBg;
      ctx.fillRect(0, 0, 720, 1280);

      // Ondas concéntricas de presión brillantes pulsando hacia afuera
      for (let k = 0; k < 5; k++) {
        const r = 65 + ((t * 175 + k * 78) % 360);
        const op = Math.max(0, 1 - r / 425);
        ctx.strokeStyle = `rgba(254, 202, 202, ${(op * 0.85).toFixed(2)})`;
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.arc(360, 600, r, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Pliegues tensos en el centro atrapando el residuo con zoom dramático continuo
      const zoom = 0.96 + prog * 0.36 + Math.sin(t * 7) * 0.03;
      ctx.save();
      ctx.translate(360, 600);
      ctx.scale(zoom, zoom);
      ctx.rotate(Math.sin(t * 3.5) * 0.04);
      ctx.translate(-360, -600);
      dibujarPlieguesRadiales(ctx, 360, 600, 265, 0.22 + pBomba * 0.12, t, { intensidadMancha: 0.92 });
      ctx.restore();
    },
  };
}

// ===========================================================================
// ESCENA 12 (Beat 12): El poder de la fibra — capa luminosa resbalando (frames 8-9 original!)
// ===========================================================================
export function crearEscenaFibraCine(capas) {
  const cv = crearCanvasCapa(capas.heroe);
  const ctx = cv.getContext('2d');

  return {
    actualizar(t, pBomba, duracion = 6.63) {
      ctx.clearRect(0, 0, 720, 1280);
      const prog = Math.min(1, t / Math.max(1, duracion));
      dibujarFondoAzulElectrico(ctx, t);

      // Conducto vertical translúcido iluminado (como frame 8-9 del original!)
      const gTubo = ctx.createLinearGradient(230, 0, 490, 0);
      gTubo.addColorStop(0, 'rgba(186, 230, 253, 0.55)');
      gTubo.addColorStop(0.15, 'rgba(56, 189, 248, 0.12)');
      gTubo.addColorStop(0.85, 'rgba(56, 189, 248, 0.12)');
      gTubo.addColorStop(1, 'rgba(186, 230, 253, 0.55)');
      ctx.fillStyle = gTubo;
      ctx.fillRect(235, 0, 250, 880);

      // Salida limpia abajo en perspectiva ovalada
      ctx.save();
      ctx.translate(360, 880);
      ctx.scale(1, 0.36);
      dibujarPlieguesRadiales(ctx, 0, 0, 195, 0.5, t, { intensidadMancha: 0 });
      ctx.restore();

      // Cápsula firme envuelta en halo brillante azul cian deslizando suavemente sin manchar
      const yCapsula = 140 + prog * 680;
      ctx.save();
      ctx.translate(360, yCapsula);

      // Halo lubricante luminoso (capa natural de moco/fibra)
      ctx.shadowColor = '#38BDF8';
      ctx.shadowBlur = 38;
      ctx.strokeStyle = '#7DD3FC';
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.roundRect(-72, -118, 144, 236, 72);
      ctx.stroke();

      // Núcleo firme limpio con brillo especular
      ctx.shadowColor = 'transparent';
      const gNuc = ctx.createLinearGradient(-56, 0, 56, 0);
      gNuc.addColorStop(0, '#A1622C');
      gNuc.addColorStop(0.4, '#7C471D');
      gNuc.addColorStop(1, '#4B280D');
      ctx.fillStyle = gNuc;
      ctx.beginPath();
      ctx.roundRect(-58, -104, 116, 208, 58);
      ctx.fill();

      // Reflejo blanco vertical resbaloso
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath();
      ctx.roundRect(-34, -76, 16, 150, 8);
      ctx.fill();

      // Destellos de frescura acompañando el descenso
      for (let i = 0; i < 6; i++) {
        const dy = -120 - ((t * 120 + i * 35) % 160);
        const dx = Math.sin(i * 2.1 + t * 3) * 84;
        ctx.fillStyle = `rgba(186, 230, 253, ${(0.4 + pBomba * 0.45).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(dx, dy, 5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    },
  };
}

// ===========================================================================
// ESCENA 13 (Beat 13): Chorro de agua neón arrastrando limpio (frame 10 original!)
// ===========================================================================
export function crearEscenaChorroAguaCine(capas) {
  const cv = crearCanvasCapa(capas.heroe);
  const ctx = cv.getContext('2d');

  return {
    actualizar(t, pBomba, duracion = 5.96) {
      ctx.clearRect(0, 0, 720, 1280);
      const prog = Math.min(1, t / Math.max(1, duracion));

      // Fondo orgánico que se va aclarando con brillo acuático
      dibujarFondoPielOrganica(ctx, t);
      ctx.fillStyle = `rgba(186, 230, 253, ${(0.12 + prog * 0.24).toFixed(2)})`;
      ctx.fillRect(0, 0, 720, 1280);

      // Pliegues limpiándose progresivamente de 0.9 a 0.0
      const limpieza = Math.max(0, 0.92 - prog * 1.05);
      dibujarPlieguesRadiales(ctx, 360, 620, 295, 0.36, t, { intensidadMancha: limpieza });

      // Partículas expulsadas hacia afuera por el chorro
      for (let i = 0; i < 36; i++) {
        const ang = (i * Math.PI * 2) / 36 + hash01(i * 9.1) * 0.2;
        const dist = 35 + ((t * 240 + hash01(i * 15.7) * 260) % 310);
        const px = 360 + Math.cos(ang) * dist;
        const py = 620 + Math.sin(ang) * dist;
        const esAgua = i % 2 === 0 || prog > 0.55;
        ctx.fillStyle = esAgua ? 'rgba(186, 230, 253, 0.78)' : `rgba(110, 68, 32, ${(limpieza + 0.15).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(px, py, 4 + (i % 5) * 1.8, 0, Math.PI * 2);
        ctx.fill();
      }

      // Chorro de agua luminoso diagonal entrando desde arriba-izquierda al centro
      ctx.save();
      ctx.shadowColor = '#38BDF8';
      ctx.shadowBlur = 32;
      const gChorro = ctx.createLinearGradient(80, 160, 360, 620);
      gChorro.addColorStop(0, 'rgba(56, 189, 248, 0.92)');
      gChorro.addColorStop(0.7, 'rgba(186, 230, 253, 0.96)');
      gChorro.addColorStop(1, '#FFFFFF');
      ctx.strokeStyle = gChorro;
      ctx.lineWidth = 36 + Math.sin(t * 14) * 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(60, 140);
      ctx.lineTo(352, 612);
      ctx.stroke();

      // Destello blanco-cian en el punto de impacto
      const rGlow = 72 + pBomba * 28 + Math.sin(t * 12) * 10;
      const gImp = ctx.createRadialGradient(356, 616, 6, 356, 616, rGlow);
      gImp.addColorStop(0, '#FFFFFF');
      gImp.addColorStop(0.4, 'rgba(125, 211, 252, 0.85)');
      gImp.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = gImp;
      ctx.beginPath();
      ctx.arc(356, 616, rGlow, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    },
  };
}

// ===========================================================================
// ESCENA 14 (Beat 14): Solución casera — Postura 35° con banquito + agua tibia
// ===========================================================================
export function crearEscenaSolucionCine(capas) {
  const cv = crearCanvasCapa(capas.heroe);
  const ctx = cv.getContext('2d');

  return {
    actualizar(t, pBomba, duracion = 7.0) {
      ctx.clearRect(0, 0, 720, 1280);
      const prog = Math.min(1, t / Math.max(1, duracion));

      // Fondo verde-agua luminoso de alivio
      const gBg = ctx.createRadialGradient(360, 560, 50, 360, 640, 760);
      gBg.addColorStop(0, '#1B5E63');
      gBg.addColorStop(0.6, '#0F3C42');
      gBg.addColorStop(1, '#071E22');
      ctx.fillStyle = gBg;
      ctx.fillRect(0, 0, 720, 1280);

      // Ondas luminosas de agua tibia fluyendo en el fondo (Fase C continua)
      for (let k = 0; k < 4; k++) {
        const rOnda = 80 + ((t * 145 + k * 95) % 380);
        const op = Math.max(0, 1 - rOnda / 460);
        ctx.strokeStyle = `rgba(110, 231, 183, ${(op * 0.42).toFixed(2)})`;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(360, 600, rOnda, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.save();
      ctx.translate(360 - prog * 18, 610 - prog * 18);
      ctx.scale(0.95 + prog * 0.28, 0.95 + prog * 0.28);

      // Silueta ergonómica inclinada a 35° (pies elevados sobre banquito)
      ctx.strokeStyle = 'rgba(167, 243, 208, 0.72)';
      ctx.lineWidth = 42;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(-45, -200);
      ctx.lineTo(-95, 25);
      ctx.lineTo(85, -35);
      ctx.lineTo(135, 130);
      ctx.stroke();

      // Cabeza
      ctx.fillStyle = 'rgba(167, 243, 208, 0.75)';
      ctx.beginPath();
      ctx.arc(-32, -262, 50, 0, Math.PI * 2);
      ctx.fill();

      // Conducto recto y despejado en verde esmeralda luminoso
      ctx.strokeStyle = '#34D399';
      ctx.lineWidth = 24;
      ctx.shadowColor = 'rgba(52, 211, 153, 0.8)';
      ctx.shadowBlur = 22;
      ctx.beginPath();
      ctx.moveTo(-62, -100);
      ctx.lineTo(-82, 155);
      ctx.stroke();
      ctx.shadowColor = 'transparent';

      // Banquito simple iluminado bajo los pies (subiendo desde abajo)
      const banquitoY = 152 + (1 - Math.min(1, prog * 2.2)) * 80;
      const gBanq = ctx.createLinearGradient(75, banquitoY, 210, banquitoY + 90);
      gBanq.addColorStop(0, '#FDE68A');
      gBanq.addColorStop(1, '#D97706');
      ctx.fillStyle = gBanq;
      ctx.beginPath();
      ctx.roundRect(75, banquitoY, 135, 28, 10);
      ctx.fill();
      ctx.fillRect(92, banquitoY + 24, 18, 66);
      ctx.fillRect(175, banquitoY + 24, 18, 66);

      // Etiqueta limpia 35°
      ctx.fillStyle = '#6EE7B7';
      ctx.font = '900 54px Montserrat, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('35°', 38, -110 + pBomba * 6);
      ctx.restore();
    },
  };
}

// ===========================================================================
// ESCENA 15 (Beat 15): Pantalla dividida cinematográfica — Untar vs Lavar
// ===========================================================================
export function crearEscenaSplitCine(capas) {
  const cv = crearCanvasCapa(capas.heroe);
  const ctx = cv.getContext('2d');

  return {
    actualizar(t, pBomba, duracion = 5.4) {
      ctx.clearRect(0, 0, 720, 1280);
      const prog = Math.min(1, t / Math.max(1, duracion));

      // Mitad izquierda: papel seco untando (cálido)
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, 360, 1280);
      ctx.clip();
      dibujarFondoPielOrganica(ctx, t);
      dibujarPlieguesRadiales(ctx, 180, 620, 210, 0.35, t, { intensidadMancha: 0.85 });
      dibujarHojaPapelRealista(ctx, 140 + Math.sin(t * 2.8) * 65, 620, 240, 170, -0.15);
      // X roja luminosa arriba
      ctx.strokeStyle = '#F87171';
      ctx.lineWidth = 14;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(145, 280); ctx.lineTo(215, 350);
      ctx.moveTo(215, 280); ctx.lineTo(145, 350);
      ctx.stroke();
      ctx.restore();

      // Mitad derecha: agua arrastrando limpio (azul luminoso)
      ctx.save();
      ctx.beginPath();
      ctx.rect(360, 0, 360, 1280);
      ctx.clip();
      dibujarFondoAzulElectrico(ctx, t);
      dibujarPlieguesRadiales(ctx, 540, 620, 210, 0.35, t, { intensidadMancha: Math.max(0, 0.5 - prog * 0.6) });
      // Chorro diagonal derecho
      ctx.shadowColor = '#38BDF8';
      ctx.shadowBlur = 24;
      ctx.strokeStyle = '#BAE6FD';
      ctx.lineWidth = 24;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(410, 370);
      ctx.lineTo(540, 620);
      ctx.stroke();
      ctx.shadowColor = 'transparent';
      // Check verde luminoso arriba
      ctx.strokeStyle = '#34D399';
      ctx.lineWidth = 14;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(500, 320); ctx.lineTo(532, 352); ctx.lineTo(585, 285);
      ctx.stroke();
      ctx.restore();

      // Divisor central brillante
      ctx.fillStyle = '#FFFFFF';
      ctx.shadowColor = '#38BDF8';
      ctx.shadowBlur = 18 + pBomba * 14;
      ctx.fillRect(357, 0, 6, 1280);
      ctx.shadowColor = 'transparent';
    },
  };
}

// ===========================================================================
// ESCENA 16 (Beat 16): Cierre sobre azulejos de baño — Rollo intacto + chorro de agua (frame 12!)
// ===========================================================================
export function crearEscenaCierreBanoCine(capas) {
  const cv = crearCanvasCapa(capas.heroe);
  const ctx = cv.getContext('2d');

  return {
    actualizar(t, pBomba, duracion = 7.56) {
      ctx.clearRect(0, 0, 720, 1280);
      const prog = Math.min(1, t / Math.max(1, duracion));
      dibujarAzulejosBano(ctx, t);

      // Rollo de papel limpio e intacto a la izquierda (como frame 12 del original!)
      ctx.save();
      ctx.translate(250, 635 + Math.sin(t * 2.0) * 6);
      ctx.shadowColor = 'rgba(0,0,0,0.42)';
      ctx.shadowBlur = 28;
      ctx.shadowOffsetY = 14;

      // Hoja corta limpia colgando abajo
      dibujarHojaPapelRealista(ctx, 20, 155, 190, 155, 0, { conMancha: false });

      // Cilindro intacto
      const gCil = ctx.createLinearGradient(0, -100, 0, 100);
      gCil.addColorStop(0, '#FFFFFF');
      gCil.addColorStop(0.65, '#ECE8DF');
      gCil.addColorStop(1, '#C9C2B6');
      ctx.fillStyle = gCil;
      ctx.beginPath();
      ctx.roundRect(-130, -96, 260, 192, 42);
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.fillStyle = '#E6E1D7';
      ctx.beginPath();
      ctx.ellipse(-98, 0, 32, 96, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#8F6B46';
      ctx.beginPath();
      ctx.ellipse(-98, 0, 16, 44, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Boquilla / ducha de agua a la derecha con gota cristalina cayendo
      ctx.save();
      ctx.translate(530, 445);
      ctx.shadowColor = 'rgba(0,0,0,0.35)';
      ctx.shadowBlur = 18;
      ctx.fillStyle = '#E2E8F0';
      ctx.beginPath();
      ctx.roundRect(-48, -22, 128, 44, 18);
      ctx.fill();
      ctx.beginPath();
      ctx.roundRect(-48, -10, 40, 56, 14);
      ctx.fill();
      ctx.shadowColor = 'transparent';

      // Gota brillante cayendo y formando ondas abajo
      const cicloGota = (t * 1.45) % 1;
      const yGota = 58 + cicloGota * 220;
      ctx.shadowColor = '#38BDF8';
      ctx.shadowBlur = 22;
      const gGota = ctx.createRadialGradient(-34, yGota - 6, 3, -28, yGota, 32);
      gGota.addColorStop(0, '#FFFFFF');
      gGota.addColorStop(0.5, '#7DD3FC');
      gGota.addColorStop(1, '#0284C7');
      ctx.fillStyle = gGota;
      ctx.beginPath();
      ctx.moveTo(-28, yGota - 34);
      ctx.quadraticCurveTo(-2, yGota + 6, -28, yGota + 28);
      ctx.quadraticCurveTo(-54, yGota + 6, -28, yGota - 34);
      ctx.fill();
      ctx.shadowColor = 'transparent';

      // Halo suave de bienestar alrededor
      const rHalo = 40 + prog * 70 + pBomba * 18;
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.35)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(-28, 290, rHalo, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    },
  };
}
