import * as THREE from 'three';
import {
  crearMaterialToon,
  crearMaterialFantasma,
  agregarAristasNegras,
} from '@motor/materiales.js';
import { PALETA_LOCAL } from './entornoLocal.js';

function malla(geo, mat, nombre = '', umbral = 26) {
  const m = new THREE.Mesh(geo, mat);
  if (nombre) m.name = nombre;
  m.castShadow = true;
  m.receiveShadow = true;
  agregarAristasNegras(m, { umbralGrados: umbral });
  return m;
}

/**
 * Personaje intruso estilizado (silueta geométrica con gorro rojo, antifaz oscuro y palanca).
 * Diseño 100% distinto al bolo rojo de Stupy Doo.
 */
export function crearIntruso() {
  const grupo = new THREE.Group();
  grupo.name = 'personaje_intruso';

  const matRopa = crearMaterialToon(PALETA_LOCAL.intrusoCuerpo);
  const matGorro = crearMaterialToon(PALETA_LOCAL.intrusoGorro);
  const matPiel = crearMaterialToon(0xf3cbb0);
  const matMetal = crearMaterialToon(0x94a3b8);

  // Torso cápsula
  const torso = malla(new THREE.CapsuleGeometry(0.24, 0.56, 8, 14), matRopa, 'torso_intruso');
  torso.position.set(0, 0.72, 0);
  grupo.add(torso);

  // Piernas simples animables
  const piernaIzq = malla(new THREE.CylinderGeometry(0.08, 0.07, 0.36, 10), matRopa, 'pierna_izq');
  piernaIzq.position.set(-0.1, 0.18, 0);
  grupo.add(piernaIzq);

  const piernaDer = malla(new THREE.CylinderGeometry(0.08, 0.07, 0.36, 10), matRopa, 'pierna_der');
  piernaDer.position.set(0.1, 0.18, 0);
  grupo.add(piernaDer);

  // Cabeza + gorro beanie + antifaz
  const cabeza = malla(new THREE.SphereGeometry(0.2, 14, 14), matPiel, 'cabeza_intruso');
  cabeza.position.set(0, 1.38, 0);
  grupo.add(cabeza);

  const gorro = malla(new THREE.SphereGeometry(0.215, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.58), matGorro, 'gorro_intruso');
  gorro.position.set(0, 1.42, 0);
  grupo.add(gorro);

  const antifaz = malla(new THREE.BoxGeometry(0.32, 0.08, 0.12), crearMaterialToon(0x111827), 'antifaz');
  antifaz.position.set(0, 1.38, 0.16);
  grupo.add(antifaz);

  // Palanca metálica en mano derecha
  const palanca = malla(new THREE.CylinderGeometry(0.025, 0.025, 0.52, 8), matMetal, 'palanca');
  palanca.position.set(0.3, 0.78, 0.16);
  palanca.rotation.x = 0.55;
  grupo.add(palanca);

  return {
    grupo,
    animarPaso(fase) {
      const s = Math.sin(fase * Math.PI * 2);
      piernaIzq.rotation.x = s * 0.45;
      piernaDer.rotation.x = -s * 0.45;
      torso.position.y = 0.72 + Math.abs(s) * 0.04;
      cabeza.position.y = 1.38 + Math.abs(s) * 0.04;
      gorro.position.y = 1.42 + Math.abs(s) * 0.04;
    },
  };
}

/**
 * Maqueta macro del Sensor Magnético (Reed Switch) para los beats 7-8:
 * Muestra el marco oscuro, la hoja de puerta móvil con el imán (polo N rojo / S azul),
 * la cápsula de vidrio con 2 láminas flexibles y líneas de campo magnético.
 */
export function crearSensorMagneticoMacro() {
  const grupo = new THREE.Group();
  grupo.name = 'sensor_magnetico_macro';

  const matMarco = crearMaterialToon(PALETA_LOCAL.marcoPuerta);
  const matPuerta = crearMaterialToon(PALETA_LOCAL.puertaMadera);
  const matCarcasa = crearMaterialToon(0xf1f5f9);
  const matVidrio = crearMaterialFantasma(0xdbeafe, 0.45);
  const matLamina = crearMaterialToon(0xe2e8f0);
  const matRojo = crearMaterialToon(0xef4444);
  const matAzul = crearMaterialToon(0x3b82f6);

  // Marco izquierdo fijo
  const marco = malla(new THREE.BoxGeometry(1.5, 4.4, 0.45), matMarco, 'marco_macro');
  marco.position.set(-1.1, 0, -0.22);
  grupo.add(marco);

  // Cable superior del sensor
  const cable = malla(new THREE.CylinderGeometry(0.055, 0.055, 2.0, 10), crearMaterialToon(0xe2e8f0), 'cable_sensor');
  cable.position.set(-0.52, 1.65, 0.12);
  grupo.add(cable);

  // Cápsula transparente del reed switch en el marco
  const capsula = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.92, 8, 16), matVidrio);
  capsula.position.set(-0.52, 0, 0.18);
  grupo.add(capsula);

  // Dos láminas metálicas pivotables dentro de la cápsula
  const pivoteSup = new THREE.Group();
  pivoteSup.position.set(-0.52, 0.46, 0.18);
  grupo.add(pivoteSup);
  const lamSup = malla(new THREE.BoxGeometry(0.045, 0.56, 0.1), matLamina, 'lamina_sup');
  lamSup.position.set(-0.02, -0.26, 0);
  pivoteSup.add(lamSup);

  const pivoteInf = new THREE.Group();
  pivoteInf.position.set(-0.52, -0.46, 0.18);
  grupo.add(pivoteInf);
  const lamInf = malla(new THREE.BoxGeometry(0.045, 0.56, 0.1), matLamina, 'lamina_inf');
  lamInf.position.set(0.02, 0.26, 0);
  pivoteInf.add(lamInf);

  // Grupo móvil de la puerta + imán
  const bloquePuerta = new THREE.Group();
  bloquePuerta.name = 'puerta_con_iman';
  grupo.add(bloquePuerta);

  const hoja = malla(new THREE.BoxGeometry(1.75, 4.4, 0.42), matPuerta, 'hoja_macro');
  hoja.position.set(0.72, 0, -0.2);
  bloquePuerta.add(hoja);

  const carcasaIman = malla(new THREE.BoxGeometry(0.38, 1.15, 0.3), matCarcasa, 'carcasa_iman');
  carcasaIman.position.set(0.16, 0, 0.16);
  bloquePuerta.add(carcasaIman);

  const poloN = malla(new THREE.BoxGeometry(0.2, 0.46, 0.34), matRojo, 'polo_norte');
  poloN.position.set(0.16, 0.24, 0.18);
  bloquePuerta.add(poloN);

  const poloS = malla(new THREE.BoxGeometry(0.2, 0.46, 0.34), matAzul, 'polo_sur');
  poloS.position.set(0.16, -0.24, 0.18);
  bloquePuerta.add(poloS);

  // Anillos de campo magnético
  const campoGrupo = new THREE.Group();
  campoGrupo.position.set(0.16, 0, 0.18);
  bloquePuerta.add(campoGrupo);

  const anillos = [];
  for (let i = 0; i < 3; i++) {
    const r = 0.52 + i * 0.28;
    const anillo = new THREE.Mesh(
      new THREE.TorusGeometry(r, 0.02, 8, 36),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.55 - i * 0.12 })
    );
    anillo.userData.excluirContorno = true;
    campoGrupo.add(anillo);
    anillos.push(anillo);
  }

  // Chispa / indicador de circuito cerrado vs abierto
  const luzCircuito = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 12, 12),
    new THREE.MeshBasicMaterial({ color: 0x22c55e })
  );
  luzCircuito.position.set(-0.52, 0.85, 0.22);
  luzCircuito.userData.excluirContorno = true;
  grupo.add(luzCircuito);

  return {
    grupo,
    fijarSeparacion(apertura01) {
      // 0 = puerta cerrada (imán pegado, láminas unidas); 1 = puerta abierta (imán lejos, láminas abiertas)
      const f = Math.max(0, Math.min(1, apertura01));
      bloquePuerta.position.x = f * 1.45;
      // Cuando f < 0.35 las láminas se tocan (ángulo 0); al abrirse se separan
      const sep = Math.max(0, (f - 0.25) / 0.75);
      pivoteSup.rotation.z = -sep * 0.22;
      pivoteInf.rotation.z = -sep * 0.22;
      luzCircuito.material.color.setHex(sep > 0.2 ? 0xef4444 : 0x22c55e);
      for (let i = 0; i < anillos.length; i++) {
        anillos[i].material.opacity = (0.55 - i * 0.12) * (1 - f * 0.5);
      }
    },
  };
}

/**
 * Sensor PIR (Infrarrojo Pasivo) con cúpula de facetas Fresnel y abanico de franjas
 * térmicas que se iluminan en rojo cuando el intruso las cruza.
 */
export function crearSensorPIR() {
  const grupo = new THREE.Group();
  grupo.name = 'sensor_pir';

  const matBlanco = crearMaterialToon(0xf8fafc);
  const matDomo = crearMaterialToon(0xe2e8f0);

  const caja = malla(new THREE.BoxGeometry(0.42, 0.62, 0.24), matBlanco, 'caja_pir');
  grupo.add(caja);

  // Domo facetado (Icosaedro de baja subdivisión para mostrar los "cuadritos" Fresnel)
  const domo = malla(new THREE.IcosahedronGeometry(0.22, 1), matDomo, 'domo_fresnel', 12);
  domo.scale.set(0.95, 1.1, 0.55);
  domo.position.set(0, -0.02, 0.12);
  grupo.add(domo);

  const ledAlarma = new THREE.Mesh(
    new THREE.SphereGeometry(0.045, 10, 10),
    new THREE.MeshBasicMaterial({ color: 0x334155 })
  );
  ledAlarma.position.set(0, 0.22, 0.13);
  ledAlarma.userData.excluirContorno = true;
  grupo.add(ledAlarma);

  // Abanico de 5 franjas de detección hacia +Z
  const franjas = [];
  for (let i = 0; i < 5; i++) {
    const ang = (i - 2) * 0.24;
    const matF = new THREE.MeshBasicMaterial({
      color: 0xfef08a,
      transparent: true,
      opacity: 0.18,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const plano = new THREE.Mesh(new THREE.ConeGeometry(0.32, 5.4, 4, 1, true), matF);
    plano.rotation.x = -Math.PI / 2;
    plano.position.set(Math.sin(ang) * 2.7, -0.85, Math.cos(ang) * 2.7);
    plano.rotation.y = ang;
    plano.rotation.z = 0.25;
    plano.visible = false;
    plano.userData.excluirContorno = true;
    grupo.add(plano);
    franjas.push(plano);
  }

  return {
    grupo,
    fijarFranjas(visible, indiceActivo = -1, alerta = false) {
      ledAlarma.material.color.setHex(alerta ? 0xff2222 : 0x22c55e);
      for (let i = 0; i < franjas.length; i++) {
        franjas[i].visible = !!visible;
        const esActiva = i === indiceActivo;
        franjas[i].material.color.setHex(esActiva || alerta ? 0xff4444 : 0xfef08a);
        franjas[i].material.opacity = esActiva ? 0.42 : alerta ? 0.30 : 0.17;
      }
    },
  };
}
