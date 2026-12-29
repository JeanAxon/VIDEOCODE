// Beat 06 (8.9 s · alerta_dramatica · Cuarto de madrugada · suspenso 5.77–6.38 s)
// "Y ni siquiera hace falta contestarle un mensaje para caer en esto. La llamada llega de madrugada y cae directo a tu buzón sin avisarte."
import * as THREE from 'three';
import {
  construirPlanoCine3D,
  curvas,
  lim,
} from '@libreria/estudio3d/index.js';
import { crearEscenarioCuartoMadrugada } from '../utileria/escenarios_noche.js';
import {
  crearPuenteDatos3D,
  apoyarEnY,
  formaRedondeada,
} from '../utileria/piezas_estafa.js';
import { crearContestadorBuzonVoz } from '../utileria/piezas_mecanismo.js';

const tramo = (t, a, b) => lim((t - a) / Math.max(0.001, b - a), 0, 1);

/** Ondas concéntricas muy finas y translúcidas para sugerir vibración/timbre sin rayas sólidas. */
function crearAnillosTimbreSuaves({ color = '#ef4444', radioBase = 0.09 } = {}) {
  const g = new THREE.Group();
  const col = new THREE.Color(color);
  const anillos = [0, 1, 2].map(() => {
    const mat = new THREE.MeshBasicMaterial({
      color: col,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const m = new THREE.Mesh(new THREE.RingGeometry(radioBase, radioBase + 0.0045, 48), mat);
    m.rotation.x = -Math.PI / 2;
    g.add(m);
    return { m, mat };
  });
  return {
    grupo: g,
    poner(intensidad = 0, t = 0) {
      g.visible = intensidad > 0.02;
      if (!g.visible) return;
      anillos.forEach((a, i) => {
        const fase = ((t * 0.85) + i / anillos.length) % 1;
        const sc = 0.85 + fase * 1.25;
        a.m.scale.setScalar(sc);
        a.m.position.y = fase * 0.014;
        a.mat.opacity = Math.sin(fase * Math.PI) * 0.28 * Math.min(1, intensidad);
      });
    },
  };
}

export function crearBeat06(ctx) {
  const grupo = new THREE.Group();
  grupo.name = 'beat_06';

  const cuarto = crearEscenarioCuartoMadrugada();
  const topBuroY = cuarto.topBuroY;
  grupo.add(cuarto.grupo);

  // Eliminar reflejo especular sobre la pantalla de llamada_madrugada en el buró.
  cuarto.telefono.luzPantalla.position.set(0, 0.35, cuarto.telefono.alto * 0.65);
  cuarto.telefono.mallaPant.material.clearcoat = 0.04;
  cuarto.telefono.mallaPant.material.roughness = 0.72;

  // Cama limpia con sábana bien tendida (el protagonismo queda en el cuarto 03:17, el teléfono y el desvío al buzón).

  // Base lateral oscura para el contestador / buzón de voz (alineada a topBuroY, apoyada en y = 0).
  const mesitaBuzon = new THREE.Group();
  mesitaBuzon.name = 'base_buzon_nocturna';
  const matBase = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.42, roughness: 0.46 });
  const tapaGeo = new THREE.ExtrudeGeometry(formaRedondeada(0.46, 0.38, 0.018), {
    depth: 0.028,
    bevelEnabled: true,
    bevelThickness: 0.005,
    bevelSize: 0.005,
    bevelSegments: 2,
  });
  tapaGeo.rotateX(Math.PI / 2);
  tapaGeo.center();
  const tapaM = new THREE.Mesh(tapaGeo, matBase);
  tapaM.position.y = topBuroY - 0.018;
  tapaM.castShadow = true;
  tapaM.receiveShadow = true;
  const fusteM = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.046, topBuroY - 0.056, 20),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.65, roughness: 0.34 }),
  );
  fusteM.position.y = (topBuroY - 0.056) / 2 + 0.022;
  fusteM.castShadow = true;
  const pieM = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.16, 0.028, 28),
    matBase,
  );
  pieM.position.y = 0.014;
  pieM.receiveShadow = true;
  mesitaBuzon.add(tapaM, fusteM, pieM);
  mesitaBuzon.position.set(1.34, 0, -0.78);
  apoyarEnY(mesitaBuzon, 0);
  grupo.add(mesitaBuzon);
  const topMesitaY = new THREE.Box3().setFromObject(mesitaBuzon).max.y;

  // Contestador / buzón de voz PBR proporcionado sobre la mesita derecha.
  const buzon = crearContestadorBuzonVoz({ escala: 0.50 });
  buzon.grupo.position.set(1.34, 0, -0.78);
  buzon.grupo.rotation.y = -0.34;
  apoyarEnY(buzon.grupo, topMesitaY);
  buzon.setPiloto('#64748b', 0.25);
  buzon.resaltarTeclas([], '#ef4444', 0);
  grupo.add(buzon.grupo);

  // Anillos muy finos y translúcidos de vibración de llamada sobre el celular del buró.
  const timbre = crearAnillosTimbreSuaves({ color: '#ef4444', radioBase: 0.085 });
  timbre.grupo.position.set(0.90, topBuroY + 0.026, -0.96);
  timbre.grupo.visible = false;
  grupo.add(timbre.grupo);

  // Haz rojo de desvío silencioso desde el teléfono dormido al buzón de voz.
  const puenteDesvio = crearPuenteDatos3D({
    desde: [0.92, topBuroY + 0.04, -0.94],
    hasta: [1.26, topMesitaY + 0.10, -0.78],
    altoArco: 0.24,
    colorTubo: 0xef4444,
    colorCuenta: 0xfca5a5,
    radioTubo: 0.011,
    radioCuenta: 0.018,
  });
  puenteDesvio.grupo.visible = false;
  grupo.add(puenteDesvio.grupo);

  // Acento rojo/ámbar sobre el buzón y relleno lunar frío suave para separar cabecera, cuadro y cobija.
  const luzBuzon = new THREE.PointLight(0xef4444, 0.35, 2.6, 1.4);
  luzBuzon.position.set(1.28, topMesitaY + 0.44, -0.32);
  const luzLunaRostro = new THREE.PointLight(0x88b8f0, 1.85, 4.4, 1.35);
  luzLunaRostro.position.set(-0.36, 1.65, 0.25);
  grupo.add(luzBuzon, luzLunaRostro);

  const planos = [
    {
      ...construirPlanoCine3D('PG_ESTABLECIMIENTO', { t0: 0, t1: 2.25, objetivo: [0.02, 0.78, -0.96], distancia: 3.42 }),
      encuadre: { tipo: 'PG' },
      desdePos: [-0.24, 1.56, 2.86],
      hastaPos: [-0.08, 1.46, 2.64],
      desdeObj: [-0.04, 0.80, -0.96],
      hastaObj: [0.02, 0.78, -0.96],
      fov: 56,
    },
    {
      ...construirPlanoCine3D('PM_ACCION', { t0: 2.25, t1: 4.45, objetivo: [0.80, topBuroY + 0.08, -0.96], distancia: 1.08 }),
      encuadre: { tipo: 'PM' },
      desdePos: [0.28, topBuroY + 0.56, 0.14],
      hastaPos: [0.64, topBuroY + 0.44, -0.02],
      desdeObj: [0.76, topBuroY + 0.08, -0.96],
      hastaObj: [0.86, topBuroY + 0.08, -0.95],
      fov: 46,
      transicionSeg: 0.04,
    },
    {
      ...construirPlanoCine3D('HOLANDES_TENSION', { t0: 4.45, t1: 6.65, objetivo: [1.06, topMesitaY + 0.14, -0.84], distancia: 1.84 }),
      encuadre: { tipo: 'PR' },
      desdePos: [1.78, topMesitaY + 0.88, 0.88],
      hastaPos: [1.56, topMesitaY + 0.74, 0.76],
      desdeObj: [1.04, topMesitaY + 0.14, -0.88],
      hastaObj: [1.10, topMesitaY + 0.14, -0.82],
      fov: 56,
      transicionSeg: 0.04,
    },
    {
      ...construirPlanoCine3D('PP_EMOCION', { t0: 6.65, t1: 8.90, objetivo: [1.32, topMesitaY + 0.14, -0.78], distancia: 1.02 }),
      encuadre: { tipo: 'PP' },
      desdePos: [0.88, topMesitaY + 0.34, 0.22],
      hastaPos: [1.06, topMesitaY + 0.28, 0.06],
      desdeObj: [1.30, topMesitaY + 0.14, -0.78],
      hastaObj: [1.33, topMesitaY + 0.14, -0.78],
      fov: 46,
      transicionSeg: 0.04,
    },
  ];

  return {
    id: 'beat_06',
    look: 'alerta_dramatica',
    esEscenario: true,
    grupo,
    actualizar(t, _dur, _p, ctxFrame) {
      ctxFrame.fijarPlano?.((planos.find((x) => t >= x.t0 && t < x.t1) || planos[planos.length - 1]).encuadre.tipo);
      ctxFrame.camaraCine.secuenciaPlanos(t, planos);
      luzLunaRostro.color.set(t < 2.25 ? 0x88b8f0 : t < 4.45 ? 0xe6b47a : t < 6.65 ? 0xc47058 : 0xef5a5a);
      luzLunaRostro.intensity = t < 2.25 ? 2.1 : t < 4.45 ? 2.4 : t < 6.65 ? 1.85 : 2.35;

      // Protagonismo en el reloj 03:17, vibración del teléfono y desvío silencioso al buzón.

      // Reloj 03:17 parpadea sutilmente al ritmo del tictac (0.6 s).
      const pulsoReloj = 1 + 0.025 * Math.sin(t * 6.28);
      cuarto.relojDigital.scale.setScalar(1.38 * (t >= 0.6 ? pulsoReloj : 1));

      // Vibración del celular de madrugada (3.1 s celular_vibrar -> 5.75 s pausa dramática).
      const vibrando = t >= 3.05 && t < 6.15 ? 1 - 0.55 * tramo(t, 5.75, 6.15) : 0;
      cuarto.actualizar(t, vibrando);
      cuarto.telefono.alumbrar(
        t < 2.25
          ? 0.35 + 0.15 * Math.sin(t * 2.4)
          : t < 3.05
            ? 0.78 + 0.20 * Math.sin(t * 4.5)
            : 0.98 + 0.35 * vibrando * Math.sin(t * 18),
      );
      timbre.poner(vibrando * (0.6 + 0.4 * Math.sin(t * 14)), t);

      // Durante la pausa larga (5.77–6.38 s) se apaga la vibración; a 6.38 s cae el haz rojo al buzón.
      const desvioActivo = t >= 6.22;
      const kDesvio = curvas.easeOutCubic(tramo(t, 6.22, 6.95));
      puenteDesvio.grupo.visible = t >= 5.55;
      puenteDesvio.actualizar(t * 2.0, t >= 5.55 && t < 6.22 ? 0.35 : kDesvio);

      if (desvioActivo) {
        const pulsoGrab = 0.5 + 0.5 * Math.sin(t * 10);
        const empujeFinal = t >= 6.65 ? 1.55 : 1.15;
        buzon.setPiloto('#ef4444', (t >= 6.65 ? 1.85 : 1.5) + 0.95 * pulsoGrab);
        buzon.setOnda(t, '#ef4444', 'GRABANDO · BUZÓN');
        buzon.resaltarTeclas(['0'], '#ef4444', (t >= 6.65 ? 1.15 : 0.85) * pulsoGrab);
        luzBuzon.intensity = empujeFinal + 0.75 * pulsoGrab;
      } else if (t >= 5.38) {
        buzon.setPiloto('#f59e0b', 1.1);
        buzon.setOnda(t, '#f59e0b', 'DESVÍO ACTIVO');
        luzBuzon.intensity = 0.65;
      } else if (t >= 4.45) {
        buzon.setPiloto('#f59e0b', 0.65);
        buzon.setOnda(t * 0.6, '#f59e0b', 'DESVÍO LISTO');
        luzBuzon.intensity = 0.48;
      } else {
        buzon.setPiloto('#64748b', 0.22);
        buzon.setOnda(t * 0.2, '#64748b', 'EN ESPERA');
        luzBuzon.intensity = 0.22;
      }

      if (t >= 6.22 && t < 6.52) {
        ctxFrame.destello(0.18 * (1 - tramo(t, 6.22, 6.52)), '#ef4444');
      }

      if (t < 2.25) {
        ctxFrame.rotulo('03:17 · MADRUGADA', { color: '#ef4444', opacidad: tramo(t, 0.14, 0.36) });
      } else if (t < 4.45) {
        ctxFrame.rotulo('LLAMADA DE MADRUGADA', { color: '#e6b64c', opacidad: tramo(t, 2.25, 2.43) });
      } else if (t < 6.65) {
        ctxFrame.rotulo('SE DESVÍA SIN SONAR', { color: '#f59e0b', opacidad: tramo(t, 4.45, 4.63) });
      } else {
        ctxFrame.rotulo('DIRECTO A TU BUZÓN', { color: '#ef4444', opacidad: tramo(t, 6.65, 6.83) });
      }
    },
  };
}
