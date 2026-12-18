// Iluminación estándar Toon + Rim Light para celulas_ajenas (Director de Arte)
import * as THREE from 'three';

export const COLORES_3D = {
  fondoMacro: 0x0b1020,
  fondoMicro: 0x240a14,
  fondoAlerta: 0x1d0710,
  cian: 0x00e5ff,
  dorado: 0xffd166,
  coral: 0xff3b5c,
  tejidoRosa: 0xd94b6a,
  tejidoSano: 0xe63956,
  tejidoGris: 0x5c5866,
  papel: 0xf4f6fb,
};

/**
 * Aplica la iluminación 3-puntos Toon + Rim Light a la escena activa.
 * @param {object} ctx Contexto VIDEOCODE
 * @param {'macro'|'micro'|'alerta'|'calido'} modo
 */
export function aplicarIluminacionCelulas(ctx, modo = 'macro') {
  const escena = ctx.escena;
  const fondoHex =
    modo === 'micro'
      ? COLORES_3D.fondoMicro
      : modo === 'alerta'
        ? COLORES_3D.fondoAlerta
        : COLORES_3D.fondoMacro;

  if (escena.background && escena.background.isColor) {
    escena.background.setHex(fondoHex);
  } else {
    escena.background = new THREE.Color(fondoHex);
  }
  escena.fog = new THREE.FogExp2(fondoHex, modo === 'micro' ? 0.045 : 0.028);

  let rig = ctx.objetos?.rigLucesCelulas;
  if (!rig) {
    const grupo = new THREE.Group();
    grupo.name = 'rig_luces_celulas';

    const dirCalida = new THREE.DirectionalLight(0xfff3e0, 1.25);
    dirCalida.position.set(4, 6, 5);
    grupo.add(dirCalida);

    const hemiFria = new THREE.HemisphereLight(0x90caf9, 0x1a1025, 0.65);
    grupo.add(hemiFria);

    const rim = new THREE.PointLight(0xffd166, 2.6, 22, 1.4);
    rim.position.set(-3.5, 2.5, -3.5);
    grupo.add(rim);

    const rimCian = new THREE.PointLight(0x00e5ff, 1.6, 18, 1.5);
    rimCian.position.set(3.5, -1.0, -2.5);
    grupo.add(rimCian);

    escena.add(grupo);
    rig = { grupo, dirCalida, hemiFria, rim, rimCian };
    if (ctx.objetos) ctx.objetos.rigLucesCelulas = rig;
  }

  if (modo === 'alerta') {
    rig.rim.color.setHex(COLORES_3D.coral);
    rig.rim.intensity = 3.4;
    rig.rimCian.color.setHex(0xff6b81);
    rig.rimCian.intensity = 1.4;
    rig.dirCalida.intensity = 0.85;
  } else if (modo === 'calido') {
    rig.rim.color.setHex(COLORES_3D.dorado);
    rig.rim.intensity = 3.2;
    rig.rimCian.color.setHex(COLORES_3D.cian);
    rig.rimCian.intensity = 1.8;
    rig.dirCalida.intensity = 1.35;
  } else {
    rig.rim.color.setHex(COLORES_3D.dorado);
    rig.rim.intensity = 2.6;
    rig.rimCian.color.setHex(COLORES_3D.cian);
    rig.rimCian.intensity = 1.6;
    rig.dirCalida.intensity = 1.25;
  }

  return rig;
}

/**
 * Crea un MeshToonMaterial limpio con opción emisiva para estética orgánica luminosa.
 */
export function materialToonOrganico(color, { emisivo = 0x000000, intensidadEmisiva = 0, opacidad = 1, dobleCara = false } = {}) {
  return new THREE.MeshToonMaterial({
    color,
    emissive: emisivo,
    emissiveIntensity: intensidadEmisiva,
    transparent: opacidad < 1,
    opacity: opacidad,
    side: dobleCara ? THREE.DoubleSide : THREE.FrontSide,
  });
}

/**
 * Crea un campo determinista de partículas celulares de fondo (evita fondos planos o congelados).
 */
export function crearParticulasAmbiente(cantidad = 42, { radioX = 4.2, radioY = 6.0, radioZ = 4.5, colorA = COLORES_3D.dorado, colorB = COLORES_3D.cian } = {}) {
  const grupo = new THREE.Group();
  const geo = new THREE.SphereGeometry(0.055, 10, 10);
  const matA = new THREE.MeshBasicMaterial({ color: colorA, transparent: true, opacity: 0.72 });
  const matB = new THREE.MeshBasicMaterial({ color: colorB, transparent: true, opacity: 0.45 });
  const nodos = [];

  for (let i = 0; i < cantidad; i++) {
    const h1 = ((i * 2654435761) % 1000) / 1000;
    const h2 = (((i + 17) * 1597334677) % 1000) / 1000;
    const h3 = (((i + 41) * 3812015801) % 1000) / 1000;
    const m = new THREE.Mesh(geo, i % 3 === 0 ? matA : matB);
    const baseX = (h1 - 0.5) * 2 * radioX;
    const baseY = (h2 - 0.5) * 2 * radioY;
    const baseZ = -1.2 - h3 * radioZ;
    const escala = 0.55 + (h1 * 1.15);
    m.position.set(baseX, baseY, baseZ);
    m.scale.setScalar(escala);
    grupo.add(m);
    nodos.push({ m, baseX, baseY, baseZ, fase: h2 * Math.PI * 2, vel: 0.5 + h3 * 1.1 });
  }

  return {
    grupo,
    actualizar(t) {
      for (let i = 0; i < nodos.length; i++) {
        const n = nodos[i];
        n.m.position.x = n.baseX + Math.sin(t * n.vel + n.fase) * 0.28;
        n.m.position.y = n.baseY + Math.cos(t * n.vel * 0.8 + n.fase) * 0.34;
        n.m.position.z = n.baseZ + Math.sin(t * 0.6 + n.fase) * 0.22;
      }
    },
  };
}
