// Beat 08 (8.33 s · noir_electrico · Sala nocturna + red de cadena)
// "Entonces toma tus grupos y repite el mismo truco con cada contacto cercano. Tu primo ve tu cara pidiendo ayuda y paga antes de llamarte."
import * as THREE from 'three';
import {
  construirPlanoCine3D,
  curvas,
  lim,
} from '@libreria/estudio3d/index.js';
import { crearEscenarioSalaNocturna } from '../utileria/escenarios_noche.js';
import {
  crearMesaEscritorioPBR,
  crearTelefonoProcedural,
  crearPuenteDatos3D,
  apoyarEnY,
  formaRedondeada,
} from '../utileria/piezas_estafa.js';
import {
  crearRedCadenaNodos,
  crearMarcoFotoPerfil,
} from '../utileria/piezas_mecanismo.js';

const tramo = (t, a, b) => lim((t - a) / Math.max(0.001, b - a), 0, 1);

/** Agrega una base delgada y discreta de nogal/latón debajo del portarretratos. */
function agregarSoporteMarco(marcoGrupo) {
  const posTmp = marcoGrupo.position.clone();
  const rotTmp = marcoGrupo.rotation.clone();
  const escTmp = marcoGrupo.scale.clone();
  marcoGrupo.position.set(0, 0, 0);
  marcoGrupo.rotation.set(0, 0, 0);
  marcoGrupo.scale.setScalar(1);
  marcoGrupo.updateMatrixWorld(true);
  const b = new THREE.Box3().setFromObject(marcoGrupo);
  const yBase = b.min.y;

  const soporte = new THREE.Group();
  soporte.name = 'soporte_trasero_marco';
  const matNogal = new THREE.MeshStandardMaterial({ color: 0x3b281c, roughness: 0.56, metalness: 0.06 });
  const matLaton = new THREE.MeshStandardMaterial({ color: 0xc9a862, metalness: 0.85, roughness: 0.28 });

  const baseGeo = new THREE.ExtrudeGeometry(formaRedondeada(0.39, 0.13, 0.010), {
    depth: 0.010,
    bevelEnabled: true,
    bevelThickness: 0.0025,
    bevelSize: 0.0025,
    bevelSegments: 2,
  });
  baseGeo.rotateX(Math.PI / 2);
  baseGeo.center();
  const base = new THREE.Mesh(baseGeo, matNogal);
  base.position.set(0, yBase + 0.006, -0.028);
  base.castShadow = true;
  base.receiveShadow = true;

  const filete = new THREE.Mesh(new THREE.BoxGeometry(0.37, 0.003, 0.006), matLaton);
  filete.position.set(0, yBase + 0.012, 0.024);
  soporte.add(base, filete);
  marcoGrupo.add(soporte);
  marcoGrupo.position.copy(posTmp);
  marcoGrupo.rotation.copy(rotTmp);
  marcoGrupo.scale.copy(escTmp);
}

/** Tres billetes verde esmeralda real con grabado nítido, grosor real y leve curvatura orgánica de papel. */
function crearBilletesEscalonados() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const x = c.getContext('2d');
  // Base verde billete real (no beige lavado bajo ACES)
  x.fillStyle = '#1f5e3b';
  x.fillRect(0, 0, 512, 256);
  // Borde perimetral oscuro + marco doble ornamentado
  x.fillStyle = '#113822';
  x.fillRect(0, 0, 512, 16);
  x.fillRect(0, 240, 512, 16);
  x.fillRect(0, 0, 16, 256);
  x.fillRect(496, 0, 16, 256);
  x.strokeStyle = '#9fd1ae';
  x.lineWidth = 4;
  x.strokeRect(20, 20, 472, 216);
  x.strokeStyle = '#0e301d';
  x.lineWidth = 3;
  x.strokeRect(28, 28, 456, 200);
  // Fondo central grabado guilloché verde medio
  x.fillStyle = '#2c764b';
  x.fillRect(32, 32, 448, 192);
  x.strokeStyle = 'rgba(170,224,186,0.28)';
  x.lineWidth = 1.6;
  for (let i = 36; i < 476; i += 10) {
    x.beginPath();
    x.moveTo(i, 32);
    x.lineTo(i, 224);
    x.stroke();
  }
  for (let j = 42; j < 224; j += 18) {
    x.beginPath();
    x.moveTo(32, j);
    x.lineTo(480, j);
    x.stroke();
  }
  // Banda de seguridad metálica verde-dorada vertical
  x.fillStyle = 'rgba(220,192,98,0.68)';
  x.fillRect(344, 16, 14, 224);
  // Sello rojo-dorado lateral izquierdo
  x.fillStyle = 'rgba(180,68,54,0.88)';
  x.beginPath();
  x.arc(118, 134, 24, 0, Math.PI * 2);
  x.fill();
  x.strokeStyle = '#f2d98d';
  x.lineWidth = 3;
  x.stroke();
  // Medallón central con contraste nítido
  x.fillStyle = '#144429';
  x.beginPath();
  x.ellipse(248, 128, 72, 58, 0, 0, Math.PI * 2);
  x.fill();
  x.strokeStyle = '#c8ead1';
  x.lineWidth = 6;
  x.stroke();
  x.fillStyle = '#e7f8eb';
  x.font = '900 54px Georgia, serif';
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.fillText('$100', 248, 128);
  // Denominaciones en las 4 esquinas y serie
  x.font = '900 32px Georgia, serif';
  x.fillStyle = '#e7f8eb';
  for (const [px, py] of [[68, 56], [444, 56], [68, 200], [444, 200]]) {
    x.fillText('100', px, py);
  }
  x.fillStyle = '#d3f0db';
  x.font = '700 17px monospace';
  x.fillText('B-482917', 248, 204);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const matCara = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.92, metalness: 0.0 });
  const matCanto = new THREE.MeshStandardMaterial({ color: 0x164429, roughness: 0.96, metalness: 0.0 });
  const geo = new THREE.BoxGeometry(0.176, 0.0036, 0.078, 10, 1, 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i += 1) {
    const px = pos.getX(i);
    const py = pos.getY(i);
    const arco = (1 - Math.pow(px / 0.088, 2)) * 0.0038;
    pos.setY(i, py + arco);
  }
  geo.computeVertexNormals();
  const mats = [matCanto, matCanto, matCara, matCara, matCanto, matCanto];

  const g = new THREE.Group();
  g.name = 'billetes_escalonados';
  const offsets = [
    [-0.022, 0.0018, 0.016, 0.22],
    [0.000, 0.0062, 0.002, 0.04],
    [0.024, 0.0108, -0.014, -0.18],
  ];
  offsets.forEach(([ox, oy, oz, ry]) => {
    const hoja = new THREE.Mesh(geo, mats);
    hoja.position.set(ox, oy, oz);
    hoja.rotation.y = ry;
    hoja.castShadow = true;
    hoja.receiveShadow = true;
    g.add(hoja);
  });
  return g;
}

export function crearBeat08(_ctx) {
  const grupo = new THREE.Group();
  grupo.name = 'beat_08';

  // Misma sala nocturna familiar (calidez baja para mantener atmósfera thriller).
  const sala = crearEscenarioSalaNocturna({ conSofa: true, calidezInicial: 0.42 });
  grupo.add(sala.grupo);

  // Mesa oscura PBR delante del sofá para exhibir la red de cadena y el pago del primo.
  const mesa = crearMesaEscritorioPBR({ ancho: 2.55, fondo: 0.92, altura: 0.78 });
  mesa.grupo.position.set(0, 0, -0.10);
  const mesaY = mesa.superficieY;
  grupo.add(mesa.grupo);

  const sinReflejo = (tel) => {
    tel.luzPantalla.position.set(0, 0.35, tel.alto * 0.65);
    tel.mallaPant.material.clearcoat = 0.04;
    tel.mallaPant.material.roughness = 0.72;
  };

  // Maqueta en abanico de 4 nodos: HERMANA → TÚ → HIJO → PRIMO (escala héroe en mesa PBR).
  const red = crearRedCadenaNodos({ escala: 0.62 });
  red.grupo.position.set(-0.22, 0, -0.10);
  apoyarEnY(red.grupo, mesaY);
  grupo.add(red.grupo);

  // Marco-careta con tu foto de perfil suplantada junto al teléfono del primo (con peana y puntales traseros visibles).
  const marcoTu = crearMarcoFotoPerfil({ retrato: 'tu', escala: 0.50, conPeana: true });
  agregarSoporteMarco(marcoTu.grupo);
  marcoTu.grupo.position.set(0.24, 0, 0.22);
  marcoTu.grupo.rotation.y = -0.22;
  apoyarEnY(marcoTu.grupo, mesaY);
  grupo.add(marcoTu.grupo);

  // Teléfono del primo (pantalla pago_enviado, sin reflejo especular sobre texto).
  const telPrimo = crearTelefonoProcedural({
    alto: 0.48,
    pantalla: 'pago_enviado',
    brillo: 0.92,
    conBase: true,
    colorMarco: '#94a3b8',
    colorFunda: '#283444',
  });
  sinReflejo(telPrimo);
  telPrimo.grupo.position.set(0.56, 0, 0.04);
  telPrimo.grupo.rotation.y = -0.26;
  apoyarEnY(telPrimo.grupo, mesaY);
  grupo.add(telPrimo.grupo);

  // Tres billetes delgados escalonados con textura nítida que se deslizan hacia el pago (5.2 s).
  const billetes = crearBilletesEscalonados();
  billetes.position.set(0.49, 0, 0.26);
  billetes.rotation.y = -0.18;
  apoyarEnY(billetes, mesaY);
  const billetesY = billetes.position.y;
  grupo.add(billetes);

  // Puente cian/ámbar que salta del último nodo (PRIMO) directo al teléfono real del primo.
  const puenteFinal = crearPuenteDatos3D({
    desde: [0.18, mesaY + 0.32, -0.18],
    hasta: [0.48, mesaY + 0.26, 0.02],
    altoArco: 0.28,
    colorTubo: 0xf59e0b,
    colorCuenta: 0xfcd34d,
    radioTubo: 0.010,
    radioCuenta: 0.017,
  });
  puenteFinal.grupo.visible = false;
  grupo.add(puenteFinal.grupo);

  const luzRed = new THREE.PointLight(0x38bdf8, 0.95, 2.6, 1.4);
  luzRed.position.set(-0.20, mesaY + 0.78, 0.56);
  const luzPrimo = new THREE.PointLight(0xffcb85, 0.90, 2.4, 1.4);
  luzPrimo.position.set(0.68, mesaY + 0.72, 0.52);
  grupo.add(luzRed, luzPrimo);

  const planos = [
    {
      ...construirPlanoCine3D('ORBITA_REVELACION', { t0: 0, t1: 3.45, objetivo: [-0.02, mesaY + 0.30, -0.08], distancia: 2.38 }),
      encuadre: { tipo: 'PM' },
      desdePos: [-0.58, mesaY + 0.72, 2.18],
      hastaPos: [0.14, mesaY + 0.66, 2.32],
      desdeObj: [-0.14, mesaY + 0.30, -0.08],
      hastaObj: [0.02, mesaY + 0.28, -0.08],
      fov: 54,
    },
    {
      ...construirPlanoCine3D('OTS_CONFRONTACION', { t0: 3.45, t1: 6.00, objetivo: [0.40, mesaY + 0.24, 0.08], distancia: 1.48 }),
      encuadre: { tipo: 'OTS' },
      desdePos: [0.08, mesaY + 0.56, 1.48],
      hastaPos: [0.28, mesaY + 0.50, 1.34],
      desdeObj: [0.38, mesaY + 0.24, 0.06],
      hastaObj: [0.44, mesaY + 0.24, 0.08],
      fov: 50,
      transicionSeg: 0.36,
    },
    {
      ...construirPlanoCine3D('PP_EMOCION', { t0: 6.00, t1: 8.33, objetivo: [0.46, mesaY + 0.22, 0.08], distancia: 1.32 }),
      encuadre: { tipo: 'PP' },
      desdePos: [0.26, mesaY + 0.46, 1.24],
      hastaPos: [0.42, mesaY + 0.44, 1.14],
      desdeObj: [0.44, mesaY + 0.22, 0.06],
      hastaObj: [0.48, mesaY + 0.22, 0.08],
      fov: 48,
      transicionSeg: 0.34,
    },
  ];

  return {
    id: 'beat_08',
    look: 'noir_electrico',
    esEscenario: true,
    grupo,
    actualizar(t, _dur, _p, ctxFrame) {
      ctxFrame.fijarPlano?.((planos.find((x) => t >= x.t0 && t < x.t1) || planos[planos.length - 1]).encuadre.tipo);
      ctxFrame.camaraCine.secuenciaPlanos(t, planos);
      sala.actualizar(t);

      // 1) Activación en dominó de la red de cadena (pantallas_encender en 1.1 s).
      const pasosActivos = t < 0.85 ? 1 : t < 1.65 ? 2 : 3;
      red.actualizar(t * 1.45, pasosActivos, t >= 5.20);

      // Puente hacia el teléfono del primo (celular_mensaje en 3.4 s).
      puenteFinal.grupo.visible = t >= 2.65;
      puenteFinal.actualizar(t * 1.8, tramo(t, 2.65, 3.40));
      puenteFinal.setColor(t >= 5.20 ? 0xef4444 : 0xf59e0b, 0xfcd34d);

      // Careta con tu foto brilla en ámbar/rojo sobre la mesa.
      marcoTu.setGlow(t >= 5.20 ? 0xc96f6f : 0xcfa963, t >= 3.45 ? 0.95 + 0.3 * Math.sin(t * 6) : 0.35);
      marcoTu.grupo.rotation.y = -0.22 + 0.06 * Math.sin(t * 2.2);

      // Pago confirmado (billetes_mover_01 en 5.2 s): los billetes se deslizan hacia telPrimo.
      const kPago = curvas.easeInOutCubic(tramo(t, 5.15, 6.45));
      billetes.position.set(
        0.49 + 0.09 * kPago,
        billetesY + 0.015 * Math.sin(kPago * Math.PI),
        0.26 - 0.09 * kPago,
      );
      billetes.rotation.y = -0.18 - 0.16 * kPago;

      telPrimo.mostrar('pago_enviado', t >= 5.20 ? 1.16 : 0.88, t >= 5.20 ? 0xef4444 : 0xf59e0b);
      telPrimo.alumbrar(t >= 5.20 ? 1.18 : 0.72);
      luzPrimo.color.set(t >= 5.20 ? 0xff7b6b : 0xffcb85);
      luzPrimo.intensity = t >= 5.20 ? 1.35 : 0.88;

      if (t >= 5.20 && t < 5.50) {
        ctxFrame.destello(0.18 * (1 - tramo(t, 5.20, 5.50)), '#ef4444');
      }

      if (t < 3.45) {
        ctxFrame.rotulo('CADENA EN TUS GRUPOS', { color: '#38bdf8', opacidad: tramo(t, 0.12, 0.40) });
      } else if (t < 6.00) {
        ctxFrame.rotulo('VE TU CARA PIDIENDO', { color: '#e6b64c', opacidad: tramo(t, 3.48, 3.74) });
      } else {
        ctxFrame.rotulo('PAGA SIN LLAMARTE', { color: '#ef4444', opacidad: tramo(t, 6.02, 6.28) });
      }
    },
  };
}
