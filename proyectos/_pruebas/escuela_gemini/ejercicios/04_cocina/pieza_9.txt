import * as THREE from 'three';
import { malla, caja, bola, cilindro, tubo, mate, paño, madera, metal, lienzo } from '../../material/malla.js';

export function crear() {
  const g = new THREE.Group();
  const add = (...xs) => { xs.forEach((x) => g.add(x)); };

  // Materiales cálidos y claros en el estilo de la referencia
  const mPared = mate('#f2e9d6', { roughness: 0.85 });
  const mZocalo = mate('#faf6ec', { roughness: 0.7 });
  const mTecho = mate('#f7f2e7', { roughness: 0.9 });
  const mPiso = madera('#d5b182', 4, 4);
  const mMadera = madera('#c6925c', 2, 2);
  const mMaderaOsc = madera('#9e6c3f', 1, 2);
  const mMueble = mate('#dfece6', { roughness: 0.55 });
  const mEncimera = mate('#f7f3ea', { roughness: 0.45 });
  const mNevera = mate('#edf4f1', { roughness: 0.38 });
  const mBlanco = mate('#faf8f3', { roughness: 0.42 });
  const mTurq = paño('#6bc0c9', { rx: 8, ry: 8 });
  const mCoral = mate('#e5835c', { roughness: 0.45 });
  const mAmarillo = mate('#f1cb61', { roughness: 0.48 });
  const mOscuro = mate('#353b40', { roughness: 0.45 });
  const mCafe = mate('#4b2e1e', { roughness: 0.35 });
  const mPan = mate('#d69c52', { roughness: 0.78 });
  const mMantel = paño('#f7e8cc', { rx: 10, ry: 10 });
  const mMetal = metal();

  // Textura de azulejos para el salpicadero y paisaje para ventana y cuadro
  const texAzulejo = lienzo(256, 256, (c, w, h) => {
    c.fillStyle = '#f6f2e8'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#dfd6c5'; c.lineWidth = 4;
    for (let y = 0; y <= h; y += 64) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
    for (let y = 0; y < h; y += 64) {
      const off = (y / 64) % 2 ? 64 : 0;
      for (let x = off; x <= w; x += 128) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 64); c.stroke(); }
    }
  });
  texAzulejo.wrapS = texAzulejo.wrapT = THREE.RepeatWrapping; texAzulejo.repeat.set(3, 1);
  const mAzulejo = mate('#ffffff', { map: texAzulejo, roughness: 0.35 });

  const texPaisaje = lienzo(512, 512, (c, w, h) => {
    const gr = c.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#9bd3f0'); gr.addColorStop(0.65, '#d6eef9'); gr.addColorStop(1, '#eef7fb');
    c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.fillStyle = '#fbe173'; c.beginPath(); c.arc(w * 0.74, h * 0.24, 38, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#8cc97b'; c.beginPath(); c.arc(w * 0.28, h * 1.05, 230, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#6db36c'; c.beginPath(); c.arc(w * 0.82, h * 1.1, 240, 0, Math.PI * 2); c.fill();
  });

  // Cuarto: piso (y = 0), techo (y = 3.35), pared fondo (z = -1.9), pared derecha (x = 1.9)
  const piso = caja(5.2, 0.08, 5.2, mPiso, 0, -0.04, 0.2, 0.005); piso.castShadow = false;
  const techo = caja(5.2, 0.08, 5.2, mTecho, 0, 3.39, 0.2, 0.005); techo.receiveShadow = false;
  add(
    piso, techo,
    caja(4.6, 3.4, 0.14, mPared, 0.2, 1.7, -1.97, 0.01),
    caja(0.14, 3.4, 4.8, mPared, 1.97, 1.7, 0.4, 0.01),
    // Pared izquierda (x = -1.9) en 4 bloques sin bisel para vano real de ventana (z: -1.14 a -0.06, y: 1.05 a 2.25)
    malla(new THREE.BoxGeometry(0.14, 1.05, 4.8), mPared, -1.97, 0.525, 0.4),
    malla(new THREE.BoxGeometry(0.14, 1.15, 4.8), mPared, -1.97, 2.825, 0.4),
    malla(new THREE.BoxGeometry(0.14, 1.20, 0.86), mPared, -1.97, 1.65, -1.57),
    malla(new THREE.BoxGeometry(0.14, 1.20, 2.86), mPared, -1.97, 1.65, 1.37),
    // Zócalos
    caja(4.2, 0.10, 0.03, mZocalo, 0.0, 0.05, -1.89, 0.008),
    caja(0.03, 0.10, 4.6, mZocalo, -1.89, 0.05, 0.35, 0.008),
    caja(0.03, 0.10, 4.6, mZocalo, 1.89, 0.05, 0.35, 0.008),
  );

  // Ventana en pared izquierda (z centro = -0.60, y centro = 1.65)
  const wz = -0.60;
  const fondoVent = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 1.4), new THREE.MeshBasicMaterial({ map: texPaisaje }));
  fondoVent.position.set(-2.22, 1.65, wz); fondoVent.rotation.y = Math.PI / 2;
  add(
    fondoVent,
    caja(0.18, 0.06, 1.16, mBlanco, -1.95, 1.04, wz, 0.015), // repisa
    caja(0.14, 0.06, 1.14, mBlanco, -1.96, 2.26, wz, 0.012), // dintel
    caja(0.14, 1.24, 0.06, mBlanco, -1.96, 1.65, wz - 0.55, 0.012),
    caja(0.14, 1.24, 0.06, mBlanco, -1.96, 1.65, wz + 0.55, 0.012),
    caja(0.05, 0.035, 1.06, mBlanco, -1.96, 1.65, wz, 0.008), // barrote horizontal
    caja(0.05, 1.20, 0.035, mBlanco, -1.96, 1.65, wz, 0.008), // barrote vertical
    // Barra y cortinas turquesa con pliegues verticales colgadas de la barra
  );
  const barra = cilindro(0.018, 0.018, 1.58, mMaderaOsc, -1.84, 2.36, wz); barra.rotation.x = Math.PI / 2;
  const crearCortina = (zc) => {
    const cg = new THREE.Group();
    const geo = new THREE.BoxGeometry(0.02, 1.40, 0.27, 2, 18, 42);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i += 1) {
      const z = p.getZ(i); const y = p.getY(i);
      const u = z / 0.27 + 0.5; const v = y / 1.40 + 0.5;
      const amp = 0.025 * (0.65 + 0.35 * (1 - v));
      const fase = u * Math.PI * 5.0 - 0.5;
      p.setX(i, p.getX(i) + Math.sin(fase) * amp);
      p.setZ(i, z * (0.90 + 0.14 * (1 - v)));
      if (v < 0.08) p.setY(i, y - 0.008 * Math.cos(fase) * (1 - v / 0.08));
    }
    geo.computeVertexNormals();
    const dobladillo = cilindro(0.027, 0.027, 0.26, mTurq, -1.84, 2.36, zc); dobladillo.rotation.x = Math.PI / 2;
    cg.add(dobladillo, malla(geo, mTurq, -1.835, 1.66, zc));
    return cg;
  };
  add(barra, crearCortina(wz - 0.61), crearCortina(wz + 0.61));

  // Nevera alta redondeada en la esquina izquierda del fondo (x = -1.32, z = -1.52)
  add(
    caja(0.74, 1.80, 0.68, mNevera, -1.32, 0.90, -1.52, 0.055),
    caja(0.71, 0.56, 0.06, mNevera, -1.32, 1.50, -1.18, 0.035), // puerta congelador
    caja(0.71, 1.15, 0.06, mNevera, -1.32, 0.61, -1.18, 0.035), // puerta baja
    caja(0.70, 0.018, 0.03, mOscuro, -1.32, 1.205, -1.19, 0.004), // junta
    tubo([[-1.04, 1.36, -1.15], [-1.04, 1.36, -1.11], [-1.04, 1.58, -1.11], [-1.04, 1.58, -1.15]], [0.013, 0.013], mMetal, 16, 12),
    tubo([[-1.04, 0.80, -1.15], [-1.04, 0.80, -1.11], [-1.04, 1.10, -1.11], [-1.04, 1.10, -1.15]], [0.013, 0.013], mMetal, 16, 12),
  );

  // Estufa (x = -0.54, h = 0.90) con horno, perillas, 4 quemadores y sartén
  add(
    caja(0.66, 0.88, 0.62, mBlanco, -0.54, 0.44, -1.56, 0.03),
    caja(0.66, 0.025, 0.63, mOscuro, -0.54, 0.89, -1.56, 0.01),
    caja(0.54, 0.44, 0.04, mOscuro, -0.54, 0.42, -1.25, 0.018), // ventana horno
    tubo([[-0.74, 0.69, -1.25], [-0.74, 0.69, -1.20], [-0.34, 0.69, -1.20], [-0.34, 0.69, -1.25]], [0.012, 0.012], mMetal, 16, 12),
  );
  for (let i = 0; i < 4; i += 1) {
    const px = -0.75 + i * 0.14;
    const per = cilindro(0.022, 0.024, 0.03, mOscuro, px, 0.80, -1.24); per.rotation.x = Math.PI / 2; add(per);
    const qx = -0.70 + (i % 2) * 0.32; const qz = -1.70 + Math.floor(i / 2) * 0.28;
    add(cilindro(0.075, 0.085, 0.014, mOscuro, qx, 0.906, qz));
  }
  // Sartén coral sobre la hornilla delantera izquierda
  add(
    cilindro(0.115, 0.10, 0.048, mCoral, -0.70, 0.935, -1.42),
    cilindro(0.103, 0.095, 0.01, mOscuro, -0.70, 0.956, -1.42),
    tubo([[-0.60, 0.95, -1.42], [-0.42, 0.96, -1.38]], [0.014, 0.012], mOscuro, 10, 10),
  );

  // Mesón corrido a la derecha de la estufa (x: -0.18 a 1.72, h = 0.90) + salpicadero
  add(
    caja(1.90, 0.86, 0.62, mMueble, 0.77, 0.43, -1.56, 0.03),
    caja(1.94, 0.045, 0.66, mEncimera, 0.77, 0.88, -1.55, 0.018),
    caja(2.64, 0.60, 0.025, mAzulejo, 0.42, 1.20, -1.89, 0.005), // salpicadero
  );
  for (let i = 0; i < 3; i += 1) {
    const dx = 0.14 + i * 0.62;
    add(
      caja(0.56, 0.72, 0.03, mMueble, dx, 0.44, -1.25, 0.02),
      caja(0.022, 0.14, 0.025, mMaderaOsc, dx - 0.20, 0.56, -1.23, 0.008),
    );
  }

  // Fregadero con grifo curvo (x = 0.42) + tabla y frascos en el mesón (y = 0.90)
  add(
    caja(0.58, 0.016, 0.44, mMetal, 0.42, 0.906, -1.56, 0.008),
    caja(0.50, 0.012, 0.36, mOscuro, 0.42, 0.910, -1.56, 0.006),
    cilindro(0.024, 0.028, 0.03, mMetal, 0.42, 0.918, -1.80),
    tubo([[0.42, 0.92, -1.80], [0.42, 1.15, -1.80], [0.42, 1.22, -1.72], [0.42, 1.14, -1.64]], [0.012, 0.012], mMetal, 20, 12),
    // Tabla de madera + pan + frascos de café/azúcar
    caja(0.32, 0.022, 0.22, mMadera, 1.18, 0.913, -1.52, 0.01),
    bola(0.075, mPan, 1.16, 0.955, -1.52, 1.25, 0.55, 0.85),
    cilindro(0.055, 0.055, 0.14, mAmarillo, 1.48, 0.972, -1.70),
    cilindro(0.058, 0.058, 0.025, mMaderaOsc, 1.48, 1.05, -1.70),
    cilindro(0.048, 0.048, 0.11, mCoral, 1.61, 0.957, -1.68),
    cilindro(0.051, 0.051, 0.022, mMaderaOsc, 1.61, 1.02, -1.68),
  );

  // Campana sobre la estufa y alacenas superiores (y = 1.50 a 2.16)
  add(
    caja(0.68, 0.14, 0.46, mBlanco, -0.54, 1.62, -1.64, 0.03),
    caja(0.28, 0.62, 0.26, mBlanco, -0.54, 1.98, -1.74, 0.025),
    caja(1.78, 0.66, 0.36, mMueble, 0.78, 1.83, -1.70, 0.03),
  );
  for (let i = 0; i < 3; i += 1) {
    const ax = 0.19 + i * 0.59;
    add(
      caja(0.54, 0.60, 0.03, mMueble, ax, 1.83, -1.51, 0.02),
      caja(0.02, 0.12, 0.022, mMaderaOsc, ax - 0.18, 1.66, -1.49, 0.008),
    );
  }

  // Cuadro en la pared derecha (x = 1.89)
  const telaCuadro = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.48), mate('#ffffff', { map: texPaisaje, roughness: 0.7 }));
  telaCuadro.position.set(1.86, 1.62, -0.35); telaCuadro.rotation.y = -Math.PI / 2;
  add(caja(0.04, 0.56, 0.76, mMadera, 1.885, 1.62, -0.35, 0.012), telaCuadro);

  // Mesa de cocina (h = 0.75) cerca de la ventana para recibir el sol
  const mx = -0.78; const mz = 0.42;
  add(caja(1.06, 0.045, 0.72, mMadera, mx, 0.7275, mz, 0.02));
  for (const [dx, dz] of [[-0.45, -0.28], [0.45, -0.28], [-0.45, 0.28], [0.45, 0.28]]) {
    add(cilindro(0.026, 0.022, 0.71, mMaderaOsc, mx + dx, 0.355, mz + dz));
  }

  // Sillas (asiento en y = 0.45): una frente a la ventana y otra apartada/girada como recién usada
  const crearSilla = (x, z, rotY) => {
    const s = new THREE.Group(); s.position.set(x, 0, z); s.rotation.y = rotY;
    s.add(
      caja(0.42, 0.04, 0.42, mMadera, 0, 0.43, 0, 0.018),
      caja(0.40, 0.24, 0.035, mCoral, 0, 0.75, -0.19, 0.015),
    );
    for (const [px, pz] of [[-0.17, -0.17], [0.17, -0.17], [-0.17, 0.17], [0.17, 0.17]]) {
      s.add(cilindro(0.018, 0.015, 0.42, mMaderaOsc, px, 0.21, pz));
    }
    for (const px of [-0.17, 0.17]) s.add(cilindro(0.016, 0.018, 0.42, mMaderaOsc, px, 0.64, -0.18));
    return s;
  };
  add(crearSilla(mx - 0.58, mz, Math.PI / 2), crearSilla(mx + 0.08, mz - 0.54, 0.24));

  // Desayuno recién usado sobre la mesa (superficie exacta en y = 0.75)
  const perfilTaza = [[0, 0], [0.036, 0], [0.042, 0.088], [0.036, 0.088], [0.032, 0.010], [0, 0.010]].map(([r, y]) => new THREE.Vector2(r, y));
  const taza = (x, z, mat, ang = 0, nivel = 0.044) => {
    const t = new THREE.Group(); t.position.set(x, 0.75, z); t.rotation.y = ang;
    t.add(
      malla(new THREE.LatheGeometry(perfilTaza, 32), mat),
      cilindro(0.034, 0.033, 0.008, mCafe, 0, nivel, 0),
      tubo([[0.035, 0.068, 0], [0.062, 0.062, 0], [0.062, 0.026, 0], [0.032, 0.022, 0]], [0.007, 0.007], mat, 14, 10),
    );
    return t;
  };
  // Tostada mordida en esquina (+x, +z) con Shape extruida
  const shPan = new THREE.Shape();
  shPan.moveTo(-0.048, -0.048); shPan.lineTo(0.012, -0.048);
  shPan.absarc(0.048, -0.048, 0.036, Math.PI, Math.PI / 2, true);
  shPan.lineTo(0.048, 0.048); shPan.lineTo(-0.048, 0.048); shPan.closePath();
  const tostada = malla(new THREE.ExtrudeGeometry(shPan, { depth: 0.013, bevelEnabled: true, bevelSize: 0.003, bevelThickness: 0.003, bevelSegments: 3 }), mPan, mx + 0.24, 0.772, mz + 0.06);
  tostada.rotation.x = -Math.PI / 2;
  const mantDer = caja(0.036, 0.006, 0.028, mAmarillo, mx + 0.22, 0.789, mz + 0.04, 0.003); mantDer.rotation.y = 0.35;
  // Cuchillo de untar apoyado sobre el plato derecho
  const cuchillo = new THREE.Group(); cuchillo.position.set(mx + 0.31, 0.773, mz + 0.03); cuchillo.rotation.y = 0.58;
  cuchillo.add(caja(0.016, 0.003, 0.095, mMetal, 0, 0.001, -0.038, 0.001), caja(0.014, 0.011, 0.082, mMaderaOsc, 0, 0.003, 0.048, 0.005));
  // Servilleta arrugada junto al plato derecho
  const gServ = new THREE.BoxGeometry(0.115, 0.008, 0.095, 12, 1, 12);
  const ps = gServ.attributes.position;
  for (let i = 0; i < ps.count; i += 1) {
    const sx = ps.getX(i); const sz = ps.getZ(i);
    ps.setY(i, ps.getY(i) + 0.015 * Math.abs(Math.sin(sx * 36 + sz * 22)) * Math.cos(sz * 16));
  }
  gServ.computeVertexNormals();
  const servilleta = malla(gServ, paño('#f0b69a', { rx: 8, ry: 8 }), mx + 0.36, 0.758, mz + 0.16); servilleta.rotation.y = 0.42;
  const mantelDer = caja(0.36, 0.004, 0.26, mMantel, mx + 0.26, 0.752, mz + 0.05, 0.002); mantelDer.rotation.y = -0.05;
  add(
    // Manteles individuales y platos
    mantelDer,
    caja(0.36, 0.004, 0.26, mMantel, mx - 0.28, 0.752, mz - 0.04, 0.002),
    cilindro(0.105, 0.085, 0.016, mBlanco, mx + 0.24, 0.762, mz + 0.06),
    cilindro(0.105, 0.085, 0.016, mBlanco, mx - 0.26, 0.762, mz - 0.04),
    // Tostada mordida, mantequilla, migajas, cuchillo y servilleta arrugada
    tostada, mantDer, cuchillo, servilleta,
    bola(0.005, mPan, mx + 0.28, 0.773, mz + 0.10),
    bola(0.004, mPan, mx + 0.26, 0.773, mz + 0.115),
    bola(0.0045, mPan, mx + 0.30, 0.773, mz + 0.08),
    caja(0.055, 0.014, 0.075, mPan, mx - 0.27, 0.776, mz - 0.03, 0.006),
    // Dos tazas con café a medias
    taza(mx + 0.37, mz - 0.08, mTurq, -0.5, 0.042),
    taza(mx - 0.14, mz + 0.14, mAmarillo, 2.2, 0.052),
    // Cafetera al centro de la mesa
    cilindro(0.052, 0.068, 0.16, mCoral, mx - 0.02, 0.83, mz - 0.14),
    cilindro(0.056, 0.056, 0.02, mOscuro, mx - 0.02, 0.915, mz - 0.14),
    bola(0.016, mOscuro, mx - 0.02, 0.935, mz - 0.14),
    tubo([[mx + 0.04, 0.89, mz - 0.14], [mx + 0.09, 0.88, mz - 0.14], [mx + 0.09, 0.79, mz - 0.14], [mx + 0.05, 0.78, mz - 0.14]], [0.009, 0.009], mOscuro, 14, 10),
    // Frutero con naranjas/manzanas
    cilindro(0.10, 0.06, 0.048, mBlanco, mx - 0.02, 0.774, mz + 0.14),
    bola(0.036, mCoral, mx - 0.05, 0.808, mz + 0.14),
    bola(0.034, mAmarillo, mx + 0.01, 0.806, mz + 0.16),
    bola(0.035, mate('#7fb865', { roughness: 0.45 }), mx + 0.00, 0.808, mz + 0.10),
  );

  // Luz principal: sol cálido entrando por la ventana izquierda directo sobre la mesa y el piso
  const sol = new THREE.DirectionalLight('#ffebc4', 3.0);
  sol.position.set(-4.86, 3.45, -2.36);
  sol.target.position.set(-0.42, 0.75, 0.28);
  sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048);
  sol.shadow.bias = -0.0005;
  sol.shadow.normalBias = 0.02;
  Object.assign(sol.shadow.camera, { left: -3.0, right: 3.0, top: 3.0, bottom: -3.0, near: 0.5, far: 12 });
  const rellenoCielo = new THREE.HemisphereLight('#fff4e0', '#d8b489', 0.62);
  const rellenoSuave = new THREE.DirectionalLight('#fff0d6', 0.34);
  rellenoSuave.position.set(1.8, 2.2, 2.4);
  add(sol, sol.target, rellenoCielo, rellenoSuave);

  // Tomas 9:16 y posición libre para una persona de 1.65 m junto al mesón y la mesa
  g.userData.lugar = {
    tomas: [
      { desde: [1.55, 1.48, 2.45], hacia: [-0.72, 1.05, -0.78], fov: 48 },
      { desde: [-1.42, 1.50, 2.12], hacia: [0.32, 0.96, -0.82], fov: 40 },
      { desde: [0.32, 1.24, 1.38], hacia: [-0.78, 0.78, 0.36], fov: 30 },
    ],
    persona: [0.05, 0, -0.35],
  };
  return g;
}
