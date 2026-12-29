// Beat 10 (7.833 s · noir_electrico · Mesa oscura PBR)
// "Entra otra vez a WhatsApp con tu número mientras conserves tu chip. Pide un código nuevo y al escribirlo lo expulsas de tu cuenta."
import * as THREE from 'three';
import {
  construirPlanoCine3D,
  curvas,
  lim,
} from '@libreria/estudio3d/index.js';
import {
  crearPlataformaEstudio,
  crearMesaEscritorioPBR,
  crearTelefonoProcedural,
  crearLlaveSeisDigitos,
  crearCandadoMecanico,
  crearPuenteDatos3D,
  crearFondoEstudio,
  apoyarEnY,
  formaRedondeada,
} from '../utileria/piezas_estafa.js';
import { crearChipSimConBandeja } from '../utileria/piezas_mecanismo.js';

const tramo = (t, a, b) => lim((t - a) / Math.max(0.001, b - a), 0, 1);

export function crearBeat10(_ctx) {
  const grupo = new THREE.Group();
  grupo.name = 'beat_10';

  const plat = crearPlataformaEstudio({ radio: 4.2 });
  const fondo = crearFondoEstudio({ colorCentro: '#1e4a52', colorBorde: '#0c141d', y: 1.32, z: -1.65 });
  const mesa = crearMesaEscritorioPBR({ ancho: 3.4, fondo: 1.15, altura: 0.78 });
  const mesaY = mesa.superficieY;
  grupo.add(plat, fondo.malla, mesa.grupo);

  const sinReflejo = (tel) => {
    tel.luzPantalla.position.set(0, 0.35, tel.alto * 0.65);
    tel.mallaPant.material.clearcoat = 0.04;
    tel.mallaPant.material.roughness = 0.72;
  };

  // Dos teléfonos separados 0.76 m en X (-0.38 vs +0.38, >= 0.70 m) para encuadre limpio en 9:16.
  const telPropio = crearTelefonoProcedural({
    alto: 0.50,
    pantalla: 'bloqueado',
    brillo: 0.96,
    conBase: true,
    colorMarco: '#9ab0c4',
    colorFunda: '#1f5e66',
  });
  sinReflejo(telPropio);
  telPropio.grupo.position.set(-0.38, 0, 0.06);
  telPropio.grupo.rotation.y = 0.14;
  apoyarEnY(telPropio.grupo, mesaY);
  grupo.add(telPropio.grupo);

  const telExtrano = crearTelefonoProcedural({
    alto: 0.50,
    pantalla: 'extrano_nombre',
    brillo: 1.05,
    conBase: true,
    colorMarco: '#6b7a8c',
    colorFunda: '#18212e',
  });
  sinReflejo(telExtrano);
  telExtrano.grupo.position.set(0.38, 0, 0.02);
  telExtrano.grupo.rotation.y = -0.14;
  apoyarEnY(telExtrano.grupo, mesaY);
  grupo.add(telExtrano.grupo);

  // Base baja en pizarra oscura con cuña inclinada para exhibir el chip SIM frente a telPropio.
  const baseSimGeo = new THREE.ExtrudeGeometry(formaRedondeada(0.20, 0.14, 0.020), {
    depth: 0.016,
    bevelEnabled: true,
    bevelThickness: 0.004,
    bevelSize: 0.004,
    bevelSegments: 2,
  });
  baseSimGeo.rotateX(Math.PI / 2);
  baseSimGeo.center();
  const baseSim = new THREE.Mesh(
    baseSimGeo,
    new THREE.MeshStandardMaterial({ color: 0x1c2838, metalness: 0.48, roughness: 0.42 }),
  );
  baseSim.position.set(-0.08, 0, 0.16);
  baseSim.rotation.y = 0.16;
  baseSim.castShadow = true;
  baseSim.receiveShadow = true;
  apoyarEnY(baseSim, mesaY);
  const topBaseSimY = new THREE.Box3().setFromObject(baseSim).max.y;
  grupo.add(baseSim);

  // Pequeño respaldo inclinado detrás del chip para sostener la inclinación hacia cámara.
  const respaldoSim = new THREE.Mesh(
    new THREE.BoxGeometry(0.11, 0.055, 0.016),
    new THREE.MeshStandardMaterial({ color: 0x263548, metalness: 0.52, roughness: 0.38 }),
  );
  respaldoSim.position.set(-0.08, topBaseSimY + 0.020, 0.13);
  respaldoSim.rotation.set(-0.38, 0.16, 0);
  respaldoSim.castShadow = true;
  grupo.add(respaldoSim);

  // Chip nano-SIM con bandeja eyectora compacto (escala 0.34), inclinado hacia cámara; pin eyector suelto oculto.
  const chip = crearChipSimConBandeja({ escala: 0.34 });
  const pinEyector = chip.grupo.children.find((ch) => ch.isGroup && ch.position.x > 0.2);
  if (pinEyector) {
    pinEyector.visible = false;
  }
  chip.grupo.position.set(-0.08, 0, 0.17);
  chip.grupo.rotation.set(-0.38, 0.16, 0);
  apoyarEnY(chip.grupo, topBaseSimY - 0.004);
  grupo.add(chip.grupo);

  // Llave nueva verde-latón (7-1-5-3-0-8) acostada plana sobre la mesa (nunca de canto/flotando).
  const llaveNueva = crearLlaveSeisDigitos({
    digitos: ['7', '1', '5', '3', '0', '8'],
    escala: 0.21,
    verde: true,
  });
  llaveNueva.grupo.rotation.set(-Math.PI / 2, 0, 0.02);
  llaveNueva.grupo.position.set(0.04, 0, 0.42);
  apoyarEnY(llaveNueva.grupo, mesaY);
  const llaveMesaY = llaveNueva.grupo.position.y;
  llaveNueva.grupo.visible = false;
  grupo.add(llaveNueva.grupo);

  // Puente verde que barre de tu teléfono al del extraño POR DEBAJO de los rostros.
  const puente = crearPuenteDatos3D({
    desde: [-0.30, mesaY + 0.26, 0.10],
    hasta: [0.28, mesaY + 0.26, 0.02],
    altoArco: 0.14,
    colorTubo: 0x10b981,
    colorCuenta: 0x6ee7b7,
    radioTubo: 0.012,
    radioCuenta: 0.022,
  });
  puente.grupo.visible = false;
  grupo.add(puente.grupo);

  // Candado mecánico rojo que cae sobre el escritorio junto al teléfono del extraño al ser expulsado.
  const candado = crearCandadoMecanico({
    colorCuerpo: '#c9333a',
    colorLed: '#ff4d4f',
    escala: 0.24,
  });
  candado.grupo.position.set(0.24, 0, 0.16);
  candado.grupo.rotation.y = -0.22;
  apoyarEnY(candado.grupo, mesaY);
  const candadoReposoY = candado.grupo.position.y;
  candado.grupo.visible = false;
  grupo.add(candado.grupo);

  // Luz verde/dorada suave para resaltar el chip SIM y la llave nueva.
  const luzVerde = new THREE.PointLight(0x5ba689, 0.9, 1.8, 1.5);
  luzVerde.position.set(-0.14, mesaY + 0.56, 0.62);
  grupo.add(luzVerde);

  const planos = [
    {
      ...construirPlanoCine3D('PM_ACCION', { t0: 0, t1: 2.10, objetivo: [-0.04, mesaY + 0.24, 0.08], distancia: 2.38 }),
      encuadre: { tipo: 'PM' },
      desdePos: [-0.62, mesaY + 0.56, 2.32],
      hastaPos: [-0.36, mesaY + 0.48, 2.18],
      desdeObj: [-0.04, mesaY + 0.24, 0.06],
      hastaObj: [-0.06, mesaY + 0.22, 0.10],
      fov: 54,
    },
    {
      ...construirPlanoCine3D('CONTRAPICADO_HEROE', { t0: 2.10, t1: 4.40, objetivo: [0.00, mesaY + 0.18, 0.16], distancia: 2.04 }),
      encuadre: { tipo: 'PR' },
      desdePos: [0.02, mesaY + 0.96, 1.88],
      hastaPos: [0.02, mesaY + 0.90, 1.78],
      desdeObj: [0.00, mesaY + 0.18, 0.16],
      hastaObj: [0.00, mesaY + 0.18, 0.16],
      fov: 54,
      transicionSeg: 0.04,
    },
    {
      ...construirPlanoCine3D('PP_EMOCION', { t0: 4.40, t1: 6.15, objetivo: [0.02, mesaY + 0.26, 0.06], distancia: 2.12 }),
      encuadre: { tipo: 'PP' },
      desdePos: [0.68, mesaY + 0.46, 2.04],
      hastaPos: [0.46, mesaY + 0.42, 1.94],
      desdeObj: [0.02, mesaY + 0.26, 0.06],
      hastaObj: [0.06, mesaY + 0.26, 0.06],
      fov: 52,
      transicionSeg: 0.04,
    },
    {
      ...construirPlanoCine3D('DOLLY_ZOOM_SHOCK', { t0: 6.15, t1: 7.833, objetivo: [0.24, mesaY + 0.24, 0.06], distancia: 1.68 }),
      encuadre: { tipo: 'PP' },
      desdePos: [-0.24, mesaY + 0.58, 1.68],
      hastaPos: [-0.08, mesaY + 0.52, 1.56],
      desdeObj: [0.24, mesaY + 0.24, 0.06],
      hastaObj: [0.28, mesaY + 0.24, 0.06],
      fov: 50,
      transicionSeg: 0.04,
    },
  ];

  return {
    id: 'beat_10',
    look: 'noir_electrico',
    esEscenario: false,
    grupo,
    actualizar(t, _dur, _p, ctxFrame) {
      ctxFrame.fijarPlano?.((planos.find((x) => t >= x.t0 && t < x.t1) || planos[planos.length - 1]).encuadre.tipo);
      ctxFrame.camaraCine.secuenciaPlanos(t, planos);
      if (t < 2.10) fondo.setTono('#244a6e', '#0d1520', 1.12);
      else if (t < 4.40) fondo.setTono('#18624c', '#0b1815', 1.14);
      else if (t < 6.15) fondo.setTono('#1b7054', '#0c1b16', 1.18);
      else fondo.setTono('#5e262e', '#120c12', 1.15);

      // 1) Extracción y brillo dorado del chip SIM (1.40 s).
      const kChip = curvas.easeOutCubic(tramo(t, 1.15, 2.10));
      chip.setExtraccion(kChip);
      chip.setBrilloContactos(0.12 + 0.32 * kChip * (0.8 + 0.2 * Math.sin(t * 7)));

      // 2) Teléfono propio cambia a 'codigo_nuevo_sim' (3.15 s).
      const pideNuevo = t >= 3.15;
      const kNuevo = curvas.easeOutCubic(tramo(t, 3.15, 3.70));
      telPropio.mostrar(
        pideNuevo ? 'codigo_nuevo_sim' : 'bloqueado',
        pideNuevo ? 0.85 + 0.30 * kNuevo : 0.92,
        pideNuevo ? 0x10b981 : 0xef4444,
      );
      telPropio.alumbrar(pideNuevo ? 0.72 + 0.48 * kNuevo : 0.68);

      // 3) Llave nueva verde-latón (7-1-5-3-0-8) acostada limpia sobre la mesa, rodillos orientados al picado para nitidez total.
      if (t >= 2.85) {
        llaveNueva.grupo.visible = true;
        const kNace = curvas.easeOutCubic(tramo(t, 2.85, 3.25));
        const kEntra = curvas.easeInOutCubic(tramo(t, 4.35, 5.10));
        const x = 0.04 + (-0.38 * kEntra);
        const y = llaveMesaY + 0.18 * kEntra;
        const z = 0.42 - 0.32 * kEntra;
        llaveNueva.grupo.position.set(x, y, z);
        llaveNueva.grupo.rotation.set(-Math.PI / 2 * (1 - 0.7 * kEntra), 0, 0.02 * (1 - kEntra));
        llaveNueva.actualizar(tramo(t, 2.90, 3.28), 0.78 + 0.22 * kEntra);
        if (Array.isArray(llaveNueva.anillos)) {
          llaveNueva.anillos.forEach((a) => {
            if (a?.malla) a.malla.rotation.x += 1.02 * (1 - kEntra);
          });
        }
        llaveNueva.grupo.scale.setScalar(0.21 * Math.max(0.01, kNace * (1 - 0.22 * kEntra)));
      } else {
        llaveNueva.grupo.visible = false;
      }

      // 4) Onda verde de expulsión tras pausa (5.20 s).
      const expulsado = t >= 5.20;
      const kExp = curvas.easeOutCubic(tramo(t, 5.20, 5.85));
      puente.grupo.visible = t >= 4.88;
      puente.actualizar(t * 2.2, tramo(t, 4.88, 5.40));
      puente.setColor(0x10b981, expulsado ? 0xa7f3d0 : 0x6ee7b7);

      telExtrano.mostrar(
        expulsado ? 'bloqueado' : 'extrano_nombre',
        expulsado ? 1.12 : 0.96,
        expulsado ? 0xef4444 : 0x38bdf8,
      );
      telExtrano.alumbrar(expulsado ? 1.18 : 0.85);
      telExtrano.grupo.rotation.z = expulsado ? -0.05 * Math.sin(tramo(t, 5.20, 5.60) * Math.PI * 3) * (1 - kExp) : 0;

      if (expulsado) {
        candado.grupo.visible = true;
        const kCaida = curvas.easeOutBounce(tramo(t, 5.20, 5.68));
        candado.grupo.position.set(0.24, candadoReposoY + 0.28 * (1 - kCaida), 0.16);
        candado.setApertura(1 - tramo(t, 5.20, 5.48));
        if (t < 5.56) {
          ctxFrame.destello(0.28 * (1 - tramo(t, 5.20, 5.56)), '#10b981');
        }
      } else {
        candado.grupo.visible = false;
      }

      luzVerde.intensity = t >= 2.85 && t < 5.75 ? 1.55 : 0.85;

      if (t < 2.75) {
        ctxFrame.rotulo('CONSERVA TU CHIP', { color: '#10b981', opacidad: tramo(t, 0.06, 0.30) });
      } else if (t < 4.95) {
        ctxFrame.rotulo('LLAVE · 715 308', { color: '#10b981', opacidad: tramo(t, 2.75, 3.00) });
      } else {
        ctxFrame.rotulo('EXPULSADO AL INSTANTE', { color: '#10b981', opacidad: tramo(t, 4.95, 5.22) });
      }
    },
  };
}
