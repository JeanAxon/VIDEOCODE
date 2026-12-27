// Utilería modular para Tanda 3 (beats 11 y 12) — no altera caché de beats 01..08:
// - crearEscenarioConsultorioLaser (Beat 11)
// - crearEmisorLaserConsultorio (Beat 11)
// - crearEscenarioSalaFamiliar (Beat 12)
// - crearPadresConLentes (Beat 12, reutilizando persona.js sin doble pupila ni venas)
// - crearTelefonoCompartido (Beat 12, con pantalla 3 SEÑALES nítida)
import * as THREE from 'three';
import { mate, malla, lienzo } from '@libreria/piezas3d/index.js';
import { crearPersona } from './_reuso/policoria_dos_pupilas/utileria/persona.js';

export function crearEscenarioConsultorioLaser() {
  const grupo = new THREE.Group();
  grupo.name = 'escenario_consultorio_laser';

  const tex = lienzo(512, 1024, (g) => {
    const grad = g.createRadialGradient(240, 480, 40, 256, 560, 720);
    grad.addColorStop(0.0, '#1e4a5e');
    grad.addColorStop(0.42, '#143345');
    grad.addColorStop(0.82, '#0c202e');
    grad.addColorStop(1.0, '#07141f');
    g.fillStyle = grad;
    g.fillRect(0, 0, 512, 1024);

    // Halo verde-esmeralda muy suave y limpio detrás del ojo (sensación de solución médica luminosa)
    const halo = g.createRadialGradient(256, 520, 20, 256, 520, 290);
    halo.addColorStop(0.0, 'rgba(60, 232, 174, 0.22)');
    halo.addColorStop(0.6, 'rgba(54, 198, 214, 0.08)');
    halo.addColorStop(1.0, 'rgba(54, 198, 214, 0)');
    g.fillStyle = halo;
    g.fillRect(0, 0, 512, 1024);
  });

  const fondo = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 28),
    new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide }),
  );
  fondo.position.set(0, 0, -5.5);
  grupo.add(fondo);

  // Suelo clínico suave tono azul-pizarra luminoso (sin corte blanco brusco)
  const suelo = malla(
    new THREE.PlaneGeometry(18, 14),
    mate('#1d4454', { roughness: 0.65, metalness: 0.08 }),
    0, -1.82, -0.4,
  );
  suelo.rotation.x = -Math.PI / 2;
  suelo.receiveShadow = true;
  grupo.add(suelo);

  return { grupo };
}

export function crearEmisorLaserConsultorio() {
  const grupo = new THREE.Group();
  grupo.name = 'emisor_laser_consultorio';

  const matBlanco = new THREE.MeshPhysicalMaterial({
    color: '#edf3f7',
    roughness: 0.24,
    metalness: 0.12,
    clearcoat: 0.65,
  });
  const matMetal = new THREE.MeshStandardMaterial({
    color: '#6b7e8e',
    roughness: 0.28,
    metalness: 0.72,
  });
  const matAnilloVerde = new THREE.MeshBasicMaterial({
    color: '#32f5a6',
    transparent: true,
    opacity: 0.9,
  });
  const matLente = new THREE.MeshPhysicalMaterial({
    color: '#76efff',
    emissive: '#168599',
    emissiveIntensity: 0.35,
    roughness: 0.04,
    transparent: true,
    opacity: 0.68,
    clearcoat: 1.0,
  });

  // Cabezal óptico en LatheGeometry apuntando hacia +Z local
  const perfil = [
    new THREE.Vector2(0.001, -0.34),
    new THREE.Vector2(0.18, -0.34),
    new THREE.Vector2(0.24, -0.26),
    new THREE.Vector2(0.24, 0.12),
    new THREE.Vector2(0.20, 0.22),
    new THREE.Vector2(0.15, 0.28),
    new THREE.Vector2(0.15, 0.34),
    new THREE.Vector2(0.001, 0.34),
  ];
  const cuerpo = new THREE.Mesh(new THREE.LatheGeometry(perfil, 28), matBlanco);
  cuerpo.rotation.x = Math.PI / 2;
  cuerpo.castShadow = true;
  grupo.add(cuerpo);

  const lente = new THREE.Mesh(new THREE.SphereGeometry(0.138, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.45), matLente);
  lente.rotation.x = Math.PI / 2;
  lente.position.set(0, 0, 0.26);
  grupo.add(lente);

  const aroVerde = new THREE.Mesh(new THREE.TorusGeometry(0.156, 0.016, 12, 32), matAnilloVerde);
  aroVerde.position.set(0, 0, 0.32);
  grupo.add(aroVerde);

  const collarMet = new THREE.Mesh(new THREE.CylinderGeometry(0.248, 0.248, 0.06, 28), matMetal);
  collarMet.rotation.x = Math.PI / 2;
  collarMet.position.set(0, 0, -0.02);
  grupo.add(collarMet);

  // Brazo soporte firme que baja hasta el suelo del consultorio (nada flota)
  const soporte = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.052, 1.72, 16), matMetal);
  soporte.position.set(0, -0.94, -0.14);
  grupo.add(soporte);

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.08, 24), matBlanco);
  base.position.set(0, -1.78, -0.14);
  grupo.add(base);

  return { grupo, matAnilloVerde };
}

export function crearEscenarioSalaFamiliar() {
  const grupo = new THREE.Group();
  grupo.name = 'escenario_sala_familiar';

  // Pared trasera cálida de tarde
  const texPared = lienzo(512, 512, (g) => {
    const grad = g.createRadialGradient(210, 190, 20, 256, 260, 420);
    grad.addColorStop(0.0, '#fbf1e1');
    grad.addColorStop(0.55, '#ebd9c0');
    grad.addColorStop(1.0, '#cfb594');
    g.fillStyle = grad;
    g.fillRect(0, 0, 512, 512);
  });
  const pared = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 9),
    new THREE.MeshStandardMaterial({ map: texPared, roughness: 0.88 }),
  );
  pared.position.set(0, 2.8, -1.4);
  pared.receiveShadow = true;
  grupo.add(pared);

  // Piso cálido de madera
  const suelo = malla(new THREE.PlaneGeometry(14, 10), mate('#a67c56', { roughness: 0.76 }), 0, 0, 1.2);
  suelo.rotation.x = -Math.PI / 2;
  suelo.receiveShadow = true;
  grupo.add(suelo);

  // Zoclo crema
  grupo.add(malla(new THREE.BoxGeometry(14, 0.14, 0.06), mate('#f4ece0', { roughness: 0.65 }), 0, 0.07, -1.36));

  // Ventana lateral izquierda cálida
  const marcoV = malla(new THREE.BoxGeometry(0.12, 2.1, 1.5), mate('#f6eee2', { roughness: 0.55 }), -2.6, 1.85, -0.3);
  const cristalV = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 1.9), new THREE.MeshBasicMaterial({ color: '#fff3d6' }));
  cristalV.rotation.y = Math.PI / 2;
  cristalV.position.set(-2.52, 1.85, -0.3);
  grupo.add(marcoV, cristalV);

  // Cuadro decorativo limpio sobre la pared (tono azul-mar y dorado para profundidad)
  const marcoC = malla(new THREE.BoxGeometry(1.25, 0.85, 0.05), mate('#6e4e35', { roughness: 0.6 }), 0, 2.08, -1.34);
  const texArte = lienzo(256, 192, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 192);
    gr.addColorStop(0.0, '#72b0d8');
    gr.addColorStop(0.65, '#d5e9f5');
    gr.addColorStop(1.0, '#7fa676');
    g.fillStyle = gr;
    g.fillRect(0, 0, 256, 192);
    g.fillStyle = '#ffe5a3';
    g.beginPath();
    g.arc(72, 62, 24, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#5f8b5d';
    g.beginPath();
    g.ellipse(160, 165, 110, 48, 0, 0, Math.PI * 2);
    g.fill();
  });
  const lienzoC = new THREE.Mesh(new THREE.PlaneGeometry(1.12, 0.72), new THREE.MeshStandardMaterial({ map: texArte, roughness: 0.72 }));
  lienzoC.position.set(0, 2.08, -1.31);
  grupo.add(marcoC, lienzoC);

  // Sofá acogedor azul-pizarra suave (base apoyada en y=0, asiento en y=0.46)
  const matSofa = mate('#3c5a6b', { roughness: 0.82 });
  const matCojin = mate('#d69f62', { roughness: 0.84 });
  const matPatas = mate('#4b3525', { roughness: 0.55 });

  // Patas
  for (const px of [-1.52, 1.52]) {
    for (const pz of [-0.36, 0.24]) {
      grupo.add(malla(new THREE.CylinderGeometry(0.036, 0.028, 0.14, 12), matPatas, px, 0.07, pz - 0.1));
    }
  }
  const baseSofa = malla(new THREE.BoxGeometry(3.28, 0.34, 0.78), matSofa, 0, 0.30, -0.14);
  baseSofa.castShadow = true;
  baseSofa.receiveShadow = true;
  const respaldo = malla(new THREE.BoxGeometry(3.28, 0.72, 0.22), matSofa, 0, 0.78, -0.44);
  respaldo.castShadow = true;
  const brazoI = malla(new THREE.BoxGeometry(0.22, 0.50, 0.80), matSofa, -1.56, 0.52, -0.14);
  const brazoD = malla(new THREE.BoxGeometry(0.22, 0.50, 0.80), matSofa, 1.56, 0.52, -0.14);
  const cojinI = malla(new THREE.BoxGeometry(0.32, 0.32, 0.14), matCojin, -1.32, 0.64, -0.26);
  cojinI.rotation.z = 0.14;
  const cojinD = malla(new THREE.BoxGeometry(0.32, 0.32, 0.14), matCojin, 1.32, 0.64, -0.26);
  cojinD.rotation.z = -0.14;
  grupo.add(baseSofa, respaldo, brazoI, brazoD, cojinI, cojinD);

  // Lámpara cálida de pie a la derecha
  const paloL = malla(new THREE.CylinderGeometry(0.024, 0.03, 1.72, 12), matPatas, 1.65, 0.86, -0.78);
  const baseL = malla(new THREE.CylinderGeometry(0.18, 0.20, 0.05, 18), matPatas, 1.65, 0.025, -0.78);
  const pantalla = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.28, 0.32, 22, 1, true),
    new THREE.MeshBasicMaterial({ color: '#ffecd1', side: THREE.DoubleSide }),
  );
  pantalla.position.set(1.65, 1.72, -0.78);
  const luzLampara = new THREE.PointLight(0xffdfb0, 1.8, 6.0);
  luzLampara.position.set(1.55, 1.68, -0.62);
  grupo.add(paloL, baseL, pantalla, luzLampara);

  return { grupo };
}

function agregarLentes(persona, colorMarco = '#332820') {
  const F = persona.ficha;
  const OX = F.ojo.x;
  const OY = F.ojo.y;
  const zGafa = persona.zCara(OX, OY) + F.ojo.r * 0.64;
  const g = new THREE.Group();
  g.name = 'lentes_3d';
  const matMarco = new THREE.MeshStandardMaterial({ color: colorMarco, roughness: 0.28, metalness: 0.65 });
  const matCristal = new THREE.MeshPhysicalMaterial({
    color: '#e8f6ff',
    roughness: 0.04,
    metalness: 0.0,
    transparent: true,
    opacity: 0.14,
    clearcoat: 1.0,
    depthWrite: false,
  });

  const rAro = F.ojo.r * 1.12;
  for (const s of [-1, 1]) {
    const aro = new THREE.Mesh(new THREE.TorusGeometry(rAro, 0.011, 10, 32), matMarco);
    aro.position.set(s * OX, OY, zGafa);
    const cristal = new THREE.Mesh(new THREE.CircleGeometry(rAro * 0.96, 24), matCristal);
    cristal.position.set(s * OX, OY, zGafa - 0.002);
    // Patilla hacia la oreja
    const patilla = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.006, 0.34, 8), matMarco);
    patilla.rotation.x = Math.PI / 2;
    patilla.rotation.z = s * 0.08;
    patilla.position.set(s * (OX + rAro + 0.01), OY + 0.005, zGafa - 0.16);
    g.add(aro, cristal, patilla);
  }
  const puente = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, Math.max(0.04, (OX - rAro) * 2.05), 8), matMarco);
  puente.rotation.z = Math.PI / 2;
  puente.position.set(0, OY + 0.018, zGafa);
  g.add(puente);
  persona.cabeza.add(g);
}

function normalizarOjosSinPolicoria(persona, colExt, colMed, colInt) {
  for (const o of persona.ojos) {
    if (o.globo?.u?.uVenas) o.globo.u.uVenas.value = 0.0;
    if (o.globo?.u?.uColExt) o.globo.u.uColExt.value.set(colExt);
    if (o.globo?.u?.uColMed) o.globo.u.uColMed.value.set(colMed);
    if (o.globo?.u?.uColInt) o.globo.u.uColInt.value.set(colInt);
    o.globo.pupilas = (k) => {
      const r = 0.44 * (1 - 0.5 * k);
      o.globo.u.uP1.value.set(0, 0, r, 0);
      o.globo.u.uP2.value.set(0, 0, r, 0);
    };
    o.globo.pupilas(0.3);
  }
  persona.brilloOjos({ ventana: [-0.55, 0.9, 0.85], reflejo: 1.25, luz: 1.1 });
}

export function crearPadresConLentes() {
  // Padre (~60): cabello gris-plata y suéter pizarra-oliva, lentes oscuros
  const papa = crearPersona('papa', { ropa: 'sueter' });
  normalizarOjosSinPolicoria(papa, '#3a2110', '#704422', '#b07b42');
  const matPeloPapa = papa.ojoD?.ceja?.children?.[0]?.material;
  if (matPeloPapa?.color) matPeloPapa.color.set('#7a7f86');
  papa.torso.traverse((obj) => {
    if (obj.isMesh && obj.material?.color) {
      const hex = obj.material.color.getHexString();
      if (hex === 'a83f5c') obj.material.color.set('#4c6b73');
    }
  });
  agregarLentes(papa, '#2d2926');

  // Madre (~60): rizos plata-blanco (otra), ojos normales café cálido (sin doble pupila), lentes dorados
  const mama = crearPersona('otra', { ropa: 'sueter' });
  normalizarOjosSinPolicoria(mama, '#351c0d', '#734220', '#b88044');
  agregarLentes(mama, '#c99b44');

  return { papa, mama };
}

function crearTexturaPantallaTelefono() {
  return lienzo(512, 1024, (g) => {
    // Fondo limpio oscuro tipo app de salud
    const bg = g.createLinearGradient(0, 0, 0, 1024);
    bg.addColorStop(0.0, '#122238');
    bg.addColorStop(1.0, '#0a1424');
    g.fillStyle = bg;
    g.fillRect(0, 0, 512, 1024);

    // Barra superior sutil
    g.fillStyle = 'rgba(255,255,255,0.14)';
    g.fillRect(190, 28, 132, 14);

    // Titular
    g.fillStyle = '#5ef2b3';
    g.font = '800 32px sans-serif';
    g.textAlign = 'center';
    g.fillText('CUÍDATE HOY', 256, 118);

    g.fillStyle = '#ffffff';
    g.font = '800 62px sans-serif';
    g.fillText('3 SEÑALES', 256, 198);

    g.fillStyle = '#ffd23f';
    g.font = '700 28px sans-serif';
    g.fillText('SI OCURRE, VE EL MISMO DÍA', 256, 250);

    const cards = [
      { y: 315, color: '#ff9f43', num: '1', t1: 'LLUVIA DE', t2: 'MANCHAS NUEVAS' },
      { y: 515, color: '#68d8ff', num: '2', t1: 'RELÁMPAGOS', t2: 'LATERALES' },
      { y: 715, color: '#ff5a5f', num: '3', t1: 'CORTINA GRIS', t2: 'EN UN COSTADO' },
    ];
    for (const c of cards) {
      g.fillStyle = 'rgba(255,255,255,0.08)';
      g.strokeStyle = c.color;
      g.lineWidth = 7;
      g.beginPath();
      g.roundRect(38, c.y, 436, 162, 26);
      g.fill();
      g.stroke();

      g.fillStyle = c.color;
      g.beginPath();
      g.arc(106, c.y + 81, 42, 0, Math.PI * 2);
      g.fill();

      g.fillStyle = '#0f1724';
      g.font = '800 50px sans-serif';
      g.textAlign = 'center';
      g.fillText(c.num, 106, c.y + 98);

      g.fillStyle = '#ffffff';
      g.font = '800 30px sans-serif';
      g.textAlign = 'left';
      g.fillText(c.t1, 160, c.y + 72);
      g.fillStyle = c.color;
      g.font = '800 26px sans-serif';
      g.fillText(c.t2, 160, c.y + 114);
    }

    // Botón inferior decorativo «Compártelo»
    g.fillStyle = '#38d99a';
    g.beginPath();
    g.roundRect(72, 916, 368, 68, 34);
    g.fill();
    g.fillStyle = '#0c1824';
    g.font = '800 32px sans-serif';
    g.textAlign = 'center';
    g.fillText('SALVA LA VISTA', 256, 962);
  });
}

export function crearTelefonoCompartido({ escala = 1.0 } = {}) {
  const grupo = new THREE.Group();
  grupo.name = 'telefono_compartido';

  const matChasis = new THREE.MeshStandardMaterial({ color: '#1b222c', roughness: 0.25, metalness: 0.78 });
  const cuerpo = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.34, 0.018), matChasis);
  cuerpo.castShadow = true;
  grupo.add(cuerpo);

  const matPantalla = new THREE.MeshBasicMaterial({ map: crearTexturaPantallaTelefono() });
  const pantalla = new THREE.Mesh(new THREE.PlaneGeometry(0.162, 0.316), matPantalla);
  pantalla.position.set(0, 0, 0.010);
  grupo.add(pantalla);

  // Modulo trasero sutil de cámara
  const cam = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.056, 0.008), mate('#0e131a', { roughness: 0.22 }));
  cam.position.set(-0.044, 0.11, -0.011);
  grupo.add(cam);

  grupo.scale.setScalar(escala);
  return { grupo };
}
