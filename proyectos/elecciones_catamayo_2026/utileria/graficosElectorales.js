import * as THREE from 'three';
import {
  crearMaterialToon,
  agregarAristasNegras,
} from '@motor/materiales.js';

/**
 * Crea una papeleta de votación demostrativa 3D cel-shaded fiel al diseño oficial
 * del CNE Ecuador para Alcaldía ("Color Celeste", formato horizontal con 7 columnas
 * verticales, encabezado oficial, código de barras y marca de agua inferior).
 * Referencia real: referencias/papeletas_cne/mundial_2023.jpg
 */
export function crearPapeletaDemostrativa({ escala = 1.0 } = {}) {
  const grupo = new THREE.Group();
  grupo.name = 'papeleta_demostrativa';
  grupo.scale.setScalar(escala);

  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 640;
  const ctx = canvas.getContext('2d');

  // Fondo celeste pastel oficial de Alcaldía CNE Ecuador
  ctx.fillStyle = '#D7EEF9';
  ctx.fillRect(0, 0, 1024, 640);
  ctx.strokeStyle = '#141414';
  ctx.lineWidth = 14;
  ctx.strokeRect(7, 7, 1010, 626);

  // Encabezado oficial CNE
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(22, 22, 980, 122);
  ctx.strokeStyle = '#1E3A5F';
  ctx.lineWidth = 4;
  ctx.strokeRect(22, 22, 980, 122);

  // Insignia CNE izquierda
  ctx.fillStyle = '#034EA2';
  ctx.fillRect(36, 38, 120, 48);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 32px "Bahnschrift", "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('CNE', 96, 73);
  ctx.fillStyle = '#FCD116';
  ctx.fillRect(36, 86, 120, 12);
  ctx.fillStyle = '#CE1126';
  ctx.fillRect(36, 98, 120, 10);

  // Título central
  ctx.fillStyle = '#1E3A5F';
  ctx.font = '900 22px "Bahnschrift", "Segoe UI", sans-serif';
  ctx.fillText('ELECCIONES SECCIONALES · CATAMAYO', 485, 52);
  ctx.fillStyle = '#D97706';
  ctx.font = '900 34px "Bahnschrift", "Segoe UI", sans-serif';
  ctx.fillText('ALCALDESA O ALCALDE', 485, 88);

  // Franja instrucción
  ctx.fillStyle = '#E0F2FE';
  ctx.fillRect(250, 102, 470, 32);
  ctx.strokeStyle = '#1E3A5F';
  ctx.lineWidth = 2;
  ctx.strokeRect(250, 102, 470, 32);
  ctx.fillStyle = '#161616';
  ctx.font = '800 18px "Bahnschrift", "Segoe UI", sans-serif';
  ctx.fillText('SE ELIGE UNA (1) ALCALDESA O ALCALDE', 485, 124);

  // Código de barras superior derecho (como en papeleta real CNE)
  ctx.fillStyle = '#1E3A5F';
  ctx.font = '900 18px "Bahnschrift", "Segoe UI", sans-serif';
  ctx.fillText('CANTÓN CATAMAYO', 880, 50);
  ctx.fillStyle = '#141414';
  for (let b = 0; b < 24; b++) {
    const bw = b % 3 === 0 ? 5 : 2;
    ctx.fillRect(790 + b * 8, 62, bw, 46);
  }

  // 7 COLUMNAS VERTICALES DE CANDIDATOS (diseño real CNE Ecuador)
  const columnas = [
    { lista: '107', nombre: 'R. DURÁN', color: '#F2B705' },
    { lista: '7', nombre: 'A. FIGUEROA', color: '#6D28D9' },
    { lista: '1-61', nombre: 'ALTAMIRANO', color: '#16A34A' },
    { lista: '12', nombre: 'N. ARIAS', color: '#EA580C' },
    { lista: '2', nombre: 'J. PEÑA', color: '#DC2626' },
    { lista: '6', nombre: 'G. HERRERA', color: '#1D4ED8' },
    { lista: '62', nombre: 'A. CALVA', color: '#0284C7' },
  ];

  const colW = 132;
  const gap = 9;
  const startX = 24;

  columnas.forEach((col, i) => {
    const x = startX + i * (colW + gap);
    const y = 160;
    const h = 408;

    // Tarjeta blanca de columna
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(x, y, colW, h);
    ctx.strokeStyle = '#1E3A5F';
    ctx.lineWidth = 4;
    ctx.strokeRect(x, y, colW, h);

    // Número de lista arriba
    ctx.fillStyle = '#1E3A5F';
    ctx.fillRect(x, y, colW, 46);
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.font = '900 28px "Bahnschrift", "Segoe UI", sans-serif';
    ctx.fillText(col.lista, x + colW / 2, y + 33);

    // Símbolo / color de organización política
    ctx.fillStyle = col.color;
    ctx.fillRect(x + 22, y + 60, colW - 44, 58);
    ctx.strokeStyle = '#141414';
    ctx.lineWidth = 3;
    ctx.strokeRect(x + 22, y + 60, colW - 44, 58);

    // Casillero de línea de votación
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(x + 14, y + 132, colW - 28, 48);
    ctx.strokeStyle = '#141414';
    ctx.lineWidth = 3;
    ctx.strokeRect(x + 14, y + 132, colW - 28, 48);
    ctx.beginPath();
    ctx.moveTo(x + 26, y + 162);
    ctx.lineTo(x + colW - 26, y + 162);
    ctx.stroke();

    // Silueta de foto de candidato (estilo CNE)
    ctx.fillStyle = '#E2E8F0';
    ctx.fillRect(x + 18, y + 196, colW - 36, 136);
    ctx.strokeStyle = '#64748B';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 18, y + 196, colW - 36, 136);
    ctx.fillStyle = '#94A3B8';
    ctx.beginPath();
    ctx.arc(x + colW / 2, y + 242, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + colW / 2, y + 324, 38, Math.PI, Math.PI * 2);
    ctx.fill();

    // Nombre abajo
    ctx.fillStyle = '#141414';
    ctx.font = '900 18px "Bahnschrift", "Segoe UI", sans-serif';
    ctx.fillText(col.nombre, x + colW / 2, y + 372);
  });

  // Marca de agua inferior oficial
  ctx.fillStyle = '#7BB8D8';
  ctx.textAlign = 'center';
  ctx.font = '900 38px "Bahnschrift", "Segoe UI", sans-serif';
  ctx.fillText('ALCALDESA O ALCALDE 2026', 512, 614);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.generateMipmaps = false;
  tex.minFilter = THREE.LinearFilter;

  const cuerpo = new THREE.Mesh(
    new THREE.BoxGeometry(1.92, 1.20, 0.04),
    crearMaterialToon(0xd7eef9)
  );
  cuerpo.castShadow = true;
  agregarAristasNegras(cuerpo, { anguloUmbral: 26 });
  grupo.add(cuerpo);

  const frente = new THREE.Mesh(
    new THREE.PlaneGeometry(1.90, 1.18),
    new THREE.MeshBasicMaterial({ map: tex })
  );
  frente.position.z = 0.023;
  frente.userData.sinContorno = true;
  grupo.add(frente);

  // Marca de voto (raya vertical roja/negra estilizada sobre una casilla)
  const marcaX = new THREE.Group();
  const matX = crearMaterialToon(0xe5392e);
  const trazo = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.16, 0.02), matX);
  trazo.rotation.z = -0.18;
  marcaX.add(trazo);
  marcaX.position.set(-0.55, 0.11, 0.04);
  marcaX.visible = false;
  grupo.add(marcaX);

  return { grupo, marcaX };
}

/**
 * Crea un gráfico de pastel 3D grande ECHADO EN EL PISO (horizontal en y = 0)
 * mostrando visualmente la partición 21,1% (4 candidatos) vs 78,9% (duelo de 3),
 * diseñado como plataforma/escenario para que los candidatos se paren sobre su tajada.
 */
export function crearGraficoDona() {
  const grupo = new THREE.Group();
  grupo.name = 'grafico_pastel_piso_3d';

  const radio = 2.58;
  const altura = 0.16;

  function crearTajada(angInicio, angFin, colorHex, offsetX = 0, offsetZ = 0) {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    const pasos = 48;
    for (let i = 0; i <= pasos; i++) {
      const ang = angInicio + (angFin - angInicio) * (i / pasos);
      shape.lineTo(Math.cos(ang) * radio, Math.sin(ang) * radio);
    }
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: altura,
      bevelEnabled: false,
    });
    // Acostar horizontalmente sobre el piso: X = r*cos(ang), Z = -r*sin(ang)
    geo.rotateX(-Math.PI / 2);
    const malla = new THREE.Mesh(geo, crearMaterialToon(colorHex));
    malla.position.set(offsetX, 0.01, offsetZ);
    malla.castShadow = true;
    malla.receiveShadow = true;
    agregarAristasNegras(malla, { anguloUmbral: 28 });
    return malla;
  }

  // Tajada 21,1% orientada al FRENTE-IZQUIERDA (centrada en 225° = 1.25*PI, ±38°)
  // Así el pastel entero (R=2.58) entra al 100% en 9:16 y la cuña naranja queda súper clara y visible
  const span21 = Math.PI * 2 * 0.211;
  const centro21 = Math.PI * 1.25;
  const inicio21 = centro21 - span21 / 2;
  const fin21 = centro21 + span21 / 2;

  const arco21 = crearTajada(inicio21, fin21, 0xf59e0b, -0.08, 0.08);
  const arco79 = crearTajada(fin21 + 0.025, inicio21 + Math.PI * 2 - 0.025, 0x22c55e, 0.04, -0.04);

  grupo.add(arco21, arco79);

  // Etiquetas pintadas limpiamente al borde delantero de cada tajada (sin estorbar personajes)
  function placaPiso(texto, sub, x, z, colorTxt = '#141414') {
    const cv = document.createElement('canvas');
    cv.width = 512;
    cv.height = 192;
    const c = cv.getContext('2d');
    c.clearRect(0, 0, 512, 192);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = '900 84px "Bahnschrift", "Segoe UI", sans-serif';
    c.lineWidth = 10;
    c.strokeStyle = '#FFFFFF';
    c.strokeText(texto, 256, 74);
    c.fillStyle = colorTxt;
    c.fillText(texto, 256, 74);
    c.font = '800 36px "Bahnschrift", "Segoe UI", sans-serif';
    c.strokeText(sub, 256, 146);
    c.fillText(sub, 256, 146);

    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.generateMipmaps = false;

    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(1.75, 0.66),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.1 })
    );
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, altura + 0.025, z);
    m.userData.sinContorno = true;
    return m;
  }

  grupo.add(placaPiso('21,1%', '4 CANDIDATOS', -1.85, 2.38, '#9A3412'));
  grupo.add(placaPiso('78,9%', 'DUELO DE TRES', 1.35, 1.85, '#14532D'));

  return { grupo, arco21, arco79 };
}

/**
 * Crea el gráfico comparativo de las 7 candidaturas de 2023 (1 ganadora con 43,09%
 * + 6 rivales fragmentados repartiéndose el 56,91% restante) para explicar visualmente
 * por qué Yanet Guerrero ganó sin necesitar el 50%.
 */
export function crearGrafico2023() {
  const grupo = new THREE.Group();
  grupo.name = 'grafico_7_barras_2023';

  const datos = [
    { nombre: 'YANET', pct: '43,09%', alt: 2.15, color: 0x2563eb, x: -2.15, ancho: 1.05 },
    { nombre: 'C2', pct: '16%', alt: 0.80, color: 0x94a3b8, x: -1.10, ancho: 0.56 },
    { nombre: 'C3', pct: '13%', alt: 0.65, color: 0x94a3b8, x: -0.42, ancho: 0.56 },
    { nombre: 'C4', pct: '10%', alt: 0.52, color: 0x94a3b8, x: 0.26, ancho: 0.56 },
    { nombre: 'C5', pct: '8%', alt: 0.42, color: 0x94a3b8, x: 0.94, ancho: 0.56 },
    { nombre: 'C6', pct: '6%', alt: 0.34, color: 0x94a3b8, x: 1.62, ancho: 0.56 },
    { nombre: 'C7', pct: '4%', alt: 0.24, color: 0x94a3b8, x: 2.30, ancho: 0.56 },
  ];

  const barras = datos.map((d) => {
    const geo = new THREE.BoxGeometry(d.ancho, 1.0, 0.72);
    geo.translate(0, 0.5, 0);
    const malla = new THREE.Mesh(geo, crearMaterialToon(d.color));
    malla.position.set(d.x, 0, 0);
    malla.castShadow = true;
    malla.receiveShadow = true;
    agregarAristasNegras(malla, { anguloUmbral: 26 });
    grupo.add(malla);
    return { malla, ...d };
  });

  function actualizar(progreso) {
    for (let i = 0; i < barras.length; i++) {
      const b = barras[i];
      const inicio = i === 0 ? 0.12 : 0.28 + (i - 1) * 0.06;
      const fin = Math.min(0.92, inicio + 0.30);
      const t = Math.max(0, Math.min(1, (progreso - inicio) / Math.max(0.01, fin - inicio)));
      const ease = 1 - Math.pow(1 - t, 3);
      b.malla.scale.y = Math.max(0.04, b.alt * ease);
    }
  }

  actualizar(0);

  return { grupo, barras, actualizar };
}

/**
 * Crea la tabla comparativa estética (tarjeta clara editorial) que aparece y desaparece
 * suavemente desde la parte inferior de la pantalla solo cuando se necesita.
 */
export function crearTablaModelo(contenedor) {
  const el = document.createElement('div');
  el.id = 'tabla-inferior-modelo';
  Object.assign(el.style, {
    position: 'absolute',
    left: '28px',
    right: '28px',
    bottom: '26px',
    zIndex: '9998',
    background: 'rgba(252, 250, 245, 0.96)',
    border: '3.5px solid #141414',
    borderRadius: '20px',
    boxShadow: '0 10px 26px rgba(20, 20, 20, 0.22)',
    overflow: 'hidden',
    fontFamily: '"Bahnschrift", "Montserrat", "Segoe UI", system-ui, sans-serif',
    transform: 'translateY(340px)',
    opacity: '0',
    pointerEvents: 'none',
  });
  contenedor.appendChild(el);

  const filasDatos = [
    { nombre: '1. Organización (25%)', fig: '8,0', dur: '8,5', alt: '6,5' },
    { nombre: '2. Voto fiel (20%)', fig: '9,0', dur: '7,5', alt: '7,0' },
    { nombre: '3. Alianza (15%)', fig: '8,5', dur: '8,5', alt: '6,0' },
    { nombre: '4. Menor rechazo (20%)', fig: '4,0', dur: '5,5', alt: '8,5' },
    { nombre: '5. Deseo de cambio (20%)', fig: '5,0', dur: '4,5', alt: '8,5' },
  ];

  const acumulados = [
    ['—', '—', '—'],
    ['2,00', '2,13', '1,63'],
    ['3,80', '3,63', '3,03'],
    ['5,08', '4,90', '3,93'],
    ['5,88', '6,00', '5,63'],
    ['6,88', '6,90', '7,33'],
  ];

  const justificaciones = [
    'Criterio ilustrativo de análisis teórico (no es encuesta).',
    'Base P1: presencia territorial y brigadas en barrios (estimación teórica, no encuesta).',
    'Base P2: militancia fija e historial electoral del partido (estimación teórica).',
    'Base P3: arrastre de listas y alianzas locales inscritas (estimación teórica).',
    'Base P4: desgaste por exposición pública y nivel de rechazo (estimación teórica).',
    'Base P5: afinidad con votantes que buscan renovación (estimación teórica).',
  ];

  let ultimoPaso = -1;

  function actualizarTabla(pasoActivo) {
    if (pasoActivo === ultimoPaso) return;
    ultimoPaso = pasoActivo;
    const idxClamped = Math.min(Math.max(0, pasoActivo), 5);
    const vals = acumulados[idxClamped];
    const notaJust = justificaciones[idxClamped];

    const filasHtml = filasDatos
      .map((f, idx) => {
        const activa = idx + 1 === pasoActivo;
        const revelada = idx + 1 <= pasoActivo;
        const bg = activa ? '#FEF3C7' : idx % 2 === 0 ? '#FFFFFF' : '#F4F6F9';
        const txt = activa ? '#B91C1C' : '#1E293B';
        const valCol = revelada ? '#161616' : '#94A3B8';
        return `<div style="display:grid;grid-template-columns:1.9fr 1fr 1fr 1fr;padding:5px 14px;background:${bg};border-top:1px solid #E2E8F0;align-items:center;font-size:16px;">
          <span style="font-weight:800;color:${txt};">${f.nombre}</span>
          <span style="text-align:center;font-weight:900;color:${valCol};">${revelada ? f.fig : '—'}</span>
          <span style="text-align:center;font-weight:900;color:${valCol};">${revelada ? f.dur : '—'}</span>
          <span style="text-align:center;font-weight:900;color:${valCol};">${revelada ? f.alt : '—'}</span>
        </div>`;
      })
      .join('');

    el.innerHTML = `
      <div style="display:grid;grid-template-columns:1.9fr 1fr 1fr 1fr;padding:8px 14px;background:#E2E8F0;border-bottom:2px solid #141414;font-size:15px;font-weight:900;letter-spacing:0.03em;">
        <span style="color:#1E293B;">5 PRUEBAS (100%)</span>
        <span style="text-align:center;color:#5B21B6;">FIGUEROA</span>
        <span style="text-align:center;color:#A16207;">DURÁN</span>
        <span style="text-align:center;color:#15803D;">ALTAMIRANO</span>
      </div>
      ${filasHtml}
      <div style="display:grid;grid-template-columns:1.9fr 1fr 1fr 1fr;padding:8px 14px;background:#EFF6FF;border-top:2.5px solid #141414;align-items:center;font-size:19px;font-weight:900;">
        <span style="color:#1E3A5F;">PROMEDIO / 10</span>
        <span style="text-align:center;color:#6D28D9;">${vals[0]}</span>
        <span style="text-align:center;color:#B45309;">${vals[1]}</span>
        <span style="text-align:center;color:#16A34A;">${vals[2]}</span>
      </div>
      <div style="padding:6px 14px;background:#FFFBEB;border-top:1.5px solid #CBD5E1;font-size:13.5px;font-weight:700;color:#475569;text-align:center;">
        ${notaJust}
      </div>
    `;
  }

  function fijarVisibilidad(factor0a1) {
    const f = Math.max(0, Math.min(1, factor0a1));
    if (f <= 0.01) {
      el.style.opacity = '0';
      el.style.transform = 'translateY(340px)';
    } else {
      el.style.opacity = String(f);
      el.style.transform = `translateY(${((1 - f) * 260).toFixed(1)}px)`;
    }
  }

  actualizarTabla(0);
  fijarVisibilidad(0);

  return {
    actualizarTabla,
    fijarVisibilidad,
  };
}

/**
 * Crea la corona / medalla 3D "#1" que salta entre líderes durante los Actos 3 y 4.
 */
export function crearCoronaLider() {
  const grupo = new THREE.Group();
  grupo.name = 'corona_lider_1';

  const disco = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.32, 0.08, 24),
    crearMaterialToon(0xfacc15)
  );
  disco.rotation.x = Math.PI / 2;
  disco.castShadow = true;
  agregarAristasNegras(disco, { anguloUmbral: 26 });
  grupo.add(disco);

  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const c = canvas.getContext('2d');
  c.fillStyle = '#FACC15';
  c.fillRect(0, 0, 128, 128);
  c.fillStyle = '#141414';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.font = '900 72px "Bahnschrift", "Segoe UI", sans-serif';
  c.fillText('#1', 64, 68);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.generateMipmaps = false;

  const cara = new THREE.Mesh(
    new THREE.CircleGeometry(0.28, 24),
    new THREE.MeshBasicMaterial({ map: tex })
  );
  cara.position.z = 0.044;
  cara.userData.sinContorno = true;
  grupo.add(cara);

  return grupo;
}

/**
 * Crea el sello 3D "EMPATE TÉCNICO" que cae frente a las barras en Beat 24.
 */
export function crearSelloEmpate() {
  const grupo = new THREE.Group();
  grupo.name = 'sello_empate_tecnico';

  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 192;
  const c = canvas.getContext('2d');
  c.fillStyle = 'rgba(229, 57, 46, 0.94)';
  c.fillRect(0, 0, 768, 192);
  c.strokeStyle = '#FFFFFF';
  c.lineWidth = 14;
  c.strokeRect(10, 10, 748, 172);
  c.fillStyle = '#FFFFFF';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.font = '900 74px "Bahnschrift", "Segoe UI", sans-serif';
  c.fillText('EMPATE TÉCNICO', 384, 100);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.generateMipmaps = false;

  const placa = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 0.85, 0.08),
    crearMaterialToon(0xe5392e)
  );
  agregarAristasNegras(placa, { anguloUmbral: 26 });
  grupo.add(placa);

  const frente = new THREE.Mesh(
    new THREE.PlaneGeometry(3.34, 0.80),
    new THREE.MeshBasicMaterial({ map: tex })
  );
  frente.position.z = 0.045;
  frente.userData.sinContorno = true;
  grupo.add(frente);

  return grupo;
}

/**
 * Crea la balanza 3D gigante para Beat 27 en el Parque Central de Catamayo.
 * Permite inclinar el brazo hacia izquierda (Estructura > 50%) o derecha (Cambio > 40%).
 */
export function crearBalanzaEscenarios() {
  const grupo = new THREE.Group();
  grupo.name = 'balanza_escenarios_3d';

  const matMetal = crearMaterialToon(0x2d3748);
  const matDorado = crearMaterialToon(0xd4a63a);

  // Pedestal central
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.58, 0.22, 16), matMetal);
  base.position.y = 0.11;
  base.castShadow = true;
  agregarAristasNegras(base, { anguloUmbral: 26 });
  grupo.add(base);

  const poste = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 2.25, 12), matMetal);
  poste.position.y = 1.25;
  poste.castShadow = true;
  agregarAristasNegras(poste, { anguloUmbral: 26 });
  grupo.add(poste);

  const pivoteBarra = new THREE.Group();
  pivoteBarra.position.set(0, 2.35, 0);
  grupo.add(pivoteBarra);

  const viga = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.12, 0.12), matDorado);
  viga.castShadow = true;
  agregarAristasNegras(viga, { anguloUmbral: 26 });
  pivoteBarra.add(viga);

  function crearPlatillo(x, colorHex) {
    const p = new THREE.Group();
    p.position.set(x, 0, 0);
    const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.72, 8), matMetal);
    cable.position.y = -0.36;
    p.add(cable);
    const plato = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.42, 0.10, 18), crearMaterialToon(colorHex));
    plato.position.y = -0.74;
    plato.castShadow = true;
    agregarAristasNegras(plato, { anguloUmbral: 26 });
    p.add(plato);
    pivoteBarra.add(p);
    return p;
  }

  const platilloIzq = crearPlatillo(-1.55, 0x6d28d9);
  const platilloDer = crearPlatillo(1.55, 0x16a34a);

  /**
   * @param {number} inclinacion -1 (Estructura izq abajo) a +1 (Cambio der abajo)
   */
  function fijarInclinacion(inclinacion) {
    const ang = -inclinacion * 0.24;
    pivoteBarra.rotation.z = ang;
    platilloIzq.rotation.z = -ang;
    platilloDer.rotation.z = -ang;
  }

  fijarInclinacion(0);

  return { grupo, fijarInclinacion };
}
