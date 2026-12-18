// Prop 3: Maqueta de panadería de esquina con toldo a rayas, escaparate cálido, chimenea y 5 clientes
import * as THREE from 'three';
import { PALETA_BUFFETT, crearPiezaToon, crearPlacaCartel, sujetar } from './paleta.js';

function crearClientePeon(colorCuerpo) {
  const grupo = new THREE.Group();
  const cuerpo = crearPiezaToon(
    new THREE.CylinderGeometry(0.11, 0.17, 0.48, 12),
    colorCuerpo
  );
  cuerpo.position.y = 0.24;
  grupo.add(cuerpo);

  const cabeza = crearPiezaToon(
    new THREE.SphereGeometry(0.135, 14, 12),
    PALETA_BUFFETT.papelLuz
  );
  cabeza.position.y = 0.60;
  grupo.add(cabeza);

  // Sombrerito cálido
  const gorro = crearPiezaToon(
    new THREE.CylinderGeometry(0.09, 0.14, 0.08, 12),
    PALETA_BUFFETT.maderaOscura
  );
  gorro.position.y = 0.72;
  grupo.add(gorro);

  return grupo;
}

/**
 * Pantallita gris nerviosa con rayas de bolsa que cae y sale de cuadro al inicio del Beat 03.
 */
function crearPantallaNerviosa() {
  const grupo = new THREE.Group();
  const carcasa = crearPiezaToon(
    new THREE.BoxGeometry(1.5, 1.05, 0.18),
    PALETA_BUFFETT.grisPantalla
  );
  carcasa.position.y = 0.75;
  grupo.add(carcasa);

  const pie = crearPiezaToon(
    new THREE.BoxGeometry(0.55, 0.24, 0.32),
    PALETA_BUFFETT.tintaSuave
  );
  pie.position.y = 0.12;
  grupo.add(pie);

  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 160;
  const c = canvas.getContext('2d');
  c.fillStyle = '#1A1B1E';
  c.fillRect(0, 0, 256, 160);
  c.strokeStyle = '#D45542';
  c.lineWidth = 6;
  c.beginPath();
  c.moveTo(12, 95);
  c.lineTo(48, 42);
  c.lineTo(84, 122);
  c.lineTo(122, 34);
  c.lineTo(160, 130);
  c.lineTo(202, 52);
  c.lineTo(244, 118);
  c.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const vidrio = new THREE.Mesh(
    new THREE.PlaneGeometry(1.32, 0.85),
    new THREE.MeshBasicMaterial({ map: tex })
  );
  vidrio.position.set(0, 0.75, 0.096);
  vidrio.userData.sinContorno = true;
  grupo.add(vidrio);

  return grupo;
}

export function crearPanaderiaEsquina() {
  const grupo = new THREE.Group();
  grupo.name = 'prop_panaderia_esquina';

  // Pantalla nerviosa inicial (cae fuera de cuadro)
  const pantallaNerviosa = crearPantallaNerviosa();
  pantallaNerviosa.visible = false;
  grupo.add(pantallaNerviosa);

  // Grupo principal de la panadería (apoyada en y = 0)
  const grupoEdificio = new THREE.Group();
  grupo.add(grupoEdificio);

  // Zócalo crema
  const zocalo = crearPiezaToon(
    new THREE.BoxGeometry(2.52, 0.24, 1.92),
    PALETA_BUFFETT.papelSombra
  );
  zocalo.position.y = 0.12;
  grupoEdificio.add(zocalo);

  // Edificio base en ladrillo terracota (#D45542)
  const edificio = crearPiezaToon(
    new THREE.BoxGeometry(2.4, 2.02, 1.8),
    PALETA_BUFFETT.terracota,
    { nombre: 'edificio_panaderia' }
  );
  edificio.position.y = 1.24;
  grupoEdificio.add(edificio);

  // Cornisa superior de madera
  const cornisa = crearPiezaToon(
    new THREE.BoxGeometry(2.58, 0.18, 1.96),
    PALETA_BUFFETT.maderaOscura
  );
  cornisa.position.y = 2.30;
  grupoEdificio.add(cornisa);

  // Chimenea lateral
  const chimenea = crearPiezaToon(
    new THREE.BoxGeometry(0.42, 0.65, 0.42),
    PALETA_BUFFETT.terracotaOscuro
  );
  chimenea.position.set(0.84, 2.66, -0.35);
  grupoEdificio.add(chimenea);

  // Puerta de madera a la izquierda
  const puerta = crearPiezaToon(
    new THREE.BoxGeometry(0.62, 1.18, 0.12),
    PALETA_BUFFETT.madera
  );
  puerta.position.set(-0.68, 0.83, 0.90);
  grupoEdificio.add(puerta);

  const perilla = crearPiezaToon(
    new THREE.SphereGeometry(0.05, 10, 8),
    PALETA_BUFFETT.mostazaLuz,
    { conAristas: false }
  );
  perilla.position.set(-0.47, 0.82, 0.98);
  grupoEdificio.add(perilla);

  // Escaparate cálido a la derecha con 3 hogazas de pan dorado
  const marcoEscaparate = crearPiezaToon(
    new THREE.BoxGeometry(1.16, 0.92, 0.14),
    PALETA_BUFFETT.maderaOscura
  );
  marcoEscaparate.position.set(0.42, 0.96, 0.88);
  grupoEdificio.add(marcoEscaparate);

  const interiorEscaparate = crearPiezaToon(
    new THREE.BoxGeometry(1.02, 0.78, 0.12),
    PALETA_BUFFETT.mostazaLuz,
    { conAristas: false }
  );
  interiorEscaparate.position.set(0.42, 0.96, 0.91);
  grupoEdificio.add(interiorEscaparate);

  const panes = [];
  for (let i = 0; i < 3; i++) {
    const pan = crearPiezaToon(
      new THREE.CapsuleGeometry(0.11, 0.14, 6, 12),
      PALETA_BUFFETT.mostaza
    );
    pan.rotation.z = Math.PI / 2;
    pan.scale.set(0.85, 1.0, 0.75);
    pan.position.set(0.12 + i * 0.30, 0.74, 1.01);
    grupoEdificio.add(pan);
    panes.push(pan);
  }

  // Toldo inclinado con 7 franjas alternadas mostaza y crema
  const grupoToldo = new THREE.Group();
  grupoToldo.position.set(0, 1.66, 1.18);
  grupoToldo.rotation.x = 0.38;
  grupoEdificio.add(grupoToldo);

  const anchoFranja = 2.38 / 7;
  for (let i = 0; i < 7; i++) {
    const color = i % 2 === 0 ? PALETA_BUFFETT.mostaza : PALETA_BUFFETT.papelLuz;
    const franja = crearPiezaToon(
      new THREE.BoxGeometry(anchoFranja - 0.01, 0.09, 0.74),
      color
    );
    franja.position.x = -2.38 / 2 + anchoFranja * (i + 0.5);
    grupoToldo.add(franja);
  }

  // Letrero superior 3D "PAN"
  const letreroPan = crearPlacaCartel('PAN', {
    ancho: 1.22,
    alto: 0.54,
    grosor: 0.12,
    fondoHex: '#E0A43B',
    textoHex: '#1A1B1E',
    tamFuente: 112,
  });
  letreroPan.position.set(-0.15, 2.66, 0.45);
  grupoEdificio.add(letreroPan);

  // Fila de 5 clientes geométricos tipo peón frente a la puerta
  const grupoFila = new THREE.Group();
  grupo.add(grupoFila);
  const coloresClientes = [
    PALETA_BUFFETT.azulInvierno,
    PALETA_BUFFETT.verdeArbol,
    PALETA_BUFFETT.mostaza,
    PALETA_BUFFETT.terracotaLuz,
    PALETA_BUFFETT.azulClaro,
  ];
  const clientes = [];
  for (let i = 0; i < 5; i++) {
    const cli = crearClientePeon(coloresClientes[i]);
    const posX = -0.68 - i * 0.32;
    const posZ = 1.48 + i * 0.28;
    cli.position.set(posX, 0, posZ);
    cli.visible = false;
    grupoFila.add(cli);
    clientes.push({ malla: cli, posX, posZ });
  }

  function actualizar(t, estado = {}) {
    const {
      progresoPantalla = 1, // 0..1 (pantalla sale de plano)
      escalaPanaderia = 1, // 0..1
      clientesEnFila = 5, // 0..5 continuo
      pulsoHorno = 1,
    } = estado;

    // Pantalla nerviosa cae de lado y se desliza fuera
    if (progresoPantalla < 1 && progresoPantalla >= 0) {
      pantallaNerviosa.visible = true;
      const p = sujetar(progresoPantalla, 0, 1);
      pantallaNerviosa.position.set(-p * 3.8, 0, 0.4);
      pantallaNerviosa.rotation.z = p * 1.15;
      pantallaNerviosa.scale.setScalar(Math.max(0.001, 1 - Math.max(0, (p - 0.65) / 0.35)));
    } else {
      pantallaNerviosa.visible = false;
    }

    // Panadería desplegándose con peso
    const ep = sujetar(escalaPanaderia, 0, 1.12);
    grupoEdificio.visible = ep > 0.01;
    grupoEdificio.scale.set(ep, ep, ep);

    // Pulso cálido en los panes del escaparate
    for (let i = 0; i < panes.length; i++) {
      const s = 1 + Math.sin(t * 3.5 + i * 1.1) * 0.05 * pulsoHorno;
      panes[i].scale.set(0.85 * s, s, 0.75 * s);
    }

    // Clientes apareciendo y saltando felices en la fila
    for (let i = 0; i < clientes.length; i++) {
      const c = clientes[i];
      const pc = sujetar(clientesEnFila - i, 0, 1);
      if (pc <= 0.01) {
        c.malla.visible = false;
      } else {
        c.malla.visible = true;
        const salto = Math.abs(Math.sin(t * 4.2 + i * 0.9)) * 0.11 * pc;
        c.malla.position.set(c.posX, salto, c.posZ);
        c.malla.scale.setScalar(Math.max(0.001, pc));
      }
    }
  }

  return { grupo, actualizar };
}
