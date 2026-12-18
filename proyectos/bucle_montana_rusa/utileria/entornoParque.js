// utileria/entornoParque.js
// Escenario 3D del parque de atracciones cel-shaded (día y noche):
// colinas verdes, cielo, nubes, luna llena, estrellas, noria giratoria,
// árboles toon, estación de madera "ABRE MAÑANA", entrada "GRAN INAUGURACIÓN",
// pizarra de planos y telescopio del rival. 100% determinista.

import * as THREE from 'three';
import { crearTexturaLienzo } from '@libreria/texturasCanvas.js';

function crearAleatorio(semilla = 1) {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function crearMatToon(color, extras = {}) {
  return new THREE.MeshToonMaterial({ color, ...extras });
}

function agregarContorno(malla, color = 0x16121c) {
  const edges = new THREE.EdgesGeometry(malla.geometry, 28);
  const lineas = new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color }));
  malla.add(lineas);
  return lineas;
}

export function crearLetreroCanvas(texto, {
  anchoPx = 512,
  altoPx = 128,
  fondo = '#fff6e0',
  borde = '#c92a2a',
  colorTexto = '#b32020',
  tamFuente = 52,
} = {}) {
  const tex = crearTexturaLienzo(anchoPx, altoPx, (g) => {
    g.fillStyle = fondo;
    g.fillRect(0, 0, anchoPx, altoPx);
    g.strokeStyle = borde;
    g.lineWidth = 14;
    g.strokeRect(7, 7, anchoPx - 14, altoPx - 14);
    g.fillStyle = colorTexto;
    g.font = `900 ${tamFuente}px "Arial Black", Arial, sans-serif`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(texto, anchoPx / 2, altoPx / 2 + 2);
  });
  return tex;
}

export function crearNoria() {
  const grupo = new THREE.Group();
  const matMetal = crearMatToon(0xeef4fa);
  const matRojo = crearMatToon(0xd93829);
  const matAzul = crearMatToon(0x2b74c7);
  const matAmarillo = crearMatToon(0xf5c438);
  const matSoporte = crearMatToon(0x4b5563);

  const radio = 9.5;
  const alturaEje = 11.2;

  // Soportes en A
  for (const dz of [-1.2, 1.2]) {
    for (const s of [-1, 1]) {
      const pata = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.34, 12.6, 8), matSoporte);
      pata.position.set(s * 2.7, alturaEje * 0.5, dz);
      pata.rotation.z = s * 0.22;
      grupo.add(pata);
    }
  }

  // Rueda giratoria
  const rueda = new THREE.Group();
  rueda.position.set(0, alturaEje, 0);
  grupo.add(rueda);

  for (const dz of [-0.65, 0.65]) {
    const aro = new THREE.Mesh(new THREE.TorusGeometry(radio, 0.18, 8, 36), matRojo);
    aro.position.z = dz;
    rueda.add(aro);
    const aroInt = new THREE.Mesh(new THREE.TorusGeometry(radio * 0.65, 0.12, 8, 28), matAmarillo);
    aroInt.position.z = dz;
    rueda.add(aroInt);
  }

  const cabinas = [];
  const coloresCab = [matRojo, matAmarillo, matAzul];
  const nRayos = 12;
  for (let i = 0; i < nRayos; i++) {
    const ang = (i / nRayos) * Math.PI * 2;
    const rayo = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, radio * 2, 6), matMetal);
    rayo.rotation.z = ang;
    rueda.add(rayo);

    const cabina = new THREE.Group();
    cabina.position.set(Math.cos(ang) * radio, Math.sin(ang) * radio, 0);
    const caja = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.05, 1.15), coloresCab[i % 3]);
    caja.position.y = -0.65;
    agregarContorno(caja);
    cabina.add(caja);
    rueda.add(cabina);
    cabinas.push(cabina);
  }

  function actualizar(t) {
    rueda.rotation.z = t * 0.24;
    for (const c of cabinas) c.rotation.z = -rueda.rotation.z;
  }

  return { grupo, actualizar };
}

export function crearArbolToon(escala = 1, semilla = 1) {
  const rnd = crearAleatorio(semilla);
  const g = new THREE.Group();
  const matTronco = crearMatToon(0x7c4d2b);
  const tonoVerde = rnd() > 0.5 ? 0x3b8c3e : 0x4ca346;
  const matCopa = crearMatToon(tonoVerde);

  const tronco = new THREE.Mesh(new THREE.CylinderGeometry(0.22 * escala, 0.34 * escala, 1.9 * escala, 8), matTronco);
  tronco.position.y = 0.95 * escala;
  g.add(tronco);

  for (let i = 0; i < 3; i++) {
    const r = (1.3 - i * 0.22) * escala;
    const copa = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), matCopa);
    copa.position.set((i - 1) * 0.45 * escala, (2.3 + (i === 1 ? 0.65 : 0.1)) * escala, (i % 2 === 0 ? 0.2 : -0.2) * escala);
    agregarContorno(copa, 0x1b3b1e);
    g.add(copa);
  }
  return g;
}

export function crearNubeToon(escala = 1) {
  const g = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const bolitas = [
    [0, 0, 0, 1.3],
    [-1.1, -0.2, 0.1, 0.95],
    [1.15, -0.15, -0.1, 1.0],
    [0.45, 0.55, 0, 0.9],
    [-0.5, 0.45, 0.1, 0.85],
  ];
  for (const [x, y, z, r] of bolitas) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r * escala, 12, 10), mat);
    m.position.set(x * escala, y * escala, z * escala);
    g.add(m);
  }
  return g;
}

export function crearPizarraPlanos() {
  const g = new THREE.Group();
  const matMadera = crearMatToon(0xd4a36a);

  // Caballete
  for (const s of [-1, 1]) {
    const pata = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.5, 0.14), matMadera);
    pata.position.set(s * 0.9, 1.2, 0);
    pata.rotation.z = s * 0.08;
    agregarContorno(pata);
    g.add(pata);
  }

  // Pizarra azul blueprint con dibujo de círculo perfecto
  const texPlano = crearTexturaLienzo(512, 320, (c) => {
    c.fillStyle = '#12294a';
    c.fillRect(0, 0, 512, 320);
    c.strokeStyle = 'rgba(130, 195, 255, 0.22)';
    c.lineWidth = 2;
    for (let x = 0; x <= 512; x += 32) {
      c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 320); c.stroke();
    }
    for (let y = 0; y <= 320; y += 32) {
      c.beginPath(); c.moveTo(0, y); c.lineTo(512, y); c.stroke();
    }
    // Bucle circular en el plano
    c.strokeStyle = '#7ad4ff';
    c.lineWidth = 7;
    c.beginPath();
    c.moveTo(40, 255);
    c.lineTo(472, 255);
    c.stroke();
    c.beginPath();
    c.arc(256, 165, 90, 0, Math.PI * 2);
    c.stroke();
    // Etiquetas técnicas
    c.fillStyle = '#ffffff';
    c.font = 'bold 24px monospace';
    c.fillText('BUCLE 360° - COPIA EXACTA', 76, 44);
    c.fillStyle = '#ffe066';
    c.font = 'bold 20px monospace';
    c.fillText('R = CONSTANTE', 180, 172);
  });

  const tablero = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 1.65, 0.12),
    [
      matMadera, matMadera, matMadera, matMadera,
      new THREE.MeshBasicMaterial({ map: texPlano }),
      matMadera,
    ]
  );
  tablero.position.set(0, 1.75, 0.08);
  agregarContorno(tablero);
  g.add(tablero);
  return g;
}

export function crearTelescopio() {
  const g = new THREE.Group();
  const matLaton = crearMatToon(0xd4a437);
  const matTrípode = crearMatToon(0x4a3425);

  for (let i = 0; i < 3; i++) {
    const ang = (i / 3) * Math.PI * 2;
    const pata = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 2.2, 8), matTrípode);
    pata.position.set(Math.cos(ang) * 0.42, 0.95, Math.sin(ang) * 0.42);
    pata.rotation.z = Math.cos(ang) * 0.34;
    pata.rotation.x = -Math.sin(ang) * 0.34;
    g.add(pata);
  }

  const tubo = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.09, 1.65, 14), matLaton);
  tubo.rotation.z = Math.PI * 0.48;
  tubo.position.set(0.1, 2.0, 0);
  agregarContorno(tubo);
  g.add(tubo);
  return g;
}

export function crearEstacionMadera(textoCartel = 'ABRE MAÑANA') {
  const g = new THREE.Group();
  const matMadera = crearMatToon(0xa3683b);
  const matTecho = crearMatToon(0x2a3444);

  // Plataforma
  const piso = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.45, 7.5), matMadera);
  piso.position.set(0, 0.22, 0);
  agregarContorno(piso);
  g.add(piso);

  // Postes
  for (const x of [-3.2, 3.2]) {
    for (const z of [-3.2, 3.2]) {
      const poste = new THREE.Mesh(new THREE.BoxGeometry(0.32, 4.4, 0.32), matMadera);
      poste.position.set(x, 2.4, z);
      agregarContorno(poste);
      g.add(poste);
    }
  }

  // Techo
  const techo = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.35, 8.0), matTecho);
  techo.position.set(0, 4.7, 0);
  agregarContorno(techo);
  g.add(techo);

  // Cartel colgante
  const texCartel = crearLetreroCanvas(textoCartel, {
    fondo: '#f8f0dc',
    borde: '#c92a2a',
    colorTexto: '#c92a2a',
    tamFuente: 54,
  });
  const cartel = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 1.1, 0.14),
    new THREE.MeshBasicMaterial({ map: texCartel })
  );
  cartel.position.set(0, 3.85, 3.35);
  agregarContorno(cartel);
  g.add(cartel);

  return g;
}

export function crearEntradaInauguracion() {
  const g = new THREE.Group();
  const matPoste = crearMatToon(0xe8eef5);
  const matAlfombra = crearMatToon(0xc81d25);
  const matOro = crearMatToon(0xf4c430);

  // Alfombra roja
  const alfombra = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.08, 16), matAlfombra);
  alfombra.position.set(0, 0.05, 5);
  g.add(alfombra);

  // Bordes dorados
  for (const sx of [-1.75, 1.75]) {
    const borde = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 16), matOro);
    borde.position.set(sx, 0.06, 5);
    g.add(borde);
  }

  // Arco con cartel GRAN INAUGURACIÓN
  for (const sx of [-3.2, 3.2]) {
    const poste = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 4.8, 10), matPoste);
    poste.position.set(sx, 2.4, 0);
    agregarContorno(poste);
    g.add(poste);
  }

  const tex = crearLetreroCanvas('GRAN INAUGURACIÓN', {
    anchoPx: 640,
    altoPx: 128,
    fondo: '#fff9e6',
    borde: '#e03131',
    colorTexto: '#d92626',
    tamFuente: 48,
  });
  const cartel = new THREE.Mesh(
    new THREE.BoxGeometry(6.8, 1.2, 0.18),
    new THREE.MeshBasicMaterial({ map: tex })
  );
  cartel.position.set(0, 4.4, 0);
  agregarContorno(cartel);
  g.add(cartel);

  // Globos flotantes
  const globos = [];
  const cols = [0xe63946, 0xffbe0b, 0x3a86ff, 0x2ec4b6];
  for (let i = 0; i < 6; i++) {
    const globo = new THREE.Group();
    const x = (i < 3 ? -3.4 - i * 0.5 : 3.4 + (i - 3) * 0.5);
    const y = 5.4 + (i % 3) * 0.8;
    const z = (i % 2 === 0 ? -0.5 : 1.2);
    const esfera = new THREE.Mesh(new THREE.SphereGeometry(0.65, 14, 12), crearMatToon(cols[i % cols.length]));
    globo.add(esfera);
    const hilo = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 2.2, 4), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    hilo.position.y = -1.6;
    globo.add(hilo);
    globo.position.set(x, y, z);
    g.add(globo);
    globos.push({ globo, yBase: y, fase: i * 1.1 });
  }

  function actualizar(t) {
    for (const b of globos) {
      b.globo.position.y = b.yBase + Math.sin(t * 2.2 + b.fase) * 0.28;
    }
  }

  return { grupo: g, actualizar };
}

/**
 * Construye el parque base completo (suelo, colinas, árboles, nubes, luna/estrellas y noria).
 * Permite alternar entre modo 'dia' y modo 'noche' instantáneamente.
 */
export function crearEntornoParque() {
  const grupo = new THREE.Group();

  const texCespedDia = crearTexturaLienzo(512, 512, (g) => {
    g.fillStyle = '#4eb848';
    g.fillRect(0, 0, 512, 512);
    const rndC = crearAleatorio(314);
    for (let i = 0; i < 950; i++) {
      const x = rndC() * 512;
      const y = rndC() * 512;
      g.strokeStyle = rndC() > 0.45 ? '#1f5e24' : '#7ae067';
      g.lineWidth = 2.2;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + (rndC() - 0.5) * 10, y - 10 - rndC() * 14);
      g.stroke();
    }
    // Flores y guijarros sutiles estilo parque ilustrado
    for (let i = 0; i < 120; i++) {
      g.fillStyle = i % 3 === 0 ? '#fff3a1' : i % 3 === 1 ? '#ffffff' : '#ff9f68';
      g.fillRect(rndC() * 512, rndC() * 512, 4, 4);
    }
  });
  texCespedDia.wrapS = THREE.RepeatWrapping;
  texCespedDia.wrapT = THREE.RepeatWrapping;
  texCespedDia.repeat.set(22, 22);

  const texCespedNoche = crearTexturaLienzo(512, 512, (g) => {
    g.fillStyle = '#183629';
    g.fillRect(0, 0, 512, 512);
    const rndC = crearAleatorio(315);
    for (let i = 0; i < 950; i++) {
      const x = rndC() * 512;
      const y = rndC() * 512;
      g.strokeStyle = rndC() > 0.45 ? '#0b1e17' : '#3a7a60';
      g.lineWidth = 2.2;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + (rndC() - 0.5) * 10, y - 10 - rndC() * 14);
      g.stroke();
    }
    for (let i = 0; i < 90; i++) {
      g.fillStyle = '#74c0fc';
      g.fillRect(rndC() * 512, rndC() * 512, 3, 3);
    }
  });
  texCespedNoche.wrapS = THREE.RepeatWrapping;
  texCespedNoche.wrapT = THREE.RepeatWrapping;
  texCespedNoche.repeat.set(22, 22);

  const matSueloDia = crearMatToon(0xffffff, { map: texCespedDia });
  const matSueloNoche = crearMatToon(0xffffff, { map: texCespedNoche });
  const matColinaDia = crearMatToon(0x3ea13d);
  const matColinaNoche = crearMatToon(0x132b23);

  // Suelo amplio
  const suelo = new THREE.Mesh(new THREE.PlaneGeometry(180, 180), matSueloDia);
  suelo.rotation.x = -Math.PI / 2;
  suelo.receiveShadow = true;
  grupo.add(suelo);

  // Colinas lejanas
  const colinas = [];
  const specsColinas = [
    [-26, -38, 22, 6.5],
    [22, -42, 26, 7.5],
    [-4, -48, 30, 8.0],
    [-38, -18, 18, 5.0],
    [40, -20, 20, 5.5],
  ];
  for (const [x, z, r, h] of specsColinas) {
    const c = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), matColinaDia);
    c.scale.set(1, h / r, 0.85);
    c.position.set(x, -0.4, z);
    grupo.add(c);
    colinas.push(c);
  }

  // Árboles distribuidos determinísticamente
  const rnd = crearAleatorio(42);
  const arbolesPos = [
    [-16, -10], [-21, -18], [-12, -24], [14, -14], [21, -22],
    [11, -28], [-25, -2], [26, -6], [-8, -32], [18, -32],
  ];
  arbolesPos.forEach(([x, z], idx) => {
    const a = crearArbolToon(0.9 + rnd() * 0.55, idx + 7);
    a.position.set(x, 0, z);
    grupo.add(a);
  });

  // Cerca de madera y banderines de feria al fondo del parque (añade profundidad y textura)
  const matCerca = crearMatToon(0xb87a46);
  const coloresBanderin = [0xe63946, 0xffbe0b, 0x3a86ff, 0x2ec4b6, 0xfb5607];
  for (let x = -22; x <= 22; x += 2.6) {
    const poste = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.35, 0.18), matCerca);
    poste.position.set(x, 0.68, -9.5);
    agregarContorno(poste);
    grupo.add(poste);
    const banderin = new THREE.Mesh(
      new THREE.ConeGeometry(0.32, 0.55, 3),
      crearMatToon(coloresBanderin[Math.abs(Math.round(x)) % coloresBanderin.length])
    );
    banderin.rotation.x = Math.PI;
    banderin.position.set(x + 1.3, 2.25, -9.5);
    agregarContorno(banderin);
    grupo.add(banderin);
  }
  const travesano = new THREE.Mesh(new THREE.BoxGeometry(46, 0.14, 0.14), matCerca);
  travesano.position.set(0, 1.0, -9.5);
  agregarContorno(travesano);
  grupo.add(travesano);

  // Noria giratoria al fondo derecho
  const noria = crearNoria();
  noria.grupo.position.set(17, 0, -24);
  noria.grupo.rotation.y = -0.35;
  grupo.add(noria.grupo);

  // Nubes diurnas
  const grupoNubes = new THREE.Group();
  const nubes = [];
  // Más nubes y silueta de carpa de feria para profundidad en cualquier ángulo
  const posNubes = [
    [-14, 18, -28, 1.5],
    [10, 21, -34, 1.8],
    [-2, 16, -24, 1.2],
    [24, 17, -30, 1.4],
    [-22, 13, -18, 1.1],
    [16, 12, -16, 1.15],
    [0, 11, -18, 0.95],
  ];
  for (const [x, y, z, s] of posNubes) {
    const n = crearNubeToon(s);
    n.position.set(x, y, z);
    grupoNubes.add(n);
    nubes.push({ n, xBase: x });
  }
  grupo.add(grupoNubes);

  // Luna llena + estrellas nocturnas
  const grupoNoche = new THREE.Group();
  const luna = new THREE.Mesh(
    new THREE.SphereGeometry(3.2, 20, 16),
    new THREE.MeshBasicMaterial({ color: 0xf7f9ff })
  );
  luna.position.set(5, 19, -36);
  grupoNoche.add(luna);

  const haloLuna = new THREE.Mesh(
    new THREE.SphereGeometry(4.6, 20, 16),
    new THREE.MeshBasicMaterial({ color: 0x9ec5ff, transparent: true, opacity: 0.22 })
  );
  haloLuna.position.copy(luna.position);
  grupoNoche.add(haloLuna);

  const matEstrella = new THREE.MeshBasicMaterial({ color: 0xfff8d6 });
  const rndEst = crearAleatorio(99);
  for (let i = 0; i < 140; i++) {
    const est = new THREE.Mesh(new THREE.SphereGeometry(0.14 + rndEst() * 0.16, 6, 6), matEstrella);
    est.position.set((rndEst() - 0.5) * 85, 4 + rndEst() * 26, -32 - rndEst() * 16);
    grupoNoche.add(est);
  }
  // Nubes nocturnas sutiles con borde iluminado por la luna
  const matNubeNoche = new THREE.MeshBasicMaterial({ color: 0x264173, transparent: true, opacity: 0.7 });
  for (const [nx, ny, nz] of [[-12, 12, -26], [10, 14, -28], [-2, 8, -22], [18, 9, -24]]) {
    const nn = new THREE.Mesh(new THREE.BoxGeometry(6.5, 1.1, 0.5), matNubeNoche);
    nn.position.set(nx, ny, nz);
    agregarContorno(nn, 0x4c73b8);
    grupoNoche.add(nn);
  }
  grupoNoche.visible = false;
  grupo.add(grupoNoche);

  function establecerModo(ctx, modo = 'dia') {
    const esNoche = modo === 'noche';
    suelo.material = esNoche ? matSueloNoche : matSueloDia;
    for (const c of colinas) c.material = esNoche ? matColinaNoche : matColinaDia;
    grupoNubes.visible = !esNoche;
    grupoNoche.visible = esNoche;

    if (ctx?.escena) {
      const hexFondo = esNoche ? 0x0f1f3d : 0x5291de;
      ctx.escena.background = new THREE.Color(hexFondo);
      ctx.escena.fog = new THREE.Fog(esNoche ? 0x16294d : 0xaad0f5, 26, 95);
    }
    if (ctx?.luzSol) {
      ctx.luzSol.intensity = esNoche ? 0.65 : 1.65;
      ctx.luzSol.color.setHex(esNoche ? 0x9ec5ff : 0xfffdf2);
    }
    if (ctx?.luzHemi) {
      ctx.luzHemi.intensity = esNoche ? 0.45 : 0.92;
    }
  }

  function actualizar(t) {
    noria.actualizar(t);
    for (let i = 0; i < nubes.length; i++) {
      nubes[i].n.position.x = nubes[i].xBase + Math.sin(t * 0.18 + i) * 1.6;
    }
  }

  return { grupo, noria, establecerModo, actualizar };
}
