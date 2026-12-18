import * as THREE from 'three';
import {
  crearAleatorio,
  crearMaterialToon,
  crearMaterialFantasma,
  agregarAristasNegras,
} from '../motor/materiales.js';

/**
 * Crea una bola disco colgante estilo toon con mosaicos especulares,
 * 5 haces de luz cónicos semitransparentes y un InstancedMesh de destellos
 * proyectados determinísticamente sobre las paredes, el piso y el escritorio.
 *
 * El centro de la esfera está en el origen local (0, 0, 0) del grupo
 * (con el cable extendiéndose hacia +Y).
 *
 * @param {object} [opciones]
 * @param {number} [opciones.radio=0.42]
 * @param {number} [opciones.cantidadReflejos=65]
 * @param {number} [opciones.semilla=808]
 * @returns {{ grupo: THREE.Group, actualizar: (tGlobal: number, intensidadFiesta0a1?: number) => void }}
 */
export function crearBolaDisco({
  radio = 0.42,
  cantidadReflejos = 65,
  semilla = 808,
} = {}) {
  const rng = crearAleatorio(semilla);
  const grupo = new THREE.Group();
  grupo.name = 'bola_disco';

  // 1. Cable colgante + capuchón superior
  const largoCable = 2.8;
  const cable = new THREE.Mesh(
    new THREE.CylinderGeometry(0.014, 0.014, largoCable, 8),
    crearMaterialToon(0x1f232a)
  );
  cable.position.y = radio + largoCable / 2;
  grupo.add(cable);

  const capuchon = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.095, 0.07, 12),
    crearMaterialToon(0x8e99a8)
  );
  capuchon.position.y = radio + 0.015;
  agregarAristasNegras(capuchon, { anguloUmbral: 28 });
  grupo.add(capuchon);

  // 2. Esfera facetada rotatoria con mosaicos estilizados
  const pivoteEsfera = new THREE.Group();
  pivoteEsfera.name = 'bola_disco_esfera';
  grupo.add(pivoteEsfera);

  const nucleo = new THREE.Mesh(
    new THREE.SphereGeometry(radio * 0.96, 16, 12),
    crearMaterialToon(0x3b4354)
  );
  nucleo.castShadow = true;
  agregarAristasNegras(nucleo, { anguloUmbral: 24, opacidad: 0.45 });
  pivoteEsfera.add(nucleo);

  // Mosaicos especulares estilizados (cuadros claros / plateados / pastel)
  const paletaMosaicos = [
    0xffffff,
    0xe5ecf4,
    0xcbd5e1,
    0xfbcfe8,
    0xbef3ff,
    0xfef3a8,
  ];
  const bandaLat = 11;
  const transformacionesMosaicos = [];
  const dummy = new THREE.Object3D();
  const normalTmp = new THREE.Vector3();
  const ejeZ = new THREE.Vector3(0, 0, 1);

  for (let i = 1; i < bandaLat; i++) {
    const phi = (i / bandaLat) * Math.PI; // (0, PI)
    const rAnillo = Math.sin(phi) * radio;
    const y = Math.cos(phi) * radio;
    const pasosLon = Math.max(6, Math.round((2 * Math.PI * rAnillo) / (radio * 0.25)));

    for (let j = 0; j < pasosLon; j++) {
      const theta = (j / pasosLon) * Math.PI * 2;
      const x = rAnillo * Math.cos(theta);
      const z = rAnillo * Math.sin(theta);
      transformacionesMosaicos.push({
        x,
        y,
        z,
        color: paletaMosaicos[Math.floor(rng() * paletaMosaicos.length)],
      });
    }
  }

  const tamMosaico = radio * 0.21;
  const geoMosaico = new THREE.BoxGeometry(tamMosaico, tamMosaico, 0.018);
  const matMosaico = crearMaterialToon(0xffffff);
  const mosaicos = new THREE.InstancedMesh(
    geoMosaico,
    matMosaico,
    transformacionesMosaicos.length
  );
  mosaicos.name = 'bola_disco_mosaicos';

  const colorTmp = new THREE.Color();
  transformacionesMosaicos.forEach((m, idx) => {
    dummy.position.set(m.x, m.y, m.z);
    normalTmp.set(m.x, m.y, m.z).normalize();
    dummy.quaternion.setFromUnitVectors(ejeZ, normalTmp);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    mosaicos.setMatrixAt(idx, dummy.matrix);
    mosaicos.setColorAt(idx, colorTmp.setHex(m.color));
  });
  mosaicos.instanceMatrix.needsUpdate = true;
  if (mosaicos.instanceColor) mosaicos.instanceColor.needsUpdate = true;
  pivoteEsfera.add(mosaicos);

  // 3. Cinco haces de luz cónicos semitransparentes girando desde la bola
  const grupoHaces = new THREE.Group();
  grupoHaces.name = 'bola_disco_haces';
  grupo.add(grupoHaces);

  const coloresHaces = [0xff3ea5, 0x00e5ff, 0xffd60a, 0xff3ea5, 0x00e5ff];
  const longitudHaz = 5.4;
  const radioCono = 0.78;
  const geoHaz = new THREE.ConeGeometry(radioCono, longitudHaz, 16, 1, true);
  // Desplazar para que el vértice del cono quede en el origen (0, 0, 0) y apunte hacia -Y
  geoHaz.translate(0, -longitudHaz / 2, 0);

  const materialesHaces = [];
  const pivotesHaces = [];

  for (let i = 0; i < 5; i++) {
    const matHaz = crearMaterialFantasma(coloresHaces[i], 0.22);
    materialesHaces.push(matHaz);

    const pivoteHaz = new THREE.Group();
    const azimutBase = (i / 5) * Math.PI * 2;
    const inclinacionBase = 0.58 + (i % 2) * 0.28;
    pivoteHaz.rotation.order = 'YXZ';
    pivoteHaz.rotation.y = azimutBase;
    pivoteHaz.rotation.x = inclinacionBase;

    const mallaHaz = new THREE.Mesh(geoHaz, matHaz);
    mallaHaz.castShadow = false;
    mallaHaz.receiveShadow = false;
    pivoteHaz.add(mallaHaz);

    pivotesHaces.push({ pivote: pivoteHaz, azimutBase, inclinacionBase, fase: i * 1.25 });
    grupoHaces.add(pivoteHaz);
  }

  // 4. InstancedMesh de destellos/reflejos proyectados sobre paredes, piso y escritorio
  const coloresReflejos = [
    0xff3ea5,
    0x00e5ff,
    0xffd60a,
    0xffffff,
    0xff7ad9,
    0x7cf5ff,
  ];
  const geoReflejo = new THREE.CircleGeometry(0.088, 4); // rombo estilizado plano
  const matReflejo = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.92,
    depthWrite: false,
  });

  const mallaReflejos = new THREE.InstancedMesh(
    geoReflejo,
    matReflejo,
    cantidadReflejos
  );
  mallaReflejos.name = 'bola_disco_reflejos';
  mallaReflejos.castShadow = false;
  mallaReflejos.receiveShadow = false;
  mallaReflejos.frustumCulled = false;
  grupo.add(mallaReflejos);

  // Parámetros deterministas por rayo de reflejo
  const rayos = [];
  for (let i = 0; i < cantidadReflejos; i++) {
    // Distribuir elevaciones hacia paredes (-X, -Z) y hacia abajo (piso/escritorio)
    const elevacion = -0.15 - rng() * 1.18; // radianes por debajo del horizonte
    const azimut0 = rng() * Math.PI * 2;
    const escalaBase = 0.65 + rng() * 0.85;
    const faseParpadeo = rng() * Math.PI * 2;
    const rotPlano = rng() * Math.PI;
    const colorHex = coloresReflejos[Math.floor(rng() * coloresReflejos.length)];

    rayos.push({ elevacion, azimut0, escalaBase, faseParpadeo, rotPlano });
    mallaReflejos.setColorAt(i, colorTmp.setHex(colorHex));
  }
  if (mallaReflejos.instanceColor) mallaReflejos.instanceColor.needsUpdate = true;

  // Planos de proyección de la oficina y el escritorio (coordenadas de mundo)
  const paredIzqX = -3.43;
  const paredFondoZ = -3.43;
  const pisoY = 0.025;
  const escritorioY = 1.37;
  const escMinX = -1.56;
  const escMaxX = 1.56;
  const escMinZ = -0.76;
  const escMaxZ = 0.76;
  const limiteDiorama = 3.58;

  const normalParedIzq = new THREE.Vector3(1, 0, 0);
  const normalParedFondo = new THREE.Vector3(0, 0, 1);
  const normalArriba = new THREE.Vector3(0, 1, 0);
  const qRotPlano = new THREE.Quaternion();
  const dirRayo = new THREE.Vector3();

  // Estado inicial en reposo (sin fiesta)
  grupoHaces.visible = false;
  mallaReflejos.visible = false;

  /**
   * Actualiza la rotación de la bola, los haces cónicos y los reflejos proyectados.
   * @param {number} tGlobal Tiempo global en segundos
   * @param {number} [intensidadFiesta0a1=1] Intensidad de fiesta en [0..1]
   */
  function actualizar(tGlobal, intensidadFiesta0a1 = 1) {
    const intensidad = Math.max(0, Math.min(1, intensidadFiesta0a1));
    const velocidadGiro = 0.85;

    // Rotación continua determinista de la esfera
    pivoteEsfera.rotation.y = tGlobal * velocidadGiro;

    const activo = intensidad > 0.001;
    grupoHaces.visible = activo;
    mallaReflejos.visible = activo;
    if (!activo) return;

    // Actualizar 5 haces cónicos
    grupoHaces.rotation.y = tGlobal * 0.72;
    for (let i = 0; i < pivotesHaces.length; i++) {
      const h = pivotesHaces[i];
      h.pivote.rotation.x = h.inclinacionBase + Math.sin(tGlobal * 1.4 + h.fase) * 0.16;
      materialesHaces[i].opacity = 0.23 * intensidad;
    }

    // Proyectar los reflejos desde la posición actual de la bola sobre paredes, piso y escritorio
    const ox = grupo.position.x;
    const oy = grupo.position.y;
    const oz = grupo.position.z;
    matReflejo.opacity = 0.92 * intensidad;

    for (let i = 0; i < rayos.length; i++) {
      const r = rayos[i];
      const az = r.azimut0 + tGlobal * velocidadGiro;
      const cosEl = Math.cos(r.elevacion);
      dirRayo.set(
        cosEl * Math.cos(az),
        Math.sin(r.elevacion),
        cosEl * Math.sin(az)
      );

      let mejorT = Infinity;
      let hitX = 0;
      let hitY = 0;
      let hitZ = 0;
      let normalSuperficie = null;

      // 1) Intersección con pared izquierda (x = paredIzqX)
      if (dirRayo.x < -0.05) {
        const t = (paredIzqX - ox) / dirRayo.x;
        if (t > 0.2 && t < mejorT) {
          const y = oy + dirRayo.y * t;
          const z = oz + dirRayo.z * t;
          if (y >= 0.15 && y <= 4.85 && z >= paredFondoZ && z <= limiteDiorama) {
            mejorT = t;
            hitX = paredIzqX;
            hitY = y;
            hitZ = z;
            normalSuperficie = normalParedIzq;
          }
        }
      }

      // 2) Intersección con pared de fondo (z = paredFondoZ)
      if (dirRayo.z < -0.05) {
        const t = (paredFondoZ - oz) / dirRayo.z;
        if (t > 0.2 && t < mejorT) {
          const x = ox + dirRayo.x * t;
          const y = oy + dirRayo.y * t;
          if (y >= 0.15 && y <= 4.85 && x >= paredIzqX && x <= limiteDiorama) {
            mejorT = t;
            hitX = x;
            hitY = y;
            hitZ = paredFondoZ;
            normalSuperficie = normalParedFondo;
          }
        }
      }

      // 3) Intersección con superficie del escritorio (y = escritorioY)
      if (dirRayo.y < -0.05 && oy > escritorioY) {
        const t = (escritorioY - oy) / dirRayo.y;
        if (t > 0.2 && t < mejorT) {
          const x = ox + dirRayo.x * t;
          const z = oz + dirRayo.z * t;
          if (x >= escMinX && x <= escMaxX && z >= escMinZ && z <= escMaxZ) {
            mejorT = t;
            hitX = x;
            hitY = escritorioY;
            hitZ = z;
            normalSuperficie = normalArriba;
          }
        }
      }

      // 4) Intersección con piso (y = pisoY)
      if (dirRayo.y < -0.05 && oy > pisoY) {
        const t = (pisoY - oy) / dirRayo.y;
        if (t > 0.2 && t < mejorT) {
          const x = ox + dirRayo.x * t;
          const z = oz + dirRayo.z * t;
          if (x >= paredIzqX && x <= limiteDiorama && z >= paredFondoZ && z <= limiteDiorama) {
            mejorT = t;
            hitX = x;
            hitY = pisoY;
            hitZ = z;
            normalSuperficie = normalArriba;
          }
        }
      }

      if (normalSuperficie) {
        dummy.position.set(hitX - ox, hitY - oy, hitZ - oz);
        dummy.quaternion.setFromUnitVectors(ejeZ, normalSuperficie);
        qRotPlano.setFromAxisAngle(normalSuperficie, r.rotPlano + tGlobal * 0.9);
        dummy.quaternion.premultiply(qRotPlano);

        const destello = 0.72 + 0.38 * Math.sin(tGlobal * 6.5 + r.faseParpadeo);
        const s = r.escalaBase * destello * intensidad;
        dummy.scale.set(s, s, s);
      } else {
        dummy.position.set(0, 0, 0);
        dummy.scale.set(0, 0, 0);
      }

      dummy.updateMatrix();
      mallaReflejos.setMatrixAt(i, dummy.matrix);
    }

    mallaReflejos.instanceMatrix.needsUpdate = true;
  }

  return {
    grupo,
    actualizar,
  };
}
