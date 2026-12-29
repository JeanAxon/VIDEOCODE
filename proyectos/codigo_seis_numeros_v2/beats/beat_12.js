// Beat 12 (7.9 s · alerta_dramatica · Mesa oscura PBR)
// "El error grave es esperar siete días sin pedir antes tu código nuevo. Entonces le regalas toda la semana usando tu foto con tu familia."
import * as THREE from 'three';
import {
  construirPlanoCine3D,
  curvas,
  lim,
} from '@libreria/estudio3d/index.js';
import {
  crearPlataformaEstudio,
  crearMesaEscritorioPBR,
  apoyarEnY,
  formaRedondeada,
} from '../utileria/piezas_estafa.js';
import {
  crearCalendarioSieteDias,
  crearChipSimConBandeja,
  crearRedCadenaNodos,
  crearMarcoFotoPerfil,
} from '../utileria/piezas_mecanismo.js';

const tramo = (t, a, b) => lim((t - a) / Math.max(0.001, b - a), 0, 1);

export function crearBeat12(_ctx) {
  const grupo = new THREE.Group();
  grupo.name = 'beat_12';

  const plat = crearPlataformaEstudio({ radio: 4.2 });
  const mesa = crearMesaEscritorioPBR({ ancho: 3.4, fondo: 1.15, altura: 0.78 });
  const mesaY = mesa.superficieY;
  grupo.add(plat, mesa.grupo);

  // Tarima oscura PBR trasera para elevar la red familiar sobre el calendario (0 flotación).
  const tarima = new THREE.Mesh(
    new THREE.ExtrudeGeometry(formaRedondeada(1.38, 0.42, 0.024), {
      depth: 0.24,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.008,
      bevelSegments: 2,
    }).rotateX(Math.PI / 2).center(),
    new THREE.MeshStandardMaterial({ color: 0x162030, metalness: 0.48, roughness: 0.42 }),
  );
  tarima.name = 'tarima_red';
  tarima.position.set(0.0, mesaY + 0.08, -0.32);
  tarima.receiveShadow = true;
  tarima.castShadow = true;
  apoyarEnY(tarima, mesaY);
  const tarimaTopY = new THREE.Box3().setFromObject(tarima).max.y;
  grupo.add(tarima);

  // Red de cadena de nodos sobre la tarima (Hermana -> Tú -> Hijo -> Primo).
  const red = crearRedCadenaNodos({ escala: 0.58 });
  red.grupo.position.set(0.0, 0, -0.32);
  apoyarEnY(red.grupo, tarimaTopY);
  grupo.add(red.grupo);

  // Calendario flip de 7 días al frente-izquierda (voltea de DÍA 1 a DÍA 7).
  const cal = crearCalendarioSieteDias({ escala: 0.72, conCandado: true });
  cal.grupo.position.set(-0.22, 0, 0.28);
  cal.grupo.rotation.y = 0.12;
  apoyarEnY(cal.grupo, mesaY);
  grupo.add(cal.grupo);

  // Bandeja SIM VACÍA y apagada al frente-derecha (ocultando simGroup se apaga también el brillo dorado).
  const chipVacio = crearChipSimConBandeja({ escala: 0.72 });
  chipVacio.simGroup.visible = false;
  chipVacio.setBrilloContactos(0);
  chipVacio.grupo.position.set(0.28, 0, 0.28);
  chipVacio.grupo.rotation.y = -0.22;
  apoyarEnY(chipVacio.grupo, mesaY);
  grupo.add(chipVacio.grupo);

  // Marco-careta de tu foto apoyado con peana en la mesa, recorriendo frente a los nodos familiares.
  const marcoTu = crearMarcoFotoPerfil({ retrato: 'tu', escala: 0.54, conPeana: true });
  marcoTu.grupo.position.set(-0.18, 0, 0.04);
  apoyarEnY(marcoTu.grupo, mesaY);
  const marcoTuReposoY = marcoTu.grupo.position.y;
  marcoTu.grupo.visible = false;
  grupo.add(marcoTu.grupo);

  // Luces dramáticas de alerta roja sobre la red + acento cálido en el calendario.
  const luzRojaRed = new THREE.PointLight(0xef4444, 0.45, 2.4, 1.5);
  luzRojaRed.position.set(0.08, mesaY + 0.68, 0.28);
  const luzCal = new THREE.PointLight(0xf59e0b, 1.05, 1.8, 1.5);
  luzCal.position.set(-0.18, mesaY + 0.48, 0.74);
  const luzMarco = new THREE.PointLight(0xffe6e6, 0.85, 1.4, 1.6);
  luzMarco.position.set(0.0, mesaY + 0.40, 0.58);
  grupo.add(luzRojaRed, luzCal, luzMarco);

  const planos = [
    {
      ...construirPlanoCine3D('HOLANDES_TENSION', { t0: 0, t1: 3.45, objetivo: [0.02, mesaY + 0.26, 0.12], distancia: 2.34 }),
      encuadre: { tipo: 'PR' },
      desdePos: [-0.34, mesaY + 0.54, 2.36],
      hastaPos: [0.22, mesaY + 0.46, 2.08],
      desdeObj: [-0.04, mesaY + 0.26, 0.10],
      hastaObj: [0.04, mesaY + 0.26, 0.12],
      roll: -0.05,
      fov: 56,
    },
    {
      ...construirPlanoCine3D('PG_ESTABLECIMIENTO', { t0: 3.45, t1: 5.65, objetivo: [0.0, mesaY + 0.40, -0.06], distancia: 2.64 }),
      encuadre: { tipo: 'PG' },
      desdePos: [-0.06, mesaY + 0.96, 2.68],
      hastaPos: [0.04, mesaY + 0.88, 2.52],
      desdeObj: [0.0, mesaY + 0.40, -0.06],
      hastaObj: [0.02, mesaY + 0.42, -0.10],
      fov: 56,
      transicionSeg: 0.36,
    },
    {
      ...construirPlanoCine3D('PP_EMOCION', { t0: 5.65, t1: 7.90, objetivo: [0.14, mesaY + 0.36, -0.10], distancia: 1.50 }),
      encuadre: { tipo: 'PP' },
      desdePos: [0.04, mesaY + 0.52, 1.56],
      hastaPos: [0.24, mesaY + 0.48, 1.44],
      desdeObj: [0.08, mesaY + 0.34, -0.10],
      hastaObj: [0.28, mesaY + 0.36, -0.16],
      fov: 49,
      transicionSeg: 0.36,
    },
  ];

  return {
    id: 'beat_12',
    look: 'alerta_dramatica',
    esEscenario: false,
    grupo,
    actualizar(t, _dur, _p, ctxFrame) {
      ctxFrame.fijarPlano?.((planos.find((x) => t >= x.t0 && t < x.t1) || planos[planos.length - 1]).encuadre.tipo);
      ctxFrame.camaraCine.secuenciaPlanos(t, planos);

      // Las 7 hojas del calendario voltean rápido en abanico desde 0.45 s hasta 3.35 s.
      const kDias = curvas.easeInOutCubic(tramo(t, 0.45, 3.35));
      cal.setDia(kDias * 6);
      if (cal.candado) {
        const vibra = t >= 1.05 && t < 3.6 ? Math.sin(t * 16) * 0.10 : 0;
        cal.candado.grupo.rotation.z = vibra;
      }

      // La red de nodos despierta en rojo alerta al no pedir el código nuevo.
      const enAlerta = t >= 3.55;
      const pasos = t < 3.55 ? 0 : Math.min(3, Math.floor(tramo(t, 3.55, 5.45) * 3.4) + 1);
      red.actualizar(t * 1.4, pasos, enAlerta);
      luzRojaRed.intensity = enAlerta ? 1.55 + 0.35 * Math.sin(t * 7) : 0.35;

      // Marco-careta de 'tu' se desliza apoyado sobre la mesa frente a los familiares (4.75..7.65 s).
      if (t >= 4.75) {
        marcoTu.grupo.visible = true;
        const kRec = curvas.easeInOutCubic(tramo(t, 4.75, 7.65));
        const xM = -0.34 + 0.78 * kRec;
        marcoTu.grupo.position.set(xM, marcoTuReposoY, 0.02 + Math.sin(kRec * Math.PI * 2) * 0.04);
        marcoTu.grupo.rotation.set(0, -0.18 * (kRec - 0.5), Math.sin(t * 6.5) * 0.025);
        marcoTu.setGlow(0xef4444, 0.85 + 0.35 * Math.sin(t * 9));
        luzMarco.position.set(xM, mesaY + 0.38, 0.48);
        luzMarco.intensity = 1.05;
      } else {
        marcoTu.grupo.visible = false;
        luzMarco.intensity = 0;
      }

      if (t >= 4.78 && t < 5.14) {
        ctxFrame.destello(0.18 * (1 - tramo(t, 4.78, 5.14)), '#ef4444');
      }

      if (t < 3.45) {
        ctxFrame.rotulo('ERROR: ESPERAR 7 DÍAS', { color: '#ef4444', opacidad: tramo(t, 0.06, 0.30) });
      } else if (t < 5.65) {
        ctxFrame.rotulo('TODA LA SEMANA EXPUESTO', { color: '#ef4444', opacidad: tramo(t, 3.45, 3.70) });
      } else {
        ctxFrame.rotulo('NO ESPERES 7 DÍAS', { color: '#ef4444', opacidad: tramo(t, 5.65, 5.90) });
      }
    },
  };
}
