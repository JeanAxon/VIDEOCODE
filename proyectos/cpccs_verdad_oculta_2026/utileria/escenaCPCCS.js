// Utilería 3D 100% animada cel-shaded para cpccs_verdad_oculta_2026.
// Tipografía grande de alto contraste, cero traspasos y cuarta pared siempre abierta.
import * as THREE from 'three';
import { crearMaterialToon, agregarAristasNegras, crearAleatorio, PALETA } from '@motor/materiales.js';
import { easing, mezclar, progresoTramo } from '@motor/escenaBase.js';
import { crearBarraDatos3D } from '@libreria/graficosDatos.js';
import { crearTexturaMadera } from '@libreria/madera.js';

const FUENTE = '"Futura Md BT", "Bahnschrift", "Montserrat", "Segoe UI", sans-serif';

export function crearTexturaPlaca({
  ancho = 512,
  alto = 256,
  fondo = '#ffffff',
  borde = '#141414',
  colorCabecera = null,
  textoCabecera = '',
  textoPrincipal = '',
  textoSecundario = '',
  colorTexto = '#111111',
  tamPrincipal = 68,
  tamSecundario = 34,
} = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = ancho;
  canvas.height = alto;
  const c = canvas.getContext('2d');

  c.fillStyle = fondo;
  c.fillRect(0, 0, ancho, alto);

  if (colorCabecera) {
    c.fillStyle = colorCabecera;
    c.fillRect(0, 0, ancho, alto * 0.30);
    if (textoCabecera) {
      c.fillStyle = '#ffffff';
      c.font = `900 ${Math.round(alto * 0.145)}px ${FUENTE}`;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(textoCabecera, ancho / 2, alto * 0.155);
    }
  }

  c.strokeStyle = borde;
  c.lineWidth = 10;
  c.strokeRect(5, 5, ancho - 10, alto - 10);

  const centroY = colorCabecera ? alto * 0.62 : alto * 0.48;
  c.fillStyle = colorTexto;
  c.font = `900 ${tamPrincipal}px ${FUENTE}`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(textoPrincipal, ancho / 2, textoSecundario ? centroY - 22 : centroY);

  if (textoSecundario) {
    c.fillStyle = '#1f2937';
    c.font = `800 ${tamSecundario}px ${FUENTE}`;
    c.fillText(textoSecundario, ancho / 2, centroY + 38);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function crearDioramaPastel() {
  const grupo = new THREE.Group();
  const suelo = new THREE.Mesh(new THREE.PlaneGeometry(42, 42), crearMaterialToon(0xf4d2ae));
  suelo.rotation.x = -Math.PI / 2;
  suelo.receiveShadow = true;
  suelo.userData.sinContorno = true;
  grupo.add(suelo);

  const tarima = new THREE.Mesh(new THREE.CylinderGeometry(3.5, 3.7, 0.08, 48), crearMaterialToon(0xfde8d0));
  tarima.position.y = 0.04;
  tarima.receiveShadow = true;
  agregarAristasNegras(tarima, { anguloUmbral: 32, opacidad: 0.45 });
  grupo.add(tarima);

  const aro = new THREE.Mesh(new THREE.TorusGeometry(3.56, 0.048, 10, 48), crearMaterialToon(0xf97316));
  aro.rotation.x = Math.PI / 2;
  aro.position.y = 0.085;
  grupo.add(aro);

  return { grupo };
}

export function crearUrnaCPCCS() {
  const grupo = new THREE.Group();
  const cuerpo = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.6, 1.5), crearMaterialToon(0xf8fafc));
  cuerpo.position.y = 0.88;
  cuerpo.castShadow = true;
  cuerpo.receiveShadow = true;
  agregarAristasNegras(cuerpo);
  grupo.add(cuerpo);

  const tapa = new THREE.Mesh(new THREE.BoxGeometry(2.16, 0.16, 1.66), crearMaterialToon(0xea580c));
  tapa.position.y = 1.74;
  tapa.castShadow = true;
  agregarAristasNegras(tapa);
  grupo.add(tapa);

  const ranura = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.05, 0.12), crearMaterialToon(0x141414));
  ranura.position.y = 1.82;
  grupo.add(ranura);

  const placa = new THREE.Mesh(
    new THREE.PlaneGeometry(1.56, 0.82),
    new THREE.MeshBasicMaterial({
      map: crearTexturaPlaca({
        fondo: '#fff7ed',
        colorCabecera: '#ea580c',
        textoCabecera: 'ECUADOR 2026',
        textoPrincipal: 'CPCCS',
        textoSecundario: 'QUINTO PODER',
        tamPrincipal: 70,
        tamSecundario: 28,
      }),
    })
  );
  placa.userData.sinContorno = true;
  placa.position.set(0, 0.92, 0.765);
  grupo.add(placa);

  return { grupo };
}

export function crearPapeletaAnimada({ texturaRetrato = null } = {}) {
  const grupo = new THREE.Group();
  const hoja = new THREE.Mesh(
    new THREE.BoxGeometry(2.15, 1.56, 0.06),
    [
      crearMaterialToon(0xea580c),
      crearMaterialToon(0xea580c),
      crearMaterialToon(0xea580c),
      crearMaterialToon(0xea580c),
      new THREE.MeshBasicMaterial({
        map: crearTexturaPlaca({
          fondo: '#f8d5bd',
          colorCabecera: '#ea580c',
          textoCabecera: 'CPCCS · PUEBLOS',
          textoPrincipal: '      P1',
          textoSecundario: 'MARTHA TOAPANTA',
          tamPrincipal: 72,
          tamSecundario: 32,
        }),
      }),
      crearMaterialToon(0xf8d5bd),
    ]
  );
  hoja.castShadow = true;
  agregarAristasNegras(hoja);
  grupo.add(hoja);

  if (texturaRetrato) {
    const mini = new THREE.Mesh(
      new THREE.PlaneGeometry(0.56, 0.56),
      new THREE.MeshBasicMaterial({ map: texturaRetrato, transparent: true, alphaTest: 0.15 })
    );
    mini.userData.sinContorno = true;
    mini.position.set(-0.56, 0.02, 0.045);
    grupo.add(mini);
  }

  const cruz = new THREE.Group();
  const matRojo = crearMaterialToon(0xe5392e);
  const b1 = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.15, 0.045), matRojo);
  b1.rotation.z = Math.PI / 4;
  const b2 = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.15, 0.045), matRojo);
  b2.rotation.z = -Math.PI / 4;
  cruz.add(b1, b2);
  cruz.position.z = 0.055;
  cruz.visible = false;
  grupo.add(cruz);

  return { grupo, cruz };
}

export function crearCheque3D() {
  const grupo = new THREE.Group();
  const cuerpo = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.38, 0.09), crearMaterialToon(0xf0fdf4));
  cuerpo.castShadow = true;
  agregarAristasNegras(cuerpo);
  grupo.add(cuerpo);

  const cara = new THREE.Mesh(
    new THREE.PlaneGeometry(2.7, 1.28),
    new THREE.MeshBasicMaterial({
      map: crearTexturaPlaca({
        ancho: 640,
        alto: 300,
        fondo: '#ecfdf5',
        borde: '#15803d',
        colorCabecera: '#16a34a',
        textoCabecera: 'SUELDO MENSUAL · CPCCS',
        textoPrincipal: '$4.283 / MES',
        textoSecundario: 'SIN CONTAR DÉCIMOS NI BENEFICIOS',
        colorTexto: '#14532d',
        tamPrincipal: 84,
        tamSecundario: 28,
      }),
    })
  );
  cara.userData.sinContorno = true;
  cara.position.z = 0.052;
  grupo.add(cara);

  return { grupo };
}

export function crearPilasSueldo4Anios() {
  const grupo = new THREE.Group();
  const anios = ['2027', '2028', '2029', '2030'];
  const barras = anios.map((a, idx) => {
    const b = crearBarraDatos3D({
      colorHex: idx === 3 ? 0xea580c : 0x16a34a,
      ancho: 0.92,
      profundidad: 0.78,
      nombre: `anio_${a}`,
    });
    b.grupo.position.set((idx - 1.5) * 1.12, 0.08, 0);
    grupo.add(b.grupo);
    return { b, a, idx };
  });

  function actualizar(progreso) {
    barras.forEach(({ b, a, idx }) => {
      const p = progresoTramo(progreso, idx * 0.16, 0.35 + idx * 0.16, easing.easeOutCubic);
      const alturaObjetivo = 0.9 + (idx + 1) * 0.62;
      b.fijarAltura(Math.max(0.36, alturaObjetivo * p));
      const acumulado = Math.round(((idx + 1) * 51.4) * p);
      b.fijarPlaca(`$${acumulado}K`, { nombre: a, etiquetaSuperior: 'ACUM.' });
      b.fijarLider(idx === 3 && p > 0.85, progreso * 4);
    });
  }

  return { grupo, actualizar };
}

export function crearEdificioCPCCS() {
  const grupo = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(2.5, 2.2, 1.5), crearMaterialToon(0xf1f5f9));
  base.position.y = 1.18;
  base.castShadow = true;
  agregarAristasNegras(base);
  grupo.add(base);

  const techo = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.24, 1.7), crearMaterialToon(0x1e3a8a));
  techo.position.y = 2.4;
  techo.castShadow = true;
  agregarAristasNegras(techo);
  grupo.add(techo);

  const cartel = new THREE.Mesh(
    new THREE.PlaneGeometry(2.3, 1.15),
    new THREE.MeshBasicMaterial({
      map: crearTexturaPlaca({
        fondo: '#ffffff',
        colorCabecera: '#1e3a8a',
        textoCabecera: 'PRESUPUESTO ANUAL',
        textoPrincipal: '$7,45 M',
        textoSecundario: 'MAYORÍA EN NÓMINA',
        colorTexto: '#ea580c',
        tamPrincipal: 84,
        tamSecundario: 32,
      }),
    })
  );
  cartel.userData.sinContorno = true;
  cartel.position.set(0, 1.32, 0.77);
  grupo.add(cartel);

  return { grupo };
}

export function crearLibroConstitucion2008() {
  const grupo = new THREE.Group();
  const paginas = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.34, 1.7), crearMaterialToon(0xfefce8));
  paginas.position.y = 0.25;
  paginas.castShadow = true;
  agregarAristasNegras(paginas);
  grupo.add(paginas);

  const pivoteTapa = new THREE.Group();
  pivoteTapa.position.set(-1.12, 0.44, 0);
  grupo.add(pivoteTapa);

  const tapa = new THREE.Mesh(new THREE.BoxGeometry(2.34, 0.1, 1.76), crearMaterialToon(0x1e3a8a));
  tapa.position.set(1.17, 0.04, 0);
  tapa.castShadow = true;
  agregarAristasNegras(tapa);
  pivoteTapa.add(tapa);

  const caraTapa = new THREE.Mesh(
    new THREE.PlaneGeometry(2.15, 1.56),
    new THREE.MeshBasicMaterial({
      map: crearTexturaPlaca({
        fondo: '#1e3a8a',
        borde: '#eab308',
        textoPrincipal: '2008',
        textoSecundario: 'MONTECRISTI',
        colorTexto: '#facc15',
        tamPrincipal: 86,
        tamSecundario: 38,
      }),
    })
  );
  caraTapa.userData.sinContorno = true;
  caraTapa.rotation.x = -Math.PI / 2;
  caraTapa.position.set(1.17, 0.095, 0);
  pivoteTapa.add(caraTapa);

  const placa = new THREE.Mesh(
    new THREE.BoxGeometry(2.15, 1.05, 0.14),
    crearMaterialToon(0xf97316)
  );
  agregarAristasNegras(placa);
  const caraPlaca = new THREE.Mesh(
    new THREE.PlaneGeometry(2.05, 0.96),
    new THREE.MeshBasicMaterial({
      map: crearTexturaPlaca({
        fondo: '#ea580c',
        textoPrincipal: 'CPCCS 2008',
        textoSecundario: 'QUINTO PODER',
        colorTexto: '#ffffff',
        tamPrincipal: 70,
        tamSecundario: 34,
      }),
    })
  );
  caraPlaca.userData.sinContorno = true;
  caraPlaca.position.z = 0.076;
  placa.add(caraPlaca);
  grupo.add(placa);

  function actualizar(progreso) {
    const pA = progresoTramo(progreso, 0.1, 0.52, easing.easeInOutCubic);
    const pP = progresoTramo(progreso, 0.34, 0.8, easing.easeOutBack);
    pivoteTapa.rotation.z = pA * 2.15;
    placa.position.set(0.15, mezclar(0.45, 1.6, pP), 0);
    placa.scale.setScalar(Math.max(0.01, pP));
  }

  return { grupo, actualizar };
}

export function crearCincoPoderes() {
  const grupo = new THREE.Group();
  const nombres = ['EJECUTIVO', 'LEGISLATIVO', 'JUDICIAL', 'ELECTORAL', 'CPCCS'];
  const colores = [0x64748b, 0x64748b, 0x64748b, 0x64748b, 0xf97316];
  const pilares = nombres.map((n, i) => {
    const b = crearBarraDatos3D({ colorHex: colores[i], ancho: 0.74, profundidad: 0.72, nombre: `poder_${i}` });
    b.grupo.position.set((i - 2) * 0.92, 0.08, 0);
    grupo.add(b.grupo);
    return { b, n, i };
  });

  function actualizar(progreso) {
    pilares.forEach(({ b, n, i }) => {
      const p = progresoTramo(progreso, i * 0.12, 0.34 + i * 0.12, easing.easeOutCubic);
      const h = i === 4 ? 2.95 : 1.95;
      b.fijarAltura(Math.max(0.36, h * p));
      b.fijarPlaca(String(i + 1), { nombre: n, etiquetaSuperior: i === 4 ? '5° PODER' : 'FUNCIÓN', destacarCabecera: i === 4 });
      b.fijarLider(i === 4 && p > 0.85, progreso * 5);
    });
  }

  return { grupo, actualizar };
}

export function crearPanelAutoridades() {
  const grupo = new THREE.Group();
  const cargos = [
    { x: -1.5, y: 2.3, t: 'FISCALÍA', c: '#dc2626' },
    { x: 0.0, y: 2.3, t: 'CONTRALORÍA', c: '#2563eb' },
    { x: 1.5, y: 2.3, t: 'CNE / TCE', c: '#ea580c' },
    { x: -1.5, y: 1.15, t: 'JUDICATURA', c: '#7c3aed' },
    { x: 0.0, y: 1.15, t: 'DEFENSORÍA', c: '#0d9488' },
    { x: 1.5, y: 1.15, t: 'SUPERINTEND.', c: '#b45309' },
  ];

  const placas = cargos.map((d) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.84, 0.14), crearMaterialToon(0xffffff));
    m.position.set(d.x, d.y, 0);
    m.castShadow = true;
    agregarAristasNegras(m);
    const cara = new THREE.Mesh(
      new THREE.PlaneGeometry(1.24, 0.76),
      new THREE.MeshBasicMaterial({
        map: crearTexturaPlaca({
          ancho: 384,
          alto: 220,
          fondo: '#ffffff',
          colorCabecera: d.c,
          textoCabecera: 'DESIGNA',
          textoPrincipal: d.t,
          tamPrincipal: 46,
        }),
      })
    );
    cara.userData.sinContorno = true;
    cara.position.z = 0.078;
    m.add(cara);
    grupo.add(m);
    return m;
  });

  function actualizar(progreso) {
    placas.forEach((m, idx) => {
      const p = progresoTramo(progreso, idx * 0.1, 0.34 + idx * 0.1, easing.easeOutBack);
      m.scale.setScalar(Math.max(0.01, p));
    });
  }

  return { grupo, actualizar };
}

export function crearEscudoCorte() {
  const grupo = new THREE.Group();
  const escudo = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.9, 0.24), crearMaterialToon(0x1e293b));
  escudo.position.set(0, 1.25, 0);
  escudo.castShadow = true;
  agregarAristasNegras(escudo);
  grupo.add(escudo);

  const cara = new THREE.Mesh(
    new THREE.PlaneGeometry(2.15, 1.75),
    new THREE.MeshBasicMaterial({
      map: crearTexturaPlaca({
        ancho: 512,
        alto: 420,
        fondo: '#1e293b',
        borde: '#facc15',
        colorCabecera: '#b91c1c',
        textoCabecera: 'CORTE CONST.',
        textoPrincipal: 'FRENO',
        textoSecundario: 'EXIGE REFORMA MAYOR',
        colorTexto: '#facc15',
        tamPrincipal: 82,
        tamSecundario: 32,
      }),
    })
  );
  cara.userData.sinContorno = true;
  cara.position.set(0, 1.25, 0.13);
  grupo.add(cara);

  return { grupo };
}

export function crearSillasLigaAzul() {
  const grupo = new THREE.Group();
  const sillas = [];
  for (let i = 0; i < 4; i++) {
    const s = new THREE.Group();
    const x = (i - 1.5) * 1.15;
    s.position.set(x, 0.08, 0);
    const asiento = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.16, 0.72), crearMaterialToon(0x2563eb));
    asiento.position.y = 0.6;
    asiento.castShadow = true;
    agregarAristasNegras(asiento);
    s.add(asiento);

    const respaldo = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.82, 0.14), crearMaterialToon(0x1d4ed8));
    respaldo.position.set(0, 1.05, -0.30);
    respaldo.castShadow = true;
    agregarAristasNegras(respaldo);
    s.add(respaldo);

    const pata = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.56, 12), crearMaterialToon(0x334155));
    pata.position.y = 0.28;
    s.add(pata);

    grupo.add(s);
    sillas.push({ s, x });
  }

  function actualizar(progreso) {
    sillas.forEach(({ s }, idx) => {
      const p = progresoTramo(progreso, 0.2 + idx * 0.14, 0.45 + idx * 0.14, easing.easeInOutCubic);
      s.rotation.x = -p * 1.25;
      s.position.y = mezclar(0.08, 0.24, p);
    });
  }

  return { grupo, actualizar };
}

export function crearRelojProrroga() {
  const grupo = new THREE.Group();
  const cuerpo = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 0.28, 32), crearMaterialToon(0xf8fafc));
  cuerpo.rotation.x = Math.PI / 2;
  cuerpo.position.y = 1.55;
  cuerpo.castShadow = true;
  agregarAristasNegras(cuerpo);
  grupo.add(cuerpo);

  const aro = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.10, 12, 32), crearMaterialToon(0x2563eb));
  aro.position.y = 1.55;
  grupo.add(aro);

  const manecilla = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.85, 0.08), crearMaterialToon(0xe5392e));
  manecilla.position.set(0, 1.85, 0.18);
  grupo.add(manecilla);

  const cartel = new THREE.Mesh(
    new THREE.PlaneGeometry(2.2, 0.72),
    new THREE.MeshBasicMaterial({
      map: crearTexturaPlaca({
        fondo: '#fee2e2',
        borde: '#b91c1c',
        textoPrincipal: 'PRORROGADOS',
        colorTexto: '#b91c1c',
        tamPrincipal: 50,
      }),
    })
  );
  cartel.userData.sinContorno = true;
  cartel.position.set(0, 0.52, 0.22);
  grupo.add(cartel);

  return { grupo, manecilla };
}

export function crearMatriz40() {
  const grupo = new THREE.Group();
  const dintel = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.56, 0.28), crearMaterialToon(0x1e3a8a));
  dintel.position.set(0, 2.65, -1.5);
  agregarAristasNegras(dintel);
  grupo.add(dintel);

  const placaDintel = new THREE.Mesh(
    new THREE.PlaneGeometry(4.3, 0.46),
    new THREE.MeshBasicMaterial({
      map: crearTexturaPlaca({ ancho: 512, alto: 96, fondo: '#1e3a8a', textoPrincipal: '40 → 39 FUERA → 1', colorTexto: '#ffffff', tamPrincipal: 46 }),
    })
  );
  placaDintel.userData.sinContorno = true;
  placaDintel.position.set(0, 2.65, -1.35);
  grupo.add(placaDintel);

  const rng = crearAleatorio(2026);
  const fichas = [];
  const geo = new THREE.BoxGeometry(0.36, 0.5, 0.18);
  for (let i = 0; i < 40; i++) {
    const fila = Math.floor(i / 8);
    const col = i % 8;
    const esGanadora = i === 19;
    const mat = crearMaterialToon(esGanadora ? 0xf97316 : 0x60a5fa);
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = true;
    agregarAristasNegras(m, { opacidad: 0.65 });
    grupo.add(m);
    fichas.push({ m, mat, x: (col - 3.5) * 0.52, z: (fila - 2) * 0.52 + 0.15, esGanadora, r: rng() * 0.35 });
  }

  function actualizar(progreso) {
    const pFin = progresoTramo(progreso, 0.65, 0.96, easing.easeOutBack);
    for (const f of fichas) {
      if (f.esGanadora) {
        f.mat.color.setHex(0xf97316);
        f.m.position.set(mezclar(f.x, 0, pFin), 0.33 + mezclar(0, 0.5, pFin), mezclar(f.z, 0.6, pFin));
        f.m.scale.setScalar(mezclar(1.0, 2.0, pFin));
      } else {
        const pC = progresoTramo(progreso, 0.18 + f.r, 0.44 + f.r, easing.easeInOutCubic);
        f.mat.color.setHex(pC > 0.08 ? 0x94a3b8 : 0x60a5fa);
        f.m.position.set(f.x, mezclar(0.33, 0.14, pC), f.z);
        f.m.rotation.set(-Math.PI * 0.48 * pC, 0, 0);
        f.m.scale.setScalar(mezclar(1.0, 0.55, pC));
      }
    }
  }

  return { grupo, actualizar };
}

/**
 * Balanza electoral 3D SIN TRASPASOS (cruceta horizontal + 2 varillas verticales exteriores).
 */
export function crearBalanzaSinTraspasos() {
  const grupo = new THREE.Group();
  const matMetal = crearMaterialToon(0x334155);
  const matDorado = crearMaterialToon(0xeab308);

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.94, 0.24, 24), matMetal);
  base.position.y = 0.2;
  base.castShadow = true;
  agregarAristasNegras(base);
  grupo.add(base);

  const columna = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 2.75, 16), matMetal);
  columna.position.y = 1.68;
  columna.castShadow = true;
  agregarAristasNegras(columna);
  grupo.add(columna);

  const perno = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 12), matDorado);
  perno.position.set(0, 3.06, 0);
  grupo.add(perno);

  const pivote = new THREE.Group();
  pivote.position.set(0, 3.06, 0);
  grupo.add(pivote);

  const viga = new THREE.Mesh(new THREE.BoxGeometry(3.48, 0.16, 0.22), matDorado);
  viga.castShadow = true;
  agregarAristasNegras(viga);
  pivote.add(viga);

  function crearPlatillo({ x, colorPila, etiqueta }) {
    const soporte = new THREE.Group();
    soporte.position.set(x, 0, 0);

    const argolla = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 10), matDorado);
    argolla.position.set(0, -0.06, 0);
    soporte.add(argolla);

    const eslabon = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.24, 10), matMetal);
    eslabon.position.set(0, -0.18, 0);
    soporte.add(eslabon);

    const cruceta = new THREE.Mesh(new THREE.BoxGeometry(1.30, 0.075, 0.08), matDorado);
    cruceta.position.set(0, -0.30, 0);
    agregarAristasNegras(cruceta);
    soporte.add(cruceta);

    const geoVarilla = new THREE.CylinderGeometry(0.028, 0.028, 1.24, 8);
    const vIzq = new THREE.Mesh(geoVarilla, matMetal);
    vIzq.position.set(-0.62, -0.92, 0);
    soporte.add(vIzq);
    const vDer = new THREE.Mesh(geoVarilla, matMetal);
    vDer.position.set(0.62, -0.92, 0);
    soporte.add(vDer);

    const plato = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.62, 0.12, 24), matDorado);
    plato.position.y = -1.54;
    plato.castShadow = true;
    agregarAristasNegras(plato);
    soporte.add(plato);

    const alturaBase = 0.64;
    const pila = new THREE.Mesh(new THREE.BoxGeometry(0.84, alturaBase, 0.66), crearMaterialToon(colorPila));
    pila.position.y = -1.48 + alturaBase * 0.5;
    pila.castShadow = true;
    agregarAristasNegras(pila);
    soporte.add(pila);

    const cara = new THREE.Mesh(
      new THREE.PlaneGeometry(0.80, 0.44),
      new THREE.MeshBasicMaterial({
        map: crearTexturaPlaca({ ancho: 384, alto: 192, fondo: `#${colorPila.toString(16).padStart(6, '0')}`, textoPrincipal: etiqueta, colorTexto: '#ffffff', tamPrincipal: 70 }),
      })
    );
    cara.userData.sinContorno = true;
    cara.position.set(0, pila.position.y, 0.345);
    soporte.add(cara);

    pivote.add(soporte);
    return { soporte, pila, cara, alturaBase };
  }

  const plIzq = crearPlatillo({ x: -1.56, colorPila: 0xe5392e, etiqueta: 'NULO' });
  const plDer = crearPlatillo({ x: 1.56, colorPila: 0x1d4ed8, etiqueta: 'APARATO' });

  function fijarInclinacion(angRad, escIzq = 1.0, escDer = 1.0) {
    const a = Math.max(-0.24, Math.min(0.24, angRad));
    pivote.rotation.z = a;
    plIzq.soporte.rotation.z = -a;
    plDer.soporte.rotation.z = -a;
    for (const [pl, e] of [[plIzq, escIzq], [plDer, escDer]]) {
      const ec = Math.max(0.62, Math.min(1.38, e));
      const h = pl.alturaBase * ec;
      pl.pila.scale.y = ec;
      pl.pila.position.y = -1.48 + h * 0.5;
      pl.cara.position.y = pl.pila.position.y;
    }
  }

  return { grupo, fijarInclinacion };
}

export function crearSelloRojo({ texto = 'NO (>54%)' } = {}) {
  const grupo = new THREE.Group();
  const matMadera = crearMaterialToon(PALETA.maderaMedia, crearTexturaMadera({ semilla: 55, ancho: 256, alto: 256 }));
  const base = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.38, 0.98), crearMaterialToon(0xe5392e));
  base.position.y = 0.19;
  base.castShadow = true;
  agregarAristasNegras(base);
  grupo.add(base);

  const cuello = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 0.58, 16), matMadera);
  cuello.position.y = 0.64;
  grupo.add(cuello);

  const perilla = new THREE.Mesh(new THREE.SphereGeometry(0.30, 16, 14), matMadera);
  perilla.position.y = 1.02;
  grupo.add(perilla);

  const matCara = new THREE.MeshBasicMaterial({
    map: crearTexturaPlaca({ ancho: 512, alto: 128, fondo: '#e5392e', textoPrincipal: texto, colorTexto: '#ffffff', tamPrincipal: 56 }),
  });
  const cara = new THREE.Mesh(new THREE.PlaneGeometry(2.15, 0.34), matCara);
  cara.userData.sinContorno = true;
  cara.position.set(0, 0.19, 0.50);
  grupo.add(cara);

  const cacheTex = {};
  function fijarTexto(nuevoTexto) {
    if (!cacheTex[nuevoTexto]) {
      cacheTex[nuevoTexto] = crearTexturaPlaca({
        ancho: 512,
        alto: 128,
        fondo: '#e5392e',
        textoPrincipal: nuevoTexto,
        colorTexto: '#ffffff',
        tamPrincipal: 56,
      });
    }
    matCara.map = cacheTex[nuevoTexto];
    matCara.needsUpdate = true;
  }

  return { grupo, fijarTexto };
}

export function crearBarrasUmbral() {
  const grupo = new THREE.Group();
  const indep = crearBarraDatos3D({ colorHex: 0x64748b, ancho: 1.35, profundidad: 0.96, nombre: 'voto_indep' });
  indep.grupo.position.set(-1.15, 0.08, 0);
  grupo.add(indep.grupo);

  const maq = crearBarraDatos3D({ colorHex: 0xea580c, ancho: 1.35, profundidad: 0.96, nombre: 'maquinaria' });
  maq.grupo.position.set(1.15, 0.08, 0);
  grupo.add(maq.grupo);

  return { grupo, indep, maq };
}

export function crearCalendario2031() {
  const grupo = new THREE.Group();
  const cuerpo = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.0, 0.22), crearMaterialToon(0xffffff));
  cuerpo.position.y = 1.25;
  cuerpo.castShadow = true;
  agregarAristasNegras(cuerpo);
  grupo.add(cuerpo);

  const cara = new THREE.Mesh(
    new THREE.PlaneGeometry(2.48, 1.88),
    new THREE.MeshBasicMaterial({
      map: crearTexturaPlaca({
        ancho: 512,
        alto: 390,
        fondo: '#ffffff',
        colorCabecera: '#ea580c',
        textoCabecera: 'PERIODO CPCCS',
        textoPrincipal: '2027 – 2031',
        textoSecundario: 'CNE · FISCALÍA · CONTROL',
        tamPrincipal: 76,
        tamSecundario: 34,
      }),
    })
  );
  cara.userData.sinContorno = true;
  cara.position.set(0, 1.25, 0.12);
  grupo.add(cara);

  return { grupo };
}
