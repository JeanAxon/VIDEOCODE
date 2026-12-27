// Pieza héroe: globo_ocular_translucido + gel_vitreo_y_gusanos + retina_pantalla + haz_luz + gota externa.
// Directriz obligatoria del dueño: los gusanos deben verse flotando DENTRO del ojo desde una toma externa
// limpia (córnea + iris miel + pupila visibles por fuera, ventana lateral translúcida revelando el gel,
// los filamentos de colágeno y sus sombras proyectadas sobre la retina trasera; cero venas ni gore).
import * as THREE from 'three';
import { V3, lim, suave, mez, azar, lienzo, crearTubo } from '@libreria/piezas3d/index.js';

// ── Textura procedural de iris miel radial limpio (Estudio 3D, sin venas) ──
function crearTexturaIrisMiel() {
  return lienzo(512, 512, (g) => {
    const cx = 256;
    const cy = 256;
    g.clearRect(0, 0, 512, 512);

    const grad = g.createRadialGradient(cx, cy, 38, cx, cy, 248);
    grad.addColorStop(0.0, '#2e1a0c');
    grad.addColorStop(0.24, '#a66d2e');
    grad.addColorStop(0.55, '#cf9040');
    grad.addColorStop(0.82, '#804e1f');
    grad.addColorStop(0.94, '#3a2212');
    grad.addColorStop(1.0, '#1e120a');
    g.fillStyle = grad;
    g.beginPath();
    g.arc(cx, cy, 248, 0, Math.PI * 2);
    g.fill();

    // Fibras radiales orgánicas del iris
    for (let i = 0; i < 180; i += 1) {
      const a = (i / 180) * Math.PI * 2 + (azar(i * 13 + 7) - 0.5) * 0.03;
      const r0 = 56 + azar(i * 19 + 3) * 24;
      const r1 = 205 + azar(i * 29 + 5) * 36;
      const claro = azar(i * 37 + 11) > 0.42;
      g.strokeStyle = claro ? 'rgba(255, 218, 138, 0.42)' : 'rgba(62, 32, 12, 0.32)';
      g.lineWidth = 1.6 + azar(i * 43 + 2) * 2.2;
      g.beginPath();
      g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
      g.quadraticCurveTo(
        cx + Math.cos(a + 0.04) * ((r0 + r1) * 0.5),
        cy + Math.sin(a + 0.04) * ((r0 + r1) * 0.5),
        cx + Math.cos(a) * r1,
        cy + Math.sin(a) * r1,
      );
      g.stroke();
    }

    // Collarette dorado sutil alrededor de la pupila
    g.strokeStyle = 'rgba(255, 224, 150, 0.55)';
    g.lineWidth = 7;
    g.beginPath();
    g.arc(cx, cy, 108, 0, Math.PI * 2);
    g.stroke();
  });
}

// ── Textura ámbar-naranja viva para la retina interna (alto contraste vs esclera blanca y gel celeste, cero venas/gore) ──
export function crearTexturaRetina() {
  return lienzo(512, 512, (g) => {
    const grad = g.createRadialGradient(256, 256, 22, 256, 256, 275);
    grad.addColorStop(0.0, '#ffb469');
    grad.addColorStop(0.35, '#ff863d');
    grad.addColorStop(0.72, '#e86127');
    grad.addColorStop(1.0, '#b53f1c');
    g.fillStyle = grad;
    g.fillRect(0, 0, 512, 512);

    const mac = g.createRadialGradient(256, 256, 8, 256, 256, 128);
    mac.addColorStop(0.0, 'rgba(255, 226, 152, 0.36)');
    mac.addColorStop(0.55, 'rgba(255, 178, 102, 0.14)');
    mac.addColorStop(1.0, 'rgba(255, 132, 64, 0)');
    g.fillStyle = mac;
    g.fillRect(0, 0, 512, 512);
  });
}

// ── Textura limpia de esclerótica blanca-marfil muy suave (cero venas) ──
function crearTexturaEsclerotica() {
  return lienzo(256, 256, (g) => {
    const grad = g.createLinearGradient(0, 0, 256, 256);
    grad.addColorStop(0.0, '#f8fafc');
    grad.addColorStop(0.55, '#edf2f7');
    grad.addColorStop(1.0, '#d7e2ee');
    g.fillStyle = grad;
    g.fillRect(0, 0, 256, 256);
  });
}

// ── Filamento orgánico de colágeno (un solo tubo suave de puntas finas, sin bolitas) ──
export function crearFilamentoColageno(semilla, escala = 1, oscuro = false) {
  const mat = new THREE.MeshStandardMaterial({
    color: oscuro ? '#182230' : '#2a415a',
    emissive: oscuro ? '#0a1019' : '#162940',
    emissiveIntensity: oscuro ? 0.22 : 0.24,
    roughness: 0.36,
    metalness: 0.0,
    transparent: true,
    opacity: oscuro ? 0.90 : 0.84,
  });

  const pts = [];
  const rads = [];
  const n = 8;
  for (let i = 0; i < n; i += 1) {
    const u = i / (n - 1);
    const s = u - 0.5;
    const x = s * 0.44 * escala + Math.sin(semilla * 2.7 + i * 1.15) * 0.088 * escala;
    const y = Math.cos(semilla * 2.1 + i * 0.92) * 0.12 * escala;
    const z = Math.sin(semilla * 1.5 + i * 1.25) * 0.055 * escala;
    pts.push(V3(x, y, z));

    const envolvente = Math.sin(u * Math.PI);
    const nudo = 0.65 + 0.55 * Math.abs(Math.sin(semilla * 4.1 + i * 1.65));
    const baseR = (oscuro ? 0.025 : 0.024) * escala;
    rads.push(Math.max(0.0035 * escala, baseR * envolvente * nudo));
  }

  const filamento = crearTubo(mat, { seg: 28, lados: 12, punta: 1 });
  filamento.poner(pts, rads);
  filamento.castShadow = true;
  filamento.receiveShadow = false;
  return filamento;
}

// ── Sombra orgánica proyectada en la retina trasera ──
function crearTexturaSombraHilo(semilla) {
  return lienzo(256, 256, (g) => {
    g.clearRect(0, 0, 256, 256);
    g.save();
    g.filter = 'blur(6px)';
    g.strokeStyle = 'rgba(22, 14, 18, 0.85)';
    g.lineWidth = 18;
    g.lineCap = 'round';
    g.beginPath();
    for (let i = 0; i < 6; i += 1) {
      const u = i / 5;
      const x = 40 + u * 176 + Math.sin(semilla * 2.3 + i * 1.2) * 20;
      const y = 128 + Math.cos(semilla * 1.9 + i * 1.0) * 44;
      if (i === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.stroke();
    g.restore();
  });
}

// ── Casquete esférico con UVs radiales planas para el iris pegado por FUERA de la esclerótica ──
function crearCasqueteIris(radio, anguloMax) {
  const geo = new THREE.SphereGeometry(radio, 48, 20, 0, Math.PI * 2, 0, anguloMax);
  geo.rotateX(Math.PI / 2); // ahora el polo norte apunta a +Z
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  const rMax = radio * Math.sin(anguloMax);
  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    uv.setXY(i, 0.5 + x / (2 * rMax), 0.5 + y / (2 * rMax));
  }
  uv.needsUpdate = true;
  return geo;
}

/**
 * Construye el globo ocular 3D visto desde afuera con ventana lateral-frontal limpia.
 * Eje local del globo:
 *   +Z = frente (iris miel + pupila contráctil + córnea abombada brillante)
 *   -Z = fondo (retina trasera + tallo limpio del nervio óptico)
 *   +X = costado con ventana translúcida abierta hacia la cámara en plano 3/4
 */
export function crearGloboOcularTranslucido({ radio = 1.0 } = {}) {
  const raiz = new THREE.Group();
  raiz.name = 'globo_ocular_translucido';

  const ojo = new THREE.Group();
  raiz.add(ojo);

  const R = radio;
  const R_INT = R * 0.915;

  // 1. Cáscara exterior (esclerótica blanca mate) de polo a polo SIN muescas, con abertura limpia en +X
  // En SphereGeometry: phi=PI/2 es +Z (frente), phi=PI es +X (costado derecho), phi=3PI/2 es -Z (atrás).
  // Abrimos ventana desde phi=0.72*PI hasta phi=1.44*PI para que el frente con el iris quede 100% íntegro
  // y todo el costado derecho quede limpiamente abierto revelando el gel y los gusanos adentro.
  const phiVentanaIni = Math.PI * 0.72;
  const phiVentanaFin = Math.PI * 1.44;
  const phiSolidoIni = phiVentanaFin;
  const phiSolidoLen = Math.PI * 2 - (phiVentanaFin - phiVentanaIni);

  const matEsclera = new THREE.MeshStandardMaterial({
    map: crearTexturaEsclerotica(),
    color: '#f5f8fc',
    roughness: 0.30,
    metalness: 0.02,
    side: THREE.FrontSide,
  });

  const geoEsclera = new THREE.SphereGeometry(R, 52, 40, phiSolidoIni, phiSolidoLen, 0, Math.PI);
  const mallaEsclera = new THREE.Mesh(geoEsclera, matEsclera);
  mallaEsclera.castShadow = true;
  mallaEsclera.receiveShadow = true;
  ojo.add(mallaEsclera);

  // 2. Capa interna (retina_pantalla: coral-melocotón cálido, recibe sombras)
  const matRetina = new THREE.MeshStandardMaterial({
    map: crearTexturaRetina(),
    roughness: 0.70,
    metalness: 0.0,
    side: THREE.BackSide,
  });
  const geoRetina = new THREE.SphereGeometry(R_INT, 52, 40, phiSolidoIni, phiSolidoLen, 0, Math.PI);
  const mallaRetina = new THREE.Mesh(geoRetina, matRetina);
  mallaRetina.receiveShadow = true;
  ojo.add(mallaRetina);

  // 3. Paredes de corte pulidas en los dos meridianos de la ventana (esclera gris claro nítido + ribete naranja de retina)
  const matCorte = new THREE.MeshStandardMaterial({
    color: '#c9d4e2',
    roughness: 0.42,
    metalness: 0.03,
    side: THREE.DoubleSide,
  });
  const matCintaRetina = new THREE.MeshStandardMaterial({
    color: '#ff7426',
    emissive: '#a8360b',
    emissiveIntensity: 0.28,
    roughness: 0.48,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });
  function crearBordeMeridiano(phi, rExt = R, rInt = R_INT, mat = matCorte) {
    const pasos = 36;
    const pos = [];
    const idx = [];
    for (let i = 0; i <= pasos; i += 1) {
      const th = (i / pasos) * Math.PI;
      const sx = -Math.cos(phi) * Math.sin(th);
      const sy = Math.cos(th);
      const sz = Math.sin(phi) * Math.sin(th);
      pos.push(sx * rExt, sy * rExt, sz * rExt);
      pos.push(sx * rInt, sy * rInt, sz * rInt);
      if (i < pasos) {
        const a = i * 2;
        idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return new THREE.Mesh(g, mat);
  }
  const borde1 = crearBordeMeridiano(phiVentanaIni, R, R_INT, matCorte);
  const borde2 = crearBordeMeridiano(phiVentanaFin, R, R_INT, matCorte);
  // Ribete delgado ámbar-naranja mostrando el espesor real de la retina pegada a la pared blanca
  const R_RET_CINTA = R_INT * 0.962;
  const cintaRet1 = crearBordeMeridiano(phiVentanaIni, R_INT * 1.001, R_RET_CINTA, matCintaRetina);
  const cintaRet2 = crearBordeMeridiano(phiVentanaFin, R_INT * 1.001, R_RET_CINTA, matCintaRetina);
  ojo.add(borde1, borde2, cintaRet1, cintaRet2);

  // Halo celeste sutil sobre el borde de corte
  const matHaloBorde = new THREE.MeshBasicMaterial({
    color: '#8ee0ff',
    transparent: true,
    opacity: 0.0,
    side: THREE.DoubleSide,
  });
  const haloBorde1 = new THREE.Mesh(borde1.geometry, matHaloBorde);
  const haloBorde2 = new THREE.Mesh(borde2.geometry, matHaloBorde);
  haloBorde1.scale.setScalar(1.003);
  haloBorde2.scale.setScalar(1.003);
  ojo.add(haloBorde1, haloBorde2);

  // 4. Vidrio translúcido muy sutil cerrando la ventana para reflejo especular de globo completo
  const matVentanaVidrio = new THREE.MeshPhysicalMaterial({
    color: '#d9f2ff',
    roughness: 0.06,
    metalness: 0.0,
    transparent: true,
    opacity: 0.05,
    clearcoat: 0.9,
    clearcoatRoughness: 0.06,
    depthWrite: false,
  });
  const geoVentana = new THREE.SphereGeometry(
    R * 1.002, 32, 24,
    phiVentanaIni, phiVentanaFin - phiVentanaIni,
    0.04, Math.PI - 0.08,
  );
  ojo.add(new THREE.Mesh(geoVentana, matVentanaVidrio));

  // 5. Frente del ojo (+Z): Iris miel + Pupila contráctil + Brillo especular + Córnea abombada (POR FUERA de la esfera)
  const grupoFrente = new THREE.Group();
  ojo.add(grupoFrente);

  // Casquete curvo del iris miel abrazando la superficie frontal de la esfera (radio R * 1.008)
  const angIris = 0.49; // ~28 grados -> diámetro visual muy expresivo y reconocible
  const matIris = new THREE.MeshStandardMaterial({
    map: crearTexturaIrisMiel(),
    roughness: 0.35,
    metalness: 0.06,
  });
  const mallaIris = new THREE.Mesh(crearCasqueteIris(R * 1.008, angIris), matIris);
  grupoFrente.add(mallaIris);

  // Pupila negra profunda en casquete ligeramente por delante del iris (escala animable)
  const matPupila = new THREE.MeshBasicMaterial({ color: '#070a10' });
  const mallaPupila = new THREE.Mesh(crearCasqueteIris(R * 1.014, 0.21), matPupila);
  grupoFrente.add(mallaPupila);

  // Dos reflejos blancos nítidos tipo Pixar en la córnea/iris
  const matBrillo = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const brillo1 = new THREE.Mesh(new THREE.CircleGeometry(R * 0.075, 20), matBrillo);
  brillo1.position.set(-R * 0.14, R * 0.16, R * 1.045);
  brillo1.rotation.set(-0.14, -0.14, 0);
  const brillo2 = new THREE.Mesh(new THREE.CircleGeometry(R * 0.032, 16), matBrillo);
  brillo2.position.set(R * 0.13, -R * 0.12, R * 1.042);
  brillo2.rotation.set(0.12, 0.12, 0);
  grupoFrente.add(brillo1, brillo2);

  // Aro limbal oscuro suave rodeando el borde exacto del iris
  const radioLimbo = R * 1.008 * Math.sin(angIris);
  const zLimbo = R * 1.008 * Math.cos(angIris);
  const aroLimbo = new THREE.Mesh(
    new THREE.TorusGeometry(radioLimbo, R * 0.014, 12, 48),
    new THREE.MeshStandardMaterial({ color: '#2b1e16', roughness: 0.35 }),
  );
  aroLimbo.position.set(0, 0, zLimbo);
  grupoFrente.add(aroLimbo);

  // Córnea abombada transparente brillante sobresaliendo ligeramente delante del iris
  const matCornea = new THREE.MeshPhysicalMaterial({
    color: '#ffffff',
    roughness: 0.03,
    metalness: 0.0,
    transparent: true,
    opacity: 0.09,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    depthWrite: false,
  });
  const geoCornea = new THREE.SphereGeometry(R * 0.56, 36, 24, 0, Math.PI * 2, 0, Math.PI * 0.45);
  geoCornea.rotateX(Math.PI / 2);
  const mallaCornea = new THREE.Mesh(geoCornea, matCornea);
  mallaCornea.position.set(0, 0, R * 0.61);
  grupoFrente.add(mallaCornea);

  // Tallo limpio del nervio óptico atrás (-Z)
  const matNervio = new THREE.MeshStandardMaterial({
    color: '#ebd8cc',
    roughness: 0.50,
    metalness: 0.0,
  });
  const nervio = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.13, R * 0.16, R * 0.38, 20), matNervio);
  nervio.rotation.x = Math.PI / 2;
  nervio.position.set(-R * 0.08, -R * 0.04, -R * 1.18);
  ojo.add(nervio);

  // 6. Gel vítreo interno + contorno Fresnel nítido celeste-agua + Gusanos de colágeno
  const grupoGel = new THREE.Group();
  grupoGel.name = 'gel_vitreo_y_gusanos';
  ojo.add(grupoGel);

  const matGel = new THREE.MeshPhysicalMaterial({
    color: '#1ec8ff',
    emissive: '#066aa8',
    emissiveIntensity: 0.32,
    roughness: 0.08,
    metalness: 0.0,
    transparent: true,
    opacity: 0.19,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    depthWrite: false,
  });
  const esferaGel = new THREE.Mesh(new THREE.SphereGeometry(R * 0.84, 40, 30), matGel);
  esferaGel.position.set(0, 0, -R * 0.04);
  grupoGel.add(esferaGel);

  // Cáscara Fresnel celeste-agua brillante (centro claro para leer gusanos, borde nítido de bolsa de gelatina)
  const matGelRim = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.FrontSide,
    uniforms: {
      uColorInt: { value: new THREE.Color('#18beff') },
      uColorBorde: { value: new THREE.Color('#9ef2ff') },
      uAlphaCentro: { value: 0.055 },
      uAlphaBorde: { value: 0.88 },
    },
    vertexShader: `
      varying vec3 vNorm;
      varying vec3 vVista;
      void main() {
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vNorm = normalize(normalMatrix * normal);
        vVista = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uColorInt;
      uniform vec3 uColorBorde;
      uniform float uAlphaCentro;
      uniform float uAlphaBorde;
      varying vec3 vNorm;
      varying vec3 vVista;
      void main() {
        float ndv = clamp(dot(normalize(vNorm), normalize(vVista)), 0.0, 1.0);
        float fres = pow(1.0 - ndv, 2.05);
        float alpha = mix(uAlphaCentro, uAlphaBorde, fres);
        vec3 col = mix(uColorInt, uColorBorde, pow(fres, 0.85));
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });
  const mallaGelRim = new THREE.Mesh(new THREE.SphereGeometry(R * 0.842, 40, 30), matGelRim);
  mallaGelRim.renderOrder = 3;
  esferaGel.add(mallaGelRim);

  // 4 gusanos/filamentos base bien legibles flotando dentro del gel
  const gusanosBase = [];
  const cfgBase = [
    [0.10, 0.12, -0.02, 1.05, 1.2],
    [-0.10, -0.14, -0.16, 0.90, 2.8],
    [0.20, -0.24, 0.10, 0.78, 4.4],
    [-0.02, 0.32, -0.22, 0.72, 6.1],
  ];
  for (const [gx, gy, gz, sc, sem] of cfgBase) {
    const g = crearFilamentoColageno(sem, sc * R, false);
    g.position.set(gx * R, gy * R, gz * R);
    g.userData = { base: V3(gx * R, gy * R, gz * R), sc, sem };
    grupoGel.add(g);
    gusanosBase.push(g);
  }

  // 22 grumos/filamentos oscuros para el brote súbito del Beat 01
  const gusanosAlerta = [];
  for (let i = 0; i < 22; i += 1) {
    const ang = azar(i * 17 + 5) * Math.PI * 2;
    const rad = (0.14 + azar(i * 23 + 9) * 0.44) * R;
    const gx = Math.cos(ang) * rad;
    const gy = Math.sin(ang) * rad * 1.05;
    const gz = (-0.42 + azar(i * 31 + 3) * 0.62) * R;
    const sc = (0.38 + azar(i * 41 + 7) * 0.44);
    const g = crearFilamentoColageno(11 + i * 1.7, sc * R, true);
    g.position.set(gx, gy, gz);
    g.scale.setScalar(0.001);
    g.visible = false;
    g.userData = { base: V3(gx, gy, gz), sc, retardo: (i / 22) * 0.75, sem: 11 + i * 1.7 };
    grupoGel.add(g);
    gusanosAlerta.push(g);
  }

  // 7. Sombras proyectadas sobre la retina trasera
  const grupoSombrasRetina = new THREE.Group();
  ojo.add(grupoSombrasRetina);

  const sombrasRetina = [];
  for (let i = 0; i < 3; i += 1) {
    const texS = crearTexturaSombraHilo(1.2 + i * 1.6);
    const matS = new THREE.MeshBasicMaterial({
      map: texS,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const planoS = new THREE.Mesh(new THREE.PlaneGeometry(R * 0.64, R * 0.64), matS);
    const offX = (i - 1) * 0.16 * R;
    const offY = (i === 0 ? 0.14 : i === 1 ? -0.10 : -0.24) * R;
    planoS.position.set(offX, offY, -R * 0.83);
    planoS.lookAt(0, 0, R * 0.5);
    planoS.userData = { baseX: offX, baseY: offY, sem: 1.2 + i * 1.6 };
    grupoSombrasRetina.add(planoS);
    sombrasRetina.push(planoS);
  }

  // Onda oscura sobre la retina trasera (Beat 01 final)
  const matOscuroRetina = new THREE.MeshBasicMaterial({
    color: '#0e1522',
    transparent: true,
    opacity: 0.0,
    side: THREE.BackSide,
    depthWrite: false,
  });
  const mallaOscuroRetina = new THREE.Mesh(
    new THREE.SphereGeometry(R_INT * 0.992, 32, 24, phiSolidoIni, phiSolidoLen, 0.04, Math.PI - 0.08),
    matOscuroRetina,
  );
  ojo.add(mallaOscuroRetina);

  // 8. Haz de luz blanca entrando por la córnea/pupila hacia la retina (Beat 03)
  const grupoHaz = new THREE.Group();
  ojo.add(grupoHaz);

  const matHazExt = new THREE.MeshBasicMaterial({
    color: '#fff6d8',
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const conoExt = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.34, R * 0.14, R * 0.95, 24, 1, true), matHazExt);
  conoExt.rotation.x = Math.PI / 2;
  conoExt.position.set(0, 0, R * 1.44);
  grupoHaz.add(conoExt);

  const matHazInt = new THREE.MeshBasicMaterial({
    color: '#fff2cc',
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  // Termina exactamente dentro de la retina trasera (z = -0.70, radio 0.44 < 0.589 de la esfera interna): nunca sobresale
  const conoInt = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.13, R * 0.44, R * 1.50, 24, 1, true), matHazInt);
  conoInt.rotation.x = Math.PI / 2;
  conoInt.position.set(0, 0, R * 0.05);
  grupoHaz.add(conoInt);

  // 9. Luz interna equilibrada (sin quemar el naranja de la retina ni borrar el celeste del gel)
  const luzCavidad = new THREE.PointLight(0xfff4e6, 1.05, R * 5.0);
  luzCavidad.position.set(R * 0.45, R * 0.25, R * 0.72);
  ojo.add(luzCavidad);

  // 10. Gota oftálmica externa resbalando por FUERA de la córnea (Beat 02)
  const grupoGota = new THREE.Group();
  grupoGota.visible = false;
  ojo.add(grupoGota);

  const matGota = new THREE.MeshPhysicalMaterial({
    color: '#4fc8ff',
    emissive: '#1470b5',
    emissiveIntensity: 0.28,
    roughness: 0.05,
    metalness: 0.0,
    transparent: true,
    opacity: 0.90,
    clearcoat: 1.0,
  });
  const ptsGota = [
    new THREE.Vector2(0.001, -0.115),
    new THREE.Vector2(0.068, -0.088),
    new THREE.Vector2(0.086, -0.028),
    new THREE.Vector2(0.064, 0.045),
    new THREE.Vector2(0.026, 0.105),
    new THREE.Vector2(0.001, 0.135),
  ];
  const mallaGota = new THREE.Mesh(new THREE.LatheGeometry(ptsGota, 20), matGota);
  grupoGota.add(mallaGota);

  const matEstela = new THREE.MeshBasicMaterial({
    color: '#9ee4ff',
    transparent: true,
    opacity: 0.60,
    depthWrite: false,
  });
  const estelaGota = new THREE.Mesh(new THREE.CapsuleGeometry(0.018 * R, 0.18 * R, 6, 12), matEstela);
  estelaGota.position.set(0, 0.14 * R, -0.015 * R);
  grupoGota.add(estelaGota);

  // 11. Micro-capilares translúcidos + glóbulos blancos luminosos sobre la retina (Beat 05, cero venas gruesas/gore)
  const grupoCapilares = new THREE.Group();
  grupoCapilares.visible = false;
  ojo.add(grupoCapilares);

  const matCapilar = new THREE.MeshBasicMaterial({
    color: '#c8ecff',
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
  });
  const curvasCapilares = [];
  // Ubicados en la pared interna trasera-izquierda (-X, -Z) que queda centrada frente a la ventana translúcida
  const rutasCap = [
    [[-0.72, 0.34], [-0.52, 0.24], [-0.30, 0.20], [-0.08, 0.28], [0.12, 0.16]],
    [[-0.76, 0.08], [-0.54, 0.02], [-0.32, 0.06], [-0.10, -0.02], [0.12, 0.04]],
    [[-0.70, -0.20], [-0.48, -0.14], [-0.26, -0.20], [-0.04, -0.12], [0.14, -0.24]],
    [[-0.60, 0.48], [-0.38, 0.38], [-0.18, 0.40], [0.04, 0.44]],
    [[-0.60, -0.42], [-0.36, -0.34], [-0.14, -0.38], [0.06, -0.44]],
  ];
  const rCap = R_INT * 0.965;
  for (let c = 0; c < rutasCap.length; c += 1) {
    const pts3d = rutasCap[c].map(([ux, uy]) => {
      const px = ux * R;
      const py = uy * R;
      const pz = -Math.sqrt(Math.max(0.06, rCap * rCap - px * px - py * py));
      return V3(px, py, pz);
    });
    const curva = new THREE.CatmullRomCurve3(pts3d);
    curvasCapilares.push(curva);
    const geoCap = new THREE.TubeGeometry(curva, 28, R * 0.009, 8, false);
    grupoCapilares.add(new THREE.Mesh(geoCap, matCapilar));
  }

  const matGlobulo = new THREE.MeshBasicMaterial({
    color: '#ffffff',
    transparent: true,
    opacity: 0.0,
  });
  const matHaloGlobulo = new THREE.MeshBasicMaterial({
    color: '#8ee6ff',
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const globulosBlancos = [];
  for (let i = 0; i < 22; i += 1) {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(new THREE.SphereGeometry(R * 0.026, 12, 10), matGlobulo));
    g.add(new THREE.Mesh(new THREE.SphereGeometry(R * 0.048, 12, 10), matHaloGlobulo));
    g.userData = {
      curvaIdx: i % curvasCapilares.length,
      fase: (i * 0.237) % 1,
      vel: 0.34 + (i % 4) * 0.07,
    };
    grupoCapilares.add(g);
    globulosBlancos.push(g);
  }

  // 12. Anclaje posterior elástico dorado (Beat 06) + Tirón mecánico y grieta limpia en herradura (Beat 07)
  // Punto de anclaje en pared trasera-izquierda visible: (-0.42*R, 0.14*R, -0.78*R) -> alineado con el sello láser B11
  const AX = -R * 0.42;
  const AY = R * 0.14;
  const AZ = -R * 0.78;
  const dirAnclaje = V3(AX, AY, AZ).normalize();

  const grupoAnclaje = new THREE.Group();
  grupoAnclaje.visible = false;
  ojo.add(grupoAnclaje);

  const texHaloAnclaje = lienzo(256, 256, (g) => {
    const grad = g.createRadialGradient(128, 128, 16, 128, 128, 118);
    grad.addColorStop(0.0, 'rgba(255, 224, 96, 0.96)');
    grad.addColorStop(0.45, 'rgba(255, 196, 48, 0.56)');
    grad.addColorStop(0.76, 'rgba(255, 168, 28, 0.18)');
    grad.addColorStop(1.0, 'rgba(255, 140, 20, 0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 256, 256);
    // Aro fino de precisión sobre la zona pegada
    g.strokeStyle = 'rgba(255, 236, 145, 0.88)';
    g.lineWidth = 8;
    g.beginPath();
    g.arc(128, 128, 72, 0, Math.PI * 2);
    g.stroke();
  });
  const matHaloAnclaje = new THREE.MeshBasicMaterial({
    map: texHaloAnclaje,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const discoAnclaje = new THREE.Mesh(new THREE.PlaneGeometry(R * 0.40, R * 0.40), matHaloAnclaje);
  discoAnclaje.position.copy(dirAnclaje).multiplyScalar(R_INT * 0.975);
  discoAnclaje.lookAt(0, 0, 0);
  grupoAnclaje.add(discoAnclaje);

  // Puentes elásticos dorados de alto contraste uniendo el gel celeste con la retina naranja
  const matPuente = new THREE.MeshStandardMaterial({
    color: '#ffba08',
    emissive: '#d97706',
    emissiveIntensity: 0.58,
    roughness: 0.24,
    metalness: 0.10,
    transparent: true,
    opacity: 0.0,
  });
  const puentesAnclaje = [];
  const offsetsPuente = [
    [-0.42, 0.14],
    [-0.49, 0.01],
    [-0.33, 0.26],
  ];
  for (let i = 0; i < offsetsPuente.length; i += 1) {
    const [ox, oy] = offsetsPuente[i];
    const rBase = i === 0 ? 0.030 : 0.020;
    const m = new THREE.Mesh(new THREE.CylinderGeometry(R * rBase * 0.85, R * rBase * 1.15, 1.0, 14), matPuente);
    const pRet = V3(ox * R, oy * R, -Math.sqrt(Math.max(0.08, (R_INT * 0.97) ** 2 - (ox * R) ** 2 - (oy * R) ** 2)));
    const dNorm = pRet.clone().normalize();
    m.userData = { pRet, dNorm, esPrincipal: i === 0 };
    grupoAnclaje.add(m);
    puentesAnclaje.push(m);
  }
  // Dos nodos de pegamento en los extremos del filamento principal (deja claro dónde se pega)
  const geoNodo = new THREE.SphereGeometry(R * 0.044, 14, 12);
  const nodoGel = new THREE.Mesh(geoNodo, matPuente);
  const nodoRetina = new THREE.Mesh(geoNodo, matPuente);
  grupoAnclaje.add(nodoGel, nodoRetina);

  // Pliegue/tirón de retina + Grieta limpia en forma de herradura (cero sangre ni gore)
  const grupoGrieta = new THREE.Group();
  grupoGrieta.visible = false;
  grupoGrieta.position.copy(dirAnclaje).multiplyScalar(R_INT * 0.975);
  grupoGrieta.lookAt(0, 0, 0);
  ojo.add(grupoGrieta);

  // Pico/pliegue cónico bien visible cuando el filamento jala la retina naranja hacia el gel (+Z local)
  const matPliegue = new THREE.MeshStandardMaterial({
    color: '#ff8a3d',
    emissive: '#c44214',
    emissiveIntensity: 0.30,
    roughness: 0.44,
    transparent: true,
    opacity: 0.0,
    side: THREE.DoubleSide,
  });
  const conoPliegue = new THREE.Mesh(new THREE.ConeGeometry(R * 0.145, R * 0.22, 22, 1, true), matPliegue);
  conoPliegue.rotation.x = Math.PI / 2;
  conoPliegue.position.set(0, 0, R * 0.11);
  grupoGrieta.add(conoPliegue);

  // Grieta limpia en forma de herradura: interior oscuro nítido + borde crema luminoso (cero sangre)
  const texGrietaHerradura = lienzo(256, 256, (g) => {
    g.clearRect(0, 0, 256, 256);
    // Halo coral limpio muy sutil (no sangre)
    g.save();
    g.filter = 'blur(4px)';
    g.strokeStyle = 'rgba(255, 198, 120, 0.72)';
    g.lineWidth = 36;
    g.lineCap = 'round';
    g.beginPath();
    g.arc(128, 128, 66, -Math.PI * 0.78, Math.PI * 0.78, false);
    g.stroke();
    g.restore();

    // Borde externo crema-blanco de alto contraste sobre la retina naranja
    g.strokeStyle = '#fff5e6';
    g.lineWidth = 34;
    g.lineCap = 'round';
    g.beginPath();
    g.arc(128, 128, 66, -Math.PI * 0.77, Math.PI * 0.77, false);
    g.stroke();

    // Abertura oscura profunda en forma de herradura (agujero limpio en la pared)
    g.strokeStyle = '#0a1220';
    g.lineWidth = 22;
    g.lineCap = 'round';
    g.beginPath();
    g.arc(128, 128, 66, -Math.PI * 0.75, Math.PI * 0.75, false);
    g.stroke();
  });
  const matGrieta = new THREE.MeshBasicMaterial({
    map: texGrietaHerradura,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const planoGrieta = new THREE.Mesh(new THREE.PlaneGeometry(R * 0.44, R * 0.44), matGrieta);
  planoGrieta.position.set(0, 0, R * 0.024);
  planoGrieta.renderOrder = 4;
  grupoGrieta.add(planoGrieta);

  // 13. Líquido turquesa brillante cruzando la grieta + lámina curva REAL de retina naranja despegándose (Beat 08-09)
  const grupoLiquido = new THREE.Group();
  grupoLiquido.visible = false;
  grupoLiquido.position.copy(dirAnclaje).multiplyScalar(R_INT * 0.975);
  grupoLiquido.lookAt(0, 0, 0);
  ojo.add(grupoLiquido);

  // Fondo hueco oscuro limpio sobre la pared blanca (simula la pared desnuda detrás de la retina despegada)
  const texHuecoOscuro = lienzo(256, 256, (g) => {
    const grad = g.createRadialGradient(128, 128, 18, 128, 128, 120);
    grad.addColorStop(0.0, 'rgba(9, 15, 28, 0.94)');
    grad.addColorStop(0.68, 'rgba(13, 22, 38, 0.80)');
    grad.addColorStop(1.0, 'rgba(13, 22, 38, 0.0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 256, 256);
  });
  const matFondoHueco = new THREE.MeshBasicMaterial({
    map: texHuecoOscuro,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const fondoHueco = new THREE.Mesh(new THREE.PlaneGeometry(R * 0.88, R * 1.04), matFondoHueco);
  fondoHueco.position.set(0, -R * 0.14, R * 0.008);
  grupoLiquido.add(fondoHueco);

  // Líquido turquesa translúcido continuo (chorro fino que nace dentro del gel celeste + 4 gotitas alargadas)
  const matLiquido = new THREE.MeshPhysicalMaterial({
    color: '#00d2ff',
    emissive: '#007bb8',
    emissiveIntensity: 0.65,
    roughness: 0.12,
    metalness: 0.0,
    transparent: true,
    opacity: 0.0,
    clearcoat: 0.55,
    depthWrite: false,
  });
  const matChorro = new THREE.MeshBasicMaterial({
    color: '#2be4ff',
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
  });
  const matGotaLiq = new THREE.MeshBasicMaterial({
    color: '#a8f6ff',
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
  });

  // Curva continua desde DENTRO del borde del gel celeste (+0.66*R) hasta cruzar la grieta en herradura
  const curvaChorro = new THREE.CatmullRomCurve3([
    V3(0.06 * R, -0.02 * R, 0.66 * R),
    V3(0.03 * R, 0.03 * R, 0.44 * R),
    V3(0.01 * R, 0.03 * R, 0.22 * R),
    V3(0.0, 0.005 * R, 0.045 * R),
    V3(0.01 * R, -0.14 * R, 0.025 * R),
  ]);
  const chorroLiquido = crearTubo(matChorro, { seg: 32, lados: 10, punta: 0 });
  const ptsChorro = [];
  const radsChorro = [];
  for (let i = 0; i <= 10; i += 1) {
    const u = i / 10;
    ptsChorro.push(curvaChorro.getPointAt(u));
    // Fino y translúcido: nace delgado dentro del gel, fluye suave y se abre un poco tras la grieta
    const env = Math.sin(u * Math.PI * 0.92 + 0.18);
    radsChorro.push(R * (0.008 + 0.014 * env));
  }
  chorroLiquido.poner(ptsChorro, radsChorro);
  chorroLiquido.renderOrder = 4;
  grupoLiquido.add(chorroLiquido);

  // 4 gotitas alargadas pequeñas orientadas a lo largo de la curva (cero bolitas tipo algodón)
  const gotasLiquido = [];
  const geoGotita = new THREE.SphereGeometry(R * 0.018, 10, 8);
  geoGotita.scale(0.62, 0.62, 2.35);
  for (let i = 0; i < 4; i += 1) {
    const gt = new THREE.Mesh(geoGotita, matGotaLiq);
    gt.renderOrder = 5;
    grupoLiquido.add(gt);
    gotasLiquido.push(gt);
  }

  // Bolsillo plano de líquido turquesa atrapado entre la pared blanca y la lámina de retina despegada
  const bolsaLiquido = new THREE.Mesh(new THREE.SphereGeometry(R * 0.29, 32, 22), matLiquido);
  bolsaLiquido.position.set(0.02 * R, -R * 0.19, R * 0.025);
  bolsaLiquido.scale.set(1.0, 1.10, 0.18);
  bolsaLiquido.renderOrder = 2;
  grupoLiquido.add(bolsaLiquido);

  // Lámina DELGADA y MATE tipo papel tapiz despegándose (sin bulto de huevo ni brillo plástico)
  function crearGeometriaFlapPapel(ancho = R * 0.62, alto = R * 0.56, sx = 20, sy = 16) {
    const pos = [];
    const idx = [];
    for (let iy = 0; iy <= sy; iy += 1) {
      const v = iy / sy; // 0 = base pegada abajo (-Y), 1 = borde libre despegado arriba bajo la grieta (+Y)
      for (let ix = 0; ix <= sx; ix += 1) {
        const u = ix / sx; // 0 = borde izq (-X), 1 = borde der (+X)
        const uc = (u - 0.5) * 2; // -1..1
        // Silueta suave en lengua/hoja redondeada abajo (evita esquinas cuadradas rígidas)
        const anchoFactor = Math.sqrt(Math.max(0.04, 1 - Math.pow((1 - v) * 0.92, 2.2)));
        const x = uc * (ancho * 0.5) * anchoFactor;
        const arcoSup = Math.cos(uc * Math.PI * 0.5) * -0.05 * R;
        const y = (v - 0.5) * alto + (v > 0.7 ? arcoSup * ((v - 0.7) / 0.3) : 0);
        // Pegada abajo (v=0) y en los flancos; se despega suavemente hacia adentro y se ondula/enrolla en el borde libre (v=1)
        const envX = Math.cos(uc * Math.PI * 0.5) ** 0.75;
        const despegue = Math.pow(v, 1.25) * (0.115 * R) * (0.35 + 0.65 * envX);
        const rizo = Math.pow(Math.max(0, v - 0.68) / 0.32, 1.7) * 0.048 * R;
        const onda = Math.sin(u * Math.PI * 2.2) * Math.pow(v, 1.3) * 0.014 * R;
        pos.push(x, y, despegue + rizo + onda);
      }
    }
    const stride = sx + 1;
    for (let iy = 0; iy < sy; iy += 1) {
      for (let ix = 0; ix < sx; ix += 1) {
        const a = iy * stride + ix;
        const b = a + 1;
        const c = a + stride;
        const d = c + 1;
        idx.push(a, b, d, a, d, c);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    return geo;
  }

  const colorRetinaViva = new THREE.Color('#ff7f32');
  const colorRetinaOscura = new THREE.Color('#162030');
  const emiRetinaViva = new THREE.Color('#8f300a');
  const emiRetinaOscura = new THREE.Color('#0c1320');
  const matRetinaDespegada = new THREE.MeshStandardMaterial({
    color: colorRetinaViva.clone(),
    emissive: emiRetinaViva.clone(),
    emissiveIntensity: 0.16,
    roughness: 0.90,
    metalness: 0.0,
    transparent: true,
    opacity: 0.0,
    side: THREE.DoubleSide,
  });
  const mallaFlap = new THREE.Mesh(crearGeometriaFlapPapel(R * 0.62, R * 0.56), matRetinaDespegada);
  mallaFlap.position.set(-0.01 * R, -R * 0.25, R * 0.022);
  mallaFlap.renderOrder = 3;
  grupoLiquido.add(mallaFlap);

  // Ribete mate fino en el borde libre superior del papel tapiz despegado
  const ptsLabioFlap = [];
  for (let i = 0; i <= 18; i += 1) {
    const u = i / 18;
    const uc = (u - 0.5) * 2;
    const x = uc * (R * 0.31);
    const arcoSup = Math.cos(uc * Math.PI * 0.5) * -0.05 * R;
    const y = R * 0.28 + arcoSup;
    const envX = Math.cos(uc * Math.PI * 0.5) ** 0.75;
    const z = (0.115 * R) * (0.35 + 0.65 * envX) + 0.048 * R + Math.sin(u * Math.PI * 2.2) * 0.014 * R;
    ptsLabioFlap.push(V3(x, y, z));
  }
  const matLabioFlap = new THREE.MeshBasicMaterial({
    color: '#ffd9b0',
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
  });
  const labioFlap = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ptsLabioFlap), 22, R * 0.009, 8, false),
    matLabioFlap,
  );
  mallaFlap.add(labioFlap);

  // 15. Arco de destello por tracción (Beat 10: causa física de los relámpagos laterales)
  const texArcoTraccion = lienzo(256, 256, (g) => {
    g.clearRect(0, 0, 256, 256);
    g.save();
    g.filter = 'blur(8px)';
    g.strokeStyle = 'rgba(110, 220, 255, 0.92)';
    g.lineWidth = 24;
    g.lineCap = 'round';
    g.beginPath();
    g.arc(128, 128, 78, -Math.PI * 0.42, Math.PI * 0.42, false);
    g.stroke();
    g.restore();
    g.strokeStyle = '#ffffff';
    g.lineWidth = 8;
    g.lineCap = 'round';
    g.beginPath();
    g.arc(128, 128, 78, -Math.PI * 0.40, Math.PI * 0.40, false);
    g.stroke();
  });
  const matDestelloTraccion = new THREE.MeshBasicMaterial({
    map: texArcoTraccion,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const planoDestelloTraccion = new THREE.Mesh(new THREE.PlaneGeometry(R * 0.62, R * 0.62), matDestelloTraccion);
  planoDestelloTraccion.position.set(0, 0, R * 0.06);
  planoDestelloTraccion.visible = false;
  grupoGrieta.add(planoDestelloTraccion);

  // 16. Haz láser verde-esmeralda + anillo de puntitos sellando la grieta (Beat 11)
  const grupoLaser = new THREE.Group();
  grupoLaser.visible = false;
  ojo.add(grupoLaser);

  const pEntradaLaser = V3(0, 0, R * 1.12);
  const pDestinoLaser = V3(AX, AY, AZ).addScaledVector(dirAnclaje, -R * 0.02);
  const dirLaser = pDestinoLaser.clone().sub(pEntradaLaser);
  const lenLaser = dirLaser.length();

  const matHazLaser = new THREE.MeshBasicMaterial({
    color: '#2efca8',
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const matHazLaserNucleo = new THREE.MeshBasicMaterial({
    color: '#eafff5',
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const hazLaserHalo = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.026, R * 0.022, lenLaser, 14), matHazLaser);
  const hazLaserNucleo = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.008, R * 0.008, lenLaser, 10), matHazLaserNucleo);
  const qLaser = new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), dirLaser.clone().normalize());
  const midLaser = pEntradaLaser.clone().lerp(pDestinoLaser, 0.5);
  hazLaserHalo.position.copy(midLaser);
  hazLaserHalo.quaternion.copy(qLaser);
  hazLaserNucleo.position.copy(midLaser);
  hazLaserNucleo.quaternion.copy(qLaser);
  grupoLaser.add(hazLaserHalo, hazLaserNucleo);

  // Haz externo entrando desde el lente del consultorio hasta la córnea
  const matHazExtLaser = new THREE.MeshBasicMaterial({
    color: '#34fca8',
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const hazLaserExt = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.015, R * 0.026, R * 0.85, 14), matHazExtLaser);
  hazLaserExt.rotation.x = Math.PI / 2;
  hazLaserExt.position.set(0, 0, R * 1.48);
  grupoLaser.add(hazLaserExt);

  // Anillo de 14 puntitos láser esmeralda-blanco sellando alrededor de la grieta en herradura
  const grupoPuntosLaser = new THREE.Group();
  grupoPuntosLaser.position.set(AX, AY, AZ);
  grupoPuntosLaser.lookAt(0, 0, 0);
  grupoLaser.add(grupoPuntosLaser);

  const puntosLaser = [];
  const geoPuntoCore = new THREE.SphereGeometry(R * 0.024, 10, 8);
  const geoPuntoHalo = new THREE.SphereGeometry(R * 0.048, 10, 8);
  for (let i = 0; i < 14; i += 1) {
    const a = (i / 14) * Math.PI * 2;
    const rad = R * 0.165;
    const gP = new THREE.Group();
    const mCore = new THREE.MeshBasicMaterial({ color: '#eafff5', transparent: true, opacity: 0.0 });
    const mHalo = new THREE.MeshBasicMaterial({
      color: '#25f59c',
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    gP.add(new THREE.Mesh(geoPuntoCore, mCore), new THREE.Mesh(geoPuntoHalo, mHalo));
    gP.position.set(Math.cos(a) * rad, Math.sin(a) * rad, R * 0.028);
    gP.userData = { mCore, mHalo, orden: i / 14 };
    grupoPuntosLaser.add(gP);
    puntosLaser.push(gP);
  }

  function actualizar({
    t = 0,
    rotOjo = [0.05, -0.66, 0.0],
    desfaseGel = [0, 0, 0],
    encogimiento = 0,
    pulsoGel = 0,
    densidadBase = 1,
    multiplicacion = 0,
    sombraRetina = 0.55,
    oscuroRetina = 0,
    hazLuz = 0,
    pupila = 0.175,
    haloVentana = 0,
    gota = null,
    capilaresRetina = 0,
    anclajePosterior = 0,
    desprendimientoGel = 0,
    tironRetina = 0,
    grietaHerradura = 0,
    liquidoRetina = 0,
    despegueRetina = 0,
    oscuroDespegado = 0,
    destelloTraccion = 0,
    laserSello = 0,
  } = {}) {
    ojo.rotation.set(rotOjo[0], rotOjo[1], rotOjo[2]);

    const escPup = pupila / 0.175;
    mallaPupila.scale.set(escPup, escPup, 1);

    const kEnc = lim(encogimiento);
    const kDesp = lim(desprendimientoGel);
    const escBase = mez(1.0, 0.78, kEnc) * mez(1.0, 0.88, kDesp);
    const ondaGel = pulsoGel > 0.01 ? Math.sin(t * 4.4) * 0.042 * pulsoGel : 0;
    const gSx = escBase * (1 + ondaGel);
    const gSy = escBase * (1 - ondaGel * 0.75);
    const gSz = escBase * (1 + ondaGel * 0.5) * mez(1.0, 0.84, kDesp);
    const gZ = mez(-R * 0.04, R * 0.12, kEnc) + kDesp * R * 0.26;
    esferaGel.scale.set(gSx, gSy, gSz);
    esferaGel.position.set(0, 0, gZ);
    matGel.opacity = mez(0.19, 0.28, lim(pulsoGel + haloVentana * 0.4 + kDesp * 0.5));
    matGel.emissiveIntensity = mez(0.30, 0.46, lim(pulsoGel * 0.8 + haloVentana * 0.5 + kDesp * 0.5));
    matGelRim.uniforms.uAlphaBorde.value = mez(0.84, 0.94, lim(pulsoGel * 0.5 + kDesp * 0.7 + haloVentana * 0.4));
    matGelRim.uniforms.uAlphaCentro.value = mez(0.05, 0.11, lim(kDesp * 0.7 + pulsoGel * 0.4));

    grupoGel.rotation.set(desfaseGel[0], desfaseGel[1], desfaseGel[2]);

    const kBase = lim(densidadBase);
    for (let i = 0; i < gusanosBase.length; i += 1) {
      const g = gusanosBase[i];
      const { base: b0, sc, sem } = g.userData;
      g.visible = kBase > 0.02;
      if (g.visible) {
        const sLocal = sc * (0.25 + 0.75 * kBase);
        g.scale.setScalar(sLocal);
        g.position.set(
          b0.x + Math.sin(t * 1.15 + sem) * 0.045 * R,
          b0.y + Math.cos(t * 0.95 + sem * 1.3) * 0.042 * R,
          b0.z + Math.sin(t * 0.75 + sem * 0.8) * 0.028 * R + kEnc * 0.08 * R + kDesp * 0.18 * R,
        );
        g.rotation.set(
          t * 0.22 + sem,
          t * 0.28 + sem * 0.7,
          Math.sin(t * 0.55 + sem) * 0.32,
        );
      }
    }

    const kMult = lim(multiplicacion);
    for (let i = 0; i < gusanosAlerta.length; i += 1) {
      const g = gusanosAlerta[i];
      const { base: b0, sc, retardo, sem } = g.userData;
      const p = suave(lim((kMult - retardo * 0.65) / 0.35));
      g.visible = p > 0.01;
      if (g.visible) {
        g.scale.setScalar(sc * p);
        g.position.set(
          b0.x + Math.sin(t * 1.5 + sem) * 0.038 * R,
          b0.y + (1 - p) * 0.18 * R + Math.cos(t * 1.2 + sem) * 0.035 * R,
          b0.z,
        );
        g.rotation.set(t * 0.32 + sem, t * 0.36 + sem, sem);
      }
    }

    const opSombra = lim(sombraRetina) * (0.35 + 0.65 * kBase);
    for (let i = 0; i < sombrasRetina.length; i += 1) {
      const s = sombrasRetina[i];
      const { baseX, baseY, sem } = s.userData;
      s.material.opacity = lim(opSombra * (1 + hazLuz * 0.75));
      s.position.x = baseX + Math.sin(t * 1.15 + sem) * 0.045 * R - desfaseGel[1] * 0.36 * R;
      s.position.y = baseY + Math.cos(t * 0.95 + sem * 1.3) * 0.042 * R + desfaseGel[0] * 0.30 * R;
      s.rotation.z = Math.sin(t * 0.6 + sem) * 0.18;
    }

    matOscuroRetina.opacity = lim(oscuroRetina) * 0.78;

    const kHaz = lim(hazLuz);
    grupoHaz.visible = kHaz > 0.01;
    matHazExt.opacity = kHaz * 0.28;
    matHazInt.opacity = kHaz * 0.32;
    luzCavidad.intensity = mez(1.05, 3.2, kHaz);

    matHaloBorde.opacity = lim(haloVentana) * 0.55;

    if (gota && gota.activa) {
      const pg = lim(gota.progreso);
      grupoGota.visible = pg > 0.01 && pg < 0.99;
      const angG = mez(0.68, -0.78, suave(pg));
      const rCorneaExt = R * 1.24;
      grupoGota.position.set(
        R * 0.08,
        Math.sin(angG) * R * 0.56,
        R * 0.61 + Math.cos(angG) * (rCorneaExt - R * 0.61),
      );
      grupoGota.rotation.x = -angG * 0.75;
      estelaGota.scale.y = mez(0.3, 1.45, pg);
    } else {
      grupoGota.visible = false;
    }

    // Capilares translúcidos + glóbulos blancos (Beat 05)
    const kCap = lim(capilaresRetina);
    grupoCapilares.visible = kCap > 0.01;
    if (grupoCapilares.visible) {
      matCapilar.opacity = kCap * 0.42;
      matGlobulo.opacity = kCap * 0.96;
      matHaloGlobulo.opacity = kCap * 0.62;
      for (let i = 0; i < globulosBlancos.length; i += 1) {
        const gb = globulosBlancos[i];
        const { curvaIdx, fase, vel } = gb.userData;
        const u = (fase + t * vel) % 1;
        const pt = curvasCapilares[curvaIdx].getPointAt(u);
        gb.position.copy(pt);
        const pulsoG = 0.85 + Math.sin(t * 9.0 + i * 1.7) * 0.22;
        gb.scale.setScalar(pulsoG);
      }
    }

    // Anclaje posterior elástico dorado + puente unido dinámicamente a la bolsa celeste y al pico naranja (Beat 06-07)
    const kAnc = lim(anclajePosterior);
    const kTir = lim(tironRetina);
    const kGri = lim(grietaHerradura);
    const pGelAnclaje = V3(
      dirAnclaje.x * (R * 0.84 * gSx),
      dirAnclaje.y * (R * 0.84 * gSy),
      gZ + dirAnclaje.z * (R * 0.84 * gSz),
    );
    const picoRetina = dirAnclaje.clone().multiplyScalar(R_INT * 0.97 - kTir * R * 0.19);
    const pRetPrincipal = kGri > 0.35
      ? picoRetina.clone().lerp(pGelAnclaje, lim((kGri - 0.35) / 0.40) * 0.46)
      : picoRetina;

    grupoAnclaje.visible = kAnc > 0.01 || kTir > 0.01;
    if (grupoAnclaje.visible) {
      const pulsoA = 0.90 + Math.sin(t * 4.5) * 0.10;
      matHaloAnclaje.opacity = lim(Math.max(kAnc * 0.88, kTir * 0.95) * (1 - kGri * 0.72)) * pulsoA;
      discoAnclaje.scale.setScalar(mez(0.84, 1.12, Math.max(kAnc, kTir)));
      matPuente.opacity = lim(Math.max(kAnc * 0.92, kTir * 0.98) * (1 - kGri * 0.35));
      for (let i = 0; i < puentesAnclaje.length; i += 1) {
        const p = puentesAnclaje[i];
        const { pRet, dNorm, esPrincipal } = p.userData;
        if (esPrincipal) {
          const vib = kTir > 0.1 && kGri < 0.35 ? Math.sin(t * 28) * 0.010 * kTir * R : 0;
          const dist = Math.max(0.04 * R, pRetPrincipal.distanceTo(pGelAnclaje));
          p.visible = true;
          p.position.copy(pRetPrincipal).lerp(pGelAnclaje, 0.5);
          p.position.x += vib;
          p.position.y += vib * 0.5;
          p.quaternion.setFromUnitVectors(V3(0, 1, 0), pGelAnclaje.clone().sub(pRetPrincipal).normalize());
          const gros = mez(1.05, 0.68, lim(kTir * 0.85));
          p.scale.set(gros, dist, gros);
          nodoGel.position.copy(pGelAnclaje);
          nodoGel.visible = true;
          nodoRetina.position.copy(pRetPrincipal);
          nodoRetina.visible = kGri < 0.55;
        } else {
          const kSec = lim(kAnc * (1 - kDesp * 1.35));
          p.visible = kSec > 0.04;
          if (p.visible) {
            const finSec = V3(
              dNorm.x * (R * 0.84 * gSx),
              dNorm.y * (R * 0.84 * gSy),
              gZ + dNorm.z * (R * 0.84 * gSz),
            );
            const distS = Math.max(0.03 * R, pRet.distanceTo(finSec));
            p.position.copy(pRet).lerp(finSec, 0.5);
            p.quaternion.setFromUnitVectors(V3(0, 1, 0), finSec.clone().sub(pRet).normalize());
            p.scale.set(kSec, distS, kSec);
          }
        }
      }
    }

    // Tirón sobre la retina + Grieta limpia en herradura (Beat 07-08)
    grupoGrieta.visible = kTir > 0.01 || kGri > 0.01;
    if (grupoGrieta.visible) {
      const kCono = kTir * mez(1.0, 0.20, lim((kGri - 0.55) / 0.45));
      matPliegue.opacity = kCono * 0.94;
      conoPliegue.visible = kCono > 0.03;
      conoPliegue.scale.set(1.0, mez(0.15, 1.15, kCono), 1.0);
      conoPliegue.position.z = R * 0.095 * mez(0.2, 1.0, kCono);
      matGrieta.opacity = kGri * 0.99;
      const escG = mez(0.30, 1.15, suave(kGri));
      planoGrieta.scale.set(escG, escG, 1);
    }

    // Líquido turquesa cruzando la grieta + lámina orgánica curva de retina naranja despegándose (Beat 08-09)
    const kLiq = lim(liquidoRetina);
    const kDespR = lim(despegueRetina);
    const kOscD = lim(oscuroDespegado);
    const kLasAct = lim(laserSello);
    grupoLiquido.visible = (kLiq > 0.01 || kDespR > 0.01) && kLasAct < 0.01;
    if (grupoLiquido.visible) {
      const pChorro = suave(lim(kLiq * 1.35));
      const pBolsa = suave(lim((kLiq - 0.14) / 0.86));
      const ampDesp = Math.max(pBolsa * 0.38, kDespR);

      matFondoHueco.opacity = lim(Math.max(pBolsa * 0.65, kDespR * 0.94));
      fondoHueco.scale.set(mez(0.46, 1.02, ampDesp), mez(0.46, 1.02, ampDesp), 1);
      fondoHueco.position.set(0.02 * R, mez(-0.18 * R, -0.24 * R, ampDesp), 0.008 * R);

      matLiquido.opacity = lim(Math.max(pChorro * 0.78, kDespR * 0.86));
      matChorro.opacity = pChorro * 0.56;
      chorroLiquido.visible = pChorro > 0.04;

      matGotaLiq.opacity = pChorro * (1 - kOscD * 0.40) * 0.78;
      const ejeGota = V3(0, 0, 1);
      for (let i = 0; i < gotasLiquido.length; i += 1) {
        const gt = gotasLiquido[i];
        gt.visible = pChorro > 0.08;
        if (gt.visible) {
          const u = ((t * 0.82) + i / gotasLiquido.length) % 1;
          gt.position.copy(curvaChorro.getPointAt(u));
          gt.quaternion.setFromUnitVectors(ejeGota, curvaChorro.getTangentAt(u).normalize());
          gt.scale.setScalar(0.75 + 0.35 * Math.sin(u * Math.PI));
        }
      }

      bolsaLiquido.scale.set(
        mez(0.32, 1.56, ampDesp),
        mez(0.32, 1.44, ampDesp),
        mez(0.14, 0.22, ampDesp),
      );
      bolsaLiquido.position.set(0.06 * R, mez(-0.14 * R, -0.21 * R, ampDesp), mez(0.016 * R, 0.028 * R, ampDesp));

      // Lámina delgada mate tipo papel tapiz empujada hacia adentro (oscurecida en sombra azul-gris mate en B09 P2)
      matRetinaDespegada.opacity = lim(Math.max(pBolsa * 0.90, kDespR * 0.98));
      matRetinaDespegada.color.copy(colorRetinaViva).lerp(colorRetinaOscura, kOscD);
      matRetinaDespegada.emissive.copy(emiRetinaViva).lerp(emiRetinaOscura, kOscD);
      matRetinaDespegada.emissiveIntensity = mez(0.16, 0.34, kOscD);
      matRetinaDespegada.roughness = mez(0.88, 0.96, kOscD);
      mallaFlap.scale.set(
        mez(0.45, 1.10, ampDesp),
        mez(0.42, 1.12, ampDesp),
        mez(0.35, 1.05, ampDesp),
      );
      mallaFlap.position.set(-0.02 * R, mez(-0.24 * R, -0.27 * R, ampDesp), mez(0.018 * R, 0.044 * R, ampDesp));
      matLabioFlap.opacity = matRetinaDespegada.opacity * mez(0.92, 0.28, kOscD);
    }

    // Arco brillante de tracción (Beat 10: fotopsia lateral física)
    const kDest = lim(destelloTraccion);
    planoDestelloTraccion.visible = kDest > 0.01;
    if (planoDestelloTraccion.visible) {
      matDestelloTraccion.opacity = kDest * 0.95;
      planoDestelloTraccion.scale.setScalar(mez(0.82, 1.18, kDest));
    }

    // Sello láser verde-esmeralda alrededor de la grieta (Beat 11)
    const kLas = lim(laserSello);
    grupoLaser.visible = kLas > 0.01;
    if (grupoLaser.visible) {
      const activoHaz = kLas < 0.94 ? Math.sin(lim(kLas / 0.12) * Math.PI * 0.5) : lim((1 - kLas) / 0.06);
      const pulsoH = 0.72 + 0.28 * Math.sin(t * 24.0);
      matHazLaser.opacity = activoHaz * 0.52 * pulsoH;
      matHazLaserNucleo.opacity = activoHaz * 0.94;
      matHazExtLaser.opacity = activoHaz * 0.44 * pulsoH;
      // Apuntar el haz siguiendo el anillo de puntitos mientras se dibujan
      const angBarrido = lim(kLas * 1.15) * Math.PI * 2;
      const rad = R * 0.165;
      const pLocal = V3(Math.cos(angBarrido) * rad, Math.sin(angBarrido) * rad, R * 0.028);
      const pFin = pLocal.clone().applyQuaternion(grupoPuntosLaser.quaternion).add(grupoPuntosLaser.position);
      const vDir = pFin.clone().sub(pEntradaLaser);
      const qAct = new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), vDir.clone().normalize());
      const midAct = pEntradaLaser.clone().lerp(pFin, 0.5);
      const scLen = vDir.length() / lenLaser;
      hazLaserHalo.position.copy(midAct);
      hazLaserHalo.quaternion.copy(qAct);
      hazLaserHalo.scale.set(1, scLen, 1);
      hazLaserNucleo.position.copy(midAct);
      hazLaserNucleo.quaternion.copy(qAct);
      hazLaserNucleo.scale.set(1, scLen, 1);

      for (let i = 0; i < puntosLaser.length; i += 1) {
        const pt = puntosLaser[i];
        const { mCore, mHalo, orden } = pt.userData;
        const pPt = suave(lim((kLas * 1.18 - orden) / 0.12));
        mCore.opacity = pPt * 0.96;
        mHalo.opacity = pPt * (0.68 + 0.22 * Math.sin(t * 8 + i));
        pt.scale.setScalar(mez(0.4, 1.08, pPt));
      }
    }
  }

  // Devuelve posiciones 3D reales en mundo para anclar etiquetas SVG y flechas con exactitud milimétrica
  function obtenerPuntosGuia() {
    raiz.updateMatrixWorld(true);
    const aMundoOjo = (v) => v.clone().applyMatrix4(ojo.matrixWorld);
    const aMundoLiq = (v) => v.clone().applyMatrix4(grupoLiquido.matrixWorld);

    const gZ = esferaGel.position.z;
    const gSx = esferaGel.scale.x;
    const gSy = esferaGel.scale.y;
    const gSz = esferaGel.scale.z;

    const pGelBorde = V3(
      dirAnclaje.x * (R * 0.84 * gSx),
      dirAnclaje.y * (R * 0.84 * gSy),
      gZ + dirAnclaje.z * (R * 0.84 * gSz),
    );
    const pRetTop = V3(-R * 0.18, R * 0.56, -R * 0.70);
    const pRetSurf = dirAnclaje.clone().multiplyScalar(R_INT * 0.97);
    const pAnclajeMid = pRetSurf.clone().lerp(pGelBorde, 0.52);

    return {
      gel: aMundoOjo(V3(0.0, R * 0.22 * gSy, gZ)),
      gelBorde: aMundoOjo(pGelBorde),
      retina: aMundoOjo(pRetTop),
      anclaje: aMundoOjo(pAnclajeMid),
      grieta: aMundoOjo(pRetSurf),
      liquidoEntrada: aMundoLiq(V3(0.03 * R, 0.03 * R, 0.36 * R)),
      liquidoAtras: aMundoLiq(V3(0.32 * R, -0.10 * R, 0.04 * R)),
      retinaDespegada: aMundoLiq(V3(-0.05 * R, -0.24 * R, 0.16 * R)),
      flechaTironIni: aMundoOjo(pRetSurf.clone().lerp(pGelBorde, 0.12)),
      flechaTironFin: aMundoOjo(pRetSurf.clone().lerp(pGelBorde, 0.82)),
      flechaLiqIni: aMundoLiq(V3(0.04 * R, 0.08 * R, 0.50 * R)),
      flechaLiqFin: aMundoLiq(V3(0.0, 0.02 * R, 0.10 * R)),
    };
  }

  return { raiz, ojo, grupoGel, actualizar, obtenerPuntosGuia };
}
