import * as THREE from 'three';
import {
  crearMaterialToon,
  crearMaterialFantasma,
  agregarAristasNegras,
} from '@motor/materiales.js';
import { PALETA_LOCAL } from './entornoLocal.js';

function pieza(geo, mat, nombre = '', umbral = 26) {
  const m = new THREE.Mesh(geo, mat);
  if (nombre) m.name = nombre;
  m.castShadow = true;
  m.receiveShadow = true;
  agregarAristasNegras(m, { umbralGrados: umbral });
  return m;
}

/**
 * Crea una cámara tipo bala (bullet camera) con anillo de 8 LEDs infrarrojos
 * y un cono de visión semitransparente opcional.
 */
export function crearCamaraSeguridad({ conCono = true, colorCono = 0x38bdf8, longitudCono = 5.2 } = {}) {
  const grupo = new THREE.Group();
  grupo.name = 'camara_seguridad';

  const matCuerpo = crearMaterialToon(0xf4f6f8);
  const matOscuro = crearMaterialToon(PALETA_LOCAL.pizarraOscura);
  const matLente = crearMaterialToon(0x161b22);

  // Base de montaje + brazo
  const base = pieza(new THREE.CylinderGeometry(0.18, 0.2, 0.08, 16), matOscuro, 'base_cam');
  base.rotation.x = Math.PI / 2;
  base.position.set(0, 0, -0.04);
  grupo.add(base);

  const brazo = pieza(new THREE.CylinderGeometry(0.055, 0.055, 0.34, 12), matOscuro, 'brazo_cam');
  brazo.rotation.x = Math.PI / 2;
  brazo.position.set(0, 0, 0.14);
  grupo.add(brazo);

  // Cabeza cilíndrica (apunta hacia +Z)
  const cabeza = new THREE.Group();
  cabeza.position.set(0, 0, 0.32);
  grupo.add(cabeza);

  const cuerpo = pieza(new THREE.CylinderGeometry(0.16, 0.18, 0.64, 18), matCuerpo, 'cuerpo_cam');
  cuerpo.rotation.x = Math.PI / 2;
  cuerpo.position.set(0, 0, 0.28);
  cabeza.add(cuerpo);

  // Visera superior
  const visera = pieza(new THREE.BoxGeometry(0.34, 0.05, 0.56), matCuerpo, 'visera_cam');
  visera.position.set(0, 0.18, 0.34);
  cabeza.add(visera);

  // Frontal oscuro + lente central
  const frontal = pieza(new THREE.CylinderGeometry(0.15, 0.15, 0.04, 18), matLente, 'frontal_cam');
  frontal.rotation.x = Math.PI / 2;
  frontal.position.set(0, 0, 0.60);
  cabeza.add(frontal);

  const lente = new THREE.Mesh(
    new THREE.SphereGeometry(0.062, 14, 14),
    crearMaterialToon(0x1e3a5f)
  );
  lente.position.set(0, 0, 0.62);
  cabeza.add(lente);

  // Anillo de 8 foquitos LED infrarrojos alrededor del lente
  const leds = [];
  const matLedApagado = crearMaterialToon(0x4b1d1d);
  const matLedEncendido = new THREE.MeshBasicMaterial({ color: 0xff2b2b });
  const geoLed = new THREE.SphereGeometry(0.024, 10, 10);

  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    const led = new THREE.Mesh(geoLed, matLedApagado);
    led.position.set(Math.cos(ang) * 0.105, Math.sin(ang) * 0.105, 0.625);
    led.userData.excluirContorno = true;
    cabeza.add(led);
    leds.push(led);
  }

  // Halo infrarrojo suave cuando están encendidos
  const haloIR = new THREE.Mesh(
    new THREE.ConeGeometry(1.75, 4.4, 24, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0xff4d6d,
      transparent: true,
      opacity: 0.16,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  haloIR.rotation.x = -Math.PI / 2;
  haloIR.position.set(0, 0, 2.82);
  haloIR.visible = false;
  haloIR.userData.excluirContorno = true;
  cabeza.add(haloIR);

  // Cono de visión (campo de cobertura)
  let cono = null;
  if (conCono) {
    const geoCono = new THREE.ConeGeometry(longitudCono * 0.42, longitudCono, 4, 1, true);
    const matCono = new THREE.MeshBasicMaterial({
      color: colorCono,
      transparent: true,
      opacity: 0.18,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    cono = new THREE.Mesh(geoCono, matCono);
    cono.rotation.x = -Math.PI / 2;
    cono.rotation.z = Math.PI / 4;
    cono.position.set(0, 0, 0.62 + longitudCono / 2);
    cono.visible = false;
    cono.userData.excluirContorno = true;
    cabeza.add(cono);
  }

  return {
    grupo,
    cabeza,
    cono,
    haloIR,
    fijarLedsIR(encendidos, intensidadHalo = 0.2) {
      for (const l of leds) {
        l.material = encendidos ? matLedEncendido : matLedApagado;
      }
      haloIR.visible = !!encendidos && intensidadHalo > 0.01;
      haloIR.material.opacity = intensidadHalo;
    },
    fijarCono(visible, opacidad = 0.2, colorHex = null) {
      if (!cono) return;
      cono.visible = !!visible;
      cono.material.opacity = opacidad;
      if (colorHex !== null) cono.material.color.setHex(colorHex);
    },
  };
}

/**
 * Corte transversal gigante de la óptica interna de la cámara para los beats 15-18:
 * muestra lente, anillo IR, filtro IR-Cut motorizado deslizable, sensor CMOS verde
 * y rayos de luz visible + infrarroja.
 */
export function crearCorteOpticoCamara() {
  const grupo = new THREE.Group();
  grupo.name = 'corte_optico_camara';

  const matCarcasa = crearMaterialToon(0xdfe5ec);
  const matOscuro = crearMaterialToon(0x2d3748);
  const matLente = crearMaterialFantasma(0x93c5fd, 0.55);
  const matPCB = crearMaterialToon(0x1f7a4c);
  const matSensor = crearMaterialToon(0x111827);
  const matFiltro = crearMaterialFantasma(PALETA_LOCAL.filtroIR, 0.68);
  const matCobre = crearMaterialToon(0xd97706);

  // Carcasa seccionada (media carcasa inferior/trasera para ver el interior)
  const baseCarcasa = pieza(new THREE.BoxGeometry(3.4, 0.22, 1.8), matCarcasa, 'base_optica');
  baseCarcasa.position.set(0, -0.95, 0);
  grupo.add(baseCarcasa);

  const paredTrasera = pieza(new THREE.BoxGeometry(3.4, 1.9, 0.16), matCarcasa, 'pared_optica');
  paredTrasera.position.set(0, 0, -0.85);
  grupo.add(paredTrasera);

  // Barril del lente (a la derecha, X = +1.1)
  const barril = pieza(new THREE.CylinderGeometry(0.68, 0.72, 1.0, 24), matOscuro, 'barril_lente');
  barril.rotation.z = Math.PI / 2;
  barril.position.set(1.15, 0, 0);
  grupo.add(barril);

  const cristalLente = new THREE.Mesh(new THREE.SphereGeometry(0.56, 20, 16), matLente);
  cristalLente.scale.set(0.32, 1, 1);
  cristalLente.position.set(1.62, 0, 0);
  grupo.add(cristalLente);

  // Anillo de 8 LEDs IR grandes en el frente del barril (X = +1.68)
  const ledsGrandes = [];
  const matOff = crearMaterialToon(0x4b1d1d);
  const matOn = new THREE.MeshBasicMaterial({ color: 0xff2a2a });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 12), matOff);
    led.position.set(1.68, Math.sin(a) * 0.86, Math.cos(a) * 0.86);
    led.userData.excluirContorno = true;
    grupo.add(led);
    ledsGrandes.push(led);
  }

  // Sensor CMOS + placa PCB verde a la izquierda (X = -1.15)
  const pcb = pieza(new THREE.BoxGeometry(0.14, 1.45, 1.35), matPCB, 'pcb_sensor');
  pcb.position.set(-1.18, 0, 0);
  grupo.add(pcb);

  const chipSensor = pieza(new THREE.BoxGeometry(0.12, 0.72, 0.72), matSensor, 'chip_cmos');
  chipSensor.position.set(-1.06, 0, 0);
  grupo.add(chipSensor);

  // Mecanismo deslizable del filtro IR-Cut (entre lente X=+1.15 y sensor X=-1.06, en X=-0.12)
  const riel = pieza(new THREE.BoxGeometry(0.18, 1.65, 0.14), matOscuro, 'riel_filtro');
  riel.position.set(-0.12, 0.12, -0.58);
  grupo.add(riel);

  const solenoide = pieza(new THREE.CylinderGeometry(0.22, 0.22, 0.42, 16), matCobre, 'solenoide_ir');
  solenoide.position.set(-0.12, -0.58, 0.45);
  grupo.add(solenoide);

  const carroFiltro = new THREE.Group();
  carroFiltro.name = 'carro_filtro_ir';
  carroFiltro.position.set(-0.12, 0, 0);
  grupo.add(carroFiltro);

  const marcoFiltro = pieza(new THREE.BoxGeometry(0.1, 0.92, 0.92), matOscuro, 'marco_filtro');
  carroFiltro.add(marcoFiltro);

  const vidrioFiltro = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.74, 0.74), matFiltro);
  vidrioFiltro.userData.excluirContorno = true;
  carroFiltro.add(vidrioFiltro);

  // Rayos de luz visible (amarillo/blanco) e infrarroja (rojo/magenta) entrando por +X
  const rayoVisible = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.06, 2.75, 10),
    new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.85 })
  );
  rayoVisible.rotation.z = Math.PI / 2;
  rayoVisible.position.set(0.32, 0.18, 0.08);
  rayoVisible.userData.excluirContorno = true;
  grupo.add(rayoVisible);

  const rayoIRAntes = new THREE.Mesh(
    new THREE.CylinderGeometry(0.07, 0.07, 1.85, 10),
    new THREE.MeshBasicMaterial({ color: 0xff3b5c, transparent: true, opacity: 0.85 })
  );
  rayoIRAntes.rotation.z = Math.PI / 2;
  rayoIRAntes.position.set(0.84, -0.18, 0.08);
  rayoIRAntes.userData.excluirContorno = true;
  grupo.add(rayoIRAntes);

  const rayoIRDespues = new THREE.Mesh(
    new THREE.CylinderGeometry(0.07, 0.07, 1.0, 10),
    new THREE.MeshBasicMaterial({ color: 0xff3b5c, transparent: true, opacity: 0.85 })
  );
  rayoIRDespues.rotation.z = Math.PI / 2;
  rayoIRDespues.position.set(-0.58, -0.18, 0.08);
  rayoIRDespues.userData.excluirContorno = true;
  grupo.add(rayoIRDespues);

  return {
    grupo,
    carroFiltro,
    fijarEstado({ ledsActivos = false, filtroBloqueando = 1, mostrarRayos = true, modoNoche = false } = {}) {
      for (const l of ledsGrandes) l.material = ledsActivos ? matOn : matOff;
      // filtroBloqueando = 1 -> en línea con el sensor (Y=0); 0 -> apartado hacia arriba (Y=0.95)
      carroFiltro.position.y = (1 - filtroBloqueando) * 0.96;
      rayoVisible.visible = mostrarRayos && !modoNoche;
      rayoIRAntes.visible = mostrarRayos;
      // Si el filtro está puesto (bloqueando > 0.5), bloquea el rayo IR después del filtro
      rayoIRDespues.visible = mostrarRayos && filtroBloqueando < 0.45;
    },
  };
}
