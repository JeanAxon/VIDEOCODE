// Consultorio clínico 3D continuo + Paciente anatómico esculpido sentado en la camilla
// Calibrado con las lecciones de `vc-piezas3d` y las referencias DeepLook:
// - Piel mate-satinada limpia (sin vetas de madera ni motas)
// - Pierna/rodilla como UNA SOLA MALLA CONTINUA orgánica con flexión suave sin costuras
// - Herida y puntos de sutura con fisura sutil, hoyuelos con rubor radial y nudos 3D con cabos
// - Cabeza esculpida con barbilla estrechada, párpados curvos, cejas arqueadas, boca labial y pelo con mechones
import * as THREE from 'three';
import {
  hashDet,
  crearTexturaOrificioSutura,
  crearTexturaHiloSucio,
} from './texturasPBR.js';

const paso = (x, a, b) => {
  const t = Math.max(0, Math.min(1, (x - a) / Math.max(1e-6, b - a)));
  return t * t * (3 - 2 * t);
};
const gauss = (x, s) => Math.exp(-((x / s) ** 2));

/**
 * Tubo orgánico con radio variable a lo largo de una curva CatmullRom (para mechones, cejas y labios)
 */
function crearTuboVariable(puntos, radios, material, seg = 20, lados = 12) {
  const vecs = puntos.map((p) => (p.isVector3 ? p : new THREE.Vector3(p[0], p[1], p[2])));
  const curva = new THREE.CatmullRomCurve3(vecs, false, 'centripetal');
  const marcos = curva.computeFrenetFrames(seg, false);
  const pos = [];
  const uvs = [];
  const idx = [];
  const q = new THREE.Vector3();

  for (let i = 0; i <= seg; i++) {
    const u = i / seg;
    const P = curva.getPointAt(u);
    const N = marcos.normals[i];
    const B = marcos.binormals[i];
    const f = u * (radios.length - 1);
    const i0 = Math.min(radios.length - 2, Math.floor(f));
    const r = THREE.MathUtils.lerp(radios[i0], radios[i0 + 1], f - i0);

    for (let j = 0; j <= lados; j++) {
      const a = (j / lados) * Math.PI * 2;
      const ca = Math.cos(a) * r;
      const sa = Math.sin(a) * r;
      q.copy(P).addScaledVector(N, ca).addScaledVector(B, sa);
      pos.push(q.x, q.y, q.z);
      uvs.push(u, j / lados);
    }
    if (i < seg) {
      for (let j = 0; j < lados; j++) {
        const a = i * (lados + 1) + j;
        const b = a + lados + 1;
        idx.push(a, a + 1, b, b, a + 1, b + 1);
      }
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function crearTenisEsculpido(matZapato, matSuela) {
  const g = new THREE.Group();
  const forma = new THREE.Shape();
  forma.moveTo(-0.075, 0.02);
  forma.quadraticCurveTo(-0.088, 0.06, -0.055, 0.082);
  forma.lineTo(0.01, 0.085);
  forma.quadraticCurveTo(0.075, 0.075, 0.13, 0.048);
  forma.quadraticCurveTo(0.175, 0.036, 0.17, 0.018);
  forma.lineTo(-0.075, 0.018);

  const cuerpo = new THREE.Mesh(
    new THREE.ExtrudeGeometry(forma, {
      depth: 0.082,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.008,
      bevelSegments: 3,
    }),
    matZapato
  );
  cuerpo.rotation.y = -Math.PI / 2;
  cuerpo.position.set(0.041, -0.085, 0.0);
  cuerpo.castShadow = true;
  cuerpo.receiveShadow = true;
  g.add(cuerpo);

  const suela = new THREE.Mesh(new THREE.BoxGeometry(0.104, 0.022, 0.26), matSuela);
  suela.position.set(0, -0.074, 0.048);
  suela.castShadow = true;
  g.add(suela);

  for (let i = 0; i < 3; i++) {
    const ag = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.0045, 6, 12, Math.PI), matSuela);
    ag.position.set(0, -0.028 - i * 0.008, 0.045 + i * 0.026);
    g.add(ag);
  }
  return g;
}

/**
 * Nudo quirúrgico 3D volumétrico con 3 vueltas compactas y 2 cabos curvos inclinados hacia afuera,
 * proyectando sombra de contacto real sobre la piel (fiel a DeepLook).
 */
function crearNudoQuirurgico(matHilo, grosor, semilla = 0) {
  const g = new THREE.Group();
  const s = grosor;

  const vueltas = [
    { rx: 0.45, ry: 0.28, rz: 0.15, x: -0.4 * s, y: 0.0, z: 0.2 * s, r: 1.55 * s },
    { rx: -0.38, ry: 0.68, rz: 0.78, x: 0.35 * s, y: 0.25 * s, z: 0.45 * s, r: 1.45 * s },
    { rx: 0.65, ry: -0.35, rz: -0.45, x: 0.0, y: -0.2 * s, z: 0.85 * s, r: 1.25 * s },
  ];
  for (const v of vueltas) {
    const t = new THREE.Mesh(new THREE.TorusGeometry(v.r, 0.72 * s, 8, 14), matHilo);
    t.position.set(v.x, v.y, v.z);
    t.rotation.set(v.rx, v.ry, v.rz);
    t.castShadow = true;
    g.add(t);
  }

  // Dos cabos cortos asimétricos con variedad orgánica marcada entre puntos (como DeepLook)
  const varA = (hashDet(semilla * 13 + 1) - 0.5) * 3.4;
  const varB = (hashDet(semilla * 17 + 3) - 0.5) * 3.2;
  const largo1 = 0.85 + hashDet(semilla * 23 + 7) * 0.38;
  const largo2 = 0.8 + hashDet(semilla * 29 + 11) * 0.36;

  const curvaCabo1 = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.3 * s, 0.2 * s, 0.4 * s),
    new THREE.Vector3((-3.4 + varA) * s * largo1, (2.6 + varB * 0.7) * s * largo1, 4.4 * s * largo1),
    new THREE.Vector3((-6.0 + varA * 1.4) * s * largo1, (5.2 + varB * 1.2) * s * largo1, 8.0 * s * largo1),
  ]);
  const cabo1 = new THREE.Mesh(new THREE.TubeGeometry(curvaCabo1, 10, 0.68 * s, 7, false), matHilo);
  cabo1.castShadow = true;

  const curvaCabo2 = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.2 * s, -0.2 * s, 0.4 * s),
    new THREE.Vector3((-4.2 - varB * 0.8) * s * largo2, (-2.1 + varA * 0.7) * s * largo2, 3.6 * s * largo2),
    new THREE.Vector3((-8.2 - varB * 1.3) * s * largo2, (-3.1 + varA * 1.1) * s * largo2, 5.4 * s * largo2),
  ]);
  const cabo2 = new THREE.Mesh(new THREE.TubeGeometry(curvaCabo2, 10, 0.64 * s, 7, false), matHilo);
  cabo2.castShadow = true;

  g.add(cabo1, cabo2);
  return g;
}

/**
 * Textura de fisura/incisión fina y orgánica (sin varilla roja sólida encima)
 */
let _texFisuraCache = null;
function obtenerTexturaFisura() {
  if (_texFisuraCache) return _texFisuraCache;
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 512;
  const g = c.getContext('2d');
  g.clearRect(0, 0, 128, 512);

  // Suave rubor/eritema a lo largo de la incisión
  const gradH = g.createLinearGradient(0, 0, 128, 0);
  gradH.addColorStop(0.0, 'rgba(182, 88, 74, 0)');
  gradH.addColorStop(0.32, 'rgba(182, 88, 74, 0.20)');
  gradH.addColorStop(0.5, 'rgba(150, 62, 52, 0.36)');
  gradH.addColorStop(0.68, 'rgba(182, 88, 74, 0.20)');
  gradH.addColorStop(1.0, 'rgba(182, 88, 74, 0)');
  g.fillStyle = gradH;
  g.fillRect(0, 16, 128, 480);

  // Línea central orgánica muy fina y levemente sinuosa (fisura cerrada)
  g.strokeStyle = 'rgba(122, 52, 44, 0.82)';
  g.lineWidth = 3.2;
  g.lineCap = 'round';
  g.beginPath();
  for (let i = 0; i <= 32; i++) {
    const t = i / 32;
    const y = 24 + t * 464;
    const x = 64 + Math.sin(t * Math.PI * 5.2 + 0.4) * 3.2 + Math.cos(t * Math.PI * 11) * 1.2;
    if (i === 0) g.moveTo(x, y);
    else g.lineTo(x, y);
  }
  g.stroke();

  // Pequeño brillo de borde de piel a un lado para dar sensación de hendidura real
  g.strokeStyle = 'rgba(255, 224, 202, 0.35)';
  g.lineWidth = 1.8;
  g.beginPath();
  for (let i = 0; i <= 32; i++) {
    const t = i / 32;
    const y = 24 + t * 464;
    const x = 67 + Math.sin(t * Math.PI * 5.2 + 0.4) * 3.2;
    if (i === 0) g.moveTo(x, y);
    else g.lineTo(x, y);
  }
  g.stroke();

  // Desvanecer extremos superior e inferior
  g.globalCompositeOperation = 'destination-in';
  const maskV = g.createLinearGradient(0, 0, 0, 512);
  maskV.addColorStop(0.0, 'rgba(0,0,0,0)');
  maskV.addColorStop(0.06, 'rgba(0,0,0,1)');
  maskV.addColorStop(0.94, 'rgba(0,0,0,1)');
  maskV.addColorStop(1.0, 'rgba(0,0,0,0)');
  g.fillStyle = maskV;
  g.fillRect(0, 0, 128, 512);

  _texFisuraCache = new THREE.CanvasTexture(c);
  _texFisuraCache.colorSpace = THREE.SRGBColorSpace;
  return _texFisuraCache;
}

let _texOrificioPacCache = null;
function obtenerTexturaOrificio() {
  if (!_texOrificioPacCache) _texOrificioPacCache = crearTexturaOrificioSutura();
  return _texOrificioPacCache;
}

let _texSombraHiloCache = null;
function obtenerTexturaSombraHilo() {
  if (_texSombraHiloCache) return _texSombraHiloCache;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  const g = c.getContext('2d');
  g.clearRect(0, 0, 256, 64);
  const grad = g.createRadialGradient(128, 32, 6, 128, 32, 118);
  grad.addColorStop(0.0, 'rgba(54, 22, 14, 0.54)');
  grad.addColorStop(0.52, 'rgba(72, 32, 20, 0.28)');
  grad.addColorStop(1.0, 'rgba(72, 32, 20, 0.0)');
  g.fillStyle = grad;
  g.save();
  g.scale(1.0, 0.28);
  g.beginPath();
  g.arc(128, 32 / 0.28, 118, 0, Math.PI * 2);
  g.fill();
  g.restore();
  _texSombraHiloCache = new THREE.CanvasTexture(c);
  _texSombraHiloCache.colorSpace = THREE.SRGBColorSpace;
  return _texSombraHiloCache;
}

/**
 * Herida orgánica con fisura sutil extendida a TODOS los puntos y suturas 3D cuyos
 * ambos extremos se curvan hacia -Z y se clavan profundamente dentro de la piel,
 * con sombra de contacto real y variación orgánica por punto.
 */
function crearHeridaConPuntos({
  cantidad = 6,
  largo = 0.095,
  ancho = 0.026,
  grosor = 0.00105,
  radioCurvX = 0.068,
  radioCurvY = 2.0,
  matHilo,
}) {
  const g = new THREE.Group();

  // Curvatura suave adaptada a la superficie sin hundirse detrás en los extremos
  const zSup = (x, y) => {
    const dx = (x * x) / (2 * radioCurvX);
    const dy = (y * y) / (2 * radioCurvY);
    return -(dx + dy);
  };

  // Fisura sutil curvada sobre la piel que cruza desde arriba del 1er punto hasta abajo del último
  // Con polygonOffset fuerte para evitar cualquier z-fighting o triángulo atravesando la cicatriz
  const geoFisura = new THREE.PlaneGeometry(ancho * 0.62, largo * 1.16, 8, 28);
  const pF = geoFisura.attributes.position;
  for (let i = 0; i < pF.count; i++) {
    const fx = pF.getX(i);
    const fy = pF.getY(i);
    pF.setZ(i, zSup(fx, fy) + 0.0014);
  }
  geoFisura.computeVertexNormals();
  const matFisura = new THREE.MeshBasicMaterial({
    map: obtenerTexturaFisura(),
    transparent: true,
    opacity: 0.94,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -4,
    polygonOffsetUnits: -4,
  });
  const fisuraMesh = new THREE.Mesh(geoFisura, matFisura);
  fisuraMesh.renderOrder = 1;
  g.add(fisuraMesh);

  const texOrif = obtenerTexturaOrificio();
  const matOrif = new THREE.MeshBasicMaterial({
    map: texOrif,
    transparent: true,
    opacity: 0.94,
    depthWrite: false,
  });

  const matSombra = new THREE.MeshBasicMaterial({
    map: obtenerTexturaSombraHilo(),
    transparent: true,
    opacity: 0.92,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  const puntos = [];
  for (let i = 0; i < cantidad; i++) {
    const y = largo * 0.43 - (i / Math.max(1, cantidad - 1)) * (largo * 0.86);
    const zBaseY = zSup(0, y);
    const pg = new THREE.Group();
    pg.position.set(0, y, zBaseY);
    // Variedad orgánica de ángulo por punto (±4.5°) para romper el efecto de copias clonadas
    const angPuntoZ = (hashDet(i * 31 + 7) - 0.5) * 0.15;
    pg.rotation.z = angPuntoZ;

    // Hoyuelos sombreados con rubor radial suave (debajo del hilo, nunca dibujándose encima del extremo azul)
    for (const lado of [-1, 1]) {
      const xOr = lado * ancho * 0.5;
      const yOr = y + xOr * Math.sin(angPuntoZ);
      const zOr = zSup(xOr, yOr) + 0.0007;
      const orif = new THREE.Mesh(new THREE.PlaneGeometry(grosor * 8.4, grosor * 8.4), matOrif);
      orif.position.set(xOr, yOr, zOr);
      orif.rotation.y = Math.atan2(xOr, radioCurvX);
      orif.renderOrder = 1;
      g.add(orif);
    }

    // Sombra de contacto reforzada proyectada sobre la piel debajo de cada arco del hilo
    const sombra = new THREE.Mesh(new THREE.PlaneGeometry(ancho * 1.08, grosor * 7.8), matSombra);
    sombra.position.set(0, -grosor * 1.8, 0.0005);
    sombra.renderOrder = 2;
    pg.add(sombra);

    // Curva limpia de 5 puntos monótonos en X (tensión 0.35): entra directo en la piel en ambos hoyuelos
    const zExt = zSup(ancho * 0.5, y) - zBaseY;
    const altArco = grosor * (3.2 + hashDet(i * 11 + 3) * 1.5);
    const dyOrg = (hashDet(i * 7 + 2) - 0.5) * grosor * 2.2;

    const curva = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(-ancho * 0.51, 0, zExt - grosor * 2.6),
        new THREE.Vector3(-ancho * 0.46, dyOrg * 0.2, zExt + grosor * 1.0),
        new THREE.Vector3(0.0, dyOrg * 0.6, altArco),
        new THREE.Vector3(ancho * 0.46, -dyOrg * 0.2, zExt + grosor * 1.0),
        new THREE.Vector3(ancho * 0.51, 0, zExt - grosor * 2.6),
      ],
      false,
      'catmullrom',
      0.35
    );
    const hilo = new THREE.Mesh(new THREE.TubeGeometry(curva, 24, grosor, 10, false), matHilo);
    hilo.castShadow = true;
    hilo.receiveShadow = true;
    hilo.renderOrder = 3;

    // Nudo quirúrgico 3D volumétrico con variedad orgánica de posición y rotación por punto
    const nudo = crearNudoQuirurgico(matHilo, grosor, i * 5 + 3);
    const uNudo = 0.22 + hashDet(i * 29 + 1) * 0.09;
    const posNudo = curva.getPoint(uNudo);
    nudo.position.copy(posNudo);
    nudo.rotation.set(
      0.1 + (hashDet(i * 13) - 0.5) * 0.32,
      (hashDet(i * 19) - 0.5) * 0.48,
      (hashDet(i * 23) - 0.5) * 0.42
    );
    nudo.renderOrder = 3;

    pg.add(hilo, nudo);
    g.add(pg);
    puntos.push({ grupo: pg, yBase: y, zBase: zBaseY });
  }
  return { grupo: g, puntos };
}

/**
 * Construye una pierna sentada como UNA SOLA MALLA CONTINUA ORGÁNICA (muslo -> rodilla/rótula -> pantorrilla)
 * sin ninguna junta ni escalón visible, con soporte de flexión suave por skinning analítico.
 */
function crearMallaPiernaContinua(matPiel) {
  const segLargo = 64;
  const segCirc = 40;

  // Curva central suave desde cadera (0, 0.01, 0) -> rodilla (0, 0.01, 0.35) -> pantorrilla (0, -0.40, 0.40)
  // Radio de giro en la rodilla diseñado para que la superficie frontal de la rodilla caiga en z ≈ +0.068 respecto a (0, 0.01, 0.40)
  const centroGiroY = -0.055;
  const centroGiroZ = 0.335;
  const radioGiro = 0.065;
  const largoMuslo = 0.335;
  const largoCurva = (Math.PI / 2) * radioGiro;
  const largoPant = 0.345;
  const largoTotal = largoMuslo + largoCurva + largoPant;

  const evaluarEje = (u) => {
    const s = u * largoTotal;
    if (s <= largoMuslo) {
      return {
        pos: new THREE.Vector3(0, 0.01, s),
        tang: new THREE.Vector3(0, 0, 1),
        normFrente: new THREE.Vector3(0, 1, 0),
      };
    }
    if (s <= largoMuslo + largoCurva) {
      const ang = ((s - largoMuslo) / largoCurva) * (Math.PI / 2); // 0 arriba -> PI/2 frente
      const py = centroGiroY + Math.cos(ang) * radioGiro;
      const pz = centroGiroZ + Math.sin(ang) * radioGiro;
      return {
        pos: new THREE.Vector3(0, py, pz),
        tang: new THREE.Vector3(0, -Math.sin(ang), Math.cos(ang)),
        normFrente: new THREE.Vector3(0, Math.cos(ang), Math.sin(ang)),
      };
    }
    const dPant = s - (largoMuslo + largoCurva);
    return {
      pos: new THREE.Vector3(0, centroGiroY - dPant, centroGiroZ + radioGiro),
      tang: new THREE.Vector3(0, -1, 0),
      normFrente: new THREE.Vector3(0, 0, 1),
    };
  };

  // Perfil anatómico de radio (X lateral y F anteroposterior) a lo largo de u ∈ [0, 1]
  const uRodillaIni = largoMuslo / largoTotal;
  const uRodillaMid = (largoMuslo + largoCurva * 0.55) / largoTotal;
  const uRodillaFin = (largoMuslo + largoCurva) / largoTotal;

  const posBase = [];
  const pesosPant = [];
  const uvs = [];
  const idx = [];

  for (let i = 0; i <= segLargo; i++) {
    const u = i / segLargo;
    const { pos, normFrente } = evaluarEje(u);
    const ejeX = new THREE.Vector3(1, 0, 0);

    // Radio base suave desde muslo (0.098) -> rodilla (0.065) -> gemelo (0.061) -> tobillo (0.042)
    let rX;
    let rF;
    if (u < uRodillaMid) {
      const t = u / uRodillaMid;
      rX = THREE.MathUtils.lerp(0.096, 0.064, paso(t, 0, 1));
      rF = THREE.MathUtils.lerp(0.098, 0.066, paso(t, 0, 1));
    } else {
      const t = (u - uRodillaMid) / (1 - uRodillaMid);
      const gemelo = 0.0085 * gauss(t - 0.34, 0.24);
      rX = THREE.MathUtils.lerp(0.064, 0.043, paso(t, 0.05, 1)) + gemelo * 0.7;
      rF = THREE.MathUtils.lerp(0.066, 0.045, paso(t, 0.05, 1)) + gemelo;
    }

    // Relieve anatómico muy suave de la rótula en la cara anterior de la rodilla
    const factorRotula = gauss(u - (uRodillaMid + 0.025), 0.085);
    const wPant = paso(u, uRodillaIni - 0.04, uRodillaFin + 0.06);

    for (let j = 0; j <= segCirc; j++) {
      const a = (j / segCirc) * Math.PI * 2;
      const ca = Math.cos(a); // lateral X
      const sa = Math.sin(a); // +1 anterior (arriba muslo / frente rodilla / espinilla), -1 posterior

      // Suave abultamiento rotuliano al frente y leve hundimiento poplíteo atrás
      const rotulaExtra = sa > 0 ? 0.0055 * factorRotula * Math.pow(sa, 1.8) : -0.004 * factorRotula * Math.pow(-sa, 1.5);
      const vx = pos.x + ejeX.x * ca * rX;
      const vy = pos.y + normFrente.y * (sa * rF + rotulaExtra);
      const vz = pos.z + normFrente.z * (sa * rF + rotulaExtra);

      posBase.push(vx, vy, vz);
      pesosPant.push(wPant);
      uvs.push(j / segCirc, u);
    }

    if (i < segLargo) {
      for (let j = 0; j < segCirc; j++) {
        const a = i * (segCirc + 1) + j;
        const b = a + segCirc + 1;
        idx.push(a, a + 1, b, b, a + 1, b + 1);
      }
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(posBase.slice(), 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();

  const mesh = new THREE.Mesh(geo, matPiel);
  mesh.castShadow = true;
  mesh.receiveShadow = true;

  // Pivote de flexión en (0, 0.01, 0.40) coincidiendo con rodillaPivot
  const pivY = 0.01;
  const pivZ = 0.4;
  let ultimoRad = 0;

  function aplicarFlexion(radianes) {
    if (Math.abs(radianes - ultimoRad) < 1e-4) return;
    ultimoRad = radianes;
    const attr = geo.attributes.position;
    for (let i = 0; i < pesosPant.length; i++) {
      const bx = posBase[i * 3];
      const by = posBase[i * 3 + 1];
      const bz = posBase[i * 3 + 2];
      const ang = radianes * pesosPant[i];
      if (Math.abs(ang) < 1e-5) {
        attr.setXYZ(i, bx, by, bz);
      } else {
        const dy = by - pivY;
        const dz = bz - pivZ;
        const c = Math.cos(ang);
        const s = Math.sin(ang);
        attr.setXYZ(i, bx, pivY + dy * c - dz * s, pivZ + dy * s + dz * c);
      }
    }
    attr.needsUpdate = true;
    geo.computeVertexNormals();
  }

  return { mesh, aplicarFlexion };
}

/**
 * Cabeza 3D esculpida siguiendo `vc-piezas3d` lecciones 1, 5 y 7:
 * - Cráneo deformado con barbilla estrechada, pómulos, cuencas oculares y puente nasal
 * - Ojos con párpados superior e inferior curvos que abrazan el globo
 * - Cejas en arco natural, nariz de un solo volumen integrada, boca labial suave
 * - Orejas con hoja curva y hueco suave al frente
 * - Pelo corto masculino con mechones volumétricos pegado al cráneo (sin hueco negro)
 */
function construirCabezaEsculpida(matPielCara, matCabello, matBoca, matHilo) {
  const headGroup = new THREE.Group();

  const matPeloOsc = new THREE.MeshStandardMaterial({ color: 0x1e1611, roughness: 0.78, metalness: 0.02 });
  const matCeja = new THREE.MeshStandardMaterial({ color: 0x2a1f18, roughness: 0.72 });
  const matPest = new THREE.MeshStandardMaterial({ color: 0x1b1512, roughness: 0.65 });
  const matBocaLinea = new THREE.MeshStandardMaterial({ color: 0x6d3634, roughness: 0.72 });

  // 1) Cráneo esculpido de alta resolución con nariz y labios integrados en la misma malla continua
  const rx = 0.106;
  const ry = 0.124;
  const rz = 0.112;

  const deformarCraneo = (nx, ny, nz) => {
    const barb = 1 - 0.30 * paso(-ny, 0.12, 0.94);
    const mandZ = 1 - 0.14 * paso(-ny, 0.2, 0.95);
    const pomulo = 0.0085 * gauss(ny + 0.12, 0.28) * gauss(Math.abs(nx) - 0.48, 0.28) * paso(nz, 0.14, 0.78);
    const cuenca = -0.0075 * gauss(ny - 0.11, 0.21) * gauss(Math.abs(nx) - 0.34, 0.2) * paso(nz, 0.45, 0.88);
    const menton = 0.007 * gauss(ny + 0.78, 0.24) * gauss(nx, 0.35) * paso(nz, 0.2, 0.78);

    // Nariz esculpida directamente en la malla continua del rostro (puente + punta + aletas, CERO costura)
    const frente = paso(nz, 0.72, 0.98);
    const puente = 0.010 * gauss(nx, 0.11) * gauss(ny - 0.02, 0.17) * frente;
    const puntaNariz = 0.019 * gauss(nx, 0.115) * gauss(ny + 0.135, 0.10) * frente;
    const aletasNariz = 0.0075 * gauss(Math.abs(nx) - 0.115, 0.065) * gauss(ny + 0.16, 0.065) * frente;

    // Relieve labial suave esculpido en el rostro (para integrar los labios sin efecto de tubos pegados)
    const anchoBoca = gauss(nx, 0.21);
    const labioSupVol = 0.0055 * anchoBoca * gauss(ny + 0.375, 0.042) * frente;
    const labioInfVol = 0.0062 * anchoBoca * gauss(ny + 0.44, 0.048) * frente;
    const surcoBoca = -0.0038 * anchoBoca * gauss(ny + 0.408, 0.018) * frente;

    return [
      nx * rx * barb + Math.sign(nx) * pomulo,
      ny * ry,
      nz * rz * mandZ + cuenca + menton + puente + puntaNariz + aletasNariz + labioSupVol + labioInfVol + surcoBoca + pomulo * 0.45,
    ];
  };

  const geoCab = new THREE.SphereGeometry(1, 72, 56);
  const pC = geoCab.attributes.position;
  for (let i = 0; i < pC.count; i++) {
    const [x, y, z] = deformarCraneo(pC.getX(i), pC.getY(i), pC.getZ(i));
    pC.setXYZ(i, x, y, z);
  }
  geoCab.computeVertexNormals();
  const craneoMesh = new THREE.Mesh(geoCab, matPielCara);
  craneoMesh.castShadow = true;
  craneoMesh.receiveShadow = true;
  headGroup.add(craneoMesh);

  // Función auxiliar aproximada de superficie frontal de la cabeza
  const zSupCara = (x, y) => {
    const nx = Math.max(-0.95, Math.min(0.95, x / rx));
    const ny = Math.max(-0.95, Math.min(0.95, y / ry));
    const nz = Math.sqrt(Math.max(0.02, 1 - nx * nx - ny * ny));
    return deformarCraneo(nx, ny, nz)[2];
  };

  // 2) Ojos amables con párpados superior e inferior curvos que abrazan el globo + pestaña fina
  const rOjo = 0.0215;
  const rotParpSupBase = -0.74;
  const parpadosSup = [];

  for (const s of [-1, 1]) {
    const gOjo = new THREE.Group();
    gOjo.position.set(s * 0.036, 0.014, 0.088);
    headGroup.add(gOjo);

    // Esclerótica
    const esclera = new THREE.Mesh(
      new THREE.SphereGeometry(rOjo, 22, 18),
      new THREE.MeshStandardMaterial({ color: 0xf4f1ee, roughness: 0.24 })
    );
    gOjo.add(esclera);

    // Iris + anillo limbal + pupila + catchlight pegados a la curva del globo
    const iris = new THREE.Mesh(
      new THREE.SphereGeometry(rOjo * 0.56, 18, 14),
      new THREE.MeshStandardMaterial({ color: 0x4e321e, roughness: 0.18 })
    );
    iris.scale.set(1, 1, 0.45);
    iris.position.z = rOjo * 0.78;

    const pupila = new THREE.Mesh(
      new THREE.SphereGeometry(rOjo * 0.28, 14, 12),
      new THREE.MeshStandardMaterial({ color: 0x0f141e, roughness: 0.12 })
    );
    pupila.scale.set(1, 1, 0.45);
    pupila.position.z = rOjo * 0.94;

    const brillo = new THREE.Mesh(
      new THREE.SphereGeometry(rOjo * 0.13, 10, 8),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    brillo.position.set(rOjo * 0.18, rOjo * 0.18, rOjo * 1.03);
    gOjo.add(iris, pupila, brillo);

    // Párpado superior curvo abrazando el globo (corta naturalmente la parte alta del ojo)
    const parpSup = new THREE.Mesh(
      new THREE.SphereGeometry(rOjo * 1.08, 26, 16, 0, Math.PI * 2, 0, Math.PI * 0.52),
      matPielCara
    );
    parpSup.rotation.set(rotParpSupBase, 0, -s * 0.04);
    parpSup.castShadow = true;
    gOjo.add(parpSup);
    parpadosSup.push(parpSup);

    // Párpado inferior curvo abrazando la parte baja del globo
    const parpInf = new THREE.Mesh(
      new THREE.SphereGeometry(rOjo * 1.06, 24, 12, 0, Math.PI * 2, Math.PI * 0.72, Math.PI * 0.28),
      matPielCara
    );
    parpInf.rotation.set(0.28, 0, s * 0.04);
    gOjo.add(parpInf);

    // Línea fina de pestaña superior siguiendo el borde del párpado
    const rl = rOjo * 1.1;
    const ptsPest = [];
    for (let k = -4; k <= 4; k++) {
      const a = (k / 4) * 0.72;
      const px = Math.sin(a) * rl;
      const pz = Math.cos(a) * rl;
      ptsPest.push([px, -pz * Math.sin(rotParpSupBase) - 0.001, pz * Math.cos(rotParpSupBase) + 0.001]);
    }
    const pest = crearTuboVariable(ptsPest, [0.0007, 0.0016, 0.0018, 0.0015, 0.0007], matPest, 14, 8);
    gOjo.add(pest);

    // Ceja fina en arco natural (extremo interior ligeramente alto, expresión serena)
    const ptsCeja = [
      [s * 0.015, 0.042, zSupCara(s * 0.015, 0.042) + 0.002],
      [s * 0.032, 0.047, zSupCara(s * 0.032, 0.047) + 0.003],
      [s * 0.048, 0.045, zSupCara(s * 0.048, 0.045) + 0.003],
      [s * 0.060, 0.039, zSupCara(s * 0.060, 0.039) + 0.001],
    ];
    const ceja = crearTuboVariable(ptsCeja, [0.0024, 0.0036, 0.0032, 0.0016], matCeja, 16, 10);
    headGroup.add(ceja);

    // Oreja esculpida con pliegue del hélix y hueco de la concha al frente (lección 5)
    const geoOr = new THREE.SphereGeometry(1, 36, 28);
    const pO = geoOr.attributes.position;
    for (let i = 0; i < pO.count; i++) {
      const ox = pO.getX(i);
      const oy = pO.getY(i);
      const oz = pO.getZ(i);
      const rPliegue = Math.sqrt((oy * 0.85) ** 2 + (oz * 0.95) ** 2);
      // Borde exterior abultado (hélix) + concha oval hundida al frente (sin perforar hasta el pelo)
      const helix = ox * s > 0 ? 0.0032 * gauss(rPliegue - 0.72, 0.22) * paso(oy, -0.55, 0.1) : 0;
      const concha = ox * s > 0 ? -0.0036 * gauss(oy + 0.02, 0.42) * gauss(oz - 0.08, 0.42) : 0;
      const lobulo = oy < -0.35 ? 0.002 * gauss(oy + 0.72, 0.28) : 0;
      pO.setXYZ(i, ox * 0.0135 + s * (helix + concha), oy * 0.027 - lobulo, oz * 0.0195 + helix * 0.4);
    }
    geoOr.computeVertexNormals();
    const oreja = new THREE.Mesh(geoOr, matPielCara);
    oreja.position.set(s * 0.102, -0.006, -0.006);
    oreja.rotation.set(0.06, -s * 0.26, s * 0.08);
    oreja.castShadow = true;
    oreja.receiveShadow = true;
    headGroup.add(oreja);
  }

  // 3) Nariz ya esculpida directamente en el cráneo continuo (cero unión geométrica visible)

  // 4) Boca integrada: parche labial suave fundido con la curva de la piel + fina comisura (no tubos pegados)
  const yBoca = -0.0505;
  const geoLabios = new THREE.PlaneGeometry(0.048, 0.018, 24, 12);
  const pL = geoLabios.attributes.position;
  for (let i = 0; i < pL.count; i++) {
    const lx = pL.getX(i);
    const ly = pL.getY(i);
    const u = lx / 0.024; // -1 a 1
    const v = ly / 0.009; // -1 a 1
    // Forma almendrada de los labios que se estrecha hacia las comisuras
    const env = Math.max(0.05, 1 - u * u);
    const arcoSup = v > 0 ? (1 - 0.16 * gauss(u, 0.22)) : 1.0;
    const fy = yBoca + ly * env * arcoSup + 0.0018 * (1 - env);
    const fz = zSupCara(lx, fy) + 0.0009 * env - 0.0014 * gauss(v, 0.22) * env;
    pL.setXYZ(i, lx, fy, fz);
  }
  geoLabios.computeVertexNormals();
  const labiosMesh = new THREE.Mesh(geoLabios, matBoca);
  headGroup.add(labiosMesh);

  const ptsLineaBoca = [
    [-0.022, yBoca + 0.0016, zSupCara(-0.022, yBoca) + 0.0008],
    [-0.010, yBoca - 0.0002, zSupCara(-0.010, yBoca) + 0.0012],
    [0.0, yBoca - 0.0004, zSupCara(0.0, yBoca) + 0.0014],
    [0.010, yBoca - 0.0002, zSupCara(0.010, yBoca) + 0.0012],
    [0.022, yBoca + 0.0016, zSupCara(0.022, yBoca) + 0.0008],
  ];
  const lineaBoca = crearTuboVariable(ptsLineaBoca, [0.0005, 0.001, 0.0011, 0.001, 0.0005], matBocaLinea, 24, 10);
  headGroup.add(lineaBoca);

  // 5) Cabello corto suave y continuo: casquete que cubre sienes/patillas SIN huecos + mechones lisos de alta subdivisión
  const geoCasquete = new THREE.SphereGeometry(1, 56, 42);
  const pP = geoCasquete.attributes.position;
  for (let i = 0; i < pP.count; i++) {
    const nx = pP.getX(i);
    const ny = pP.getY(i);
    const nz = pP.getZ(i);
    // Línea de cabello natural: alta en la frente (0.50), baja suavemente en sienes (0.14) y cubre patillas delante de las orejas
    const esSien = paso(Math.abs(nx), 0.55, 0.88) * paso(nz, -0.35, 0.35);
    const yLinea = THREE.MathUtils.lerp(0.50, 0.02, esSien) - 0.55 * paso(-nz, 0.0, 0.45);
    const esRostro = paso(nz, -0.08, 0.34) * paso(yLinea - ny, -0.05, 0.16);
    const esCuello = paso(-ny, 0.45, 0.72);
    const vol = (1.045 + 0.025 * paso(ny, 0.45, 0.95)) * (1 - 0.24 * esRostro) * (1 - 0.15 * esCuello);
    const [bx, by, bz] = deformarCraneo(nx, ny, nz);
    pP.setXYZ(i, bx * vol, by * vol + 0.004 * (1 - esRostro), bz * vol - 0.002);
  }
  geoCasquete.computeVertexNormals();
  const casquete = new THREE.Mesh(geoCasquete, matPeloOsc);
  casquete.castShadow = true;
  casquete.receiveShadow = true;
  headGroup.add(casquete);

  // Mechones suaves pegados al casquete (alta subdivisión 36x22, cero gajos facetados)
  const mechones = [
    [[-0.072, 0.072, 0.068], [-0.028, 0.094, 0.088], [0.026, 0.095, 0.084], [0.076, 0.072, 0.058]],
    [[-0.062, 0.088, 0.054], [-0.014, 0.114, 0.074], [0.040, 0.110, 0.064], [0.088, 0.072, 0.032]],
    [[-0.048, 0.104, 0.036], [0.006, 0.126, 0.048], [0.060, 0.114, 0.032], [0.098, 0.064, 0.002]],
    [[-0.032, 0.116, 0.010], [0.024, 0.130, 0.016], [0.078, 0.108, -0.006], [0.102, 0.048, -0.036]],
    [[-0.058, 0.096, 0.044], [-0.088, 0.078, 0.032], [-0.104, 0.038, -0.002], [-0.094, -0.004, -0.048]],
    [[-0.042, 0.114, 0.018], [-0.086, 0.094, -0.004], [-0.104, 0.044, -0.036], [-0.084, -0.016, -0.078]],
    // Sienes, patillas y borde trasero de la oreja suavizados con mechones curvos lisos
    [[0.056, 0.088, 0.068], [0.080, 0.062, 0.052], [0.095, 0.028, 0.032], [0.099, 0.004, 0.012]],
    [[-0.056, 0.088, 0.068], [-0.080, 0.062, 0.052], [-0.095, 0.028, 0.032], [-0.099, 0.004, 0.012]],
    [[0.072, 0.078, 0.048], [0.094, 0.044, 0.026], [0.100, 0.012, 0.006]],
    [[-0.072, 0.078, 0.048], [-0.094, 0.044, 0.026], [-0.100, 0.012, 0.006]],
    [[0.076, 0.056, -0.042], [0.090, 0.008, -0.038], [0.078, -0.038, -0.044]],
    [[-0.076, 0.056, -0.042], [-0.090, 0.008, -0.038], [-0.078, -0.038, -0.044]],
    [[0.0, 0.128, -0.012], [0.0, 0.114, -0.078], [0.0, 0.052, -0.112], [0.0, -0.024, -0.102]],
    [[0.036, 0.122, -0.018], [0.062, 0.096, -0.076], [0.064, 0.036, -0.104], [0.046, -0.024, -0.092]],
    [[-0.036, 0.122, -0.018], [-0.062, 0.096, -0.076], [-0.064, 0.036, -0.104], [-0.046, -0.024, -0.092]],
  ];
  mechones.forEach((pts, idx) => {
    const r = pts.length === 3 ? [0.004, 0.012, 0.003] : [0.004, 0.016, 0.015, 0.004];
    headGroup.add(crearTuboVariable(pts, r, idx % 2 === 0 ? matCabello : matPeloOsc, 36, 22));
  });

  // 6) Herida facial limpia de 3 puntos finos con fisura extendida cruzando los 3 puntos completos (Beat 11)
  const heridaCara = crearHeridaConPuntos({
    cantidad: 3,
    largo: 0.034,
    ancho: 0.013,
    grosor: 0.00068,
    radioCurvX: 0.082,
    radioCurvY: 1.8,
    matHilo,
  });
  const xMej = 0.056;
  const yMej = -0.028;
  heridaCara.grupo.position.set(xMej, yMej, zSupCara(xMej, yMej) + 0.0038);
  heridaCara.grupo.rotation.set(0.06, 0.54, -0.10);
  heridaCara.grupo.visible = false;
  headGroup.add(heridaCara.grupo);

  return { headGroup, heridaCara, parpadosSup, rotParpSupBase };
}

/**
 * Construye el Consultorio 3D completo + Paciente anatómico esculpido sentado en la camilla
 * Coordenadas clave (metros):
 * - Rodilla derecha héroe (con 6 puntos + Steri-Strips + señales): (0, 0, 0)
 * - Rostro / mejilla derecha (con 3 puntos finos): (-0.06, +0.76, -0.32)
 * - Antebrazo derecho (con 5 puntos): (+0.15, +0.16, -0.24)
 */
export function construirConsultorioYPaciente() {
  const mundo = new THREE.Group();

  // =========================================================================
  // 1) CONSULTORIO CLÍNICO 3D (mismo espacio continuo para los 99.70 s)
  // =========================================================================
  const consultorio = new THREE.Group();
  const sueloY = -0.56;

  const suelo = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 10),
    new THREE.MeshStandardMaterial({ color: 0x3b4a52, roughness: 0.78 })
  );
  suelo.rotation.x = -Math.PI / 2;
  suelo.position.set(0, sueloY, -1.2);
  suelo.receiveShadow = true;
  consultorio.add(suelo);

  const paredTrasera = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 6),
    new THREE.MeshStandardMaterial({ color: 0x4b625f, roughness: 0.85 })
  );
  paredTrasera.position.set(0, 1.5, -2.6);
  paredTrasera.receiveShadow = true;
  consultorio.add(paredTrasera);

  const gabinete = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 1.2, 0.45),
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.55 })
  );
  gabinete.position.set(1.15, sueloY + 0.6, -2.25);
  gabinete.castShadow = true;
  gabinete.receiveShadow = true;
  consultorio.add(gabinete);

  const matColchon = new THREE.MeshStandardMaterial({ color: 0xe6eef4, roughness: 0.62 });
  const matMetal = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.3, metalness: 0.75 });
  const colchon = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.14, 0.92), matColchon);
  colchon.position.set(-0.11, -0.14, -0.5);
  colchon.castShadow = true;
  colchon.receiveShadow = true;
  consultorio.add(colchon);

  const marco = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.04, 0.95), matMetal);
  marco.position.set(-0.11, -0.22, -0.5);
  consultorio.add(marco);

  for (const [px, pz] of [
    [-0.64, -0.08],
    [0.42, -0.08],
    [-0.64, -0.92],
    [0.42, -0.92],
  ]) {
    const pata = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.34, 12), matMetal);
    pata.position.set(px, sueloY + 0.17, pz);
    pata.castShadow = true;
    consultorio.add(pata);
  }

  const mesaAux = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.03, 0.38), matMetal);
  mesaAux.position.set(0.75, -0.16, -0.35);
  mesaAux.receiveShadow = true;
  consultorio.add(mesaAux);

  mundo.add(consultorio);

  // =========================================================================
  // 2) PACIENTE ANATÓMICO ESCULPIDO SENTADO EN LA CAMILLA
  // =========================================================================
  const paciente = new THREE.Group();

  // Piel mate-satinada completamente limpia (sin vetas de madera ni motas, tono carne cálido fiel a DeepLook)
  const matPielCara = new THREE.MeshPhysicalMaterial({
    color: 0xd29776,
    roughness: 0.66,
    metalness: 0.0,
    sheen: 0.14,
    sheenRoughness: 0.88,
    sheenColor: new THREE.Color(0xf6c9ae),
  });
  const matPielCuerpo = new THREE.MeshPhysicalMaterial({
    color: 0xcf9372,
    roughness: 0.68,
    metalness: 0.0,
    sheen: 0.14,
    sheenRoughness: 0.9,
    sheenColor: new THREE.Color(0xf4c6aa),
  });

  const matCabello = new THREE.MeshStandardMaterial({ color: 0x2b2019, roughness: 0.72, metalness: 0.03 });
  const matCamiseta = new THREE.MeshStandardMaterial({ color: 0x2d4a64, roughness: 0.84, metalness: 0.03 });
  const matShort = new THREE.MeshStandardMaterial({ color: 0x181e28, roughness: 0.86, metalness: 0.02 });
  const matZapato = new THREE.MeshStandardMaterial({ color: 0x262d36, roughness: 0.62, metalness: 0.06 });
  const matSuela = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.78 });
  const matBoca = new THREE.MeshStandardMaterial({ color: 0xb66c65, roughness: 0.56 });
  const matHilo = new THREE.MeshStandardMaterial({
    map: crearTexturaHiloSucio({ intensidadSuciedad: 0.42 }),
    color: 0x2a62e8,
    emissive: 0x10318a,
    emissiveIntensity: 0.14,
    roughness: 0.36,
    metalness: 0.05,
  });

  // Centro de la pelvis sentada sobre el colchón (rodilla derecha quedará en (0, 0, 0)!)
  const pelvisX = -0.105;
  const pelvisY = -0.01;
  const pelvisZ = -0.4;
  const pelvisGroup = new THREE.Group();
  pelvisGroup.position.set(pelvisX, pelvisY, pelvisZ);
  paciente.add(pelvisGroup);

  const cadera = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.15, 0.13, 24), matShort);
  cadera.scale.set(1.05, 1.0, 0.76);
  cadera.position.y = 0.0;
  cadera.castShadow = true;
  pelvisGroup.add(cadera);

  const torsoGroup = new THREE.Group();
  torsoGroup.position.set(0, 0.05, 0);
  pelvisGroup.add(torsoGroup);

  const perfilTorso = [
    new THREE.Vector2(0.0, -0.04),
    new THREE.Vector2(0.142, -0.02),
    new THREE.Vector2(0.132, 0.06),
    new THREE.Vector2(0.146, 0.2),
    new THREE.Vector2(0.172, 0.35),
    new THREE.Vector2(0.182, 0.45),
    new THREE.Vector2(0.142, 0.5),
    new THREE.Vector2(0.068, 0.528),
    new THREE.Vector2(0.056, 0.531),
    new THREE.Vector2(0.042, 0.522),
    new THREE.Vector2(0.0, 0.512),
  ];
  const torsoGeo = new THREE.LatheGeometry(perfilTorso, 32);
  torsoGeo.scale(1.0, 1.0, 0.68);
  const torsoMesh = new THREE.Mesh(torsoGeo, matCamiseta);
  torsoMesh.castShadow = true;
  torsoMesh.receiveShadow = true;
  torsoGroup.add(torsoMesh);

  // Ribete fino de cuello redondo de camiseta (sellado contra hombros y cuello sin rendijas)
  const ribeteCuello = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.0052, 14, 36), matCamiseta);
  ribeteCuello.rotation.x = Math.PI / 2 + 0.06;
  ribeteCuello.scale.set(1.0, 1.0, 0.78);
  ribeteCuello.position.set(0, 0.53, 0.006);
  torsoGroup.add(ribeteCuello);

  // Cuello corto y proporcionado (lección 7), encajado profundamente en el torso para evitar huecos
  const cuelloMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.055, 0.115, 22), matPielCara);
  cuelloMesh.position.set(0, 0.562, 0.006);
  cuelloMesh.castShadow = true;
  cuelloMesh.receiveShadow = true;
  torsoGroup.add(cuelloMesh);

  // Cabeza esculpida
  const { headGroup, heridaCara, parpadosSup, rotParpSupBase } = construirCabezaEsculpida(
    matPielCara,
    matCabello,
    matBoca,
    matHilo
  );
  headGroup.position.set(0, 0.708, 0.015);
  torsoGroup.add(headGroup);

  // --- BRAZOS ARTICULADOS CONTINUOS ---
  let heridaBrazoRef = null;
  const crearBrazo = (lado, conHerida = false) => {
    const hombroPivot = new THREE.Group();
    hombroPivot.position.set(lado * 0.185, 0.445, 0.0);
    torsoGroup.add(hombroPivot);

    const capHombro = new THREE.Mesh(new THREE.SphereGeometry(0.056, 16, 14), matCamiseta);
    hombroPivot.add(capHombro);
    const manga = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.05, 0.13, 18), matCamiseta);
    manga.position.y = -0.065;
    manga.castShadow = true;
    hombroPivot.add(manga);

    const brazoSup = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.039, 0.17, 16), matPielCuerpo);
    brazoSup.position.y = -0.195;
    brazoSup.castShadow = true;
    hombroPivot.add(brazoSup);

    const codoCap = new THREE.Mesh(new THREE.SphereGeometry(0.039, 14, 12), matPielCuerpo);
    codoCap.position.y = -0.28;
    hombroPivot.add(codoCap);

    const codoPivot = new THREE.Group();
    codoPivot.position.y = -0.28;
    hombroPivot.add(codoPivot);

    const perfilAnt = [
      new THREE.Vector2(0.0, -0.268),
      new THREE.Vector2(0.025, -0.262),
      new THREE.Vector2(0.027, -0.245),
      new THREE.Vector2(0.034, -0.15),
      new THREE.Vector2(0.041, -0.05),
      new THREE.Vector2(0.039, 0.0),
    ];
    const antebrazo = new THREE.Mesh(new THREE.LatheGeometry(perfilAnt, 20), matPielCuerpo);
    antebrazo.castShadow = true;
    antebrazo.receiveShadow = true;
    codoPivot.add(antebrazo);

    const mano = new THREE.Mesh(new THREE.SphereGeometry(0.035, 16, 14), matPielCuerpo);
    mano.scale.set(0.88, 1.32, 0.72);
    mano.position.set(0, -0.272, 0.002);
    codoPivot.add(mano);

    if (conHerida) {
      const heridaBrazo = crearHeridaConPuntos({
        cantidad: 5,
        largo: 0.078,
        ancho: 0.020,
        grosor: 0.00076,
        radioCurvX: 0.039,
        radioCurvY: 0.35,
        matHilo,
      });
      heridaBrazo.grupo.position.set(0.014, -0.125, 0.036);
      heridaBrazo.grupo.rotation.y = 0.35;
      heridaBrazo.grupo.visible = false;
      heridaBrazoRef = heridaBrazo.grupo;
      codoPivot.add(heridaBrazo.grupo);
    }

    return { hombroPivot, codoPivot };
  };

  const brazoIzq = crearBrazo(-1, false);
  brazoIzq.hombroPivot.rotation.set(0.18, 0.0, -0.16);
  brazoIzq.codoPivot.rotation.set(-0.62, 0.0, 0.1);

  const brazoDer = crearBrazo(1, true);
  brazoDer.hombroPivot.rotation.set(-0.22, -0.18, 0.22);
  brazoDer.codoPivot.rotation.set(-1.12, 0.2, -0.18);

  // --- PIERNAS CONTINUAS SIN COSTURAS (Derecha en x = +0.105 local => rodilla en (0, 0, 0) mundo!) ---
  const crearPiernaSentada = (lado, esHeroe = false) => {
    const caderaPivot = new THREE.Group();
    caderaPivot.position.set(lado * 0.105, 0.0, 0.0);
    pelvisGroup.add(caderaPivot);

    // Una sola malla continua desde cadera -> muslo -> rodilla/rótula -> pantorrilla -> tobillo
    const piernaCont = crearMallaPiernaContinua(matPielCuerpo);
    caderaPivot.add(piernaCont.mesh);

    // Manga del short de alta resolución (64 seg, sin facetas) con dobladillo redondeado
    const piernaShort = new THREE.Mesh(new THREE.CylinderGeometry(0.104, 0.092, 0.24, 64), matShort);
    piernaShort.rotation.x = Math.PI / 2;
    piernaShort.position.set(0, 0.01, 0.12);
    piernaShort.castShadow = true;
    caderaPivot.add(piernaShort);

    const dobladilloShort = new THREE.Mesh(new THREE.TorusGeometry(0.092, 0.004, 14, 64), matShort);
    dobladilloShort.position.set(0, 0.01, 0.24);
    caderaPivot.add(dobladilloShort);

    // Pivote de rodilla para el tenis y la herida (sin mallas duplicadas de pierna ni costuras)
    const rodillaPivot = new THREE.Group();
    rodillaPivot.position.set(0, 0.01, 0.4);
    caderaPivot.add(rodillaPivot);

    const tenis = crearTenisEsculpido(matZapato, matSuela);
    tenis.position.set(0, -0.41, 0.01);
    rodillaPivot.add(tenis);

    let extrasHeroe = null;
    if (esHeroe) {
      // Herida principal sobre la rodilla derecha (6 puntos orgánicos + 4 Steri-Strips + 3 señales)
      // Ligera inclinación -0.052 en X para acompañar la superficie de la pierna sin z-fighting ni aire bajo los extremos
      const heridaGrupo = new THREE.Group();
      heridaGrupo.position.set(0, -0.025, 0.0728);
      heridaGrupo.rotation.x = -0.052;

      const { grupo: hG, puntos } = crearHeridaConPuntos({
        cantidad: 6,
        largo: 0.094,
        ancho: 0.026,
        grosor: 0.00105,
        radioCurvX: 0.062,
        radioCurvY: 2.4,
        matHilo,
      });
      heridaGrupo.add(hG);

      // Curvatura local de la rodilla para apoyar tiras y alertas con 0 flotación y 0 z-fighting
      const zSupRodilla = (x, y) => -(x * x) / (2 * 0.062) - (y * y) / (2 * 2.4);

      // Textura microporosa realista para las 4 tiras Steri-Strips
      const cTira = document.createElement('canvas');
      cTira.width = 256;
      cTira.height = 64;
      const gTira = cTira.getContext('2d');
      gTira.fillStyle = '#f3f1ea';
      gTira.fillRect(0, 0, 256, 64);
      // Fibras longitudinales de refuerzo (estilo Steri-Strip real)
      gTira.strokeStyle = 'rgba(203, 213, 225, 0.55)';
      gTira.lineWidth = 1.5;
      for (let fy = 8; fy < 60; fy += 9) {
        gTira.beginPath();
        gTira.moveTo(4, fy);
        gTira.lineTo(252, fy);
        gTira.stroke();
      }
      // Microporos sutiles
      gTira.fillStyle = 'rgba(148, 163, 184, 0.25)';
      for (let fx = 10; fx < 250; fx += 12) {
        for (let fy = 12; fy < 56; fy += 12) {
          gTira.fillRect(fx, fy, 2, 2);
        }
      }
      // Sombra fina en bordes superior/inferior para dar espesor realista
      gTira.fillStyle = 'rgba(100, 116, 139, 0.22)';
      gTira.fillRect(0, 0, 256, 3);
      gTira.fillRect(0, 61, 256, 3);
      const texTira = new THREE.CanvasTexture(cTira);
      texTira.colorSpace = THREE.SRGBColorSpace;

      const matTira = new THREE.MeshStandardMaterial({
        map: texTira,
        roughness: 0.78,
        metalness: 0.0,
        polygonOffset: true,
        polygonOffsetFactor: -3,
        polygonOffsetUnits: -3,
      });
      const tiras = [];
      for (let i = 0; i < 4; i++) {
        const yT = 0.031 - i * 0.021;
        const geoTira = new THREE.BoxGeometry(0.044, 0.0086, 0.0009, 18, 2, 1);
        const posT = geoTira.attributes.position;
        for (let vi = 0; vi < posT.count; vi++) {
          const vx = posT.getX(vi);
          const vy = posT.getY(vi);
          const vz = posT.getZ(vi);
          posT.setZ(vi, vz + zSupRodilla(vx, yT + vy) + 0.0019);
        }
        geoTira.computeVertexNormals();
        const tg = new THREE.Group();
        const cuerpoT = new THREE.Mesh(geoTira, matTira);
        cuerpoT.castShadow = true;
        cuerpoT.receiveShadow = true;
        cuerpoT.renderOrder = 4;
        tg.add(cuerpoT);
        tg.position.set(0, yT, 0);
        tg.visible = false;
        heridaGrupo.add(tg);
        tiras.push({ grupo: tg, yBase: yT, zBase: 0 });
      }

      // Rubor térmico radial difuminado (CALOR CRECIENTE) pegado a la piel DETRÁS de los hilos
      const cCal = document.createElement('canvas');
      cCal.width = 256;
      cCal.height = 256;
      const gCal = cCal.getContext('2d');
      const gr = gCal.createRadialGradient(128, 128, 12, 128, 128, 122);
      gr.addColorStop(0, 'rgba(220, 38, 38, 0.78)');
      gr.addColorStop(0.42, 'rgba(234, 88, 12, 0.42)');
      gr.addColorStop(0.78, 'rgba(239, 68, 68, 0.12)');
      gr.addColorStop(1, 'rgba(239, 68, 68, 0)');
      gCal.fillStyle = gr;
      gCal.fillRect(0, 0, 256, 256);
      const texCal = new THREE.CanvasTexture(cCal);
      texCal.colorSpace = THREE.SRGBColorSpace;
      const matCalor = new THREE.MeshBasicMaterial({
        map: texCal,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      });
      const geoCalor = new THREE.PlaneGeometry(0.088, 0.118, 14, 18);
      const posC = geoCalor.attributes.position;
      for (let vi = 0; vi < posC.count; vi++) {
        const vx = posC.getX(vi);
        const vy = posC.getY(vi);
        posC.setZ(vi, zSupRodilla(vx, vy) + 0.0006);
      }
      geoCalor.computeVertexNormals();
      const haloCalor = new THREE.Mesh(geoCalor, matCalor);
      haloCalor.renderOrder = 0;
      heridaGrupo.add(haloCalor);

      // Apertura de bordes anatómica (Beat 13): hendidura almendrada pegada a la cicatriz DEBAJO de los hilos
      const cAp = document.createElement('canvas');
      cAp.width = 128;
      cAp.height = 256;
      const gAp = cAp.getContext('2d');
      gAp.clearRect(0, 0, 128, 256);
      gAp.save();
      gAp.beginPath();
      gAp.moveTo(64, 14);
      gAp.quadraticCurveTo(106, 128, 64, 242);
      gAp.quadraticCurveTo(22, 128, 64, 14);
      gAp.closePath();
      const grAp = gAp.createRadialGradient(64, 128, 6, 64, 128, 52);
      grAp.addColorStop(0, 'rgba(136, 19, 55, 0.96)');
      grAp.addColorStop(0.55, 'rgba(190, 18, 60, 0.88)');
      grAp.addColorStop(0.85, 'rgba(225, 29, 72, 0.45)');
      grAp.addColorStop(1, 'rgba(225, 29, 72, 0)');
      gAp.fillStyle = grAp;
      gAp.fill();
      gAp.restore();
      const texAp = new THREE.CanvasTexture(cAp);
      texAp.colorSpace = THREE.SRGBColorSpace;
      const matApertura = new THREE.MeshBasicMaterial({
        map: texAp,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -5,
        polygonOffsetUnits: -5,
      });
      const geoAp = new THREE.PlaneGeometry(0.011, 0.036, 8, 16);
      const posA = geoAp.attributes.position;
      for (let vi = 0; vi < posA.count; vi++) {
        const vx = posA.getX(vi);
        const vy = posA.getY(vi);
        posA.setZ(vi, zSupRodilla(vx, vy - 0.008) + 0.0015);
      }
      geoAp.computeVertexNormals();
      const bordesAbiertos = new THREE.Mesh(geoAp, matApertura);
      bordesAbiertos.position.set(0, -0.008, 0);
      bordesAbiertos.renderOrder = 2;
      heridaGrupo.add(bordesAbiertos);

      // Pus representado de forma anatómica sutil (2 gotitas pequeñas entre los puntos, sin atravesar hilos)
      const matPus = new THREE.MeshStandardMaterial({
        color: 0xfef08a,
        emissive: 0xca8a04,
        emissiveIntensity: 0.22,
        roughness: 0.24,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const gotaPus1 = new THREE.Mesh(new THREE.SphereGeometry(0.0023, 14, 12), matPus);
      gotaPus1.scale.set(1.15, 0.95, 0.42);
      gotaPus1.position.set(0.0018, -0.0015, zSupRodilla(0.0018, -0.0015) + 0.0022);
      gotaPus1.renderOrder = 2;
      const gotaPus2 = new THREE.Mesh(new THREE.SphereGeometry(0.0015, 12, 10), matPus);
      gotaPus2.scale.set(1.0, 1.15, 0.42);
      gotaPus2.position.set(-0.0014, -0.0072, zSupRodilla(-0.0014, -0.0072) + 0.0022);
      gotaPus2.renderOrder = 2;
      heridaGrupo.add(gotaPus1, gotaPus2);

      // Flechas de tensión 3D (Beat 08 y 11)
      const matTension = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0 });
      for (const s of [-1, 1]) {
        const barra = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.0025, 0.002), matTension);
        barra.position.set(s * 0.03, 0.005, 0.005);
        const punta = new THREE.Mesh(new THREE.ConeGeometry(0.005, 0.01, 10), matTension);
        punta.rotation.z = s > 0 ? -Math.PI / 2 : Math.PI / 2;
        punta.position.set(s * 0.044, 0.005, 0.005);
        heridaGrupo.add(barra, punta);
      }

      rodillaPivot.add(heridaGrupo);
      extrasHeroe = {
        heridaGrupo,
        puntos,
        tiras,
        matCalor,
        matPus,
        matApertura,
        matTension,
        matHilo,
      };
    }

    return { caderaPivot, rodillaPivot, piernaCont, extrasHeroe };
  };

  const piernaIzq = crearPiernaSentada(-1, false);
  piernaIzq.rodillaPivot.rotation.x = 0.14;
  piernaIzq.piernaCont.aplicarFlexion(0.14);

  const piernaDer = crearPiernaSentada(1, true);
  piernaDer.rodillaPivot.rotation.x = 0.08;
  piernaDer.piernaCont.aplicarFlexion(0.08);

  mundo.add(paciente);

  function actualizarParpadeo(tGlobal) {
    const ciclo = tGlobal % 3.8;
    const cierre = ciclo < 0.12 ? Math.sin((ciclo / 0.12) * Math.PI) : 0;
    for (const p of parpadosSup) {
      p.rotation.x = rotParpSupBase + cierre * 1.15;
    }
    torsoGroup.position.y = 0.05 + Math.sin(tGlobal * 1.9) * 0.0025;
    headGroup.rotation.y = Math.sin(tGlobal * 0.55) * 0.05;
  }

  function fijarFlexionRodilla(radianes = 0.08) {
    piernaDer.rodillaPivot.rotation.x = radianes;
    piernaDer.piernaCont.aplicarFlexion(radianes);
  }

  function resetearEstadoHeroe() {
    heridaCara.grupo.visible = false;
    if (heridaBrazoRef) heridaBrazoRef.visible = false;
    const h = piernaDer.extrasHeroe;
    h.heridaGrupo.visible = true;
    h.matCalor.opacity = 0;
    h.matPus.opacity = 0;
    h.matApertura.opacity = 0;
    h.matTension.opacity = 0;
    h.matHilo.emissiveIntensity = 0.14;
    fijarFlexionRodilla(0.08);
    for (const p of h.puntos) {
      p.grupo.visible = true;
      p.grupo.position.set(0, p.yBase, p.zBase);
    }
    for (const t of h.tiras) {
      t.grupo.visible = false;
      t.grupo.position.set(0, t.yBase, t.zBase);
      t.grupo.rotation.set(0, 0, 0);
    }
  }

  return {
    grupo: mundo,
    paciente,
    piernaDer,
    headGroup,
    brazoDer,
    heridaCara: heridaCara.grupo,
    heridaBrazo: heridaBrazoRef,
    heridaHeroe: piernaDer.extrasHeroe,
    actualizarParpadeo,
    fijarFlexionRodilla,
    resetearEstadoHeroe,
  };
}
