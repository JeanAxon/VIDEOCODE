// motorKurzgesagt.js — Motor de animación vectorial 2D estilo Kurzgesagt (HiDPI 2x, 100% determinista).
// Cero imágenes estáticas: todo personaje, órgano, célula, ADN y lupa se anima pieza por pieza a 30 fps.

export const PALETA_K = {
  fondoEspacioA: '#132048',
  fondoEspacioB: '#080E24',
  fondoAlertaA: '#2D1036',
  fondoAlertaB: '#0E0718',
  fondoLabA: '#0F2744',
  fondoLabB: '#071326',
  fondoSangreA: '#4A0E2E',
  fondoSangreB: '#180514',
  oro: '#FFD166',
  oroFuerte: '#FF9F1C',
  oroClaro: '#FFF3C4',
  cian: '#00E5FF',
  cianMedio: '#38BDF8',
  cianOscuro: '#0284C7',
  coral: '#FF5E7E',
  coralOscuro: '#E11D48',
  rojoAlerta: '#FF3B5C',
  violeta: '#A855F7',
  violetaClaro: '#D8B4FE',
  menta: '#2DD4BF',
  mentaOscuro: '#0D9488',
  pielCalida: '#F6C2A8',
  pielSombra: '#DE9A7B',
  cabello: '#3B234A',
  cabelloBrillo: '#5B3770',
  blanco: '#F8FAFC',
};

export function lim(v, min = 0, max = 1) {
  return Math.max(min, Math.min(max, v));
}

export function hash01(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

export function suave(t) {
  const x = lim(t, 0, 1);
  return x * x * (3 - 2 * x);
}

export function salidaCubica(t) {
  const x = lim(t, 0, 1);
  return 1 - Math.pow(1 - x, 3);
}

export function entradaSalidaCubica(t) {
  const x = lim(t, 0, 1);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

export function rebotePop(t) {
  const x = lim(t, 0, 1);
  if (x === 0 || x === 1) return x;
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

export function pulsoCardiaco(t, bpm = 76) {
  const ciclo = ((t * bpm) / 60) % 1;
  const lub = Math.exp(-Math.pow((ciclo - 0.14) / 0.055, 2));
  const dub = 0.68 * Math.exp(-Math.pow((ciclo - 0.31) / 0.06, 2));
  return { lub, dub, total: lim(lub + dub, 0, 1.35) };
}

export function bezierCubica(p0, p1, p2, p3, u) {
  const m = 1 - u;
  const m2 = m * m;
  const u2 = u * u;
  return {
    x: m2 * m * p0.x + 3 * m2 * u * p1.x + 3 * m * u2 * p2.x + u2 * u * p3.x,
    y: m2 * m * p0.y + 3 * m2 * u * p1.y + 3 * m * u2 * p2.y + u2 * u * p3.y,
  };
}

function rectRedondeado(g, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  g.beginPath();
  g.moveTo(x + rad, y);
  g.arcTo(x + w, y, x + w, y + h, rad);
  g.arcTo(x + w, y + h, x, y + h, rad);
  g.arcTo(x, y + h, x, y, rad);
  g.arcTo(x, y, x + w, y, rad);
  g.closePath();
}

/**
 * Obtiene o crea el lienzo HiDPI 2x (1440x2560 escalado a 720x1280) del motor Kurzgesagt.
 */
export function obtenerMotorKurzgesagt(ctx) {
  if (ctx?.objetos?.motorKurzgesagt) return ctx.objetos.motorKurzgesagt;

  const app = document.getElementById('app') || document.body;
  let canvas = document.getElementById('capa-kurzgesagt-2d');
  if (canvas) canvas.remove();

  canvas = document.createElement('canvas');
  canvas.id = 'capa-kurzgesagt-2d';
  canvas.width = 1440;
  canvas.height = 2560;
  Object.assign(canvas.style, {
    position: 'absolute',
    inset: '0',
    width: '720px',
    height: '1280px',
    pointerEvents: 'none',
    zIndex: '5025',
    display: 'none',
  });
  app.appendChild(canvas);

  const g = canvas.getContext('2d');

  const api = {
    canvas,
    g,
    iniciarFrame(tema = 'espacio_bio', t = 0, mezclaAlerta = 0) {
      if (ctx?.objetos?.motorCgi25d) ctx.objetos.motorCgi25d.ocultar();
      canvas.style.display = 'block';
      g.setTransform(2, 0, 0, 2, 0, 0);
      g.clearRect(0, 0, 720, 1280);
      dibujarFondoKurzgesagt(g, t, tema, mezclaAlerta);
      return g;
    },
    ocultar() {
      canvas.style.display = 'none';
    },
  };

  if (ctx?.objetos) ctx.objetos.motorKurzgesagt = api;
  return api;
}

/**
 * Fondo estilo Kurzgesagt: degradado radial rico, anillos orbitales suaves, estrellas/bokeh y viñeta sutil.
 */
export function dibujarFondoKurzgesagt(g, t, tema = 'espacio_bio', mezclaAlerta = 0) {
  let cA = PALETA_K.fondoEspacioA;
  let cB = PALETA_K.fondoEspacioB;
  let colorAnillo = 'rgba(56, 189, 248, 0.08)';
  let colorEstrella = 'rgba(224, 242, 254, 0.55)';

  if (tema === 'laboratorio') {
    cA = PALETA_K.fondoLabA;
    cB = PALETA_K.fondoLabB;
    colorAnillo = 'rgba(45, 212, 191, 0.08)';
  } else if (tema === 'alerta_drama') {
    cA = PALETA_K.fondoAlertaA;
    cB = PALETA_K.fondoAlertaB;
    colorAnillo = 'rgba(255, 94, 126, 0.1)';
    colorEstrella = 'rgba(255, 209, 102, 0.48)';
  } else if (tema === 'sangre_micro') {
    cA = PALETA_K.fondoSangreA;
    cB = PALETA_K.fondoSangreB;
    colorAnillo = 'rgba(255, 94, 126, 0.12)';
  }

  const grad = g.createRadialGradient(360, 560, 40, 360, 620, 760);
  grad.addColorStop(0, cA);
  grad.addColorStop(1, cB);
  g.fillStyle = grad;
  g.fillRect(0, 0, 720, 1280);

  if (mezclaAlerta > 0.001) {
    const gAlerta = g.createRadialGradient(360, 580, 30, 360, 620, 720);
    gAlerta.addColorStop(0, `rgba(110, 18, 66, ${(0.72 * mezclaAlerta).toFixed(3)})`);
    gAlerta.addColorStop(1, `rgba(22, 6, 26, ${(0.82 * mezclaAlerta).toFixed(3)})`);
    g.fillStyle = gAlerta;
    g.fillRect(0, 0, 720, 1280);
  }

  // Anillos orbitales geométricos típicos de infografías Kurzgesagt
  g.save();
  g.translate(360, 610);
  const radios = [175, 285, 405, 530];
  for (let i = 0; i < radios.length; i++) {
    g.beginPath();
    g.strokeStyle = colorAnillo;
    g.lineWidth = i % 2 === 0 ? 1.6 : 1.1;
    if (i % 2 === 1) {
      g.setLineDash([8, 12]);
      g.lineDashOffset = -t * (14 + i * 5);
    } else {
      g.setLineDash([]);
    }
    g.arc(0, 0, radios[i], 0, Math.PI * 2);
    g.stroke();
  }
  g.setLineDash([]);
  g.restore();

  // Retícula científica muy sutil en tema laboratorio
  if (tema === 'laboratorio') {
    g.save();
    g.strokeStyle = 'rgba(56, 189, 248, 0.05)';
    g.lineWidth = 1;
    for (let x = 40; x < 720; x += 64) {
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x, 1280);
      g.stroke();
    }
    for (let y = 40; y < 1280; y += 64) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(720, y);
      g.stroke();
    }
    g.restore();
  }

  // Micro-estrellas y motas de polvo luminoso con deriva suave
  g.save();
  for (let i = 0; i < 42; i++) {
    const sx = hash01(i * 11.3 + 1.7) * 720;
    const sy = ((hash01(i * 23.7 + 4.1) * 1280 - t * (10 + hash01(i * 3.1) * 18)) % 1280 + 1280) % 1280;
    const r = 1.2 + hash01(i * 5.9) * 2.6;
    const parpadeo = 0.45 + 0.55 * Math.sin(t * (1.8 + hash01(i * 7.3) * 2.5) + i);
    g.globalAlpha = parpadeo * 0.65;
    g.fillStyle = i % 5 === 0 ? PALETA_K.oro : colorEstrella;
    g.beginPath();
    g.arc(sx, sy, r, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}

/**
 * Personaje humano estilizado Kurzgesagt (cabeza redonda limpia, cabello, torso redondeado,
 * ventana anatómica opcional y expresión).
 */
export function dibujarPersonajeKurzgesagt(g, opts = {}) {
  const {
    x = 360,
    y = 660,
    escala = 1,
    t = 0,
    tipo = 'adulta', // 'adulta' | 'nino' | 'silueta_bio' | 'mama_luz'
    colorRopa = '#0EA5E9',
    colorRopaSombra = '#0369A1',
    colorCabello = PALETA_K.cabello,
    expresion = 'serena', // 'serena' | 'preocupada' | 'sorpresa' | 'calida'
    opacidad = 1,
    ventanaTorso = false,
  } = opts;

  const resp = Math.sin(t * 2.4) * 2.5;
  g.save();
  g.globalAlpha = lim(opacidad, 0, 1);
  g.translate(x, y + resp);
  g.scale(escala, escala);

  if (tipo === 'silueta_bio' || tipo === 'mama_luz') {
    const esLuz = tipo === 'mama_luz';
    const cTop = esLuz ? 'rgba(255, 224, 102, 0.36)' : 'rgba(56, 189, 248, 0.24)';
    const cBot = esLuz ? 'rgba(255, 159, 28, 0.12)' : 'rgba(14, 165, 233, 0.08)';
    const borde = esLuz ? '#FFD166' : '#38BDF8';

    // Aura externa suave
    const aura = g.createRadialGradient(0, -10, 20, 0, -10, 220);
    aura.addColorStop(0, esLuz ? 'rgba(255, 209, 102, 0.25)' : 'rgba(0, 229, 255, 0.18)');
    aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
    g.fillStyle = aura;
    g.beginPath();
    g.arc(0, -10, 220, 0, Math.PI * 2);
    g.fill();

    // Silueta humana limpia con hombros, brazos y cintura (adiós forma de botella)
    const gTorso = g.createLinearGradient(0, -190, 0, 210);
    gTorso.addColorStop(0, cTop);
    gTorso.addColorStop(1, cBot);
    g.fillStyle = gTorso;
    g.strokeStyle = borde;
    g.lineWidth = 3;

    if (esLuz) {
      // Cabello largo y suave detrás de la cabeza para que se lea instantáneamente como "Mamá"
      g.fillStyle = 'rgba(255, 209, 102, 0.28)';
      g.beginPath();
      g.moveTo(-46, -182);
      g.bezierCurveTo(-56, -138, -68, -96, -54, -64);
      g.lineTo(54, -64);
      g.bezierCurveTo(68, -96, 56, -138, 46, -182);
      g.arc(0, -178, 48, 0, Math.PI, true);
      g.closePath();
      g.fill();
    }

    g.fillStyle = gTorso;
    g.beginPath();
    g.moveTo(0, -218);
    g.bezierCurveTo(30, -218, 42, -194, 40, -168);
    g.bezierCurveTo(38, -144, 28, -130, 18, -124);
    g.bezierCurveTo(18, -110, 26, -100, 46, -92);
    g.bezierCurveTo(84, -82, 110, -64, 118, -22);
    g.bezierCurveTo(126, 28, 128, 86, 126, 138);
    g.lineTo(94, 138);
    g.bezierCurveTo(90, 88, 86, 36, 76, -4);
    g.bezierCurveTo(72, 42, 62, 92, 64, 148);
    g.lineTo(-64, 148);
    g.bezierCurveTo(-62, 92, -72, 42, -76, -4);
    g.bezierCurveTo(-86, 36, -90, 88, -94, 138);
    g.lineTo(-126, 138);
    g.bezierCurveTo(-128, 86, -126, 28, -118, -22);
    g.bezierCurveTo(-110, -64, -84, -82, -46, -92);
    g.bezierCurveTo(-26, -100, -18, -110, -18, -124);
    g.bezierCurveTo(-28, -130, -38, -144, -40, -168);
    g.bezierCurveTo(-42, -194, -30, -218, 0, -218);
    g.closePath();
    g.fill();
    g.stroke();

    // Brillo especular superior de cabeza
    g.strokeStyle = 'rgba(255,255,255,0.45)';
    g.lineWidth = 3.5;
    g.lineCap = 'round';
    g.beginPath();
    g.arc(0, -172, 32, -Math.PI * 0.78, -Math.PI * 0.36);
    g.stroke();

    g.restore();
    return;
  }

  // Personaje ilustrado completo (Lydia o niño estilo Kurzgesagt con hombros, brazos y cuello limpio)
  const factorNino = tipo === 'nino' ? 0.72 : 1;
  g.scale(factorNino, factorNino);

  // Cabello trasero (solo adulta)
  if (tipo === 'adulta') {
    g.fillStyle = colorCabello;
    g.beginPath();
    g.ellipse(0, -138, 66, 74, 0, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.ellipse(-50, -92, 24, 52, 0.16, 0, Math.PI * 2);
    g.ellipse(50, -92, 24, 52, -0.16, 0, Math.PI * 2);
    g.fill();
  }

  // Torso y brazos bien definidos estilo Kurzgesagt
  const gRopa = g.createLinearGradient(-110, -86, 110, 152);
  gRopa.addColorStop(0, colorRopa);
  gRopa.addColorStop(1, colorRopaSombra);
  g.fillStyle = gRopa;
  g.beginPath();
  g.moveTo(-26, -88);
  g.bezierCurveTo(-78, -82, -112, -56, -122, 6);
  g.bezierCurveTo(-128, 48, -128, 98, -124, 146);
  g.lineTo(-86, 146);
  g.bezierCurveTo(-84, 102, -82, 54, -74, 12);
  g.lineTo(-72, 152);
  g.lineTo(72, 152);
  g.lineTo(74, 12);
  g.bezierCurveTo(82, 54, 84, 102, 86, 146);
  g.lineTo(124, 146);
  g.bezierCurveTo(128, 98, 128, 48, 122, 6);
  g.bezierCurveTo(112, -56, 78, -82, 26, -88);
  g.closePath();
  g.fill();

  // Líneas suaves de separación de brazos (profundidad Kurzgesagt)
  g.strokeStyle = 'rgba(15, 23, 42, 0.22)';
  g.lineWidth = 3;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(-74, 10);
  g.lineTo(-78, -22);
  g.moveTo(74, 10);
  g.lineTo(78, -22);
  g.stroke();

  // Cuello de prenda limpio
  g.fillStyle = 'rgba(255, 255, 255, 0.22)';
  g.beginPath();
  g.arc(0, -86, 26, 0, Math.PI);
  g.fill();

  // Cuello
  g.fillStyle = PALETA_K.pielSombra;
  rectRedondeado(g, -20, -112, 40, 38, 14);
  g.fill();

  // Cabeza redonda limpia
  const gPiel = g.createRadialGradient(-18, -168, 8, 0, -150, 68);
  gPiel.addColorStop(0, '#FDE0CE');
  gPiel.addColorStop(0.65, PALETA_K.pielCalida);
  gPiel.addColorStop(1, PALETA_K.pielSombra);
  g.fillStyle = gPiel;
  g.beginPath();
  g.arc(0, -152, 56, 0, Math.PI * 2);
  g.fill();

  // Flequillo / cabello frontal
  g.fillStyle = colorCabello;
  if (tipo === 'adulta') {
    g.beginPath();
    g.arc(0, -160, 58, Math.PI * 1.05, Math.PI * 1.95);
    g.quadraticCurveTo(22, -162, -4, -182);
    g.quadraticCurveTo(-30, -164, -56, -152);
    g.closePath();
    g.fill();
  } else {
    g.beginPath();
    g.arc(0, -162, 56, Math.PI * 1.08, Math.PI * 1.92);
    g.quadraticCurveTo(10, -172, -24, -186);
    g.quadraticCurveTo(-42, -168, -54, -156);
    g.closePath();
    g.fill();
  }

  // Ojos minimalistas expresivos Kurzgesagt
  const yOjo = -148;
  g.fillStyle = '#1E1B4B';
  const rOjo = expresion === 'sorpresa' ? 6.2 : 5.2;
  g.beginPath();
  g.arc(-20, yOjo, rOjo, 0, Math.PI * 2);
  g.arc(20, yOjo, rOjo, 0, Math.PI * 2);
  g.fill();
  // Brillo en ojos
  g.fillStyle = '#FFFFFF';
  g.beginPath();
  g.arc(-21.8, yOjo - 1.8, 1.8, 0, Math.PI * 2);
  g.arc(18.2, yOjo - 1.8, 1.8, 0, Math.PI * 2);
  g.fill();

  // Rubor suave
  g.fillStyle = 'rgba(255, 94, 126, 0.25)';
  g.beginPath();
  g.ellipse(-32, -135, 9, 5, 0, 0, Math.PI * 2);
  g.ellipse(32, -135, 9, 5, 0, 0, Math.PI * 2);
  g.fill();

  // Cejas + boca según expresión
  g.strokeStyle = '#3B234A';
  g.lineWidth = 3;
  g.lineCap = 'round';
  if (expresion === 'preocupada') {
    g.beginPath();
    g.moveTo(-28, -160);
    g.lineTo(-12, -165);
    g.moveTo(28, -160);
    g.lineTo(12, -165);
    g.stroke();
    g.beginPath();
    g.arc(0, -124, 10, Math.PI * 1.15, Math.PI * 1.85);
    g.stroke();
  } else if (expresion === 'sorpresa') {
    g.beginPath();
    g.arc(0, -128, 6.5, 0, Math.PI * 2);
    g.fillStyle = '#7F1D1D';
    g.fill();
  } else {
    g.beginPath();
    g.arc(0, -134, 11, Math.PI * 0.18, Math.PI * 0.82);
    g.stroke();
  }

  g.restore();
}

/**
 * Corazón anatómico estilizado estilo Kurzgesagt con arco aórtico, vena cava,
 * contracción real lub-dub y reflejo especular suave.
 */
export function dibujarCorazonKurzgesagt(g, cx, cy, escala = 1, t = 0, opts = {}) {
  const { bpm = 76, brilloDorado = 0.5, opacidad = 1 } = opts;
  const p = pulsoCardiaco(t, bpm);
  const sAuricula = 1 + p.lub * 0.055;
  const sVentriculo = 1 + p.dub * 0.08 + p.lub * 0.03;

  g.save();
  g.globalAlpha = lim(opacidad, 0, 1);
  g.translate(cx, cy);
  g.scale(escala, escala);

  // Halo cardíaco pulsante
  const halo = g.createRadialGradient(0, 6, 12, 0, 6, 130 + p.total * 28);
  halo.addColorStop(0, `rgba(255, 94, 126, ${(0.38 + p.total * 0.25).toFixed(3)})`);
  halo.addColorStop(0.55, `rgba(255, 209, 102, ${(0.18 * brilloDorado + p.total * 0.14).toFixed(3)})`);
  halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
  g.fillStyle = halo;
  g.beginPath();
  g.arc(0, 6, 145, 0, Math.PI * 2);
  g.fill();

  // Vena cava superior (azul-violeta limpio a la izquierda)
  g.save();
  g.scale(sAuricula, sAuricula);
  g.fillStyle = '#3B82F6';
  rectRedondeado(g, -54, -92, 26, 62, 11);
  g.fill();
  g.fillStyle = '#1D4ED8';
  rectRedondeado(g, -40, -92, 12, 62, 6);
  g.fill();

  // Arco aórtico (rojo coral brillante con 3 ramitas superiores)
  g.strokeStyle = '#FB7185';
  g.lineWidth = 22;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(-8, -32);
  g.bezierCurveTo(-12, -98, 52, -98, 46, -24);
  g.stroke();

  // Tres ramas arteriales superiores del arco aórtico
  g.lineWidth = 10;
  g.beginPath();
  g.moveTo(0, -78);
  g.lineTo(-4, -106);
  g.moveTo(18, -82);
  g.lineTo(20, -110);
  g.moveTo(34, -74);
  g.lineTo(42, -100);
  g.stroke();

  // Arteria pulmonar (violeta-azul saliendo hacia la derecha)
  g.strokeStyle = '#8B5CF6';
  g.lineWidth = 18;
  g.beginPath();
  g.moveTo(8, -28);
  g.quadraticCurveTo(38, -46, 64, -40);
  g.stroke();
  g.restore();

  // Cuerpo ventricular principal (silueta anatómica asimétrica limpia)
  g.save();
  g.scale(sVentriculo, sVentriculo);
  const gCor = g.createRadialGradient(-24, -18, 12, 6, 12, 96);
  gCor.addColorStop(0, '#FF7A95');
  gCor.addColorStop(0.55, '#F43F5E');
  gCor.addColorStop(1, '#9F1239');
  g.fillStyle = gCor;

  g.beginPath();
  g.moveTo(-12, -46);
  g.bezierCurveTo(-68, -44, -84, 16, -42, 64);
  g.bezierCurveTo(-18, 92, 16, 102, 28, 92);
  g.bezierCurveTo(68, 60, 82, -2, 50, -36);
  g.bezierCurveTo(34, -52, 8, -48, -12, -46);
  g.closePath();
  g.fill();

  // Media luna de sombra interna cel-shading
  g.fillStyle = 'rgba(136, 19, 55, 0.35)';
  g.beginPath();
  g.moveTo(46, -34);
  g.bezierCurveTo(76, 0, 64, 58, 28, 92);
  g.bezierCurveTo(16, 102, 2, 98, -6, 90);
  g.bezierCurveTo(32, 66, 52, 14, 34, -36);
  g.closePath();
  g.fill();

  // Arterias coronarias sutiles sobre el corazón
  g.strokeStyle = 'rgba(255, 228, 230, 0.45)';
  g.lineWidth = 2.6;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(-4, -34);
  g.bezierCurveTo(-12, 2, 4, 32, 18, 68);
  g.moveTo(-5, 8);
  g.bezierCurveTo(-24, 18, -36, 32, -42, 46);
  g.moveTo(6, 26);
  g.bezierCurveTo(24, 34, 38, 42, 46, 52);
  g.stroke();

  // Brillo especular tipo píldora Kurzgesagt
  g.strokeStyle = 'rgba(255, 255, 255, 0.55)';
  g.lineWidth = 7;
  g.beginPath();
  g.arc(-32, -8, 24, Math.PI * 1.05, Math.PI * 1.48);
  g.stroke();

  // Núcleo luminoso dorado interior (células maternas viviendo dentro)
  if (brilloDorado > 0.01) {
    const gOro = g.createRadialGradient(4, 14, 4, 4, 14, 44);
    gOro.addColorStop(0, `rgba(255, 243, 196, ${(0.85 * brilloDorado).toFixed(3)})`);
    gOro.addColorStop(0.5, `rgba(255, 209, 102, ${(0.45 * brilloDorado).toFixed(3)})`);
    gOro.addColorStop(1, 'rgba(255, 159, 28, 0)');
    g.fillStyle = gOro;
    g.beginPath();
    g.arc(4, 14, 44, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();

  g.restore();
}

/**
 * Célula estilizada Kurzgesagt con membrana orgánica ondulante, núcleo, nucleolo y organelos.
 */
export function dibujarCelulaKurzgesagt(g, x, y, radio, t, opts = {}) {
  const { tipo = 'materna', fase = 0, opacidad = 1 } = opts;

  let cHalo = 'rgba(255, 209, 102, 0.35)';
  let cMemA = '#FFF3C4';
  let cMemB = '#FF9F1C';
  let cBorde = '#FFE066';
  let cNuc = '#B45309';

  if (tipo === 'propia') {
    cHalo = 'rgba(0, 229, 255, 0.28)';
    cMemA = '#BAE6FD';
    cMemB = '#0284C7';
    cBorde = '#38BDF8';
    cNuc = '#0C4A6E';
  } else if (tipo === 'eritrocito') {
    cHalo = 'rgba(251, 113, 133, 0.22)';
    cMemA = '#FDA4AF';
    cMemB = '#E11D48';
    cBorde = '#FB7185';
    cNuc = '#881337';
  } else if (tipo === 'gemela') {
    cHalo = 'rgba(168, 85, 247, 0.34)';
    cMemA = '#F3E8FF';
    cMemB = '#9333EA';
    cBorde = '#D8B4FE';
    cNuc = '#581C87';
  }

  g.save();
  g.globalAlpha = lim(opacidad, 0, 1);
  g.translate(x, y);

  // Halo suave
  if (radio >= 6) {
    const halo = g.createRadialGradient(0, 0, radio * 0.4, 0, 0, radio * 2.05);
    halo.addColorStop(0, cHalo);
    halo.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = halo;
    g.beginPath();
    g.arc(0, 0, radio * 2.05, 0, Math.PI * 2);
    g.fill();
  }

  // Membrana ligeramente orgánica (ondulación suave determinista)
  const gMem = g.createRadialGradient(-radio * 0.3, -radio * 0.3, radio * 0.1, 0, 0, radio);
  gMem.addColorStop(0, cMemA);
  gMem.addColorStop(1, cMemB);
  g.fillStyle = gMem;
  g.strokeStyle = cBorde;
  g.lineWidth = Math.max(1.2, radio * 0.14);

  g.beginPath();
  const pasos = 18;
  for (let i = 0; i <= pasos; i++) {
    const ang = (i / pasos) * Math.PI * 2;
    const onda = 1 + 0.06 * Math.sin(ang * 4 + t * 3.2 + fase) + 0.04 * Math.cos(ang * 3 - t * 2.1 + fase);
    const px = Math.cos(ang) * radio * onda;
    const py = Math.sin(ang) * radio * onda;
    if (i === 0) g.moveTo(px, py);
    else g.lineTo(px, py);
  }
  g.closePath();
  g.fill();
  g.stroke();

  // Núcleo + brillo especular (cuando el radio permite detalle limpio)
  if (radio >= 5) {
    const nx = Math.cos(t * 1.4 + fase) * radio * 0.12;
    const ny = Math.sin(t * 1.1 + fase) * radio * 0.12;
    g.fillStyle = cNuc;
    g.beginPath();
    g.arc(nx, ny, radio * 0.38, 0, Math.PI * 2);
    g.fill();

    g.fillStyle = 'rgba(255, 255, 255, 0.72)';
    g.beginPath();
    g.arc(-radio * 0.32, -radio * 0.32, radio * 0.18, 0, Math.PI * 2);
    g.fill();
  }

  g.restore();
}

/**
 * Doble hélice de ADN proyectada en 3D con rotación continua, pares de bases y modo escáner.
 */
export function dibujarHeliceADN(g, cx, cy, ancho, alto, t, opts = {}) {
  const {
    colorA = PALETA_K.cian,
    colorB = PALETA_K.oro,
    pares = 13,
    velocidad = 2.6,
    opacidad = 1,
    progresoEscaner = -1, // 0..1 dibuja haz de comparación
    errorEnBases = false,
  } = opts;

  g.save();
  g.globalAlpha = lim(opacidad, 0, 1);
  g.translate(cx, cy);

  const mitadH = alto / 2;
  const puntosA = [];
  const puntosB = [];

  for (let i = 0; i < pares; i++) {
    const u = i / (pares - 1);
    const y = -mitadH + u * alto;
    const ang = u * Math.PI * 3.1 + t * velocidad;
    const xA = Math.sin(ang) * (ancho * 0.5);
    const zA = Math.cos(ang);
    const xB = -xA;
    const zB = -zA;
    puntosA.push({ x: xA, y, z: zA, u });
    puntosB.push({ x: xB, y, z: zB, u });
  }

  // Peldaños (pares de bases)
  for (let i = 0; i < pares; i++) {
    const a = puntosA[i];
    const b = puntosB[i];
    const esError = errorEnBases && progresoEscaner >= 0 && a.u <= progresoEscaner;
    const alphaBase = 0.45 + 0.45 * Math.abs(a.z);

    g.strokeStyle = esError
      ? `rgba(255, 59, 92, ${alphaBase.toFixed(3)})`
      : `rgba(248, 250, 252, ${(alphaBase * 0.72).toFixed(3)})`;
    g.lineWidth = esError ? 4.2 : 3.2;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(a.x, a.y);
    g.lineTo(b.x, b.y);
    g.stroke();

    // Punto central de chispa si no coincide
    if (esError) {
      g.fillStyle = PALETA_K.rojoAlerta;
      g.beginPath();
      g.arc(0, a.y, 4.5, 0, Math.PI * 2);
      g.fill();
    }
  }

  // Cintas laterales suaves
  const dibujarCinta = (pts, color) => {
    g.strokeStyle = color;
    g.lineWidth = 6.5;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.beginPath();
    for (let i = 0; i < pts.length; i++) {
      if (i === 0) g.moveTo(pts[i].x, pts[i].y);
      else g.lineTo(pts[i].x, pts[i].y);
    }
    g.stroke();

    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      const rad = 5.5 + (p.z + 1) * 2.2;
      g.fillStyle = color;
      g.beginPath();
      g.arc(p.x, p.y, rad, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = 'rgba(255,255,255,0.7)';
      g.beginPath();
      g.arc(p.x - rad * 0.28, p.y - rad * 0.28, rad * 0.3, 0, Math.PI * 2);
      g.fill();
    }
  };

  dibujarCinta(puntosA, colorA);
  dibujarCinta(puntosB, colorB);

  // Haz láser escáner vertical opcional
  if (progresoEscaner >= 0 && progresoEscaner <= 1) {
    const yScan = -mitadH + progresoEscaner * alto;
    const gLaser = g.createLinearGradient(-ancho * 0.8, yScan, ancho * 0.8, yScan);
    gLaser.addColorStop(0, 'rgba(255, 59, 92, 0)');
    gLaser.addColorStop(0.5, errorEnBases ? 'rgba(255, 59, 92, 0.95)' : 'rgba(0, 229, 255, 0.95)');
    gLaser.addColorStop(1, 'rgba(255, 59, 92, 0)');
    g.strokeStyle = gLaser;
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(-ancho * 0.85, yScan);
    g.lineTo(ancho * 0.85, yScan);
    g.stroke();
  }

  g.restore();
}

/**
 * Tubo de ensayo de laboratorio estilo Kurzgesagt con líquido burbujeante.
 */
export function dibujarTuboEnsayo(g, cx, cy, escala, t, opts = {}) {
  const { colorLiquido = PALETA_K.cian, etiqueta = 'ADN', nivel = 0.62, opacidad = 1 } = opts;
  g.save();
  g.globalAlpha = lim(opacidad, 0, 1);
  g.translate(cx, cy);
  g.scale(escala, escala);

  // Cuerpo de vidrio translúcido
  g.fillStyle = 'rgba(226, 232, 240, 0.14)';
  g.strokeStyle = 'rgba(226, 232, 240, 0.65)';
  g.lineWidth = 3;
  rectRedondeado(g, -26, -72, 52, 144, 26);
  g.fill();
  g.stroke();

  // Líquido animado dentro del tubo
  g.save();
  rectRedondeado(g, -22, -68, 44, 136, 22);
  g.clip();
  const yNivel = 68 - nivel * 124;
  g.fillStyle = colorLiquido;
  g.beginPath();
  g.moveTo(-26, 74);
  g.lineTo(-26, yNivel);
  g.quadraticCurveTo(0, yNivel + Math.sin(t * 5) * 6, 26, yNivel);
  g.lineTo(26, 74);
  g.closePath();
  g.fill();

  // Burbujas subiendo
  g.fillStyle = 'rgba(255, 255, 255, 0.55)';
  for (let i = 0; i < 4; i++) {
    const bx = -12 + i * 8 + Math.sin(t * 3 + i) * 3;
    const by = 62 - (((t * 38 + i * 29) % 85));
    if (by > yNivel + 4) {
      g.beginPath();
      g.arc(bx, by, 2.5 + (i % 2) * 1.4, 0, Math.PI * 2);
      g.fill();
    }
  }
  g.restore();

  // Borde superior + reflejo vidrio
  g.fillStyle = '#CBD5E1';
  rectRedondeado(g, -32, -80, 64, 12, 6);
  g.fill();
  g.strokeStyle = 'rgba(255, 255, 255, 0.5)';
  g.lineWidth = 4;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(-14, -52);
  g.lineTo(-14, 34);
  g.stroke();

  // Etiqueta limpia
  g.fillStyle = 'rgba(15, 23, 42, 0.82)';
  rectRedondeado(g, -42, 82, 84, 28, 10);
  g.fill();
  g.fillStyle = '#F8FAFC';
  g.font = '800 13px "Segoe UI", system-ui, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(etiqueta, 0, 96);

  g.restore();
}

/**
 * Sello forense animado con impacto físico (rebote) y borde limpio.
 */
export function dibujarSelloAlerta(g, cx, cy, texto, subtexto, pEntrada, rotDeg = -10) {
  if (pEntrada <= 0.001) return;
  const esc = 1.9 - 0.9 * rebotePop(pEntrada);
  g.save();
  g.globalAlpha = lim(pEntrada * 2.2, 0, 1);
  g.translate(cx, cy);
  g.rotate((rotDeg * Math.PI) / 180);
  g.scale(esc, esc);

  g.fillStyle = 'rgba(127, 29, 29, 0.88)';
  g.strokeStyle = '#FF3B5C';
  g.lineWidth = 6;
  rectRedondeado(g, -172, -52, 344, 104, 18);
  g.fill();
  g.stroke();

  g.strokeStyle = 'rgba(255, 205, 210, 0.45)';
  g.lineWidth = 2;
  rectRedondeado(g, -160, -42, 320, 84, 12);
  g.stroke();

  g.fillStyle = '#FFFFFF';
  g.font = '900 32px "Segoe UI", system-ui, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(texto, 0, subtexto ? -12 : 0);

  if (subtexto) {
    g.fillStyle = '#FFD166';
    g.font = '800 16px "Segoe UI", system-ui, sans-serif';
    g.fillText(subtexto, 0, 24);
  }
  g.restore();
}

/**
 * Útero y ovarios vectoriales estilo Kurzgesagt con trompas de Falopio ondulantes y folículos luminosos.
 */
export function dibujarUteroOvariosKurzgesagt(g, cx, cy, escala, t, opts = {}) {
  const { opacidad = 1, resaltarOvarioDer = 0 } = opts;
  const ondaTrompa = Math.sin(t * 2.4) * 5;

  g.save();
  g.globalAlpha = lim(opacidad, 0, 1);
  g.translate(cx, cy);
  g.scale(escala, escala);

  // Halo suave detrás del órgano
  const halo = g.createRadialGradient(0, 0, 16, 0, 0, 180);
  halo.addColorStop(0, 'rgba(244, 63, 94, 0.25)');
  halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
  g.fillStyle = halo;
  g.beginPath();
  g.arc(0, 0, 180, 0, Math.PI * 2);
  g.fill();

  // Trompas de Falopio (izquierda y derecha)
  g.strokeStyle = '#FB7185';
  g.lineWidth = 14;
  g.lineCap = 'round';
  // Izquierda
  g.beginPath();
  g.moveTo(-42, -34);
  g.bezierCurveTo(-96, -56 + ondaTrompa, -142, -36 - ondaTrompa, -144, 6);
  g.stroke();
  // Derecha
  g.beginPath();
  g.moveTo(42, -34);
  g.bezierCurveTo(96, -56 - ondaTrompa, 142, -36 + ondaTrompa, 144, 6);
  g.stroke();

  // Fimbrias suaves en ambos extremos
  g.lineWidth = 5;
  for (const dir of [-1, 1]) {
    for (let k = -1; k <= 1; k++) {
      g.beginPath();
      g.moveTo(dir * 144, 6);
      g.lineTo(dir * (148 + k * 7), 20 + Math.sin(t * 3 + k) * 3);
      g.stroke();
    }
  }

  // Cuerpo del útero (forma de pera limpia con degradado)
  const gUtero = g.createRadialGradient(-18, -22, 10, 0, 10, 88);
  gUtero.addColorStop(0, '#FDA4AF');
  gUtero.addColorStop(0.55, '#F43F5E');
  gUtero.addColorStop(1, '#9F1239');
  g.fillStyle = gUtero;
  g.beginPath();
  g.moveTo(0, -64);
  g.bezierCurveTo(58, -64, 66, -12, 34, 34);
  g.bezierCurveTo(22, 54, 18, 76, 16, 94);
  g.lineTo(-16, 94);
  g.bezierCurveTo(-18, 76, -22, 54, -34, 34);
  g.bezierCurveTo(-66, -12, -58, -64, 0, -64);
  g.closePath();
  g.fill();

  // Cavidad endometrial interior suave
  g.fillStyle = 'rgba(255, 228, 230, 0.34)';
  g.beginPath();
  g.moveTo(0, -34);
  g.bezierCurveTo(28, -32, 26, 8, 6, 36);
  g.lineTo(-6, 36);
  g.bezierCurveTo(-26, 8, -28, -32, 0, -34);
  g.closePath();
  g.fill();

  // Ovario izquierdo (ADN propio cian)
  const dibujarOvario = (ox, oy, colorPrincipal, resaltar) => {
    if (resaltar > 0.05) {
      const gRes = g.createRadialGradient(ox, oy, 8, ox, oy, 62 + Math.sin(t * 5) * 6);
      gRes.addColorStop(0, `rgba(255, 209, 102, ${(0.55 * resaltar).toFixed(3)})`);
      gRes.addColorStop(1, 'rgba(255, 209, 102, 0)');
      g.fillStyle = gRes;
      g.beginPath();
      g.arc(ox, oy, 68, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = colorPrincipal;
    g.strokeStyle = resaltar > 0.2 ? '#FFD166' : 'rgba(255,255,255,0.55)';
    g.lineWidth = resaltar > 0.2 ? 3.5 : 2;
    g.beginPath();
    g.ellipse(ox, oy, 30, 21, ox < 0 ? 0.22 : -0.22, 0, Math.PI * 2);
    g.fill();
    g.stroke();

    // Folículos luminosos internos
    for (let f = 0; f < 4; f++) {
      const fx = ox + (f - 1.5) * 11;
      const fy = oy + Math.sin(f * 2.1 + t * 2) * 5;
      g.fillStyle = resaltar > 0.2 ? '#FFF3C4' : 'rgba(224, 242, 254, 0.8)';
      g.beginPath();
      g.arc(fx, fy, 4.2, 0, Math.PI * 2);
      g.fill();
    }
  };

  dibujarOvario(-122, 32, '#38BDF8', 0);
  dibujarOvario(122, 32, resaltarOvarioDer > 0.2 ? '#FF9F1C' : '#F472B6', resaltarOvarioDer);

  g.restore();
}

/**
 * Lupa vectorial Kurzgesagt con lente recortado (clip) donde se dibuja el contenido ampliado.
 */
export function dibujarLupaKurzgesagt(g, cx, cy, radio, t, dibujarInterior, opts = {}) {
  const { opacidad = 1, anguloMango = 0.72 } = opts;
  g.save();
  g.globalAlpha = lim(opacidad, 0, 1);

  // Mango metálico limpio
  g.save();
  g.translate(cx, cy);
  g.rotate(anguloMango);
  g.fillStyle = '#334155';
  g.strokeStyle = '#94A3B8';
  g.lineWidth = 3;
  rectRedondeado(g, radio - 4, -13, 98, 26, 13);
  g.fill();
  g.stroke();
  g.fillStyle = '#FFD166';
  rectRedondeado(g, radio + 10, -10, 14, 20, 4);
  g.fill();
  g.restore();

  // Fondo interior del lente con recorte circular
  g.save();
  g.beginPath();
  g.arc(cx, cy, radio, 0, Math.PI * 2);
  g.closePath();
  g.fillStyle = '#0B132B';
  g.fill();
  g.clip();

  if (typeof dibujarInterior === 'function') {
    dibujarInterior(g, cx, cy, radio);
  }

  // Reflejo diagonal de cristal
  g.fillStyle = 'rgba(255, 255, 255, 0.11)';
  g.beginPath();
  g.ellipse(cx - radio * 0.34, cy - radio * 0.34, radio * 0.55, radio * 0.22, -0.7, 0, Math.PI * 2);
  g.fill();
  g.restore();

  // Aro biselado de la lupa
  g.strokeStyle = '#E2E8F0';
  g.lineWidth = 10;
  g.beginPath();
  g.arc(cx, cy, radio, 0, Math.PI * 2);
  g.stroke();

  g.strokeStyle = '#FFD166';
  g.lineWidth = 3;
  g.beginPath();
  g.arc(cx, cy, radio + 6, t * 0.8, t * 0.8 + Math.PI * 1.25);
  g.stroke();

  g.restore();
}

/**
 * Icono vectorial limpio de alerta (triángulo con signo !) sin usar emojis Unicode.
 */
export function dibujarIconoAlerta(g, cx, cy, radio, color = PALETA_K.rojoAlerta) {
  g.save();
  g.translate(cx, cy);
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(0, -radio);
  g.lineTo(radio * 0.94, radio * 0.78);
  g.lineTo(-radio * 0.94, radio * 0.78);
  g.closePath();
  g.fill();
  g.fillStyle = '#FFFFFF';
  rectRedondeado(g, -radio * 0.11, -radio * 0.36, radio * 0.22, radio * 0.62, radio * 0.1);
  g.fill();
  g.beginPath();
  g.arc(0, radio * 0.48, radio * 0.13, 0, Math.PI * 2);
  g.fill();
  g.restore();
}
