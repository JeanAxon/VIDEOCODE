// Pieza heroica 4: gotero_y_mano_cercana — Frasco gotero oftálmico reconocible con gota cristalina refractiva
// (panza hacia abajo por gravedad) y mano anatómica de Estudio 3D apoyada por fuera sobre la pared del frasco
// con contacto limpio (0 mm de interpenetración), dejando visible cuerpo, etiqueta, boquilla y gota líquida.
// Escala métrica real (1 u = 1 m): frasco ~10.8 cm, mano ~18 cm con antebrazo/manga suave.
import * as THREE from 'three';
import { lim, mate, pielSSS, malla, cilindro, lienzo } from './malla.js';
import { crearMano } from './mano.js';

/** Etiqueta clínica limpia para frasco oftálmico (ícono de gota + bandas clínicas, sin texto trampa). */
function crearTexturaEtiquetaGotero() {
  return lienzo(512, 256, (g, w, h) => {
    g.fillStyle = '#f8fbfd';
    g.fillRect(0, 0, w, h);

    const grad = g.createLinearGradient(0, 0, w, 0);
    grad.addColorStop(0, '#12689a');
    grad.addColorStop(0.5, '#1d88bf');
    grad.addColorStop(1, '#12689a');
    g.fillStyle = grad;
    g.fillRect(0, 0, w, 60);

    g.fillStyle = '#53c8e6';
    g.fillRect(0, 60, w, 10);

    g.fillStyle = '#e2f0f7';
    g.fillRect(0, h - 32, w, 32);

    // 3 medallones alrededor del cilindro para que siempre sea visible desde cualquier ángulo de cámara
    [w * 0.17, w * 0.50, w * 0.83].forEach((cx) => {
      g.fillStyle = '#dff3fb';
      g.beginPath();
      g.arc(cx, 144, 48, 0, Math.PI * 2);
      g.fill();

      g.fillStyle = '#1884be';
      g.beginPath();
      g.moveTo(cx, 104);
      g.bezierCurveTo(cx + 24, 134, cx + 28, 164, cx, 180);
      g.bezierCurveTo(cx - 28, 164, cx - 24, 134, cx, 104);
      g.closePath();
      g.fill();

      g.fillStyle = 'rgba(255, 255, 255, 0.74)';
      g.beginPath();
      g.ellipse(cx - 7, 149, 4.5, 10, -0.25, 0, Math.PI * 2);
      g.fill();

      g.fillStyle = '#92b6c9';
      g.beginPath();
      g.roundRect(cx - 42, 200, 84, 8, 4);
      g.fill();
    });
  });
}

const VERT_GOTA = /* glsl */ `
  varying vec3 vNormalVista;
  varying vec3 vPosVista;
  varying float vAlturaLocal;
  void main() {
    vAlturaLocal = position.y;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vPosVista = mv.xyz;
    vNormalVista = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * mv;
  }
`;

// Shader líquido cristalino en espacio de cámara: garantiza reflejo especular blanco nítido sobre la panza de la gota,
// borde óptico Fresnel azulado de refracción total y cáustica luminosa inferior sobre cualquier fondo claro u oscuro.
const FRAG_GOTA = /* glsl */ `
  varying vec3 vNormalVista;
  varying vec3 vPosVista;
  varying float vAlturaLocal;

  void main() {
    vec3 N = normalize(vNormalVista);
    vec3 V = normalize(-vPosVista);
    float ndv = clamp(dot(N, V), 0.0, 1.0);
    float fres = pow(1.0 - ndv, 2.05);
    float aroFino = pow(1.0 - ndv, 3.8);

    // Zona de panza (vAlturaLocal: 0 = cuello en boquilla, 0.0178 = fondo de la gota colgante)
    float uAlto = clamp(vAlturaLocal / 0.0178, 0.0, 1.0);

    // Contraste óptico interno de agua (IOR 1.333): parte superior-izquierda refracta el frasco/sombra (azul profundo)
    // y la panza inferior-derecha concentra la luz refractada en una cáustica brillante turquesa-cristal.
    float somInt = smoothstep(-0.20, 0.65, dot(N, normalize(vec3(-0.35, 0.55, 0.45)))) * smoothstep(0.10, 0.55, uAlto);
    float caustica = pow(max(0.0, dot(N, normalize(vec3(0.45, -0.58, 0.68)))), 2.4) * smoothstep(0.32, 0.92, uAlto);

    // Reflejo principal nítido de ventana de estudio directo sobre el lomo izquierdo-frontal de la panza (N ≈ (-0.42, 0.14, 0.89))
    vec3 hVentana = normalize(vec3(-0.42, 0.16, 0.89));
    float dV = dot(N, hVentana);
    // Elongación vertical sutil como una ventana curva reflejada en agua líquida
    vec3 nEli = normalize(vec3(N.x * 1.35, N.y * 0.72, N.z));
    vec3 hEli = normalize(vec3(-0.52, 0.10, 0.85));
    float reflejoVentana = smoothstep(0.945, 0.978, dot(nEli, hEli));
    float reflejoCore = smoothstep(0.968, 0.990, dV);
    // Segundo destello cristalino puntual en el borde opuesto inferior-derecho
    float reflejoSec = smoothstep(0.962, 0.988, dot(N, normalize(vec3(0.56, -0.34, 0.75))));

    // Paleta óptica de agua pura (contraste real contra fondo claro sin perder transparencia cristalina)
    vec3 colClaro = vec3(0.76, 0.92, 0.99);
    vec3 colRefrac = vec3(0.20, 0.52, 0.74);
    vec3 colAro = vec3(0.08, 0.32, 0.52);

    vec3 col = mix(colClaro, colRefrac, clamp(fres * 0.88 + somInt * 0.68, 0.0, 1.0));
    col = mix(col, colAro, aroFino * 0.78);
    // Cáustica interior luminosa en la panza baja
    col = mix(col, vec3(0.92, 0.99, 1.00), clamp(caustica * 0.82, 0.0, 1.0));

    // Reflejos especulares blancos puros de alto brillo húmedo
    float brillo = clamp(reflejoVentana * 0.95 + reflejoCore * 0.75 + reflejoSec * 0.85, 0.0, 1.0);
    col = mix(col, vec3(1.00, 1.00, 1.00), brillo);

    // Transparencia cristalina al centro, borde Fresnel definido y reflejo blanco sólido brillante
    float kCuello = smoothstep(0.0, 0.14, uAlto);
    float alphaCentro = mix(0.46, 0.16, kCuello);
    float alpha = clamp(alphaCentro + fres * 0.72 + aroFino * 0.24 + somInt * 0.28 + caustica * 0.30 + brillo * 0.95, 0.0, 0.99);

    gl_FragColor = vec4(col, alpha);
  }
`;

/** Construye el frasco gotero oftálmico médico (eje vertical +Y = punta gotero, -Y = base, R cuerpo = 0.0155 m). */
export function crearFrascoGotero() {
  const g = new THREE.Group();

  // 1. Cuerpo cilíndrico oftálmico proporcionado (~3.1 cm diámetro, ~10.8 cm alto total)
  const perfilCuerpo = [
    [0.000, -0.044],
    [0.0122, -0.044],
    [0.0148, -0.040],
    [0.0155, -0.030],
    [0.0155, 0.022],
    [0.0142, 0.031],
    [0.0106, 0.038],
    [0.0082, 0.041],
    [0.0082, 0.050],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  const matPlastico = new THREE.MeshPhysicalMaterial({
    color: '#f4f8fb',
    roughness: 0.24,
    metalness: 0,
    clearcoat: 0.62,
    clearcoatRoughness: 0.18,
    sheen: 0.14,
    sheenColor: new THREE.Color('#cceeff'),
  });
  const cuerpo = malla(new THREE.LatheGeometry(perfilCuerpo, 56), matPlastico);
  g.add(cuerpo);

  // 2. Etiqueta médica envolvente limpia (orientada derecha con el frasco invertido)
  const texEtiqueta = crearTexturaEtiquetaGotero();
  texEtiqueta.flipY = false;
  const etiqueta = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0157, 0.0157, 0.050, 56, 1, true),
    new THREE.MeshStandardMaterial({
      map: texEtiqueta,
      roughness: 0.44,
      metalness: 0,
    })
  );
  etiqueta.position.y = -0.003;
  etiqueta.castShadow = true;
  etiqueta.receiveShadow = true;
  g.add(etiqueta);

  // 3. Collarín de seguridad azul estriado en el cuello
  const matAzul = mate('#177bb0', { roughness: 0.28, clearcoat: 0.54 });
  const collar = cilindro(0.0096, 0.0104, 0.0068, matAzul, 0, 0.0415, 0, 44);
  g.add(collar);
  for (let i = 0; i < 18; i += 1) {
    const a = (i / 18) * Math.PI * 2;
    const estria = cilindro(0.0007, 0.0007, 0.0062, matAzul, Math.cos(a) * 0.0099, 0.0415, Math.sin(a) * 0.0099, 6);
    estria.castShadow = false;
    g.add(estria);
  }

  // 4. Rosca fina del cuello + boquilla cónica dosificadora semitranslúcida
  for (let k = 0; k < 3; k += 1) {
    const rosca = new THREE.Mesh(new THREE.TorusGeometry(0.0084, 0.00075, 10, 36), matPlastico);
    rosca.rotation.x = Math.PI / 2;
    rosca.position.y = 0.0462 + k * 0.0023;
    g.add(rosca);
  }

  const perfilPunta = [
    [0.0080, 0.050],
    [0.0064, 0.054],
    [0.0044, 0.063],
    [0.0028, 0.072],
    [0.0020, 0.0754],
    [0.00175, 0.0762],
    [0.0012, 0.0758],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  const matPunta = new THREE.MeshPhysicalMaterial({
    color: '#f1f8fc',
    roughness: 0.14,
    metalness: 0,
    transmission: 0.18,
    thickness: 0.004,
    ior: 1.46,
    clearcoat: 0.88,
    clearcoatRoughness: 0.08,
  });
  const punta = malla(new THREE.LatheGeometry(perfilPunta, 48), matPunta);
  g.add(punta);

  // 5. Gota oftálmica brillante y cristalina (menisco continuo pegado a la boquilla, reflejo blanco nítido y borde Fresnel limpio)
  const perfilGota = [
    [0.00178, 0.0000],
    [0.00168, 0.0009],
    [0.00162, 0.0022],
    [0.00235, 0.0046],
    [0.00435, 0.0082],
    [0.00565, 0.0118],
    [0.00515, 0.0150],
    [0.00315, 0.0170],
    [0.00000, 0.0178],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  const matGota = new THREE.ShaderMaterial({
    vertexShader: VERT_GOTA,
    fragmentShader: FRAG_GOTA,
    transparent: true,
    depthWrite: false,
    side: THREE.FrontSide,
  });
  const gotaColgante = new THREE.Mesh(new THREE.LatheGeometry(perfilGota, 56), matGota);
  gotaColgante.position.set(0, 0.0756, 0);
  gotaColgante.castShadow = false;
  gotaColgante.receiveShadow = false;
  gotaColgante.renderOrder = 12;
  g.add(gotaColgante);

  // Segunda gota cayendo libremente (misma óptica líquida cristalina)
  const perfilGotaLibre = [
    [0.00000, 0.0000],
    [0.00110, 0.0012],
    [0.00240, 0.0042],
    [0.00440, 0.0080],
    [0.00530, 0.0116],
    [0.00470, 0.0146],
    [0.00270, 0.0165],
    [0.00000, 0.0172],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  const gotaCayendo = new THREE.Mesh(new THREE.LatheGeometry(perfilGotaLibre, 48), matGota);
  gotaCayendo.castShadow = false;
  gotaCayendo.receiveShadow = false;
  gotaCayendo.renderOrder = 12;
  gotaCayendo.visible = false;
  g.add(gotaCayendo);

  return { grupo: g, cuerpo, gotaColgante, gotaCayendo };
}

/** Construye la pieza heroica `gotero_y_mano_cercana`: mano anatómica en Estudio 3D sosteniendo el gotero con contacto limpio. */
export function crearGoteroYManoCercana({
  tonoPiel = '#de946d',
  colorManga = '#2f6f86',
  escala = 1,
} = {}) {
  const grupo = new THREE.Group();
  grupo.scale.setScalar(escala);

  // Piel natural mate-aterciopelada (sin brillo plástico de muñeco)
  const mano = crearMano(
    pielSSS(tonoPiel, {
      roughness: 0.68,
      clearcoat: 0.0,
      sheen: 0.28,
      sheenRoughness: 0.78,
    }),
    {
      lado: 1,
      escala: 1,
      uñas: true,
      antebrazo: true,
      colorManga,
    }
  );
  mano.poner('pinza_gotero');
  grupo.add(mano);

  // Frasco alineado exactamente sobre el eje vertical local (x = 0.024, z = 0.107, base arriba en y = -0.028):
  // las yemas de pulgar, índice y corazón apoyan limpiamente POR FUERA de la pared R = 0.0155 m (0 mm de corte)
  const frascoObj = crearFrascoGotero();
  const soporteFrasco = new THREE.Group();
  soporteFrasco.position.set(0.024, -0.072, 0.107);
  soporteFrasco.rotation.set(0.0, 0.14, Math.PI);
  soporteFrasco.add(frascoObj.grupo);
  mano.interior.add(soporteFrasco);

  const actualizar = (t = 0, {
    modo = 'gotero',
    presion = 0.28,
    faseGota = 0.26,
    inclinacion = 0,
  } = {}) => {
    const p = lim(presion);
    const fg = lim(faseGota);
    const esGotero = modo !== 'frotar';
    soporteFrasco.visible = esGotero;

    if (esGotero) {
      mano.poner('pinza_gotero', 'pinza_apretar', p);
      // Encuadre heroico limpio: brazo entra por derecha-arriba, pulgar al frente, índice/corazón abrazan por fuera el cuerpo
      mano.position.set(0.11, 0.088, -0.015);
      mano.rotation.set(0.08, -1.14, -0.14 + inclinacion);

      // Leve compresión elástica hacia adentro al presionar (jamás expande el frasco dentro de las yemas)
      frascoObj.cuerpo.scale.set(1 - 0.020 * p, 1, 1 - 0.012 * p);

      const escGota = 0.90 + 0.20 * Math.sin(Math.min(1, fg * 1.45) * Math.PI * 0.5) + 0.03 * Math.sin(t * 4);
      // Mantiene el menisco superior siempre adherido a la punta de la boquilla sin escalón ni despegarse
      frascoObj.gotaColgante.scale.set(escGota, escGota * (1 + 0.18 * fg), escGota);
      frascoObj.gotaColgante.position.y = 0.0754;

      const cayendo = fg > 0.42;
      frascoObj.gotaCayendo.visible = cayendo;
      if (cayendo) {
        const u = (fg - 0.42) / 0.58;
        frascoObj.gotaCayendo.position.set(-0.002 * u, 0.098 + u * u * 0.068, 0);
        frascoObj.gotaCayendo.scale.set(0.90, 1.12, 0.90);
      }
    } else {
      mano.poner('frotar_parpado');
      mano.position.set(0.08, -0.02, 0);
      mano.rotation.set(-0.18, -0.82, 0.16 + Math.sin(t * 7) * 0.06);
    }
  };

  actualizar(0);
  return { grupo, mano, frasco: frascoObj, actualizar };
}
