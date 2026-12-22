import * as THREE from 'three';
import {
  crearTexturaAcera,
  crearTexturaPiedraBanco,
  crearTexturaMetalCepillado,
  crearTexturaPantallaCelular,
  crearTexturaCartel,
} from './texturasPBR.js';

export function crearEntornoBanco() {
  const grupo = new THREE.Group();
  grupo.name = 'entorno_banco_urbano';

  const texAcera = crearTexturaAcera(8, 8);
  const texPiedra = crearTexturaPiedraBanco(3, 2);
  const texMetal = crearTexturaMetalCepillado('#8c98a8');
  const texAceroOscuro = crearTexturaMetalCepillado('#303846');

  const matAcera = new THREE.MeshStandardMaterial({
    map: texAcera.map,
    bumpMap: texAcera.bumpMap,
    bumpScale: 0.018,
    roughness: 0.85,
  });
  const matPiedra = new THREE.MeshStandardMaterial({
    map: texPiedra.map,
    bumpMap: texPiedra.bumpMap,
    bumpScale: 0.016,
    roughness: 0.78,
  });
  const matMetal = new THREE.MeshStandardMaterial({
    map: texMetal.map,
    bumpMap: texMetal.bumpMap,
    bumpScale: 0.008,
    metalness: 0.78,
    roughness: 0.28,
  });
  const matAceroOscuro = new THREE.MeshStandardMaterial({
    map: texAceroOscuro.map,
    bumpMap: texAceroOscuro.bumpMap,
    bumpScale: 0.008,
    metalness: 0.68,
    roughness: 0.34,
  });
  const matVidrio = new THREE.MeshPhysicalMaterial({
    color: '#6ca0cc',
    roughness: 0.08,
    metalness: 0.15,
    clearcoat: 1.0,
    transmission: 0.28,
    transparent: true,
    opacity: 0.85,
  });

  // Suelo acera en y = 0
  const acera = new THREE.Mesh(new THREE.PlaneGeometry(18, 16), matAcera);
  acera.rotation.x = -Math.PI / 2;
  acera.receiveShadow = true;
  grupo.add(acera);

  // Escalón y fachada bancaria al fondo (z = -2.0)
  const escalon = new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.14, 1.4), matPiedra);
  escalon.position.set(0, 0.07, -2.05);
  escalon.receiveShadow = true;
  grupo.add(escalon);

  const fachada = new THREE.Mesh(new THREE.BoxGeometry(9.2, 4.4, 0.6), matPiedra);
  fachada.position.set(0, 2.2, -2.65);
  fachada.receiveShadow = true;
  grupo.add(fachada);

  // Ventanal de cristal con marcos metálicos
  const ventanal = new THREE.Mesh(new THREE.BoxGeometry(5.8, 2.6, 0.08), matVidrio);
  ventanal.position.set(0, 1.55, -2.33);
  grupo.add(ventanal);

  for (const xCol of [-3.3, -1.65, 1.65, 3.3]) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.32, 3.6, 0.36), matPiedra);
    col.position.set(xCol, 1.85, -2.28);
    col.castShadow = true;
    col.receiveShadow = true;
    grupo.add(col);
  }

  // Friso superior con letrero «BANCO»
  const friso = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.56, 0.38), matAceroOscuro);
  friso.position.set(0, 3.35, -2.22);
  friso.castShadow = true;
  grupo.add(friso);

  const cartelBanco = new THREE.Mesh(
    new THREE.PlaneGeometry(2.5, 0.44),
    new THREE.MeshStandardMaterial({ map: crearTexturaCartel('BANCO CENTRAL', '#102442', '#e8f0fa', 512, 110), roughness: 0.35 })
  );
  cartelBanco.position.set(0, 3.35, -2.02);
  grupo.add(cartelBanco);

  // Macetero urbano con arbusto multicapa (a la izquierda)
  const maceta = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.48, 0.62), matAceroOscuro);
  maceta.position.set(-2.25, 0.24, -1.35);
  maceta.castShadow = true;
  maceta.receiveShadow = true;
  grupo.add(maceta);

  const matHoja = new THREE.MeshStandardMaterial({ color: '#3b7a46', roughness: 0.85 });
  for (const [dx, dy, dz, r] of [[0, 0.68, 0, 0.26], [-0.15, 0.62, 0.1, 0.19], [0.16, 0.64, -0.08, 0.2], [0.02, 0.84, 0.04, 0.18]]) {
    const copa = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), matHoja);
    copa.position.set(-2.25 + dx, dy, -1.35 + dz);
    copa.castShadow = true;
    grupo.add(copa);
  }

  // --- SMARTPHONE 3D BISELADO CON ANCLAS ---
  const telefono = new THREE.Group();
  telefono.name = 'smartphone_3d';
  const formaTel = new THREE.Shape();
  const tw = 0.085, th = 0.168, tr = 0.014;
  formaTel.moveTo(-tw / 2 + tr, -th / 2);
  formaTel.lineTo(tw / 2 - tr, -th / 2);
  formaTel.quadraticCurveTo(tw / 2, -th / 2, tw / 2, -th / 2 + tr);
  formaTel.lineTo(tw / 2, th / 2 - tr);
  formaTel.quadraticCurveTo(tw / 2, th / 2, tw / 2 - tr, th / 2);
  formaTel.lineTo(-tw / 2 + tr, th / 2);
  formaTel.quadraticCurveTo(-tw / 2, th / 2, -tw / 2, th / 2 - tr);
  formaTel.lineTo(-tw / 2, -th / 2 + tr);
  formaTel.quadraticCurveTo(-tw / 2, -th / 2, -tw / 2 + tr, -th / 2);

  const geoTel = new THREE.ExtrudeGeometry(formaTel, {
    depth: 0.011,
    bevelEnabled: true,
    bevelThickness: 0.0025,
    bevelSize: 0.002,
    bevelSegments: 2,
  });
  geoTel.translate(0, 0, -0.0055);
  const cuerpoTel = new THREE.Mesh(geoTel, matAceroOscuro);
  cuerpoTel.castShadow = true;
  telefono.add(cuerpoTel);

  const texPantBroma = crearTexturaPantallaCelular('broma');
  const texPantBloqueado = crearTexturaPantallaCelular('bloqueado');
  const texPantLimpio = crearTexturaPantallaCelular('limpio');
  const matPantalla = new THREE.MeshStandardMaterial({
    map: texPantBroma,
    emissive: new THREE.Color('#ffffff'),
    emissiveMap: texPantBroma,
    emissiveIntensity: 0.55,
    roughness: 0.12,
  });
  const pantallaTel = new THREE.Mesh(new THREE.PlaneGeometry(tw - 0.01, th - 0.014), matPantalla);
  pantallaTel.position.set(0, 0, 0.0085);
  telefono.add(pantallaTel);

  const anclaAgarreIzq = new THREE.Object3D();
  anclaAgarreIzq.position.set(-tw * 0.48, -0.015, 0.0);
  telefono.add(anclaAgarreIzq);

  const anclaToque = new THREE.Object3D();
  anclaToque.position.set(0.012, -0.032, 0.025);
  telefono.add(anclaToque);

  grupo.add(telefono);

  // --- MÓDULO BANCARIO 3D (CUENTA + ESCÁNER + CANDADO + HIELO + DOCUMENTOS) ---
  const moduloCuenta = new THREE.Group();
  moduloCuenta.position.set(0.76, 0, -0.18);
  grupo.add(moduloCuenta);

  // Pedestal moderno del banco (esbelto para encuadre vertical 9:16)
  const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.26, 0.78, 28), matAceroOscuro);
  pedestal.position.set(0, 0.39, 0);
  pedestal.castShadow = true;
  pedestal.receiveShadow = true;
  moduloCuenta.add(pedestal);

  const aroPedestal = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.015, 12, 32), matMetal);
  aroPedestal.rotation.x = Math.PI / 2;
  aroPedestal.position.set(0, 0.78, 0);
  moduloCuenta.add(aroPedestal);

  // Tarjeta / Cuenta 3D biselada flotando sobre el pedestal
  const cuentaGrupo = new THREE.Group();
  cuentaGrupo.position.set(0, 1.18, 0);
  moduloCuenta.add(cuentaGrupo);

  const formaTarjeta = new THREE.Shape();
  const cw = 0.56, ch = 0.35, cr = 0.03;
  formaTarjeta.moveTo(-cw / 2 + cr, -ch / 2);
  formaTarjeta.lineTo(cw / 2 - cr, -ch / 2);
  formaTarjeta.quadraticCurveTo(cw / 2, -ch / 2, cw / 2, -ch / 2 + cr);
  formaTarjeta.lineTo(cw / 2, ch / 2 - cr);
  formaTarjeta.quadraticCurveTo(cw / 2, ch / 2, cw / 2 - cr, ch / 2);
  formaTarjeta.lineTo(-cw / 2 + cr, ch / 2);
  formaTarjeta.quadraticCurveTo(-cw / 2, ch / 2, -cw / 2, ch / 2 - cr);
  formaTarjeta.lineTo(-cw / 2, -ch / 2 + cr);
  formaTarjeta.quadraticCurveTo(-cw / 2, -ch / 2, -cw / 2 + cr, -ch / 2);

  const geoTarjeta = new THREE.ExtrudeGeometry(formaTarjeta, {
    depth: 0.032,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.008,
    bevelSegments: 3,
  });
  geoTarjeta.translate(0, 0, -0.016);
  const matTarjeta = new THREE.MeshPhysicalMaterial({
    color: '#1b57a6',
    roughness: 0.22,
    metalness: 0.38,
    clearcoat: 0.9,
    clearcoatRoughness: 0.12,
  });
  const tarjeta = new THREE.Mesh(geoTarjeta, matTarjeta);
  tarjeta.castShadow = true;
  cuentaGrupo.add(tarjeta);

  // Chip dorado en la tarjeta
  const chip = new THREE.Mesh(
    new THREE.BoxGeometry(0.085, 0.064, 0.012),
    new THREE.MeshStandardMaterial({ color: '#e5c158', metalness: 0.88, roughness: 0.22 })
  );
  chip.position.set(-0.16, 0.02, 0.022);
  cuentaGrupo.add(chip);

  // Bloque de hielo translúcido (congelamiento)
  const matHielo = new THREE.MeshPhysicalMaterial({
    color: '#a8e2ff',
    roughness: 0.12,
    metalness: 0.05,
    transmission: 0.62,
    transparent: true,
    opacity: 0.0,
    clearcoat: 1.0,
  });
  const bloqueHielo = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.48, 0.22), matHielo);
  cuentaGrupo.add(bloqueHielo);

  // Escáner láser rojo
  const matLaser = new THREE.MeshBasicMaterial({ color: '#ff2438', transparent: true, opacity: 0.0 });
  const laser = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.022, 0.28), matLaser);
  laser.position.set(0, 1.18, 0);
  moduloCuenta.add(laser);

  // Candado metálico 3D
  const candado = new THREE.Group();
  candado.position.set(0, 1.95, 0.12);
  candado.visible = false;
  moduloCuenta.add(candado);

  const matCandadoCuerpo = new THREE.MeshPhysicalMaterial({
    color: '#d92638',
    roughness: 0.25,
    metalness: 0.42,
    clearcoat: 0.85,
  });
  const cuerpoCandado = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.21, 0.095), matCandadoCuerpo);
  cuerpoCandado.castShadow = true;
  candado.add(cuerpoCandado);

  const arcoCandado = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.021, 12, 24, Math.PI), matMetal);
  arcoCandado.position.set(0, 0.1, 0);
  arcoCandado.castShadow = true;
  candado.add(arcoCandado);

  // Etiquetas de palabras de riesgo en arco compacto (Beat 02)
  const posEtiquetas = [
    [-0.17, 1.56, 0.14],
    [0.0, 1.72, 0.16],
    [0.17, 1.56, 0.14],
  ];
  const etiquetasRiesgo = ['DROGAS', 'ARMAS', 'LAVADO'].map((txt, idx) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(0.29, 0.095),
      new THREE.MeshBasicMaterial({ map: crearTexturaCartel(txt, '#dc2626', '#ffffff', 320, 100), transparent: true })
    );
    m.position.set(...posEtiquetas[idx]);
    m.visible = false;
    moduloCuenta.add(m);
    return m;
  });

  // Pilas de facturas / expedientes 3D (Beat 03)
  const expedientes = [];
  const matPapel = new THREE.MeshStandardMaterial({ color: '#f7f4ec', roughness: 0.85 });
  const matCarpeta = new THREE.MeshStandardMaterial({ color: '#d4a359', roughness: 0.72 });
  for (let i = 0; i < 4; i++) {
    const exp = new THREE.Group();
    const carpeta = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.045, 0.34), matCarpeta);
    carpeta.castShadow = true;
    const hojas = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.036, 0.31), matPapel);
    hojas.position.set(0.008, 0.004, 0);
    exp.add(carpeta, hojas);
    exp.position.set(0.04 * (i % 2 ? 1 : -1), 0.805 + i * 0.048, 0.02 * (i - 1.5));
    exp.rotation.y = (i - 1.5) * 0.18;
    exp.visible = false;
    moduloCuenta.add(exp);
    expedientes.push(exp);
  }

  function fijarPantalla(modo) {
    const tex = modo === 'bloqueado' ? texPantBloqueado : modo === 'limpio' ? texPantLimpio : texPantBroma;
    if (matPantalla.map !== tex) {
      matPantalla.map = tex;
      matPantalla.emissiveMap = tex;
      matPantalla.needsUpdate = true;
    }
  }

  function obtenerAnclasTelefonoMundo() {
    telefono.updateMatrixWorld(true);
    const agarreIzq = new THREE.Vector3();
    const toque = new THREE.Vector3();
    anclaAgarreIzq.getWorldPosition(agarreIzq);
    anclaToque.getWorldPosition(toque);
    return { agarreIzq, toque };
  }

  return {
    grupo,
    telefono,
    moduloCuenta,
    cuentaGrupo,
    matTarjeta,
    bloqueHielo,
    matHielo,
    laser,
    matLaser,
    candado,
    arcoCandado,
    matCandadoCuerpo,
    etiquetasRiesgo,
    expedientes,
    fijarPantalla,
    obtenerAnclasTelefonoMundo,
  };
}
