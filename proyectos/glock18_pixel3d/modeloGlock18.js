// Modelo 3D paramétrico Cutaway v3 de la Glock 18 estilo Pixel-Art Retro.
// Geometría físicamente coherente con cavidades reales (ventana de expulsión abierta,
// pozo de cargador hueco, orificio frontal para el cañón, vaina cutaway abierta para la pólvora,
// alimentación en 2 tramos reales) y auditoría AABB de cero interpenetraciones.
import * as THREE from 'three';
import { crearMaterialPixelToon, auditarColisionesPares } from '@libreria/pixel3d/index.js';

function crearMuelleHelicoidal(largo, radio, vueltas, grosorTubo, colorHex) {
  const puntos = [];
  const pasos = vueltas * 10;
  for (let i = 0; i <= pasos; i++) {
    const u = i / pasos;
    const ang = u * vueltas * Math.PI * 2;
    puntos.push(new THREE.Vector3(u * largo, Math.cos(ang) * radio, Math.sin(ang) * radio));
  }
  const curva = new THREE.CatmullRomCurve3(puntos);
  const geo = new THREE.TubeGeometry(curva, pasos, grosorTubo, 6, false);
  return new THREE.Mesh(geo, crearMaterialPixelToon(colorHex));
}

let _geoPuntaOjival = null;
function obtenerGeoPuntaOjival() {
  if (_geoPuntaOjival) return _geoPuntaOjival;
  const perfil = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.155, 0.0),
    new THREE.Vector2(0.155, 0.14),
    new THREE.Vector2(0.138, 0.28),
    new THREE.Vector2(0.09, 0.38),
    new THREE.Vector2(0.032, 0.44),
    new THREE.Vector2(0.0, 0.46),
  ];
  _geoPuntaOjival = new THREE.LatheGeometry(perfil, 10);
  _geoPuntaOjival.rotateZ(-Math.PI / 2);
  return _geoPuntaOjival;
}

function crearTexturaPolvora() {
  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 16;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#3B2314';
  ctx.fillRect(0, 0, 32, 16);
  const tonos = ['#5E3A22', '#26140A', '#7A4E2D', '#4A2C18', '#996638'];
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 32; x++) {
      const idx = (x * 13 + y * 29 + x * y * 7) % tonos.length;
      if ((x + y * 3) % 2 === 0) {
        ctx.fillStyle = tonos[idx];
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function crearCartucho9mm(matLaton, matCobre) {
  const g = new THREE.Group();
  const vaina = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.155, 0.66, 10), matLaton);
  vaina.rotation.z = -Math.PI / 2;
  vaina.position.x = -0.16;
  g.add(vaina);

  const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.168, 0.168, 0.06, 10), matLaton);
  rim.rotation.z = -Math.PI / 2;
  rim.position.x = -0.51;
  g.add(rim);

  const punta = new THREE.Mesh(obtenerGeoPuntaOjival(), matCobre);
  punta.position.x = 0.17;
  g.add(punta);

  return g;
}

export function crearModeloGlock18() {
  const raiz = new THREE.Group();
  raiz.name = 'glock18_raiz';

  const matCorredera = crearMaterialPixelToon(0x6D6B9E);
  const matCorrederaOsc = crearMaterialPixelToon(0x494673);
  const matArmazon = crearMaterialPixelToon(0x524F7E);
  const matMetalInt = crearMaterialPixelToon(0x8C8AB5);
  const matLaton = crearMaterialPixelToon(0xF2CE63, { dobleCara: true });
  const matRecamara = crearMaterialPixelToon(0xFFE074);
  const matCobre = crearMaterialPixelToon(0xDE884E);
  const matPolvora = new THREE.MeshBasicMaterial({ map: crearTexturaPolvora() });
  const matPercutor = crearMaterialPixelToon(0xF03E49);
  const matGatillo = crearMaterialPixelToon(0xF59652);
  const matFogonazoA = crearMaterialPixelToon(0xFFF370, { emisivo: 0xFFE95C, intensidadEmisivo: 0.75, dobleCara: true });
  const matFogonazoB = crearMaterialPixelToon(0xFF8838, { emisivo: 0xFF7D33, intensidadEmisivo: 0.6, dobleCara: true });

  // =========================================================
  // 1) ARMAZÓN Y EMPUÑADURA (Con pozo de cargador y canal de gatillo HUECOS)
  // =========================================================
  const armazon = new THREE.Group();
  raiz.add(armazon);

  // Armazón cerrado (para modo habitación/selector exterior)
  const rielCerrado = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.44, 1.04), matArmazon);
  rielCerrado.position.set(0.35, -0.36, 0);
  armazon.add(rielCerrado);

  // Armazón cutaway con cavidades reales (pared trasera + tramo delantero bajo el muelle)
  const rielCutaway = new THREE.Group();
  const rielFondo = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.44, 0.14), matArmazon);
  rielFondo.position.set(0.35, -0.36, -0.45);
  rielCutaway.add(rielFondo);
  // Tramo delantero bajo el muelle (x=[1.25..3.35], y=[-0.52..-0.24], debajo del muelle y=-0.02 r=0.14)
  const rielDelantero = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.28, 0.88), matArmazon);
  rielDelantero.position.set(2.3, -0.38, -0.04);
  rielCutaway.add(rielDelantero);
  // Tramo trasero detrás del pozo del cargador (x=[-2.55..-1.88])
  const rielTrasero = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.44, 0.88), matArmazon);
  rielTrasero.position.set(-2.22, -0.36, -0.04);
  rielCutaway.add(rielTrasero);
  armazon.add(rielCutaway);

  // Guardamonte
  const guardInf = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.16, 0.68), matArmazon);
  guardInf.position.set(0.55, -1.25, 0);
  armazon.add(guardInf);
  const guardFrente = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.82, 0.68), matArmazon);
  guardFrente.position.set(1.22, -0.84, 0);
  armazon.add(guardFrente);

  // Empuñadura inclinada (~19°)
  const empunaduraGrupo = new THREE.Group();
  empunaduraGrupo.position.set(-1.32, -0.58, 0);
  empunaduraGrupo.rotation.z = -0.33;
  armazon.add(empunaduraGrupo);

  const carcasaEmpunadura = new THREE.Group();
  const empBox = new THREE.Mesh(new THREE.BoxGeometry(1.36, 2.75, 1.06), matArmazon);
  empBox.position.set(0, -1.35, 0);
  carcasaEmpunadura.add(empBox);
  const cargadorExt = new THREE.Mesh(new THREE.BoxGeometry(1.06, 2.5, 0.86), matCorredera);
  cargadorExt.position.set(0, -3.8, 0);
  carcasaEmpunadura.add(cargadorExt);
  const baseCargador = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.28, 0.96), matCorrederaOsc);
  baseCargador.position.set(0, -5.08, 0);
  carcasaEmpunadura.add(baseCargador);
  empunaduraGrupo.add(carcasaEmpunadura);

  // Cargador cutaway abierto por +Z
  const cargadorCutaway = new THREE.Group();
  const paredFondoCarg = new THREE.Mesh(new THREE.BoxGeometry(1.26, 5.1, 0.12), matArmazon);
  paredFondoCarg.position.set(0, -2.48, -0.44);
  cargadorCutaway.add(paredFondoCarg);
  const rielIzqCarg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 5.1, 0.84), matCorredera);
  rielIzqCarg.position.set(-0.62, -2.48, -0.04);
  cargadorCutaway.add(rielIzqCarg);
  const rielDerCarg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 5.1, 0.84), matCorredera);
  rielDerCarg.position.set(0.62, -2.48, -0.04);
  cargadorCutaway.add(rielDerCarg);
  const baseCargCut = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.28, 0.92), matCorrederaOsc);
  baseCargCut.position.set(0, -5.1, -0.04);
  cargadorCutaway.add(baseCargCut);
  empunaduraGrupo.add(cargadorCutaway);

  // Columna de 14 cartuchos 9mm dentro del cargador (con holgura respecto a los rieles)
  const grupoBalasCargador = new THREE.Group();
  const balasCargador = [];
  for (let i = 0; i < 14; i++) {
    const cart = crearCartucho9mm(matLaton, matCobre);
    cart.rotation.z = 0.28;
    cart.position.set(0.02, -0.38 - i * 0.34, 0.05);
    grupoBalasCargador.add(cart);
    balasCargador.push(cart);
  }
  const muelleCarg = crearMuelleHelicoidal(0.62, 0.18, 4, 0.038, 0x5CEEFF);
  muelleCarg.rotation.z = Math.PI / 2;
  muelleCarg.position.set(0, -4.95, 0.02);
  grupoBalasCargador.add(muelleCarg);
  empunaduraGrupo.add(grupoBalasCargador);

  // =========================================================
  // 2) GATILLO Y BIELA (Se mueven dentro del canal hueco del armazón)
  // =========================================================
  const gatilloGrupo = new THREE.Group();
  gatilloGrupo.position.set(0.76, -0.44, 0.06);
  armazon.add(gatilloGrupo);

  const gatilloHoja = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.72, 0.24), matGatillo);
  gatilloHoja.position.set(-0.06, -0.36, 0);
  gatilloHoja.rotation.z = -0.22;
  gatilloGrupo.add(gatilloHoja);

  // Biela en el canal hueco (z = -0.16, sin tocar la pared trasera z=-0.45 ni las balas z=0.05)
  const bielaGatillo = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.12, 0.12), matGatillo);
  bielaGatillo.position.set(-0.62, 0.08, -0.22);
  gatilloGrupo.add(bielaGatillo);

  // =========================================================
  // 3) CORREDERA (Con ventana de expulsión REAL y orificio frontal)
  // =========================================================
  const correderaGrupo = new THREE.Group();
  raiz.add(correderaGrupo);

  // 3A) Carcasa exterior cerrada
  const carcasaCorredera = new THREE.Group();
  const corrBloqueIzq = new THREE.Mesh(new THREE.BoxGeometry(2.55, 1.16, 1.12), matCorredera);
  corrBloqueIzq.position.set(-1.42, 0.50, 0);
  carcasaCorredera.add(corrBloqueIzq);
  const corrBloqueDer = new THREE.Mesh(new THREE.BoxGeometry(2.65, 1.16, 1.12), matCorredera);
  corrBloqueDer.position.set(2.28, 0.50, 0);
  carcasaCorredera.add(corrBloqueDer);
  const corrPuente = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.42, 1.12), matCorredera);
  corrPuente.position.set(0.4, 0.13, 0);
  carcasaCorredera.add(corrPuente);
  const recamaraExt = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.66, 0.94), matRecamara);
  recamaraExt.position.set(0.4, 0.68, 0.02);
  carcasaCorredera.add(recamaraExt);

  for (let s = 0; s < 6; s++) {
    const estria = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.78, 0.06), matCorrederaOsc);
    estria.position.set(-2.35 + s * 0.16, 0.48, 0.56);
    carcasaCorredera.add(estria);
  }
  const miraTras = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.2, 0.72), matCorrederaOsc);
  miraTras.position.set(-2.45, 1.18, 0);
  carcasaCorredera.add(miraTras);
  const miraDel = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.18, 0.22), matCorrederaOsc);
  miraDel.position.set(3.38, 1.17, 0);
  carcasaCorredera.add(miraDel);

  const selectorGrupo = new THREE.Group();
  selectorGrupo.position.set(-1.92, 0.50, 0.60);
  const selectorBase = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.14, 10), matPercutor);
  selectorBase.rotation.x = Math.PI / 2;
  selectorGrupo.add(selectorBase);
  const selectorPalanca = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.14, 0.14), matPercutor);
  selectorPalanca.position.set(0.16, 0, 0.04);
  selectorGrupo.add(selectorPalanca);
  carcasaCorredera.add(selectorGrupo);

  correderaGrupo.add(carcasaCorredera);

  // 3B) Corredera Cutaway CON VENTANA DE EXPULSIÓN REAL ABIERTA Y ORIFICIO FRONTAL
  const correderaCutaway = new THREE.Group();
  // Pared trasera (z = -0.50, detrás de toda la mecánica)
  const corrFondo = new THREE.Mesh(new THREE.BoxGeometry(6.25, 1.16, 0.12), matCorredera);
  corrFondo.position.set(0.45, 0.50, -0.50);
  correderaCutaway.add(corrFondo);

  // Techo dividido en 2 tramos dejando la VENTANA DE EXPULSIÓN abierta en x ∈ [-0.15, +1.60]!
  // Al retroceder -1.45, la ventana abierta queda en x ∈ [-1.60, +0.15], 100 % libre sobre el expulsor (-0.38)!
  const corrTechoTras = new THREE.Mesh(new THREE.BoxGeometry(2.53, 0.16, 1.0), matCorredera);
  corrTechoTras.position.set(-1.415, 1.02, -0.02);
  correderaCutaway.add(corrTechoTras);

  const corrTechoDel = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.16, 1.0), matCorredera);
  corrTechoDel.position.set(2.59, 1.02, -0.02);
  correderaCutaway.add(corrTechoDel);

  // Tapa trasera
  const corrTras = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.16, 1.0), matCorredera);
  corrTras.position.set(-2.58, 0.50, -0.02);
  correderaCutaway.add(corrTras);

  // Frente superior por ENCIMA del cañón (y ∈ [0.80, 1.10], cañón llega a y=0.73 -> CERO colisión al retroceder!)
  const corrFrenteSup = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.30, 1.0), matCorredera);
  corrFrenteSup.position.set(3.47, 0.95, -0.02);
  correderaCutaway.add(corrFrenteSup);

  // Tope frontal inferior que empuja el muelle (x=3.47, y=[-0.28..-0.16], holgura clara bajo varillaGuia y=-0.075)
  const corrFrenteInf = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.12, 0.72), matCorredera);
  corrFrenteInf.position.set(3.47, -0.22, 0.04);
  correderaCutaway.add(corrFrenteInf);

  correderaGrupo.add(correderaCutaway);

  // =========================================================
  // 4) MECÁNICA INTERNA (Con holguras exactas)
  // =========================================================
  const interna = new THREE.Group();
  raiz.add(interna);

  // Recámara dorada abierta por arriba y por +Z (sin techo que estorbe la expulsión)
  const recamaraFondo = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.74, 0.14), matRecamara);
  recamaraFondo.position.set(0.50, 0.48, -0.28);
  interna.add(recamaraFondo);
  const recamaraPiso = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.09, 0.62), matRecamara);
  recamaraPiso.position.set(0.50, 0.18, 0.02);
  interna.add(recamaraPiso);
  // Rampa de alimentación inclinada detrás de la recámara
  const rampaAlim = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.08, 0.52), matRecamara);
  rampaAlim.position.set(-0.14, 0.08, 0.02);
  rampaAlim.rotation.z = 0.45;
  interna.add(rampaAlim);

  // Cañón cortado longitudinalmente (x ∈ [0.98, 3.45], y ∈ [0.22, 0.74])
  const canonFondo = new THREE.Mesh(new THREE.BoxGeometry(2.47, 0.52, 0.14), matMetalInt);
  canonFondo.position.set(2.215, 0.48, -0.22);
  interna.add(canonFondo);
  const canonTecho = new THREE.Mesh(new THREE.BoxGeometry(2.47, 0.08, 0.44), matLaton);
  canonTecho.position.set(2.215, 0.70, 0.0);
  interna.add(canonTecho);
  const canonPiso = new THREE.Mesh(new THREE.BoxGeometry(2.47, 0.08, 0.44), matLaton);
  canonPiso.position.set(2.215, 0.26, 0.0);
  interna.add(canonPiso);

  // Vaina cutaway en recámara (MEDIO CILINDRO abierto hacia +Z: la pólvora vive DENTRO sin clipping!)
  const vainaCutaway = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.16, 0.64, 10, 1, false, Math.PI, Math.PI),
    matLaton
  );
  vainaCutaway.rotation.z = -Math.PI / 2;
  vainaCutaway.position.set(0.20, 0.48, 0.08);
  interna.add(vainaCutaway);

  // Pólvora granulada encajada dentro del hueco de vainaCutaway (sin Z-fighting ni solape)
  const polvoraMesh = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.24, 0.12), matPolvora);
  polvoraMesh.position.set(0.20, 0.48, 0.06);
  interna.add(polvoraMesh);

  // Gas ardiente expandiéndose desde la pólvora hacia el cañón
  const gasGrupo = new THREE.Group();
  gasGrupo.position.set(0.28, 0.48, 0.08);
  const gasNucleo = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.24, 0.20), matFogonazoA);
  gasGrupo.add(gasNucleo);
  const gasHalo = new THREE.Mesh(new THREE.BoxGeometry(0.60, 0.30, 0.14), matFogonazoB);
  gasGrupo.add(gasHalo);
  gasGrupo.visible = false;
  interna.add(gasGrupo);

  // Percutor rojo + resorte trasero (dentro de la corredera, aguja besa el fulminante sin atravesarlo)
  const percutorGrupo = new THREE.Group();
  percutorGrupo.position.set(-1.24, 0.48, 0.08);
  const percCuerpo = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.18, 0.22), matPercutor);
  percutorGrupo.add(percCuerpo);
  const percAguja = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.07, 0.10), matPercutor);
  percAguja.position.set(0.71, 0, 0); // punta en reposo = -1.24 + 0.91 = -0.33
  percutorGrupo.add(percAguja);
  correderaGrupo.add(percutorGrupo);

  const muellePercutor = crearMuelleHelicoidal(0.72, 0.11, 6, 0.028, 0x5CEEFF);
  muellePercutor.position.set(-2.44, 0.48, 0.08);
  correderaGrupo.add(muellePercutor);

  // Varilla guía fija + muelle recuperador cian (y = -0.02, entre cañón y=0.22 y rielDelantero y=-0.24)
  const varillaGuia = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 2.55, 8), matMetalInt);
  varillaGuia.rotation.z = Math.PI / 2;
  varillaGuia.position.set(2.05, -0.02, 0.06);
  interna.add(varillaGuia);

  const muelleRecuperador = crearMuelleHelicoidal(2.45, 0.125, 13, 0.032, 0x5CEEFF);
  muelleRecuperador.position.set(0.80, -0.02, 0.06);
  interna.add(muelleRecuperador);

  // Expulsor fijo en el armazón (detrás de la recámara, z = -0.08 para empujar el borde trasero sin bloquear el paso)
  const expulsor = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.30, 0.12), matMetalInt);
  expulsor.position.set(-0.42, 0.34, -0.08);
  interna.add(expulsor);

  // Bala activa (ojival 3D, nace en x = 0.54 justo delante de la vaina [x=-0.12..+0.52])
  const balaActiva = new THREE.Mesh(obtenerGeoPuntaOjival(), matCobre);
  balaActiva.position.set(0.54, 0.48, 0.08);
  interna.add(balaActiva);

  // Vaina intacta expulsada (sale desde x = -0.38 por la ventana abierta x ∈ [-1.60, +0.15]!)
  const vainaExpulsada = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.155, 0.64, 10), matLaton);
  vainaExpulsada.rotation.z = -Math.PI / 2;
  vainaExpulsada.visible = false;
  interna.add(vainaExpulsada);

  // Cartucho de alimentación (Paso 4: sube por el pozo abierto y luego entra horizontal a la recámara)
  const cartuchoAlimentacion = crearCartucho9mm(matLaton, matCobre);
  cartuchoAlimentacion.visible = false;
  interna.add(cartuchoAlimentacion);

  // Casquillos en vuelo libre para Velocidad Real (nacen sobre la ventana en y = 1.25, CERO clipping)
  const casquilloVuelo1 = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.155, 0.62, 10), matLaton);
  casquilloVuelo1.visible = false;
  raiz.add(casquilloVuelo1);

  const casquilloVuelo2 = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.155, 0.62, 10), matLaton);
  casquilloVuelo2.visible = false;
  raiz.add(casquilloVuelo2);

  // Fogonazo pixelado 3D en boca de cañón
  const fogonazoGrupo = new THREE.Group();
  fogonazoGrupo.position.set(3.92, 0.48, 0.04);
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2;
    const rayo = new THREE.Mesh(
      new THREE.BoxGeometry(i % 2 === 0 ? 1.15 : 0.78, 0.18, 0.08),
      i % 2 === 0 ? matFogonazoB : matFogonazoA
    );
    rayo.rotation.z = ang;
    rayo.position.set(Math.cos(ang) * 0.42, Math.sin(ang) * 0.42, 0);
    fogonazoGrupo.add(rayo);
  }
  const fogCentro = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.52, 0.22), matFogonazoA);
  fogonazoGrupo.add(fogCentro);
  fogonazoGrupo.visible = false;
  raiz.add(fogonazoGrupo);

  // =========================================================
  // ACTUALIZADOR PARAMÉTRICO FÍSICAMENTE COHERENTE
  // =========================================================
  function aplicarEstado(e) {
    const {
      cutaway = false,
      gatillo = 0,
      percutor = 0,
      ignicion = 0,
      progresoBala = 0,
      retroceso = 0,
      expulsionVaina = 0,
      alimentacion = 0,
      fogonazo = 0,
      selectorAuto = true,
      balasConsumidas = 0,
      casquilloReal = null,
      casquilloReal2 = null,
    } = e;

    carcasaCorredera.visible = !cutaway;
    carcasaEmpunadura.visible = !cutaway;
    rielCerrado.visible = !cutaway;

    correderaCutaway.visible = cutaway;
    cargadorCutaway.visible = cutaway;
    rielCutaway.visible = cutaway;
    grupoBalasCargador.visible = cutaway;
    interna.visible = cutaway;

    selectorGrupo.rotation.z = selectorAuto ? -0.48 : 0.48;
    gatilloGrupo.rotation.z = gatillo * 0.38;

    // Retroceso de corredera: 0 .. -1.45
    const corrX = -retroceso * 1.45;
    correderaGrupo.position.x = corrX;

    // Muelle recuperador se comprime exactamente hacia atrás acompañando corrFrenteInf (x = 3.47 + corrX)
    const largoMuelle = Math.max(1.0, 2.45 + corrX);
    muelleRecuperador.scale.x = largoMuelle / 2.45;
    muelleRecuperador.position.x = 0.80;

    // Percutor avanza +0.18 hasta x = -0.15 (toca fulminante en -0.13 sin penetrarlo)
    percutorGrupo.position.x = -1.24 + percutor * 0.18;
    muellePercutor.scale.x = 1.0 + percutor * 0.24;

    // Vaina en recámara vs expulsada
    const enRecamara = cutaway && expulsionVaina <= 0.001 && alimentacion <= 0.001;
    vainaCutaway.visible = enRecamara;
    // Al iniciar retroceso (antes de expulsar), la vaina retrocede arrastrada por la corredera hasta x = -0.35
    const vainaX = Math.max(-0.35, 0.20 + corrX * 0.42);
    vainaCutaway.position.set(vainaX, 0.48, 0.08);

    polvoraMesh.visible = enRecamara && ignicion < 0.65 && retroceso < 0.08;
    polvoraMesh.position.set(vainaX, 0.48, 0.06);

    gasGrupo.visible = cutaway && ignicion > 0.02 && progresoBala < 1.15;
    if (gasGrupo.visible) {
      const largoGas = 0.35 + progresoBala * 2.2;
      gasGrupo.scale.set(largoGas, 0.75 + ignicion * 0.35, 1);
      gasGrupo.position.x = 0.28 + largoGas * 0.22;
    }

    balaActiva.visible = cutaway && progresoBala < 1.35 && alimentacion <= 0.001;
    balaActiva.position.set(0.54 + progresoBala * 3.15, 0.48, 0.08);

    // Expulsión limpia por la VENTANA ABIERTA (x ∈ [-1.60, +0.15])!
    vainaExpulsada.visible = cutaway && expulsionVaina > 0.001 && expulsionVaina < 1.0;
    if (vainaExpulsada.visible) {
      const u = expulsionVaina;
      // Despega rápidamente en Y para librar el techo (y=1.10) antes de que la corredera vuelva adelante
      const uArriba = Math.pow(u, 0.65);
      vainaExpulsada.position.set(
        -0.36 - u * 0.70,
        0.54 + uArriba * 2.85,
        0.10 + u * 0.35
      );
      vainaExpulsada.rotation.set(u * 2.0, u * 1.4, -Math.PI / 2 + u * 4.5);
    }

    // Alimentación física real en 2 tramos (Paso 4)
    const enAlimentacion = cutaway && alimentacion > 0.001 && alimentacion < 0.99;
    cartuchoAlimentacion.visible = enAlimentacion;
    if (enAlimentacion) {
      if (alimentacion < 0.42) {
        // Tramo 1: sube verticalmente por el pozo abierto (x = -0.82, corredera todavía atrás)
        const u1 = alimentacion / 0.42;
        cartuchoAlimentacion.position.set(-0.82, -0.18 + u1 * 0.66, 0.08);
        cartuchoAlimentacion.rotation.set(0, 0, (1 - u1) * 0.14);
      } else {
        // Tramo 2: corredera vuelve adelante y empuja el cartucho horizontalmente a la recámara
        const u2 = (alimentacion - 0.42) / 0.58;
        cartuchoAlimentacion.position.set(-0.82 + u2 * 1.18, 0.48, 0.08);
        cartuchoAlimentacion.rotation.set(0, 0, 0);
      }
    }

    // Columna de balas en el cargador (oculta la bala 0 mientras está siendo alimentada)
    const shift = balasConsumidas % 1;
    for (let i = 0; i < balasCargador.length; i++) {
      const idxReal = i + Math.floor(balasConsumidas);
      const ocultaPorAlim = i === 0 && enAlimentacion;
      balasCargador[i].visible = idxReal < 33 && !ocultaPorAlim;
      balasCargador[i].position.set(0.02, -0.38 - i * 0.34 + shift * 0.34, 0.05);
      balasCargador[i].rotation.z = 0.28;
    }

    fogonazoGrupo.visible = fogonazo > 0.05;
    if (fogonazoGrupo.visible) {
      const s = 0.65 + fogonazo * 0.72;
      fogonazoGrupo.scale.set(s, s, s);
      fogonazoGrupo.rotation.z = fogonazo * 1.4;
    }

    if (casquilloReal) {
      casquilloVuelo1.visible = true;
      casquilloVuelo1.position.set(casquilloReal.x, casquilloReal.y, casquilloReal.z);
      casquilloVuelo1.rotation.set(casquilloReal.rx || 0, 0.3, casquilloReal.rz || 0);
    } else {
      casquilloVuelo1.visible = false;
    }
    if (casquilloReal2) {
      casquilloVuelo2.visible = true;
      casquilloVuelo2.position.set(casquilloReal2.x, casquilloReal2.y, casquilloReal2.z);
      casquilloVuelo2.rotation.set(casquilloReal2.rx || 0, -0.4, casquilloReal2.rz || 0);
    } else {
      casquilloVuelo2.visible = false;
    }
  }

  /** Pares críticos para la auditoría geométrica de cero interpenetraciones. */
  function auditarFisica() {
    const pares = [
      { nombre: 'corrFrenteSup_vs_canonTecho', a: corrFrenteSup, b: canonTecho },
      { nombre: 'corrFrenteInf_vs_varillaGuia', a: corrFrenteInf, b: varillaGuia },
      { nombre: 'vainaExpulsada_vs_corrTechoTras', a: vainaExpulsada, b: corrTechoTras },
      { nombre: 'vainaExpulsada_vs_corrTechoDel', a: vainaExpulsada, b: corrTechoDel },
      { nombre: 'vainaExpulsada_vs_recamaraPiso', a: vainaExpulsada, b: recamaraPiso },
      { nombre: 'cartuchoAlim_vs_recamaraPiso', a: cartuchoAlimentacion, b: recamaraPiso },
      { nombre: 'cartuchoAlim_vs_rielDelantero', a: cartuchoAlimentacion, b: rielDelantero },
      { nombre: 'cartuchoAlim_vs_rielTrasero', a: cartuchoAlimentacion, b: rielTrasero },
      { nombre: 'percutor_vs_vainaCutaway', a: percutorGrupo, b: vainaCutaway },
      { nombre: 'balaActiva_vs_canonTecho', a: balaActiva, b: canonTecho },
      { nombre: 'balaActiva_vs_canonPiso', a: balaActiva, b: canonPiso },
      { nombre: 'casquilloReal1_vs_carcasaCorredera', a: casquilloVuelo1, b: carcasaCorredera },
      { nombre: 'casquilloReal2_vs_carcasaCorredera', a: casquilloVuelo2, b: carcasaCorredera },
    ];
    return auditarColisionesPares(pares, 0.03, raiz);
  }

  function obtenerAnclas() {
    raiz.updateMatrixWorld(true);
    const mundo = (obj, dx = 0, dy = 0, dz = 0) => obj.localToWorld(new THREE.Vector3(dx, dy, dz));
    return {
      gatillo: mundo(gatilloHoja, 0, -0.1, 0.1),
      percutor: mundo(percutorGrupo, 0, 0, 0.1),
      fulminante: mundo(polvoraMesh, -0.22, 0, 0.1),
      polvora: mundo(polvoraMesh, 0, 0, 0.1),
      bala: mundo(balaActiva, 0.15, 0, 0.1),
      canon: mundo(canonFondo, 0.3, 0, 0.2),
      corredera: mundo(correderaGrupo, -1.2, 0.9, 0.2),
      expulsor: mundo(expulsor, 0, 0.1, 0.1),
      vaina: mundo(vainaExpulsada.visible ? vainaExpulsada : vainaCutaway, 0, 0, 0.1),
      muelle: mundo(muelleRecuperador, 1.0, 0, 0.1),
      cargador: mundo(empunaduraGrupo, 0, -2.5, 0.4),
      siguienteBala: mundo(cartuchoAlimentacion.visible ? cartuchoAlimentacion : balasCargador[0], 0.1, 0, 0.1),
      selectorArriba: mundo(selectorGrupo, 0, 0.22, 0.1),
      selectorAbajo: mundo(selectorGrupo, 0, -0.22, 0.1),
    };
  }

  return { raiz, aplicarEstado, obtenerAnclas, auditarFisica };
}
