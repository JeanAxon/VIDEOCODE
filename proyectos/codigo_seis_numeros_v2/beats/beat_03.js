// Beat 03 (8.07 s · noir_electrico · Sala nocturna -> Red de cadena)
// "Te preguntas cómo entraron usando el número real de tu propia hermana. Porque a ella le robaron la cuenta minutos antes con este mismo truco."
import * as THREE from 'three';
import {
  construirPlanoCine3D,
  curvas,
  lim,
} from '@libreria/estudio3d/index.js';
import {
  crearPlataformaEstudio,
  crearTelefonoProcedural,
  crearLlaveSeisDigitos,
  crearCandadoMecanico,
  crearPedestalTelefono,
  crearPuenteDatos3D,
  apoyarEnY,
} from '../utileria/piezas_estafa.js';
import { crearEscenarioSalaNocturna } from '../utileria/escenarios_noche.js';
import { crearMarcoFotoPerfil, crearRedCadenaNodos } from '../utileria/piezas_mecanismo.js';

const tramo = (t, a, b) => lim((t - a) / Math.max(0.001, b - a), 0, 1);

export function crearBeat03(ctx) {
  const grupo = new THREE.Group();
  grupo.name = 'beat_03';

  // Mitad A (0..4.05 s): Sala nocturna centrada en teléfono con chat de hermana + marco_foto_perfil héroe.
  const grupoSala = new THREE.Group();
  const sala = crearEscenarioSalaNocturna({ conSofa: true, calidezInicial: 0.68 });
  grupoSala.add(sala.grupo);

  const pedIzq = crearPedestalTelefono({ altura: 0.80, radio: 0.23, color: '#1f2630' });
  pedIzq.grupo.position.set(-0.34, 0, -0.06);
  const pedDer = crearPedestalTelefono({ altura: 0.80, radio: 0.23, color: '#242b36' });
  pedDer.grupo.position.set(0.34, 0, -0.08);
  grupoSala.add(pedIzq.grupo, pedDer.grupo);

  const telPropio = crearTelefonoProcedural({
    alto: 0.62,
    pantalla: 'chat_hermana_error',
    brillo: 1.08,
    conBase: true,
    colorMarco: '#a8b6c7',
    colorFunda: '#285259',
  });
  telPropio.luzPantalla.position.set(0, 0.35, telPropio.alto * 0.65);
  telPropio.mallaPant.material.clearcoat = 0.04;
  telPropio.mallaPant.material.roughness = 0.72;
  telPropio.grupo.position.set(-0.34, 0, -0.06);
  telPropio.grupo.rotation.y = 0.20;
  apoyarEnY(telPropio.grupo, pedIzq.superficieY);
  grupoSala.add(telPropio.grupo);

  const marcoHerm = crearMarcoFotoPerfil({ retrato: 'hermana', escala: 0.96, conPeana: true });
  marcoHerm.grupo.position.set(0.34, 0, -0.08);
  marcoHerm.grupo.rotation.y = -0.20;
  apoyarEnY(marcoHerm.grupo, pedDer.superficieY);
  grupoSala.add(marcoHerm.grupo);

  const puenteSala = crearPuenteDatos3D({
    desde: [-0.20, pedIzq.superficieY + 0.32, -0.04],
    hasta: [0.22, pedDer.superficieY + 0.32, -0.06],
    altoArco: 0.28,
    colorTubo: 0xcfa963,
    colorCuenta: 0xe6d4a3,
    radioTubo: 0.009,
    radioCuenta: 0.017,
  });
  grupoSala.add(puenteSala.grupo);
  grupo.add(grupoSala);

  // Mitad B (4.05..8.07 s): Plataforma oscura con red_cadena_nodos héroe + candado rojo + llave viajera.
  const grupoRed = new THREE.Group();
  const plat = crearPlataformaEstudio({ radio: 4.2 });
  grupoRed.add(plat);

  const red = crearRedCadenaNodos({ escala: 0.96 });
  red.grupo.position.set(0, 0, 0);
  apoyarEnY(red.grupo, 0);
  grupoRed.add(red.grupo);

  const candHerm = crearCandadoMecanico({ colorCuerpo: '#a84a4d', colorLed: '#d47c7c', escala: 0.38 });
  candHerm.grupo.position.set(-0.74, 0.78, -0.02);
  grupoRed.add(candHerm.grupo);

  const llave = crearLlaveSeisDigitos({ digitos: ['4', '8', '2', '9', '1', '7'], escala: 0.36 });
  grupoRed.add(llave.grupo);

  const luzRed = new THREE.PointLight(0xc96f6f, 0.9, 3.2, 1.4);
  luzRed.position.set(-0.55, 1.35, 0.55);
  grupoRed.add(luzRed);

  grupoRed.visible = false;
  grupo.add(grupoRed);

  const planos = [
    {
      ...construirPlanoCine3D('PP_EMOCION', { t0: 0, t1: 1.90, objetivo: [-0.28, 1.12, -0.06], distancia: 1.42 }),
      encuadre: { tipo: 'PP' },
      desdePos: [-0.14, 1.24, 1.34],
      hastaPos: [-0.22, 1.20, 1.16],
      desdeObj: [-0.30, 1.12, -0.06],
      hastaObj: [-0.26, 1.12, -0.06],
      fov: 48,
    },
    {
      ...construirPlanoCine3D('ORBITA_REVELACION', { t0: 1.90, t1: 4.05, objetivo: [0.02, 1.10, -0.08], distancia: 2.08 }),
      tipo: 'orbita',
      encuadre: { tipo: 'PM' },
      centro: [0.02, 1.10, -0.08],
      radio: 2.06,
      altura: 0.28,
      anguloInicio: -0.22,
      anguloFin: 0.20,
      fov: 54,
      transicionSeg: 0.35,
    },
    {
      ...construirPlanoCine3D('PM_ACCION', { t0: 4.05, t1: 6.10, objetivo: [-0.10, 0.62, -0.10], distancia: 2.75 }),
      encuadre: { tipo: 'PM' },
      desdePos: [-0.18, 1.34, 2.66],
      hastaPos: [-0.08, 1.18, 2.28],
      desdeObj: [-0.08, 0.56, -0.10],
      hastaObj: [-0.22, 0.60, -0.12],
      fov: 52,
    },
    {
      ...construirPlanoCine3D('HOLANDES_TENSION', { t0: 6.10, t1: 8.07, objetivo: [-0.38, 0.58, 0.0], distancia: 1.82 }),
      encuadre: { tipo: 'PR' },
      desdePos: [-0.54, 1.02, 1.78],
      hastaPos: [-0.14, 0.98, 1.62],
      desdeObj: [-0.46, 0.54, -0.02],
      hastaObj: [-0.18, 0.54, 0.08],
      roll: -0.07,
      fov: 48,
    },
  ];

  return {
    id: 'beat_03',
    look: 'noir_electrico',
    esEscenario: true,
    grupo,
    actualizar(t, _dur, _p, ctxFrame) {
      ctxFrame.fijarPlano?.((planos.find((x) => t >= x.t0 && t < x.t1) || planos[planos.length - 1]).encuadre.tipo);
      ctxFrame.camaraCine.secuenciaPlanos(t, planos);

      const enSala = t < 4.05;
      grupoSala.visible = enSala;
      grupoRed.visible = !enSala;

      if (enSala) {
        sala.actualizar(t);
        const kErr = Math.sin(tramo(t, 1.55, 2.85) * Math.PI);
        marcoHerm.grupo.rotation.z = -0.05 * kErr;
        marcoHerm.setGlow(0xcfa963, 0.55 + 0.55 * tramo(t, 1.85, 2.60));
        puenteSala.grupo.visible = t >= 1.35;
        puenteSala.actualizar(t * 1.5, tramo(t, 1.35, 2.25));
      } else {
        const tR = t - 4.05;
        red.actualizar(tR * 1.4, t < 6.10 ? 1 : 2, true);

        // Candado cae suavemente sobre el marco de HERMANA (node 0).
        const kC = curvas.easeOutBounce(tramo(t, 4.15, 4.55));
        candHerm.grupo.position.y = 0.78 + (1 - kC) * 0.65;
        candHerm.setApertura(1 - tramo(t, 4.15, 4.30));

        // Llave dorada viaja desde HERMANA hacia TÚ.
        const uK = curvas.easeInOutCubic(tramo(t, 6.08, 7.65));
        llave.grupo.visible = t >= 5.85;
        if (llave.grupo.visible) {
          llave.grupo.position.set(
            -0.74 + uK * 0.50,
            0.56 + Math.sin(uK * Math.PI) * 0.24,
            0.16 + uK * 0.12,
          );
          llave.grupo.rotation.set(0.15, 0.1, 0.22 - uK * 0.40);
          llave.actualizar(tramo(t, 6.1, 7.4), 0.75);
        }
      }

      if (t < 1.90) {
        ctxFrame.rotulo('¿NÚMERO REAL?', { color: '#e6b64c', opacidad: tramo(t, 0.05, 0.28) });
      } else if (t < 4.05) {
        ctxFrame.rotulo('ERA TU HERMANA', { color: '#e6b64c', opacidad: tramo(t, 1.90, 2.15) });
      } else if (t < 6.10) {
        ctxFrame.rotulo('TAMBIÉN LE PASÓ', { color: '#ef4444', opacidad: tramo(t, 4.05, 4.30) });
      } else {
        ctxFrame.rotulo('ROBO EN CADENA', { color: '#ef4444', opacidad: tramo(t, 6.10, 6.32) });
      }
    },
  };
}
