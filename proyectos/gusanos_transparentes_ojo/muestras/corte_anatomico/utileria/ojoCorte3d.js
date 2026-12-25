// Globo ocular 3D en corte sagital procedural (muestra 2 · 3D anatómico en corte).
// Eje óptico: +X (córnea/pupila) hacia -X (retina/nervio óptico). Corte abierto hacia +Z (cámara).
import * as THREE from 'three';
import { crearMaterialGusano, crearGusano3D, crearEnjambreGusanos } from './gusanos3d.js';

function texturaLienzo(w, h, fn) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  fn(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Textura PBR de esclerótica orgánica (marfil cálido con finos capilares). */
function crearTexturaEsclerotica() {
  return texturaLienzo(512, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#f4efe7');
    gr.addColorStop(0.55, '#ede4d8');
    gr.addColorStop(1, '#dfc8bc');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(195, 76, 72, 0.22)';
    for (let i = 0; i < 28; i += 1) {
      g.lineWidth = 1.2 + (i % 3) * 0.6;
      const x0 = ((i * 73) % w);
      g.beginPath();
      g.moveTo(x0, h);
      g.bezierCurveTo(
        x0 + Math.sin(i * 2.1) * 55, h * 0.72,
        x0 + Math.cos(i * 1.7) * 70, h * 0.45,
        x0 + Math.sin(i * 3.3) * 40, h * (0.2 + (i % 5) * 0.08)
      );
      g.stroke();
    }
  });
}

/** Textura PBR de retina interna vascularizada (naranja-coral con vasos sanguíneos y disco óptico). */
function crearTexturaRetina() {
  return texturaLienzo(1024, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#962925');
    gr.addColorStop(0.35, '#c7432e');
    gr.addColorStop(0.75, '#e26a40');
    gr.addColorStop(1, '#ef9255');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);

    // Grano celular suave de fondo
    for (let i = 0; i < 420; i += 1) {
      const x = ((i * 197) % w);
      const y = ((i * 113) % h);
      const r = 4 + (i % 14);
      g.fillStyle = i % 2 ? 'rgba(255,180,120,0.06)' : 'rgba(110,18,18,0.08)';
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.fill();
    }

    // Disco óptico luminoso cerca del polo posterior (y ≈ h * 0.88)
    const ox = w * 0.5;
    const oy = h * 0.89;
    const dg = g.createRadialGradient(ox, oy, 8, ox, oy, 88);
    dg.addColorStop(0, '#fff2c4');
    dg.addColorStop(0.45, '#f6be75');
    dg.addColorStop(1, 'rgba(226,106,64,0)');
    g.fillStyle = dg;
    g.fillRect(0, h * 0.65, w, h * 0.35);

    // Árbol vascular (arterias y venas retinianas radiando desde el polo posterior)
    const ramas = 16;
    for (let i = 0; i < ramas; i += 1) {
      const xBase = (i / ramas) * w + 24;
      g.strokeStyle = i % 2 ? 'rgba(130, 16, 22, 0.72)' : 'rgba(175, 28, 30, 0.58)';
      g.lineWidth = i % 2 ? 4.2 : 2.6;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(xBase, h * 0.96);
      let cx = xBase;
      let cy = h * 0.96;
      for (let s = 1; s <= 5; s += 1) {
        const nx = cx + Math.sin(i * 1.9 + s * 1.35) * 34;
        const ny = h * (0.96 - s * 0.16);
        g.quadraticCurveTo(cx + Math.cos(i + s) * 20, (cy + ny) * 0.5, nx, ny);
        // Subrama fina
        if (s >= 2 && s <= 4) {
          g.moveTo(nx, ny);
          g.lineTo(nx + (s % 2 ? 42 : -42), ny - 36);
          g.moveTo(nx, ny);
        }
        cx = nx;
        cy = ny;
      }
      g.stroke();
    }
  });
}

/** Textura radial fibrosa del iris para el corte. */
function crearTexturaIrisCorte() {
  return texturaLienzo(256, 256, (g, w, h) => {
    const cx = w / 2;
    const cy = h / 2;
    const gr = g.createRadialGradient(cx, cy, 24, cx, cy, 126);
    gr.addColorStop(0, '#c78c3a');
    gr.addColorStop(0.42, '#4ba8b5');
    gr.addColorStop(0.82, '#1d5d75');
    gr.addColorStop(1, '#0e2c3d');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i += 1) {
      const a = (i / 90) * Math.PI * 2;
      g.strokeStyle = i % 3 === 0 ? 'rgba(240,210,130,0.34)' : 'rgba(120,220,235,0.28)';
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(cx + Math.cos(a) * 34, cy + Math.sin(a) * 34);
      g.lineTo(cx + Math.cos(a) * 122, cy + Math.sin(a) * 122);
      g.stroke();
    }
  });
}

/** Textura de sombra orgánica alargada y curva proyectada por un filamento sobre la retina. */
function crearTexturaSombra() {
  return texturaLienzo(128, 128, (g) => {
    g.clearRect(0, 0, 128, 128);
    g.lineCap = 'round';
    g.strokeStyle = 'rgba(14, 3, 8, 0.42)';
    g.lineWidth = 26;
    g.beginPath();
    g.moveTo(24, 36);
    g.bezierCurveTo(46, 18, 66, 92, 102, 74);
    g.stroke();
    g.strokeStyle = 'rgba(10, 2, 6, 0.86)';
    g.lineWidth = 14;
    g.beginPath();
    g.moveTo(26, 38);
    g.bezierCurveTo(46, 20, 66, 90, 100, 74);
    g.stroke();
    g.fillStyle = 'rgba(10, 2, 6, 0.88)';
    g.beginPath();
    g.arc(54, 48, 10, 0, Math.PI * 2);
    g.arc(82, 78, 8, 0, Math.PI * 2);
    g.fill();
  });
}

/** Construye el globo ocular completo en corte sagital animable. */
export function crearOjoCorte3D() {
  const grupo = new THREE.Group();
  const R_EXT = 1.62;
  const R_INT = 1.44;
  const THETA_CORNEA = 0.50;

  // 1. Capa externa: Esclerótica (mitad posterior z <= 0, eje óptico en +X)
  const geoEsclera = new THREE.SphereGeometry(R_EXT, 72, 48, Math.PI, Math.PI, THETA_CORNEA, Math.PI - THETA_CORNEA);
  const matEsclera = new THREE.MeshPhysicalMaterial({
    map: crearTexturaEsclerotica(),
    roughness: 0.36,
    clearcoat: 0.45,
    clearcoatRoughness: 0.25,
    side: THREE.FrontSide,
  });
  const esclera = new THREE.Mesh(geoEsclera, matEsclera);
  esclera.rotation.z = -Math.PI / 2;
  esclera.castShadow = true;
  esclera.receiveShadow = true;
  grupo.add(esclera);

  // 2. Capa interna: Retina vascularizada (visible hacia +Z)
  const geoRetina = new THREE.SphereGeometry(R_INT, 72, 48, Math.PI, Math.PI, THETA_CORNEA + 0.04, Math.PI - (THETA_CORNEA + 0.04));
  const matRetina = new THREE.MeshStandardMaterial({
    map: crearTexturaRetina(),
    roughness: 0.52,
    metalness: 0.04,
    emissive: new THREE.Color('#4a120c'),
    emissiveIntensity: 0.38,
    side: THREE.BackSide,
  });
  const retina = new THREE.Mesh(geoRetina, matRetina);
  retina.rotation.z = -Math.PI / 2;
  grupo.add(retina);

  // 3. Borde de corte anatómico de 3 capas en el plano z = 0 (esclerótica + coroides + retina)
  const angInicio = THETA_CORNEA;
  const angLargo = Math.PI * 2 - THETA_CORNEA * 2;
  const capasCorte = [
    [1.545, 1.622, '#efe7dc', 0.42], // esclerótica
    [1.485, 1.548, '#5a1623', 0.55], // coroides
    [1.436, 1.488, '#e86c48', 0.45], // retina
  ];
  capasCorte.forEach(([r0, r1, col, rough], idx) => {
    const aro = new THREE.Mesh(
      new THREE.RingGeometry(r0, r1, 72, 1, angInicio, angLargo),
      new THREE.MeshStandardMaterial({ color: col, roughness: rough, side: THREE.DoubleSide })
    );
    aro.position.z = 0.002 * idx;
    grupo.add(aro);
  });

  // 4. Nervio óptico saliendo por la parte posterior (-X)
  const perfilNervio = [
    [0.0, 0.0], [0.52, 0.0], [0.42, 0.16], [0.31, 0.42], [0.28, 0.78], [0.27, 1.15],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  const nervio = new THREE.Mesh(
    new THREE.LatheGeometry(perfilNervio, 36),
    new THREE.MeshPhysicalMaterial({ color: '#e4b8a1', roughness: 0.52, clearcoat: 0.2 })
  );
  nervio.rotation.z = Math.PI / 2 + 0.16;
  nervio.position.set(-1.50, -0.14, -0.18);
  grupo.add(nervio);

  // 5. Córnea transparente abombada en +X (corte medio + filo cristalino luminoso)
  const geoCornea = new THREE.SphereGeometry(0.98, 56, 36, Math.PI, Math.PI, 0, 0.90);
  const matCornea = new THREE.MeshPhysicalMaterial({
    color: '#c9f1ff',
    roughness: 0.05,
    metalness: 0,
    transparent: true,
    opacity: 0.34,
    clearcoat: 1,
    clearcoatRoughness: 0.04,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const cornea = new THREE.Mesh(geoCornea, matCornea);
  cornea.rotation.z = -Math.PI / 2;
  cornea.position.set(1.00, 0, 0);
  cornea.renderOrder = 8;
  grupo.add(cornea);

  // Filo brillante en el plano de corte de la córnea (hace inconfundible su perfil curvo)
  const filoCornea = new THREE.Mesh(
    new THREE.TorusGeometry(0.98, 0.024, 14, 48, 1.80),
    new THREE.MeshBasicMaterial({ color: '#a5ebff', transparent: true, opacity: 0.85 })
  );
  filoCornea.position.set(1.00, 0, 0.005);
  filoCornea.rotation.z = -0.90;
  grupo.add(filoCornea);

  // 6. Iris fibroso en corte y Cristalino biconvexo
  const irisTex = crearTexturaIrisCorte();
  const irisGrupo = new THREE.Group();
  irisGrupo.position.set(1.36, 0, 0);
  const irisCara = new THREE.Mesh(
    new THREE.RingGeometry(0.32, 0.78, 48, 1, -Math.PI / 2, Math.PI),
    new THREE.MeshStandardMaterial({ map: irisTex, roughness: 0.42, side: THREE.DoubleSide })
  );
  irisCara.rotation.y = Math.PI / 2;
  // Labios de corte del iris arriba y abajo en z = 0 para darle espesor real
  const matLabioIris = new THREE.MeshStandardMaterial({ color: '#3b96a6', roughness: 0.4 });
  const labioSup = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.45, 0.03), matLabioIris);
  labioSup.position.set(0, 0.54, 0.01);
  const labioInf = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.45, 0.03), matLabioIris);
  labioInf.position.set(0, -0.54, 0.01);
  irisGrupo.add(irisCara, labioSup, labioInf);
  grupo.add(irisGrupo);

  const cristalino = new THREE.Mesh(
    new THREE.SphereGeometry(0.46, 40, 28, Math.PI, Math.PI),
    new THREE.MeshPhysicalMaterial({
      color: '#dff6ff',
      roughness: 0.06,
      transparent: true,
      opacity: 0.46,
      clearcoat: 1,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  cristalino.scale.set(0.46, 1.04, 1.04);
  cristalino.position.set(1.06, 0, 0);
  cristalino.renderOrder = 6;
  grupo.add(cristalino);

  // 7. Gel vítreo translúcido rellenando la cámara interior (cristalino al centro para ver la retina)
  const matGel = new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color('#69d4ff') },
      uOpacidad: { value: 0.19 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vN; varying vec3 vV; varying vec3 vPos;
      void main() {
        vPos = position;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vN = normalize(normalMatrix * normal);
        vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      varying vec3 vN; varying vec3 vV; varying vec3 vPos;
      uniform vec3 uColor; uniform float uOpacidad;
      void main() {
        float fres = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.1);
        float brillo = smoothstep(0.88, 1.36, length(vPos.xy));
        float alpha = clamp(uOpacidad * (0.14 + 1.05 * fres + 0.45 * brillo), 0.0, 0.52);
        gl_FragColor = vec4(mix(uColor, vec3(0.92, 0.98, 1.0), fres * 0.65), alpha);
      }`,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const gelTapa = new THREE.Mesh(
    new THREE.CircleGeometry(1.37, 64, 0.72, Math.PI * 2 - 1.44),
    new THREE.MeshPhysicalMaterial({
      color: '#6ad4ff',
      roughness: 0.10,
      transparent: true,
      opacity: 0.055,
      clearcoat: 0.9,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  gelTapa.position.z = -0.02;
  gelTapa.renderOrder = 4;

  const gelBorde = new THREE.Mesh(
    new THREE.TorusGeometry(1.36, 0.018, 10, 64, Math.PI * 2 - 1.46),
    new THREE.MeshBasicMaterial({ color: '#7be4ff', transparent: true, opacity: 0.45 })
  );
  gelBorde.rotation.z = 0.73;
  gelBorde.position.z = 0.015;
  gelBorde.renderOrder = 5;

  const gelVolumen = new THREE.Mesh(
    new THREE.SphereGeometry(1.36, 48, 36, Math.PI, Math.PI, 0.72, Math.PI - 0.72),
    matGel
  );
  gelVolumen.rotation.z = -Math.PI / 2;
  gelVolumen.renderOrder = 3;
  grupo.add(gelVolumen, gelTapa, gelBorde);

  // 8. Haz volumétrico de luz celeste entrando desde el cielo (+X) hacia la retina (-X)
  const hazLuz = new THREE.Group();
  const matHaz = new THREE.MeshBasicMaterial({
    color: '#88ddff',
    transparent: true,
    opacity: 0.13,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  // Haz exterior entrando por la córnea
  const hazExt = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.56, 1.8, 28, 1, true), matHaz);
  hazExt.rotation.z = Math.PI / 2;
  hazExt.position.set(2.26, 0, -0.05);
  // Haz interno expandiéndose suavemente dentro del gel hasta la retina
  const hazInt = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.28, 2.42, 32, 1, true), matHaz);
  hazInt.rotation.z = Math.PI / 2;
  hazInt.position.set(-0.18, 0, -0.14);
  hazLuz.add(hazExt, hazInt);
  grupo.add(hazLuz);

  // 9. Filamentos ("gusanos") flotando DENTRO del gel + sombras reales proyectadas en la retina
  const matGusanoClaro = crearMaterialGusano({
    colorBorde: '#f6fdff',
    colorNucleo: '#89e0ff',
    opacidad: 0.98,
    oscuro: 0.62,
  });
  const texSombra = crearTexturaSombra();
  const heroesDef = [
    { pos: [0.18, 0.22, -0.18], esc: 1.15, s: 1.8, anillo: false },
    { pos: [-0.18, -0.16, -0.24], esc: 1.05, s: 4.5, anillo: true },
    { pos: [0.36, -0.28, -0.16], esc: 0.92, s: 7.9, anillo: false },
    { pos: [-0.04, 0.44, -0.22], esc: 0.88, s: 11.2, anillo: false },
    { pos: [-0.30, 0.06, -0.30], esc: 0.95, s: 15.1, anillo: false },
  ];
  const heroes = heroesDef.map((d) => {
    const g = crearGusano3D({
      semilla: d.s,
      largo: 0.40 * d.esc,
      radio: 0.017,
      rizado: 1.2,
      anillo: d.anillo,
      material: matGusanoClaro,
    });
    g.position.set(...d.pos);
    grupo.add(g);

    const sombra = new THREE.Mesh(
      new THREE.PlaneGeometry(0.56 * d.esc, 0.44 * d.esc),
      new THREE.MeshBasicMaterial({ map: texSombra, transparent: true, opacity: 0.92, depthWrite: false, side: THREE.DoubleSide })
    );
    sombra.renderOrder = 7;
    grupo.add(sombra);
    return { g, sombra, ...d };
  });

  // Lluvia masiva de miodesopsias al multiplicarse (26 nuevos grumos dentro del gel)
  const matGusanoLluvia = crearMaterialGusano({
    colorBorde: '#ffd9c2',
    colorNucleo: '#3c1d27',
    opacidad: 0.95,
    oscuro: 0.88,
  });
  const lluvia = crearEnjambreGusanos(26, {
    ancho: 1.48,
    alto: 1.42,
    fondo: 0.54,
    escalaMin: 0.44,
    escalaMax: 0.92,
    radioBase: 0.013,
    largoBase: 0.25,
    material: matGusanoLluvia,
    semillaBase: 52.4,
  });
  lluvia.grupo.position.set(-0.08, 0.02, -0.36);
  grupo.add(lluvia.grupo);

  // Sombras adicionales masivas sobre la retina cuando se multiplican
  const sombrasLluvia = new THREE.Group();
  for (let i = 0; i < 16; i += 1) {
    const angY = -0.68 + (i % 4) * 0.42 + Math.sin(i * 3.1) * 0.12;
    const angZ = -0.65 + Math.floor(i / 4) * 0.36;
    const dir = new THREE.Vector3(-Math.cos(angY) * Math.cos(angZ), Math.sin(angY), -Math.abs(Math.sin(angZ)) - 0.12).normalize();
    const sm = new THREE.Mesh(
      new THREE.PlaneGeometry(0.32 + (i % 3) * 0.08, 0.24 + (i % 2) * 0.08),
      new THREE.MeshBasicMaterial({ map: texSombra, transparent: true, opacity: 0.0, depthWrite: false, side: THREE.DoubleSide })
    );
    sm.position.copy(dir).multiplyScalar(R_INT - 0.03);
    sm.lookAt(0, 0, 0);
    sm.renderOrder = 7;
    sombrasLluvia.add(sm);
  }
  grupo.add(sombrasLluvia);

  // 10. Tracción orgánica del gel, destellos (fotopsias) y desgarro silencioso en la retina superior-posterior
  const anclaDesgarro = new THREE.Vector3(-1.05, 0.86, -0.44);
  const traccionGrupo = new THREE.Group();
  const matHiloTenso = new THREE.MeshBasicMaterial({ color: '#8ee6ff', transparent: true, opacity: 0, depthWrite: false });
  const hilosTraccion = [];
  const hilosDef = [
    [[-0.36, 0.24, -0.24], [-0.74, 0.64, -0.32], [-1.05, 0.86, -0.44]],
    [[-0.20, 0.14, -0.22], [-0.62, 0.58, -0.28], [-0.94, 0.95, -0.42]],
    [[-0.46, 0.16, -0.28], [-0.82, 0.52, -0.36], [-1.14, 0.74, -0.46]],
  ];
  hilosDef.forEach(([p0, p1, p2], i) => {
    const curva = new THREE.CatmullRomCurve3([new THREE.Vector3(...p0), new THREE.Vector3(...p1), new THREE.Vector3(...p2)]);
    const tuboH = new THREE.Mesh(new THREE.TubeGeometry(curva, 22, 0.0075 - i * 0.001, 8, false), matHiloTenso);
    tuboH.renderOrder = 14;
    traccionGrupo.add(tuboH);
    hilosTraccion.push(tuboH);
  });
  grupo.add(traccionGrupo);

  // Destellos eléctricos (fotopsias) en rayo quebrado + grieta/colgajo rojo en la retina
  const destelloMat = new THREE.MeshBasicMaterial({
    color: '#fff6b8',
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const rayoForma = new THREE.Shape();
  rayoForma.moveTo(-0.34, 0.04);
  rayoForma.lineTo(-0.08, 0.14);
  rayoForma.lineTo(-0.14, 0.01);
  rayoForma.lineTo(0.18, 0.16);
  rayoForma.lineTo(0.06, -0.02);
  rayoForma.lineTo(0.32, -0.10);
  rayoForma.lineTo(0.02, -0.08);
  rayoForma.lineTo(0.08, 0.02);
  rayoForma.lineTo(-0.18, -0.08);
  rayoForma.closePath();
  const destello = new THREE.Mesh(new THREE.ShapeGeometry(rayoForma), destelloMat);
  destello.position.copy(anclaDesgarro).multiplyScalar(0.95);
  destello.lookAt(0, 0, 0);
  destello.renderOrder = 16;
  grupo.add(destello);

  // Grieta / colgajo de desgarro retiniano con bolsillo oscuro subretiniano y borde rojo vivo
  const grietaGrupo = new THREE.Group();
  grietaGrupo.position.copy(anclaDesgarro).multiplyScalar(0.982);
  grietaGrupo.lookAt(0, 0, 0);
  const formaGrieta = new THREE.Shape();
  formaGrieta.moveTo(-0.34, -0.08);
  formaGrieta.quadraticCurveTo(0, 0.34, 0.36, -0.06);
  formaGrieta.quadraticCurveTo(0.04, 0.10, -0.34, -0.08);
  const matGrietaOsc = new THREE.MeshBasicMaterial({ color: '#140308', transparent: true, opacity: 0, side: THREE.DoubleSide });
  const matBordeGrieta = new THREE.MeshBasicMaterial({ color: '#ff3b30', transparent: true, opacity: 0, side: THREE.DoubleSide });
  const matBolsa = new THREE.MeshBasicMaterial({ color: '#091828', transparent: true, opacity: 0, side: THREE.DoubleSide });
  const grietaFondo = new THREE.Mesh(new THREE.ShapeGeometry(formaGrieta), matGrietaOsc);
  const grietaLabio = new THREE.Mesh(
    new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.34, -0.08, 0.02),
        new THREE.Vector3(0, 0.32, 0.06),
        new THREE.Vector3(0.36, -0.06, 0.02),
      ]),
      24, 0.024, 8, false
    ),
    matBordeGrieta
  );
  const bolsaLiquido = new THREE.Mesh(new THREE.CircleGeometry(0.46, 32), matBolsa);
  bolsaLiquido.position.set(0.02, 0.14, -0.015);
  grietaGrupo.add(bolsaLiquido, grietaFondo, grietaLabio);
  grupo.add(grietaGrupo);

  const origenLuz = new THREE.Vector3(1.12, 0, 0);
  const tmpDir = new THREE.Vector3();

  return {
    grupo,
    anclaDesgarro,
    sombraPrincipal: () => heroes[0].sombra.position,
    actualizar(t, { factorMult = 0, factorDesgarro = 0 } = {}) {
      // Animar los 5 filamentos héroe y proyectar su sombra en tiempo real sobre la retina
      heroes.forEach((h, idx) => {
        const w = t * (0.75 + idx * 0.14) + idx * 1.9;
        const fx = h.pos[0] + Math.sin(w * 0.8) * 0.085;
        const fy = h.pos[1] + Math.cos(w * 0.65) * 0.075;
        const fz = h.pos[2] + Math.sin(w * 0.5) * 0.04;
        h.g.position.set(fx, fy, fz);
        h.g.rotation.z = Math.sin(w * 0.55) * 0.32;
        h.g.rotation.y = Math.cos(w * 0.45) * 0.25;

        // Intersección rayo (origenLuz -> filamento) con la esfera de retina (r = R_INT - 0.03)
        tmpDir.set(fx, fy, fz).sub(origenLuz).normalize();
        const b = 2 * origenLuz.dot(tmpDir);
        const c = origenLuz.lengthSq() - (R_INT - 0.035) ** 2;
        const disc = Math.max(0, b * b - 4 * c);
        const dist = (-b + Math.sqrt(disc)) * 0.5;
        h.sombra.position.copy(origenLuz).addScaledVector(tmpDir, dist);
        // Asegurar que la sombra quede dentro del hemisferio visible (z < -0.05)
        if (h.sombra.position.z > -0.06) h.sombra.position.z = -0.06;
        h.sombra.lookAt(0, 0, 0);
        h.sombra.rotation.z += Math.sin(w * 0.55) * 0.2;
      });

      // Erupción de miodesopsias al multiplicarse
      const activos = Math.round(factorMult * lluvia.items.length);
      lluvia.grupo.visible = activos > 0;
      lluvia.actualizar(t * 1.45, 1 + factorMult * 0.6, activos);

      sombrasLluvia.children.forEach((sm, idx) => {
        const k = Math.max(0, Math.min(1, factorMult * 1.35 - idx * 0.04));
        sm.material.opacity = k * 0.68;
      });

      // Contracción sutil del gel + tracción y destellos
      const encoge = 1 - 0.08 * factorMult - 0.05 * factorDesgarro;
      gelVolumen.scale.setScalar(encoge);
      gelTapa.scale.setScalar(encoge);
      gelBorde.scale.setScalar(encoge);
      gelVolumen.position.x = 0.14 * (1 - encoge) * 5;
      gelTapa.position.x = gelVolumen.position.x;
      gelBorde.position.x = gelVolumen.position.x;

      matHiloTenso.opacity = Math.min(0.62, factorMult * 0.62);
      const pulsoDestello = 0.5 + 0.5 * Math.sin(t * 18.0);
      destelloMat.opacity = factorMult * (1 - factorDesgarro * 0.45) * (0.35 + 0.55 * pulsoDestello);
      destello.scale.setScalar(0.8 + 0.45 * pulsoDestello);

      // Grieta / desgarro rojo clínico con bolsa oscura en la retina superior-posterior
      matGrietaOsc.opacity = factorDesgarro * 0.94;
      matBordeGrieta.opacity = factorDesgarro * (0.72 + 0.28 * Math.sin(t * 9.0));
      matBolsa.opacity = factorDesgarro * 0.45;
      grietaGrupo.scale.setScalar(0.75 + 0.45 * factorDesgarro);

      // Atenuar luz entrante ligeramente al amenazar la vista
      matHaz.opacity = 0.14 - 0.05 * factorDesgarro;
      matRetina.emissive.set('#4a120c').lerp(new THREE.Color('#7a1218'), factorDesgarro * 0.7);
    },
  };
}
