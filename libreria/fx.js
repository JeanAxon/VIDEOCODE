import * as THREE from 'three';
import { crearAleatorio, crearMaterialToon } from '../motor/materiales.js';
import { easing, mezclar, progresoTramo } from '../motor/escenaBase.js';

/**
 * Crea un estallido radial de polvo cel-shaded (5–7 nubes/esferas claras con contorno negro)
 * brotando desde el perímetro inferior del objeto (y ≈ 0.05) a ras de césped,
 * sin tapar la cara frontal ni el sello del objeto.
 * 100% determinista en función de `tGlobal` y semilla fija.
 *
 * @param {THREE.Vector3|{x:number,y:number,z:number}} posicion Centro base del impacto.
 * @param {number} tInicio Tiempo global (segundos) en que ocurre el impacto.
 * @param {object} [opciones={}]
 * @returns {{ grupo: THREE.Group, actualizar: (tGlobal: number) => void }}
 */
export function crearPolvoImpacto(posicion, tInicio, opciones = {}) {
  const {
    cantidad = 7,
    duracion = 0.56,
    radioDispersion = 0.95,
    alturaMaxima = 0.14,
    radioEsfera = 0.16,
    perimetro = null, // { ancho, profundidad } opcional para brotar desde el borde inferior de una viga
    color = 0xf4f6ee,
    semilla = 707,
  } = opciones;

  const azar = crearAleatorio(semilla);
  const grupo = new THREE.Group();
  grupo.name = 'fx_polvo_impacto';
  grupo.position.set(posicion.x ?? 0, posicion.y ?? 0.05, posicion.z ?? 0);

  const geoEsfera = new THREE.IcosahedronGeometry(radioEsfera, 2);
  const matPolvo = crearMaterialToon(color);

  const mitadAncho = perimetro ? (perimetro.ancho ?? 0) * 0.5 : 0;
  const mitadProf = perimetro ? (perimetro.profundidad ?? 0) * 0.5 : 0;

  const particulas = [];
  for (let i = 0; i < cantidad; i++) {
    const anguloBase = (i / cantidad) * Math.PI * 2 + 0.35;
    const angulo = anguloBase + (azar() - 0.5) * 0.32;
    const dirX = Math.cos(angulo);
    const dirZ = Math.sin(angulo);

    // Origen en el perímetro exterior inferior (ligeramente fuera de la huella del sólido)
    let x0 = 0;
    let z0 = 0;
    if (perimetro) {
      x0 = dirX * (mitadAncho + radioEsfera * 0.65);
      z0 = dirZ * (mitadProf + radioEsfera * 0.95);
    } else {
      x0 = dirX * (radioEsfera * 0.8);
      z0 = dirZ * (radioEsfera * 0.8);
    }

    const distancia = radioDispersion * (0.65 + azar() * 0.45);
    const altura = alturaMaxima * (0.45 + azar() * 0.65);
    const escalaMax = 0.72 + azar() * 0.42;
    const retraso = azar() * 0.035;

    const malla = new THREE.Mesh(geoEsfera, matPolvo);
    malla.castShadow = false;
    malla.receiveShadow = false;
    grupo.add(malla);

    particulas.push({
      malla,
      x0,
      z0,
      dx: dirX * distancia,
      dz: dirZ * distancia,
      altura,
      escalaMax,
      retraso,
    });
  }

  function actualizar(tGlobal) {
    const dt = tGlobal - tInicio;
    if (dt < 0 || dt > duracion) {
      grupo.visible = false;
      return;
    }

    grupo.visible = true;
    for (const p of particulas) {
      const tP = Math.max(0, Math.min(1, (dt - p.retraso) / (duracion - p.retraso)));
      if (tP <= 0 || tP >= 1) {
        p.malla.visible = false;
        continue;
      }

      p.malla.visible = true;
      const avanceRadial = easing.easeOutCubic(tP);
      const arcoVertical = Math.sin(tP * Math.PI);

      const escala =
        tP < 0.2
          ? p.escalaMax * easing.easeOutBack(tP / 0.2)
          : p.escalaMax * (1 - easing.easeOutCubic((tP - 0.2) / 0.8));

      const s = Math.max(0.001, escala);
      // A ras de césped (y ≈ 0.05 + micro arco) y ligeramente achatado en Y para efecto nube baja
      p.malla.position.set(
        p.x0 + p.dx * avanceRadial,
        0.04 + p.altura * arcoVertical + radioEsfera * 0.3 * s,
        p.z0 + p.dz * avanceRadial
      );
      p.malla.scale.set(s * 1.12, s * 0.78, s * 1.12);
    }
  }

  grupo.visible = false;
  return { grupo, actualizar };
}

/**
 * Crea una lluvia determinista de N objetos instanciados (InstancedMesh)
 * con gravedad analítica, rotación, rebotes y soporte de obstáculos sólidos.
 * Al finalizar el rebote, cada objeto queda acostado naturalmente sobre el suelo
 * (rotación ~90° en X/Z con ángulo Y aleatorio por semilla).
 *
 * @param {THREE.BufferGeometry} geometria Geometría base del objeto.
 * @param {THREE.Material} material Material toon del objeto.
 * @param {object} [opciones={}]
 * @returns {{ malla: THREE.InstancedMesh, actualizar: (tGlobal: number) => void }}
 */
export function crearLluviaObjetos(geometria, material, opciones = {}) {
  const {
    cantidad = 60,
    tInicio = 0,
    ventanaAparicion = 1.6,
    alturaMin = 2.2,
    alturaMax = 3.4,
    radioX = 3.0,
    radioZ = 3.0,
    zonaExclusion = null, // { minX, maxX, minZ, maxZ } opcional
    obstaculos = [],      // [{ minX, maxX, minZ, maxZ, altura }] para rebotar/descansar encima sin atravesar
    gravedad = 19.5,
    restitucion = 0.36,
    alturaSuelo = 0.11,   // radio del objeto acostado sobre la superficie
    escalaBase = 1.0,
    semilla = 909,
  } = opciones;

  const azar = crearAleatorio(semilla);
  const malla = new THREE.InstancedMesh(geometria, material, cantidad);
  malla.name = 'fx_lluvia_objetos';
  malla.castShadow = true;
  malla.receiveShadow = true;

  function consultarObstaculo(px, pz, margen = 0.12) {
    let alturaMaxObstaculo = 0;
    let obsEncontrado = null;
    for (const obs of obstaculos) {
      if (
        px >= obs.minX - margen &&
        px <= obs.maxX + margen &&
        pz >= obs.minZ - margen &&
        pz <= obs.maxZ + margen
      ) {
        if ((obs.altura ?? 0) > alturaMaxObstaculo) {
          alturaMaxObstaculo = obs.altura ?? 0;
          obsEncontrado = obs;
        }
      }
    }
    return obsEncontrado;
  }

  const instancias = [];
  for (let i = 0; i < cantidad; i++) {
    let x = 0;
    let z = 0;
    for (let intento = 0; intento < 12; intento++) {
      x = (azar() * 2 - 1) * radioX;
      z = (azar() * 2 - 1) * radioZ;
      if (
        !zonaExclusion ||
        x < zonaExclusion.minX ||
        x > zonaExclusion.maxX ||
        z < zonaExclusion.minZ ||
        z > zonaExclusion.maxZ
      ) {
        break;
      }
    }

    const retraso = azar() * ventanaAparicion;
    const escala = escalaBase * (0.85 + azar() * 0.28);
    const radioDescanso = alturaSuelo * escala;

    // Verificar si cae sobre un obstáculo sólido (ej. cara superior de una viga)
    const obsImpacto = consultarObstaculo(x, z, 0.14);
    let ySuperficie = radioDescanso;
    let dxRebote = 0;
    let dzRebote = 0;

    const dirRebote = azar() * Math.PI * 2;
    const empuje = 0.14 + azar() * 0.22;

    if (obsImpacto) {
      // Si cae cerca del centro de la cara superior, rebota y descansa encima;
      // si cae rozando el borde, se desvía hacia afuera para no quedar flotando ni atravesar el sólido.
      const margenInterior = 0.16;
      const dentroSeguro =
        x >= obsImpacto.minX + margenInterior &&
        x <= obsImpacto.maxX - margenInterior &&
        z >= obsImpacto.minZ + margenInterior &&
        z <= obsImpacto.maxZ - margenInterior;

      if (dentroSeguro) {
        ySuperficie = obsImpacto.altura + radioDescanso;
        // Micro-rebote contenido dentro de la cara superior de la viga
        dxRebote = Math.cos(dirRebote) * 0.06;
        dzRebote = Math.sin(dirRebote) * 0.04;
      } else {
        // Desviar limpiamente fuera del borde más cercano en Z para aterrizar en el césped
        const centroZ = (obsImpacto.minZ + obsImpacto.maxZ) * 0.5;
        const signoZ = z >= centroZ ? 1 : -1;
        z = signoZ > 0 ? obsImpacto.maxZ + 0.34 : obsImpacto.minZ - 0.34;
        ySuperficie = radioDescanso;
        dxRebote = Math.cos(dirRebote) * empuje * 0.5;
        dzRebote = signoZ * empuje;
      }
    } else {
      // Verificar que el rebote en el césped tampoco meta el objeto dentro de un obstáculo
      const candX = x + Math.cos(dirRebote) * empuje;
      const candZ = z + Math.sin(dirRebote) * empuje;
      if (consultarObstaculo(candX, candZ, 0.22)) {
        dxRebote = -Math.cos(dirRebote) * empuje;
        dzRebote = -Math.sin(dirRebote) * empuje;
      } else {
        dxRebote = Math.cos(dirRebote) * empuje;
        dzRebote = Math.sin(dirRebote) * empuje;
      }
    }

    const y0 = Math.max(ySuperficie + 1.5, alturaMin + azar() * (alturaMax - alturaMin));

    // Tiempos analíticos de caída y 2 rebotes contra ySuperficie
    const tImpacto1 = Math.sqrt((2 * (y0 - ySuperficie)) / gravedad);
    const vImpacto1 = gravedad * tImpacto1;
    const vRebote1 = vImpacto1 * restitucion;
    const durRebote1 = (2 * vRebote1) / gravedad;

    const vRebote2 = vRebote1 * restitucion;
    const durRebote2 = (2 * vRebote2) / gravedad;

    // Rotación final ACOSTADO sobre el suelo (~90° en X con leve variación + ángulo Y aleatorio)
    const signoAcostado = azar() < 0.5 ? 1 : -1;
    const rotXFinal = signoAcostado * (Math.PI * 0.5 + (azar() - 0.5) * 0.14);
    const rotYFinal = azar() * Math.PI * 2;
    const rotZFinal = (azar() - 0.5) * 0.22;

    const rotXInicial = (azar() - 0.5) * Math.PI;
    const rotZInicial = (azar() - 0.5) * Math.PI;
    const velGiroX = (azar() - 0.5) * 9.0;
    const velGiroZ = (azar() - 0.5) * 9.0;

    instancias.push({
      x,
      z,
      y0,
      ySuperficie,
      retraso,
      escala,
      tImpacto1,
      vRebote1,
      durRebote1,
      vRebote2,
      durRebote2,
      dxRebote,
      dzRebote,
      rotXFinal,
      rotYFinal,
      rotZFinal,
      rotXInicial,
      rotZInicial,
      velGiroX,
      velGiroZ,
    });
  }

  const dummy = new THREE.Object3D();

  function actualizar(tGlobal) {
    if (tGlobal < tInicio) {
      malla.visible = false;
      return;
    }

    malla.visible = true;
    for (let i = 0; i < cantidad; i++) {
      const it = instancias[i];
      const dt = tGlobal - (tInicio + it.retraso);

      if (dt <= 0) {
        dummy.position.set(0, -50, 0);
        dummy.scale.setScalar(0);
        dummy.updateMatrix();
        malla.setMatrixAt(i, dummy.matrix);
        continue;
      }

      let y = it.ySuperficie;
      let px = it.x;
      let pz = it.z;
      let rx = it.rotXFinal;
      const ry = it.rotYFinal;
      let rz = it.rotZFinal;

      const rxAlImpacto = it.rotXInicial + it.velGiroX * it.tImpacto1;
      const rzAlImpacto = it.rotZInicial + it.velGiroZ * it.tImpacto1;

      if (dt < it.tImpacto1) {
        // Fase 1: caída libre girando
        y = it.y0 - 0.5 * gravedad * dt * dt;
        rx = it.rotXInicial + it.velGiroX * dt;
        rz = it.rotZInicial + it.velGiroZ * dt;
      } else if (dt < it.tImpacto1 + it.durRebote1) {
        // Fase 2: primer rebote mientras se acuesta hacia ~90°
        const tb = dt - it.tImpacto1;
        const frac = tb / Math.max(1e-4, it.durRebote1);
        const fRot = easing.easeOutCubic(frac);
        y = it.ySuperficie + it.vRebote1 * tb - 0.5 * gravedad * tb * tb;
        px = it.x + it.dxRebote * frac * 0.72;
        pz = it.z + it.dzRebote * frac * 0.72;
        rx = mezclar(rxAlImpacto, it.rotXFinal, fRot);
        rz = mezclar(rzAlImpacto, it.rotZFinal, fRot);
      } else if (dt < it.tImpacto1 + it.durRebote1 + it.durRebote2) {
        // Fase 3: segundo micro-rebote ya prácticamente acostado
        const tb = dt - it.tImpacto1 - it.durRebote1;
        const frac = tb / Math.max(1e-4, it.durRebote2);
        y = it.ySuperficie + it.vRebote2 * tb - 0.5 * gravedad * tb * tb;
        px = it.x + it.dxRebote * (0.72 + 0.28 * frac);
        pz = it.z + it.dzRebote * (0.72 + 0.28 * frac);
        rx = it.rotXFinal + Math.sin(frac * Math.PI) * 0.12;
        rz = it.rotZFinal;
      } else {
        // Fase 4: reposo firme acostado sobre el suelo o sobre la cara superior del obstáculo
        y = it.ySuperficie;
        px = it.x + it.dxRebote;
        pz = it.z + it.dzRebote;
      }

      dummy.position.set(px, Math.max(it.ySuperficie, y), pz);
      dummy.rotation.set(rx, ry, rz);
      dummy.scale.setScalar(it.escala);
      dummy.updateMatrix();
      malla.setMatrixAt(i, dummy.matrix);
    }

    malla.instanceMatrix.needsUpdate = true;
  }

  malla.visible = false;
  return { malla, actualizar };
}

/**
 * Crea lluvia atmosférica estilizada (trazos finos cel-shaded cayendo en diagonal)
 * 100% determinista en función de `tGlobal` y semilla fija.
 *
 * @param {object} [opciones={}]
 * @returns {{ malla: THREE.InstancedMesh, actualizar: (tGlobal: number) => void }}
 */
export function crearLluviaAgua(opciones = {}) {
  const {
    cantidad = 90,
    area = 10,
    altura = 9,
    velocidad = 14,
    inclinacion = 0.14,
    longitudGota = 0.55,
    grosorGota = 0.018,
    color = 0xeef6ff,
    semilla = 515,
  } = opciones;

  const azar = crearAleatorio(semilla);
  const geoGota = new THREE.CylinderGeometry(grosorGota, grosorGota * 0.7, longitudGota, 5);
  const matGota = new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity: 0.78,
  });

  const malla = new THREE.InstancedMesh(geoGota, matGota, cantidad);
  malla.name = 'fx_lluvia_agua';
  malla.castShadow = false;
  malla.receiveShadow = false;
  // Sin contorno negro para que los trazos se vean limpios y ligeros como en ref3_hd_30
  malla.userData.sinContorno = true;

  const gotas = [];
  for (let i = 0; i < cantidad; i++) {
    gotas.push({
      xBase: (azar() * 2 - 1) * (area * 0.5),
      zBase: (azar() * 2 - 1) * (area * 0.5),
      faseY: azar() * altura,
      escalaY: 0.75 + azar() * 0.65,
      factorVel: 0.85 + azar() * 0.3,
    });
  }

  const dummy = new THREE.Object3D();

  function actualizar(tGlobal) {
    for (let i = 0; i < cantidad; i++) {
      const g = gotas[i];
      const v = velocidad * g.factorVel;
      let y = (g.faseY - tGlobal * v) % altura;
      if (y < 0) y += altura;

      const x = g.xBase + (altura - y) * inclinacion;
      dummy.position.set(x, y, g.zBase);
      dummy.rotation.set(0, 0, inclinacion);
      dummy.scale.set(1, g.escalaY, 1);
      dummy.updateMatrix();
      malla.setMatrixAt(i, dummy.matrix);
    }
    malla.instanceMatrix.needsUpdate = true;
  }

  actualizar(0);
  return { malla, actualizar };
}

/**
 * Crea un anillo 3D expansivo determinista para subrayar impactos, toques o cambios de estado.
 *
 * @param {object} [opciones={}]
 * @returns {{ grupo: THREE.Group, malla: THREE.Mesh, actualizar: Function, ocultar: Function }}
 */
export function crearAnilloPulso3D(opciones = {}) {
  const {
    radio = 1.2,
    grosor = 0.045,
    colorHex = 0xf97316,
    escala = 1,
    segmentos = 48,
    nombre = 'fx_anillo_pulso_3d',
  } = opciones || {};

  const grupo = new THREE.Group();
  grupo.name = nombre;

  const material = crearMaterialToon(colorHex, null, { transparent: true, opacity: 1 });
  const malla = new THREE.Mesh(new THREE.TorusGeometry(radio, grosor, 12, segmentos), material);
  malla.rotation.x = Math.PI / 2;
  malla.userData.sinContorno = true;
  grupo.add(malla);
  grupo.visible = false;

  function ocultar() {
    grupo.visible = false;
  }

  function actualizar(
    progreso,
    { inicio = 0, duracion = 0.35, x = 0, y = 0.08, z = 0, escalaMin = 0.45, escalaMax = 2.2, colorHex: col = null, intensidad = 1 } = {}
  ) {
    const q = progresoTramo(Number(progreso) || 0, inicio, inicio + Math.max(0.01, duracion), easing.easeOutCubic);
    if (q <= 0.005 || q >= 0.995 || intensidad <= 0.01) {
      grupo.visible = false;
      return;
    }
    grupo.visible = true;
    grupo.position.set(x, y, z);
    if (col !== null) material.color.set(col);
    const s = mezclar(escalaMin, escalaMax, q) * escala;
    malla.scale.setScalar(Math.max(0.001, s));
    material.opacity = Math.max(0, Math.min(1, (1 - q) * intensidad));
  }

  return { grupo, malla, actualizar, ocultar };
}

/**
 * Crea un estallido radial 3D de partículas/fragmentos cel-shaded 100 % determinista por semilla.
 *
 * @param {object} [opciones={}]
 * @returns {{ grupo: THREE.Group, actualizar: Function, ocultar: Function }}
 */
export function crearEstallido3D(opciones = {}) {
  const {
    cantidad = 12,
    colores = [0xf97316, 0x22c55e],
    colorHex = null,
    radioMax = 1.8,
    tamParticula = 0.08,
    escala = 1,
    semilla = 101,
    nombre = 'fx_estallido_3d',
  } = opciones || {};

  const paleta = colorHex !== null ? [colorHex] : Array.isArray(colores) && colores.length ? colores : [0xf97316];
  const azar = crearAleatorio(semilla);
  const grupo = new THREE.Group();
  grupo.name = nombre;
  const geo = new THREE.OctahedronGeometry(tamParticula, 0);
  const materiales = paleta.map((c) => crearMaterialToon(c));

  const particulas = [];
  for (let i = 0; i < Math.max(1, cantidad); i += 1) {
    const malla = new THREE.Mesh(geo, materiales[i % materiales.length]);
    malla.userData.sinContorno = true;
    const ang = (i / Math.max(1, cantidad)) * Math.PI * 2 + (azar() - 0.5) * 0.35;
    const elev = 0.25 + azar() * 0.75;
    particulas.push({
      malla,
      dirX: Math.cos(ang),
      dirZ: Math.sin(ang),
      dirY: elev,
      alcance: radioMax * (0.65 + azar() * 0.55),
      velRot: (azar() > 0.5 ? 1 : -1) * (3 + azar() * 4),
    });
    grupo.add(malla);
  }
  grupo.visible = false;

  function ocultar() {
    grupo.visible = false;
  }

  function actualizar(
    progreso,
    { inicio = 0.1, duracion = 0.4, origen = [0, 1.2, 0], intensidad = 1, gravedad = 0.75 } = {}
  ) {
    const q = progresoTramo(Number(progreso) || 0, inicio, inicio + Math.max(0.01, duracion), easing.easeOutCubic);
    if (q <= 0.005 || q >= 0.995 || intensidad <= 0.01) {
      grupo.visible = false;
      return;
    }
    grupo.visible = true;
    const ox = Array.isArray(origen) ? origen[0] : origen?.x ?? 0;
    const oy = Array.isArray(origen) ? origen[1] : origen?.y ?? 1.2;
    const oz = Array.isArray(origen) ? origen[2] : origen?.z ?? 0;
    const s = Math.max(0.001, mezclar(1.15, 0.05, q) * escala * intensidad);

    for (const part of particulas) {
      const r = part.alcance * q * intensidad;
      part.malla.position.set(
        ox + part.dirX * r,
        oy + part.dirY * r - gravedad * q * q,
        oz + part.dirZ * r
      );
      part.malla.rotation.set(q * part.velRot, q * part.velRot * 0.7, 0);
      part.malla.scale.setScalar(s);
    }
  }

  return { grupo, actualizar, ocultar };
}

/**
 * Crea líneas 3D de flujo/viento aerodinámico recicladas en bucle determinista.
 *
 * @param {object} [opciones={}]
 * @returns {{ grupo: THREE.Group, actualizar: Function, ocultar: Function }}
 */
export function crearLineasVelocidad3D(opciones = {}) {
  const {
    cantidad = 12,
    colorHex = 0x38bdf8,
    longitud = 0.72,
    grosor = 0.026,
    radio = 1.8,
    recorrido = 6.0,
    escala = 1,
    semilla = 202,
    nombre = 'fx_lineas_velocidad_3d',
  } = opciones || {};

  const azar = crearAleatorio(semilla);
  const grupo = new THREE.Group();
  grupo.name = nombre;

  const geo = new THREE.CapsuleGeometry(grosor, longitud, 4, 8);
  geo.rotateX(Math.PI / 2);
  const mat = crearMaterialToon(colorHex);

  const trazos = [];
  for (let i = 0; i < Math.max(1, cantidad); i += 1) {
    const malla = new THREE.Mesh(geo, mat);
    malla.userData.sinContorno = true;
    const ang = azar() * Math.PI * 2;
    const dist = (0.35 + azar() * 0.65) * radio;
    trazos.push({
      malla,
      u1: Math.cos(ang) * dist,
      u2: Math.sin(ang) * dist,
      fase: azar(),
      velRel: 0.75 + azar() * 0.5,
      escalaRel: (0.7 + azar() * 0.6) * escala,
    });
    grupo.add(malla);
  }
  grupo.visible = false;

  function ocultar() {
    grupo.visible = false;
  }

  function actualizar(
    tiempo,
    { activo = 1, velocidad = 5.5, eje = 'z', direccion = 1, origen = [0, 0.8, 0], intensidad = 1, colorHex: col = null } = {}
  ) {
    const amp = Number(activo) * Number(intensidad);
    if (!Number.isFinite(amp) || amp <= 0.01) {
      grupo.visible = false;
      return;
    }
    grupo.visible = true;
    if (col !== null) mat.color.set(col);

    const ox = Array.isArray(origen) ? origen[0] : origen?.x ?? 0;
    const oy = Array.isArray(origen) ? origen[1] : origen?.y ?? 0.8;
    const oz = Array.isArray(origen) ? origen[2] : origen?.z ?? 0;
    const dir = Number(direccion) >= 0 ? 1 : -1;
    const t = Number(tiempo) || 0;

    for (const tr of trazos) {
      let ciclo = (tr.fase + (t * velocidad * tr.velRel) / Math.max(0.5, recorrido)) % 1;
      if (ciclo < 0) ciclo += 1;
      const avance = (ciclo - 0.5) * recorrido * dir;
      const envolvente = Math.sin(ciclo * Math.PI) * amp;

      if (eje === 'x') {
        tr.malla.rotation.set(0, Math.PI / 2, 0);
        tr.malla.position.set(ox + avance, oy + tr.u2, oz + tr.u1);
      } else if (eje === 'y') {
        tr.malla.rotation.set(Math.PI / 2, 0, 0);
        tr.malla.position.set(ox + tr.u1, oy + avance, oz + tr.u2);
      } else {
        tr.malla.rotation.set(0, 0, 0);
        tr.malla.position.set(ox + tr.u1, oy + tr.u2, oz + avance);
      }
      tr.malla.scale.setScalar(Math.max(0.001, tr.escalaRel * envolvente));
    }
  }

  return { grupo, actualizar, ocultar };
}

/**
 * Crea ondas concéntricas 3D pulsantes para vibraciones, alertas o señalización sonora.
 *
 * @param {object} [opciones={}]
 * @returns {{ grupo: THREE.Group, actualizar: Function, ocultar: Function }}
 */
export function crearOndasAlerta3D(opciones = {}) {
  const {
    aros = 3,
    radioBase = 0.2,
    pasoRadio = 0.16,
    grosor = 0.022,
    colorHex = 0xe5392e,
    escala = 1,
    semilla = 303,
    nombre = 'fx_ondas_alerta_3d',
  } = opciones || {};

  const azar = crearAleatorio(semilla);
  const faseBase = azar();
  const grupo = new THREE.Group();
  grupo.name = nombre;

  const listaAros = [];
  for (let i = 0; i < Math.max(1, aros); i += 1) {
    const mat = crearMaterialToon(colorHex, null, { transparent: true, opacity: 1 });
    const aro = new THREE.Mesh(new THREE.TorusGeometry(radioBase + i * pasoRadio, grosor, 8, 32), mat);
    aro.userData.sinContorno = true;
    grupo.add(aro);
    listaAros.push({ malla: aro, mat, desfase: i / Math.max(1, aros) });
  }
  grupo.visible = false;

  function ocultar() {
    grupo.visible = false;
  }

  function actualizar(
    tiempo,
    { activo = 1, origen = [0, 0.8, 0], frecuencia = 2.2, intensidad = 1, colorHex: col = null } = {}
  ) {
    const amp = Number(activo) * Number(intensidad);
    if (!Number.isFinite(amp) || amp <= 0.01) {
      grupo.visible = false;
      return;
    }
    grupo.visible = true;
    const ox = Array.isArray(origen) ? origen[0] : origen?.x ?? 0;
    const oy = Array.isArray(origen) ? origen[1] : origen?.y ?? 0.8;
    const oz = Array.isArray(origen) ? origen[2] : origen?.z ?? 0;
    grupo.position.set(ox, oy, oz);

    const t = Number(tiempo) || 0;
    for (const item of listaAros) {
      let ciclo = (t * frecuencia * 0.5 + item.desfase + faseBase) % 1;
      if (ciclo < 0) ciclo += 1;
      if (col !== null) item.mat.color.set(col);
      item.malla.scale.setScalar(Math.max(0.001, mezclar(0.55, 1.55, ciclo) * escala));
      item.mat.opacity = Math.max(0, Math.min(1, (1 - ciclo) * amp));
    }
  }

  return { grupo, actualizar, ocultar };
}
