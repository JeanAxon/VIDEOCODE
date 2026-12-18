// anatomiaKurzgesagt.js — Ilustración anatómica vectorial de alta precisión estilo Kurzgesagt.
// Proporciones humanas reales, caja torácica, pulmones multilobulados con tráquea/bronquios,
// corazón anatómico con cámaras y vasos mayores, y sistema reproductor femenino con ligamentos y fimbrias.

import { lim, pulsoCardiaco } from './motorKurzgesagt.js';

/**
 * Silueta humana anatómica de medio cuerpo (cabeza, cuello, clavículas, hombros, brazos, cintura)
 * con órganos internos en proporción real (tráquea, pulmones, diafragma, hígado, estómago y red vascular).
 */
export function dibujarCuerpoHumanoAnatomico(g, cx, cy, escala, t, opts = {}) {
  const { opacidad = 1, mostrarOrganos = true, mostrarCostillas = true, mostrarVasos = true } = opts;
  const resp = Math.sin(t * 2.1); // respiración suave

  g.save();
  g.globalAlpha = lim(opacidad, 0, 1);
  g.translate(cx, cy);
  g.scale(escala, escala);

  // Halo ambiental detrás del cuerpo
  const aura = g.createRadialGradient(0, -10, 30, 0, 0, 260);
  aura.addColorStop(0, 'rgba(56, 189, 248, 0.22)');
  aura.addColorStop(0.65, 'rgba(30, 64, 175, 0.08)');
  aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
  g.fillStyle = aura;
  g.beginPath();
  g.arc(0, 0, 260, 0, Math.PI * 2);
  g.fill();

  // === 1. SILUETA HUMANA ANATÓMICA (cabeza ovalada + mandíbula, cuello, trapecios, hombros, brazos y torso) ===
  const gCuerpo = g.createLinearGradient(-150, -250, 150, 240);
  gCuerpo.addColorStop(0, 'rgba(56, 189, 248, 0.26)');
  gCuerpo.addColorStop(0.5, 'rgba(14, 165, 233, 0.16)');
  gCuerpo.addColorStop(1, 'rgba(30, 58, 138, 0.12)');

  const trazarSilueta = () => {
    g.beginPath();
    // Parte superior de la cabeza
    g.moveTo(0, -262);
    // Lado derecho de cabeza, sien, mejilla y mandíbula
    g.bezierCurveTo(36, -262, 50, -234, 48, -202);
    g.bezierCurveTo(46, -174, 34, -154, 22, -148);
    // Cuello derecho + trapecio + hombro redondeado
    g.bezierCurveTo(22, -130, 30, -118, 52, -110);
    g.bezierCurveTo(96, -100, 132, -84, 144, -40);
    // Brazo derecho exterior bajando naturalmente
    g.bezierCurveTo(156, 14, 162, 82, 162, 152);
    g.lineTo(124, 152);
    // Interior del brazo derecho subiendo a la axila
    g.bezierCurveTo(120, 96, 114, 38, 102, -10);
    // Costado derecho del torso -> cintura -> cadera
    g.bezierCurveTo(98, 42, 84, 96, 84, 144);
    g.bezierCurveTo(86, 178, 98, 206, 102, 236);
    // Base suave
    g.lineTo(-102, 236);
    // Cadera izquierda -> cintura -> axila izquierda
    g.bezierCurveTo(-98, 206, -86, 178, -84, 144);
    g.bezierCurveTo(-84, 96, -98, 42, -102, -10);
    // Interior del brazo izquierdo bajando
    g.bezierCurveTo(-114, 38, -120, 96, -124, 152);
    g.lineTo(-162, 152);
    // Exterior del brazo izquierdo -> hombro -> trapecio -> cuello
    g.bezierCurveTo(-162, 82, -156, 14, -144, -40);
    g.bezierCurveTo(-132, -84, -96, -100, -52, -110);
    g.bezierCurveTo(-30, -118, -22, -130, -22, -148);
    // Mandíbula izquierda -> mejilla -> coronilla
    g.bezierCurveTo(-34, -154, -46, -174, -48, -202);
    g.bezierCurveTo(-50, -234, -36, -262, 0, -262);
    g.closePath();
  };

  trazarSilueta();
  g.fillStyle = gCuerpo;
  g.fill();

  // Sombreado lateral interno para volumen (recortado a la silueta)
  g.save();
  trazarSilueta();
  g.clip();

  const gSombraLat = g.createLinearGradient(-160, 0, 160, 0);
  gSombraLat.addColorStop(0, 'rgba(56, 189, 248, 0.22)');
  gSombraLat.addColorStop(0.2, 'rgba(0, 0, 0, 0)');
  gSombraLat.addColorStop(0.8, 'rgba(0, 0, 0, 0)');
  gSombraLat.addColorStop(1, 'rgba(7, 15, 43, 0.45)');
  g.fillStyle = gSombraLat;
  g.fillRect(-170, -270, 340, 520);

  // Clavículas sutiles
  g.strokeStyle = 'rgba(186, 230, 253, 0.34)';
  g.lineWidth = 2.4;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(-14, -96);
  g.quadraticCurveTo(-56, -104, -104, -84);
  g.moveTo(14, -96);
  g.quadraticCurveTo(56, -104, 104, -84);
  g.stroke();

  // === 2. RED VASCULAR PRINCIPAL (aorta, carótidas, subclavias y venas cavas) ===
  if (mostrarVasos) {
    // Venas azules principales
    g.strokeStyle = 'rgba(56, 189, 248, 0.34)';
    g.lineWidth = 5;
    g.lineCap = 'round';
    g.beginPath();
    // Yugular derecha/izquierda + subclavia + vena cava inferior
    g.moveTo(-12, -160);
    g.bezierCurveTo(-16, -120, -14, -85, -10, -45);
    g.moveTo(-12, -88);
    g.bezierCurveTo(-58, -86, -106, -68, -126, 20);
    g.moveTo(-10, 28);
    g.bezierCurveTo(-12, 92, -12, 158, -18, 224);
    g.stroke();

    // Arterias rojas-corales principales
    g.strokeStyle = 'rgba(251, 113, 133, 0.44)';
    g.lineWidth = 5.5;
    g.beginPath();
    // Carótidas subiendo al cerebro
    g.moveTo(8, -42);
    g.bezierCurveTo(12, -88, 14, -128, 12, -168);
    g.moveTo(2, -48);
    g.bezierCurveTo(-2, -92, -6, -128, -6, -166);
    // Arteria subclavia derecha e izquierda hacia brazos
    g.moveTo(12, -74);
    g.bezierCurveTo(58, -80, 108, -64, 132, 32);
    g.moveTo(-4, -74);
    g.bezierCurveTo(-54, -78, -104, -60, -128, 36);
    // Aorta descendente hacia abdomen
    g.moveTo(4, 24);
    g.bezierCurveTo(4, 90, 4, 152, 8, 224);
    g.stroke();
  }

  // === 3. ÓRGANOS INTERNOS EN PROPORCIÓN ANATÓMICA REAL ===
  if (mostrarOrganos) {
    // Órganos abdominales superiores (hígado a la izquierda del espectador, estómago a la derecha)
    // Hígado (lóbulo derecho grande + izquierdo fino, debajo del diafragma)
    g.fillStyle = 'rgba(159, 18, 57, 0.36)';
    g.strokeStyle = 'rgba(251, 113, 133, 0.38)';
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(-78, 86);
    g.bezierCurveTo(-76, 56, -24, 52, 24, 64);
    g.bezierCurveTo(32, 70, 22, 84, -4, 92);
    g.bezierCurveTo(-36, 104, -76, 112, -78, 86);
    g.closePath();
    g.fill();
    g.stroke();

    // Estómago (forma de J orgánica a la derecha del espectador)
    g.fillStyle = 'rgba(217, 119, 6, 0.26)';
    g.strokeStyle = 'rgba(251, 191, 36, 0.34)';
    g.beginPath();
    g.moveTo(16, 66);
    g.bezierCurveTo(48, 56, 74, 78, 66, 110);
    g.bezierCurveTo(56, 136, 18, 136, 8, 116);
    g.bezierCurveTo(4, 106, 20, 104, 24, 94);
    g.bezierCurveTo(28, 84, 10, 74, 16, 66);
    g.closePath();
    g.fill();
    g.stroke();

    // Tráquea con anillos cartilaginosos + bifurcación bronquial
    g.strokeStyle = 'rgba(186, 230, 253, 0.52)';
    g.lineWidth = 10;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(0, -138);
    g.lineTo(0, -56);
    g.stroke();

    // Anillos de la tráquea
    g.strokeStyle = 'rgba(15, 23, 42, 0.45)';
    g.lineWidth = 1.8;
    for (let yT = -130; yT <= -64; yT += 10) {
      g.beginPath();
      g.moveTo(-4.5, yT);
      g.lineTo(4.5, yT);
      g.stroke();
    }

    // Pulmones anatómicamente correctos (escotadura cardíaca en el izquierdo!)
    const escPulm = 1 + resp * 0.022;
    g.save();
    g.scale(escPulm, escPulm);

    // Pulmón derecho anatómico (lado izquierdo del espectador, 3 lóbulos)
    const gPulm = g.createLinearGradient(-86, -74, 86, 68);
    gPulm.addColorStop(0, 'rgba(167, 139, 250, 0.42)');
    gPulm.addColorStop(0.55, 'rgba(124, 58, 237, 0.30)');
    gPulm.addColorStop(1, 'rgba(76, 29, 149, 0.24)');
    g.fillStyle = gPulm;
    g.strokeStyle = 'rgba(216, 180, 254, 0.62)';
    g.lineWidth = 2.2;

    g.beginPath();
    g.moveTo(-14, -76); // ápice
    g.bezierCurveTo(-48, -82, -82, -46, -86, 8);
    g.bezierCurveTo(-88, 42, -80, 62, -62, 64);
    g.bezierCurveTo(-38, 66, -16, 56, -12, 34);
    g.bezierCurveTo(-10, 4, -10, -48, -14, -76);
    g.closePath();
    g.fill();
    g.stroke();

    // Pulmón izquierdo anatómico (lado derecho del espectador, con escotadura cardíaca real!)
    g.beginPath();
    g.moveTo(14, -76); // ápice
    g.bezierCurveTo(48, -82, 82, -46, 86, 8);
    g.bezierCurveTo(88, 42, 80, 62, 60, 64);
    g.bezierCurveTo(44, 64, 34, 54, 38, 34); // escotadura cardíaca donde descansa el corazón!
    g.bezierCurveTo(42, 12, 32, -8, 16, -20);
    g.bezierCurveTo(10, -34, 10, -56, 14, -76);
    g.closePath();
    g.fill();
    g.stroke();

    // Ramificación bronquial delicada dentro de ambos pulmones
    g.strokeStyle = 'rgba(233, 213, 255, 0.38)';
    g.lineWidth = 2.2;
    g.lineCap = 'round';
    g.beginPath();
    // Bronquio izquierdo del espectador
    g.moveTo(0, -56);
    g.quadraticCurveTo(-24, -44, -44, -22);
    g.moveTo(-26, -40);
    g.lineTo(-56, -42);
    g.moveTo(-36, -30);
    g.lineTo(-64, 14);
    g.moveTo(-44, -22);
    g.lineTo(-34, 34);
    // Bronquio derecho del espectador
    g.moveTo(0, -56);
    g.quadraticCurveTo(24, -44, 48, -22);
    g.moveTo(28, -40);
    g.lineTo(58, -40);
    g.moveTo(42, -26);
    g.lineTo(66, 18);
    g.stroke();

    // Fisuras lobulares sutiles
    g.strokeStyle = 'rgba(216, 180, 254, 0.28)';
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(-82, -6);
    g.quadraticCurveTo(-48, 2, -16, 16);
    g.moveTo(82, -4);
    g.quadraticCurveTo(56, 6, 40, 22);
    g.stroke();
    g.restore();

    // Diafragma curvo sutil separando tórax y abdomen
    g.strokeStyle = 'rgba(186, 230, 253, 0.25)';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(-84, 64);
    g.quadraticCurveTo(-40, 48, 0, 58);
    g.quadraticCurveTo(40, 48, 84, 64);
    g.stroke();
  }

  // === 4. CAJA TORÁCICA SUTIL (costillas estilizadas que dan escala real) ===
  if (mostrarCostillas) {
    g.strokeStyle = 'rgba(224, 242, 254, 0.16)';
    g.lineWidth = 3.2;
    g.lineCap = 'round';
    for (let i = 0; i < 5; i++) {
      const yR = -62 + i * 24;
      const wR = 72 + Math.sin((i / 4) * Math.PI) * 18;
      // Costilla izquierda
      g.beginPath();
      g.moveTo(-10, yR + 6);
      g.bezierCurveTo(-wR * 0.65, yR + 14, -wR, yR - 2, -wR + 10, yR - 14);
      g.stroke();
      // Costilla derecha
      g.beginPath();
      g.moveTo(10, yR + 6);
      g.bezierCurveTo(wR * 0.65, yR + 14, wR, yR - 2, wR - 10, yR - 14);
      g.stroke();
    }
  }

  g.restore(); // fin clip silueta

  // Borde exterior luminoso limpio estilo Kurzgesagt
  trazarSilueta();
  g.strokeStyle = 'rgba(125, 211, 252, 0.78)';
  g.lineWidth = 3;
  g.lineJoin = 'round';
  g.stroke();

  g.restore();
}

/**
 * Corazón anatómico de alta precisión estilo Kurzgesagt:
 * Vena cava superior/inferior, arco aórtico con 3 troncos, tronco pulmonar bifurcado,
 * aurículas y ventrículos esculpidos con surco interventricular, coronarias y latido lub-dub real.
 */
export function dibujarCorazonAnatomicoK(g, cx, cy, escala, t, opts = {}) {
  const { bpm = 76, brilloDorado = 0.5, opacidad = 1 } = opts;
  const p = pulsoCardiaco(t, bpm);
  const sAur = 1 + p.lub * 0.045;
  const sVen = 1 + p.dub * 0.065 + p.lub * 0.025;

  g.save();
  g.globalAlpha = lim(opacidad, 0, 1);
  g.translate(cx, cy);
  g.scale(escala, escala);

  // Halo pulsante suave
  const halo = g.createRadialGradient(4, 8, 8, 4, 8, 92 + p.total * 20);
  halo.addColorStop(0, `rgba(255, 94, 126, ${(0.34 + p.total * 0.22).toFixed(3)})`);
  halo.addColorStop(0.5, `rgba(255, 209, 102, ${(0.22 * brilloDorado + p.total * 0.14).toFixed(3)})`);
  halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
  g.fillStyle = halo;
  g.beginPath();
  g.arc(4, 8, 106, 0, Math.PI * 2);
  g.fill();

  // --- CAPA TRASERA: Vena cava superior e inferior (azul cobalto) ---
  g.save();
  g.scale(sAur, sAur);
  const gVena = g.createLinearGradient(-46, -68, -22, -10);
  gVena.addColorStop(0, '#60A5FA');
  gVena.addColorStop(1, '#1D4ED8');
  g.fillStyle = gVena;
  g.beginPath();
  g.roundRect(-42, -74, 18, 56, 8);
  g.fill();
  // Vena cava inferior saliendo abajo-izquierda
  g.beginPath();
  g.roundRect(-36, 28, 15, 26, 6);
  g.fill();

  // --- ARCO AÓRTICO (rojo coral con 3 ramas arteriales superiores) ---
  const gAorta = g.createLinearGradient(-16, -78, 36, -12);
  gAorta.addColorStop(0, '#FB7185');
  gAorta.addColorStop(1, '#BE123C');
  g.strokeStyle = gAorta;
  g.lineWidth = 17;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(-4, -22);
  g.bezierCurveTo(-12, -76, 36, -76, 26, -18);
  g.stroke();

  // Tres ramas superiores del arco aórtico (braquiocefálica, carótida, subclavia)
  g.strokeStyle = '#FB7185';
  g.lineWidth = 6.5;
  g.beginPath();
  g.moveTo(-2, -60);
  g.lineTo(-6, -82);
  g.moveTo(10, -63);
  g.lineTo(12, -85);
  g.moveTo(21, -56);
  g.lineTo(28, -76);
  g.stroke();

  // Aurícula derecha (lóbulo oscuro a la izquierda)
  g.fillStyle = '#9F1239';
  g.beginPath();
  g.ellipse(-30, -14, 20, 24, -0.25, 0, Math.PI * 2);
  g.fill();
  g.restore();

  // --- CUERPO VENTRICULAR ANATÓMICO (ápex inclinado hacia la derecha del espectador) ---
  g.save();
  g.scale(sVen, sVen);

  const gCor = g.createRadialGradient(-16, -10, 8, 8, 12, 74);
  gCor.addColorStop(0, '#FF7A95');
  gCor.addColorStop(0.55, '#E11D48');
  gCor.addColorStop(1, '#881337');
  g.fillStyle = gCor;

  g.beginPath();
  g.moveTo(-28, -22);
  g.bezierCurveTo(-48, 4, -36, 44, -4, 58);
  g.bezierCurveTo(16, 68, 34, 68, 40, 56); // ápex cardíaco real
  g.bezierCurveTo(54, 30, 52, -16, 28, -32);
  g.bezierCurveTo(10, -42, -14, -38, -28, -22);
  g.closePath();
  g.fill();

  // Cel-shading derecho del ventrículo izquierdo
  g.fillStyle = 'rgba(76, 5, 25, 0.34)';
  g.beginPath();
  g.moveTo(28, -32);
  g.bezierCurveTo(52, -16, 54, 30, 40, 56);
  g.bezierCurveTo(32, 68, 18, 66, 12, 58);
  g.bezierCurveTo(34, 36, 38, -4, 20, -30);
  g.closePath();
  g.fill();

  // Tronco pulmonar (azul-violeta cruzando por delante hacia la derecha)
  g.strokeStyle = '#6366F1';
  g.lineWidth = 14;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(-4, -8);
  g.quadraticCurveTo(8, -34, 38, -34);
  g.stroke();
  g.strokeStyle = '#818CF8';
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(-2, -11);
  g.quadraticCurveTo(9, -32, 34, -34);
  g.stroke();

  // Surco interventricular + arterias coronarias delicadas
  g.strokeStyle = 'rgba(255, 228, 230, 0.55)';
  g.lineWidth = 2.2;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(-4, -14);
  g.bezierCurveTo(4, 8, 16, 28, 30, 52);
  g.moveTo(4, 12);
  g.bezierCurveTo(-12, 20, -20, 30, -24, 42);
  g.moveTo(14, 24);
  g.bezierCurveTo(26, 24, 36, 28, 42, 34);
  g.stroke();

  // Brillo especular limpio
  g.strokeStyle = 'rgba(255, 255, 255, 0.5)';
  g.lineWidth = 4.5;
  g.beginPath();
  g.arc(-16, 4, 16, Math.PI * 1.05, Math.PI * 1.48);
  g.stroke();

  // Resplandor dorado interno (células maternas viviendo en el miocardio)
  if (brilloDorado > 0.01) {
    const gOro = g.createRadialGradient(8, 16, 3, 8, 16, 34);
    gOro.addColorStop(0, `rgba(255, 243, 196, ${(0.88 * brilloDorado).toFixed(3)})`);
    gOro.addColorStop(0.55, `rgba(255, 209, 102, ${(0.45 * brilloDorado).toFixed(3)})`);
    gOro.addColorStop(1, 'rgba(255, 159, 28, 0)');
    g.fillStyle = gOro;
    g.beginPath();
    g.arc(8, 16, 34, 0, Math.PI * 2);
    g.fill();
  }

  g.restore();
  g.restore();
}

/**
 * Sistema reproductor femenino anatómico estilo Kurzgesagt:
 * Pelvis translúcida de contexto, útero con fundus/miometrio/endometrio/cérvix,
 * trompas de Falopio con ámpula y fimbrias ondulantes, ligamentos ováricos y ovarios en almendra con folículos.
 */
export function dibujarSistemaReproductorK(g, cx, cy, escala, t, opts = {}) {
  const { opacidad = 1, resaltarOvarioDer = 0 } = opts;
  const onda = Math.sin(t * 2.2) * 3.5;

  g.save();
  g.globalAlpha = lim(opacidad, 0, 1);
  g.translate(cx, cy);
  g.scale(escala, escala);

  // Silueta pélvica anatómica sutil (crestas ilíacas) de referencia
  g.save();
  g.strokeStyle = 'rgba(125, 211, 252, 0.22)';
  g.fillStyle = 'rgba(56, 189, 248, 0.05)';
  g.lineWidth = 2.4;
  g.beginPath();
  g.moveTo(-58, -110);
  g.bezierCurveTo(-155, -125, -210, -45, -188, 52);
  g.bezierCurveTo(-172, 118, -108, 146, -42, 144);
  g.lineTo(42, 144);
  g.bezierCurveTo(108, 146, 172, 118, 188, 52);
  g.bezierCurveTo(210, -45, 155, -125, 58, -110);
  g.closePath();
  g.fill();
  g.stroke();
  g.restore();

  // Ligamentos ováricos (conectan cada ovario al cuerpo uterino para anatomía fiel)
  g.strokeStyle = 'rgba(253, 164, 175, 0.45)';
  g.lineWidth = 4.5;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(-42, -10);
  g.quadraticCurveTo(-76, 8, -104, 16);
  g.moveTo(42, -10);
  g.quadraticCurveTo(76, 8, 104, 16);
  g.stroke();

  // Trompas de Falopio con ensanchamiento en ámpula y fimbrias abrazando el ovario
  for (const dir of [-1, 1]) {
    const gTrompa = g.createLinearGradient(dir * 38, -42, dir * 155, 8);
    gTrompa.addColorStop(0, '#F43F5E');
    gTrompa.addColorStop(0.65, '#FB7185');
    gTrompa.addColorStop(1, '#FDA4AF');

    g.strokeStyle = gTrompa;
    g.lineWidth = 11;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(dir * 36, -42);
    g.bezierCurveTo(dir * 86, -68 + onda * dir, dir * 144, -56 - onda * dir, dir * 150, -6);
    g.stroke();

    // Ámpula más ancha + fimbrias delicadas abrazando el extremo del ovario
    g.fillStyle = '#FB7185';
    g.beginPath();
    g.ellipse(dir * 148, -4, 11, 14, dir * 0.35, 0, Math.PI * 2);
    g.fill();

    g.strokeStyle = '#FDA4AF';
    g.lineWidth = 3.4;
    for (let k = -2; k <= 2; k++) {
      g.beginPath();
      g.moveTo(dir * 146, 2);
      g.quadraticCurveTo(
        dir * (142 + k * 5),
        14 + Math.abs(k) * 2,
        dir * (134 + k * 7),
        22 + Math.sin(t * 3 + k) * 2.5
      );
      g.stroke();
    }
  }

  // Cuerpo del útero (miometrio esculpido + fundus + cérvix + canal vaginal)
  const gUtero = g.createRadialGradient(-18, -28, 12, 0, 10, 108);
  gUtero.addColorStop(0, '#FDA4AF');
  gUtero.addColorStop(0.52, '#E11D48');
  gUtero.addColorStop(1, '#881337');
  g.fillStyle = gUtero;

  g.beginPath();
  g.moveTo(0, -68); // fundus uterino
  g.bezierCurveTo(44, -68, 62, -46, 52, -10);
  g.bezierCurveTo(44, 22, 26, 44, 22, 66); // istmo y cérvix
  g.bezierCurveTo(22, 86, 26, 104, 24, 124); // canal vaginal superior
  g.lineTo(-24, 124);
  g.bezierCurveTo(-26, 104, -22, 86, -22, 66);
  g.bezierCurveTo(-26, 44, -44, 22, -52, -10);
  g.bezierCurveTo(-62, -46, -44, -68, 0, -68);
  g.closePath();
  g.fill();

  // Sombra derecha cel-shading del útero
  g.fillStyle = 'rgba(76, 5, 25, 0.28)';
  g.beginPath();
  g.moveTo(28, -60);
  g.bezierCurveTo(56, -44, 58, -14, 48, 12);
  g.bezierCurveTo(38, 36, 22, 54, 22, 124);
  g.lineTo(4, 124);
  g.bezierCurveTo(10, 56, 26, 22, 28, -60);
  g.closePath();
  g.fill();

  // Cavidad endometrial triangular interna (rosa pálido luminoso)
  const gEndo = g.createLinearGradient(0, -40, 0, 62);
  gEndo.addColorStop(0, 'rgba(255, 228, 230, 0.62)');
  gEndo.addColorStop(1, 'rgba(253, 164, 175, 0.34)');
  g.fillStyle = gEndo;
  g.beginPath();
  g.moveTo(-28, -36);
  g.quadraticCurveTo(0, -44, 28, -36);
  g.bezierCurveTo(22, -6, 10, 26, 7, 60);
  g.lineTo(-7, 60);
  g.bezierCurveTo(-10, 26, -22, -6, -28, -36);
  g.closePath();
  g.fill();

  // Ovarios anatómicos en forma de almendra con corteza translúcida y folículos
  const dibujarOvario = (ox, oy, rot, esDerecho, resalte) => {
    g.save();
    g.translate(ox, oy);
    g.rotate(rot);

    if (resalte > 0.05) {
      const gRes = g.createRadialGradient(0, 0, 6, 0, 0, 56 + Math.sin(t * 4.5) * 5);
      gRes.addColorStop(0, `rgba(255, 209, 102, ${(0.58 * resalte).toFixed(3)})`);
      gRes.addColorStop(0.55, `rgba(168, 85, 247, ${(0.28 * resalte).toFixed(3)})`);
      gRes.addColorStop(1, 'rgba(0, 0, 0, 0)');
      g.fillStyle = gRes;
      g.beginPath();
      g.arc(0, 0, 62, 0, Math.PI * 2);
      g.fill();
    }

    const gOv = g.createRadialGradient(-8, -6, 4, 0, 0, 32);
    if (esDerecho && resalte > 0.2) {
      gOv.addColorStop(0, '#FFF3C4');
      gOv.addColorStop(0.55, '#F59E0B');
      gOv.addColorStop(1, '#9333EA');
    } else {
      gOv.addColorStop(0, '#E0F2FE');
      gOv.addColorStop(0.55, '#38BDF8');
      gOv.addColorStop(1, '#0369A1');
    }
    g.fillStyle = gOv;
    g.strokeStyle = esDerecho && resalte > 0.2 ? '#FFD166' : 'rgba(224, 242, 254, 0.72)';
    g.lineWidth = 2.4;

    // Forma de almendra orgánica
    g.beginPath();
    g.ellipse(0, 0, 28, 17, 0, 0, Math.PI * 2);
    g.fill();
    g.stroke();

    // Folículos internos en distintos tamaños
    const fols = [
      { x: -12, y: -3, r: 4.8 },
      { x: -1, y: 4, r: 3.4 },
      { x: 10, y: -4, r: 5.2 },
      { x: 3, y: -6, r: 2.8 },
    ];
    for (let i = 0; i < fols.length; i++) {
      const f = fols[i];
      g.fillStyle = esDerecho && resalte > 0.2 ? 'rgba(255, 248, 220, 0.88)' : 'rgba(255, 255, 255, 0.72)';
      g.beginPath();
      g.arc(f.x, f.y + Math.sin(t * 2 + i) * 1.2, f.r, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
  };

  dibujarOvario(-114, 18, 0.24, false, 0);
  dibujarOvario(114, 18, -0.24, true, resaltarOvarioDer);

  g.restore();
}

/**
 * Cerebro humano anatómico estilo Kurzgesagt:
 * Silueta cerebral real (lóbulos frontal, parietal, occipital, temporal), cerebelo con láminas,
 * tallo cerebral, circunvoluciones limpias y pulsos sinápticos dorados viajando por la corteza.
 */
export function dibujarCerebroAnatomicoK(g, cx, cy, escala, t, opts = {}) {
  const { opacidad = 1, mostrarSinapsis = true } = opts;

  g.save();
  g.globalAlpha = lim(opacidad, 0, 1);
  g.translate(cx, cy);
  g.scale(escala, escala);

  // Halo neuronal suave
  const halo = g.createRadialGradient(0, -10, 20, 0, -10, 185);
  halo.addColorStop(0, 'rgba(168, 85, 247, 0.34)');
  halo.addColorStop(0.55, 'rgba(56, 189, 248, 0.16)');
  halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
  g.fillStyle = halo;
  g.beginPath();
  g.arc(0, -10, 185, 0, Math.PI * 2);
  g.fill();

  // Tallo cerebral (protuberancia + bulbo raquídeo)
  const gTallo = g.createLinearGradient(-10, 48, 22, 132);
  gTallo.addColorStop(0, '#C084FC');
  gTallo.addColorStop(1, '#581C87');
  g.fillStyle = gTallo;
  g.beginPath();
  g.moveTo(-18, 46);
  g.bezierCurveTo(-24, 78, -14, 106, -8, 132);
  g.lineTo(18, 132);
  g.bezierCurveTo(20, 102, 26, 74, 24, 48);
  g.closePath();
  g.fill();

  // Cerebelo (lóbulo posterior inferior con líneas horizontales características)
  const gCereb = g.createRadialGradient(42, 68, 8, 50, 72, 46);
  gCereb.addColorStop(0, '#E879F9');
  gCereb.addColorStop(1, '#701A75');
  g.fillStyle = gCereb;
  g.beginPath();
  g.ellipse(54, 68, 44, 30, -0.18, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = 'rgba(245, 208, 254, 0.45)';
  g.lineWidth = 2;
  for (let i = -2; i <= 2; i++) {
    g.beginPath();
    g.moveTo(20, 68 + i * 9);
    g.quadraticCurveTo(54, 62 + i * 9, 86, 66 + i * 8);
    g.stroke();
  }

  // Corteza cerebral principal (perfil anatómico fiel: frontal izq -> parietal arriba -> occipital der -> temporal abajo)
  const gCor = g.createRadialGradient(-32, -40, 18, 4, -8, 142);
  gCor.addColorStop(0, '#F0ABFC');
  gCor.addColorStop(0.45, '#A855F7');
  gCor.addColorStop(1, '#4C1D95');
  g.fillStyle = gCor;

  g.beginPath();
  g.moveTo(-116, 12); // polo frontal inferior
  g.bezierCurveTo(-130, -48, -96, -104, -30, -114); // lóbulo frontal -> superior
  g.bezierCurveTo(28, -122, 86, -102, 114, -54); // lóbulo parietal -> occipital
  g.bezierCurveTo(132, -16, 124, 32, 92, 54); // polo occipital
  g.bezierCurveTo(64, 68, 36, 56, 18, 60); // sobre cerebelo
  g.bezierCurveTo(-12, 74, -56, 74, -82, 52); // lóbulo temporal
  g.bezierCurveTo(-104, 42, -112, 30, -116, 12);
  g.closePath();
  g.fill();

  // Sombra inferior cel-shading
  g.fillStyle = 'rgba(46, 16, 101, 0.34)';
  g.beginPath();
  g.moveTo(114, -54);
  g.bezierCurveTo(132, -16, 124, 32, 92, 54);
  g.bezierCurveTo(64, 68, 36, 56, 18, 60);
  g.bezierCurveTo(-12, 74, -56, 74, -82, 52);
  g.bezierCurveTo(-40, 56, 20, 44, 68, 22);
  g.bezierCurveTo(96, 8, 112, -22, 114, -54);
  g.closePath();
  g.fill();

  // Surcos y circunvoluciones orgánicas limpias (estilo ilustración Kurzgesagt)
  g.strokeStyle = 'rgba(250, 232, 255, 0.56)';
  g.lineWidth = 4.2;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  const surcos = [
    [[-82, -14], [-42, -26], [-8, -10], [34, -22]], // fisura de Silvio
    [[-64, -76], [-48, -42], [-66, -24]],
    [[-16, -98], [-8, -56], [-26, -34]],
    [[34, -96], [24, -58], [46, -38]],
    [[78, -68], [62, -32], [86, -12]],
    [[-74, 24], [-38, 18], [-16, 38], [22, 24]],
    [[48, 10], [74, 18], [94, 4]],
  ];
  for (const s of surcos) {
    g.beginPath();
    g.moveTo(s[0][0], s[0][1]);
    for (let i = 1; i < s.length; i++) {
      const prev = s[i - 1];
      const cur = s[i];
      g.quadraticCurveTo((prev[0] + cur[0]) * 0.5, (prev[1] + cur[1]) * 0.5 - 6, cur[0], cur[1]);
    }
    g.stroke();
  }

  // Pulsos sinápticos dorados disparando por la red neuronal
  if (mostrarSinapsis) {
    const nodos = [
      { x: -64, y: -48 },
      { x: -16, y: -64 },
      { x: 36, y: -62 },
      { x: 76, y: -24 },
      { x: -46, y: 16 },
      { x: 10, y: 8 },
      { x: 54, y: 20 },
    ];
    g.strokeStyle = 'rgba(255, 209, 102, 0.32)';
    g.lineWidth = 2;
    for (let i = 0; i < nodos.length - 1; i++) {
      g.beginPath();
      g.moveTo(nodos[i].x, nodos[i].y);
      g.lineTo(nodos[i + 1].x, nodos[i + 1].y);
      g.stroke();
    }
    for (let i = 0; i < nodos.length; i++) {
      const pulso = 0.5 + 0.5 * Math.sin(t * 5.2 + i * 1.4);
      const n = nodos[i];
      g.fillStyle = `rgba(255, 209, 102, ${(0.3 + pulso * 0.7).toFixed(3)})`;
      g.beginPath();
      g.arc(n.x, n.y, 4 + pulso * 4.5, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#FFFFFF';
      g.beginPath();
      g.arc(n.x, n.y, 2.2, 0, Math.PI * 2);
      g.fill();
    }
  }

  g.restore();
}

/**
 * Feto humano anatómico estilo Kurzgesagt dentro de saco amniótico translúcido,
 * con placenta vascular superior y cordón umbilical espiralado llevando células maternas doradas.
 */
export function dibujarFetoAnatomicoK(g, cx, cy, escala, t, opts = {}) {
  const { opacidad = 1 } = opts;
  const flote = Math.sin(t * 1.8) * 6;
  const rotFeto = Math.sin(t * 1.2) * 0.04;
  const pulso = pulsoCardiaco(t, 130); // latido fetal más rápido!

  g.save();
  g.globalAlpha = lim(opacidad, 0, 1);
  g.translate(cx, cy);
  g.scale(escala, escala);

  // Halo cálido uterino
  const halo = g.createRadialGradient(0, 10, 30, 0, 10, 215);
  halo.addColorStop(0, 'rgba(244, 63, 94, 0.34)');
  halo.addColorStop(0.6, 'rgba(136, 19, 55, 0.14)');
  halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
  g.fillStyle = halo;
  g.beginPath();
  g.arc(0, 10, 215, 0, Math.PI * 2);
  g.fill();

  // Saco amniótico translúcido (membrana brillante)
  const gSaco = g.createRadialGradient(-28, -28, 20, 0, 10, 172);
  gSaco.addColorStop(0, 'rgba(251, 113, 133, 0.28)');
  gSaco.addColorStop(0.75, 'rgba(159, 18, 57, 0.24)');
  gSaco.addColorStop(1, 'rgba(88, 28, 135, 0.35)');
  g.fillStyle = gSaco;
  g.strokeStyle = 'rgba(253, 164, 175, 0.65)';
  g.lineWidth = 4;
  g.beginPath();
  g.ellipse(0, 16, 152, 168, 0, 0, Math.PI * 2);
  g.fill();
  g.stroke();

  // Placenta vascular en la pared superior-derecha del útero
  g.save();
  const gPlac = g.createLinearGradient(-75, -148, 85, -96);
  gPlac.addColorStop(0, '#E11D48');
  gPlac.addColorStop(0.5, '#FB7185');
  gPlac.addColorStop(1, '#9F1239');
  g.fillStyle = gPlac;
  g.beginPath();
  g.arc(0, 16, 150, -Math.PI * 0.72, -Math.PI * 0.24);
  g.quadraticCurveTo(22, -96, -86, -108);
  g.closePath();
  g.fill();
  // Textura de vasos placentarios
  g.strokeStyle = 'rgba(255, 209, 102, 0.52)';
  g.lineWidth = 2.4;
  g.beginPath();
  g.moveTo(14, -106);
  g.quadraticCurveTo(-24, -124, -64, -112);
  g.moveTo(14, -106);
  g.quadraticCurveTo(46, -120, 82, -104);
  g.stroke();
  g.restore();

  // Cordón umbilical curvo conectando placenta (14, -106) con el ombligo del feto (18, 36 + flote)
  g.save();
  g.strokeStyle = '#FDA4AF';
  g.lineWidth = 11;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(16, -106);
  g.bezierCurveTo(96, -78, 104, 10, 20, 38 + flote);
  g.stroke();
  // Vena umbilical dorada interna
  g.strokeStyle = 'rgba(255, 209, 102, 0.75)';
  g.lineWidth = 3.5;
  g.setLineDash([7, 7]);
  g.lineDashOffset = -t * 48;
  g.beginPath();
  g.moveTo(16, -106);
  g.bezierCurveTo(96, -78, 104, 10, 20, 38 + flote);
  g.stroke();
  g.setLineDash([]);
  g.restore();

  // === FETO VECTORIAL KURZGESAGT (dulce, proporcionado y limpio) ===
  g.save();
  g.translate(-8, 18 + flote);
  g.rotate(rotFeto);

  // Cuerpo curvado en posición fetal (espalda a la izquierda, carita y extremidades a la derecha)
  const gPiel = g.createRadialGradient(-22, -26, 12, 0, 12, 96);
  gPiel.addColorStop(0, '#FFE4D6');
  gPiel.addColorStop(0.65, '#F6B89E');
  gPiel.addColorStop(1, '#D9866A');
  g.fillStyle = gPiel;

  // Torso fetal curvo
  g.beginPath();
  g.moveTo(-22, -26);
  g.bezierCurveTo(-64, -4, -68, 64, -22, 92);
  g.bezierCurveTo(10, 108, 42, 92, 42, 62);
  g.bezierCurveTo(42, 38, 28, 16, 20, -10);
  g.closePath();
  g.fill();

  // Piernita flexionada (rodilla y piecito suave)
  g.beginPath();
  g.ellipse(24, 72, 26, 15, -0.35, 0, Math.PI * 2);
  g.fill();
  g.beginPath();
  g.ellipse(42, 58, 14, 9, 0.4, 0, Math.PI * 2);
  g.fill();

  // Bracito flexionado hacia el mentón
  g.fillStyle = '#F9C6B0';
  g.beginPath();
  g.ellipse(22, 16, 22, 11, -0.55, 0, Math.PI * 2);
  g.fill();
  g.beginPath();
  g.arc(38, 4, 8.5, 0, Math.PI * 2); // manito
  g.fill();

  // Cabeza fetal proporcionada (perfil sereno mirando ligeramente abajo-derecha)
  const gCab = g.createRadialGradient(-16, -64, 8, -4, -48, 52);
  gCab.addColorStop(0, '#FFE8DC');
  gCab.addColorStop(0.7, '#F6B89E');
  gCab.addColorStop(1, '#D9866A');
  g.fillStyle = gCab;
  g.beginPath();
  g.arc(-4, -50, 44, 0, Math.PI * 2);
  g.fill();

  // Ojo cerrado sereno (arco limpio) + orejita sutil
  g.strokeStyle = '#7C2D12';
  g.lineWidth = 2.6;
  g.lineCap = 'round';
  g.beginPath();
  g.arc(16, -48, 7, Math.PI * 0.12, Math.PI * 0.85);
  g.stroke();
  g.fillStyle = 'rgba(244, 63, 94, 0.25)';
  g.beginPath();
  g.ellipse(18, -36, 7, 4, 0, 0, Math.PI * 2);
  g.fill();

  // Corazoncito dorado-coral latiendo dentro del pecho del feto
  const sCor = 1 + pulso.total * 0.16;
  g.save();
  g.translate(-6, 14);
  g.scale(sCor, sCor);
  const gHC = g.createRadialGradient(0, 0, 2, 0, 0, 20);
  gHC.addColorStop(0, 'rgba(255, 243, 196, 0.95)');
  gHC.addColorStop(0.5, 'rgba(255, 209, 102, 0.55)');
  gHC.addColorStop(1, 'rgba(255, 94, 126, 0)');
  g.fillStyle = gHC;
  g.beginPath();
  g.arc(0, 0, 20, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#FF5E7E';
  g.beginPath();
  g.arc(0, 0, 7, 0, Math.PI * 2);
  g.fill();
  g.restore();

  g.restore(); // fin feto

  // Reflejo especular curvo en el saco amniótico
  g.strokeStyle = 'rgba(255, 255, 255, 0.28)';
  g.lineWidth = 6;
  g.lineCap = 'round';
  g.beginPath();
  g.arc(-18, -14, 122, Math.PI * 1.05, Math.PI * 1.38);
  g.stroke();

  g.restore();
}

/**
 * Corte macro de la barrera placentaria (vellosidades coriónicas ondulantes)
 * separando sangre materna (arriba) de sangre fetal (abajo) con células doradas cruzando.
 */
export function dibujarBarreraPlacentariaK(g, t, opacidad = 1) {
  if (opacidad <= 0.01) return;
  g.save();
  g.globalAlpha = lim(opacidad, 0, 1);

  // Mitad superior: torrente sanguíneo materno (cálido magenta-dorado)
  const gTop = g.createLinearGradient(0, 200, 0, 620);
  gTop.addColorStop(0, '#3B0726');
  gTop.addColorStop(1, '#6D123E');
  g.fillStyle = gTop;
  g.fillRect(0, 0, 720, 640);

  // Mitad inferior: torrente sanguíneo fetal (azul-violeta luminoso)
  const gBot = g.createLinearGradient(0, 620, 0, 1120);
  gBot.addColorStop(0, '#1E1B4B');
  gBot.addColorStop(1, '#090F26');
  g.fillStyle = gBot;
  g.fillRect(0, 640, 720, 640);

  // Membrana placentaria ondulante con poros / canales activos
  g.fillStyle = 'rgba(244, 63, 94, 0.55)';
  g.strokeStyle = '#FDA4AF';
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(-20, 595);
  for (let x = 0; x <= 740; x += 30) {
    const y = 602 + Math.sin(x * 0.025 + t * 2.4) * 16;
    g.lineTo(x, y);
  }
  for (let x = 740; x >= -20; x -= 30) {
    const y = 668 + Math.cos(x * 0.025 - t * 2.1) * 16;
    g.lineTo(x, y);
  }
  g.closePath();
  g.fill();
  g.stroke();

  // Etiquetas sutiles de ambos lados
  g.fillStyle = 'rgba(255, 243, 196, 0.72)';
  g.font = '800 15px "Segoe UI", system-ui, sans-serif';
  g.textAlign = 'left';
  g.fillText('SANGRE MATERNA', 42, 340);
  g.fillStyle = 'rgba(186, 230, 253, 0.72)';
  g.fillText('SANGRE DEL BEBÉ', 42, 875);

  g.restore();
}
