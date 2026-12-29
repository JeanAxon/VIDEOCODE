// Beat 01 (7.0 s · noir_electrico · Sala nocturna)
// "Mandas ese código de seis números y tu WhatsApp se cierra ese minuto. En otro teléfono un extraño ya usa tu nombre."
import * as THREE from 'three';
import {
  crearPersonajeEstudio3D,
  construirPlanoCine3D,
  crearEfectosAtmosfera3D,
  curvas,
  lim,
} from '@libreria/estudio3d/index.js';
import {
  crearTelefonoProcedural,
  crearLlaveSeisDigitos,
  crearCandadoMecanico,
  crearPedestalTelefono,
  crearPuenteDatos3D,
  apoyarEnY,
} from '../utileria/piezas_estafa.js';
import { crearEscenarioSalaNocturna } from '../utileria/escenarios_noche.js';

const tramo = (t, a, b) => lim((t - a) / Math.max(0.001, b - a), 0, 1);

export function crearBeat01(ctx) {
  const grupo = new THREE.Group();
  grupo.name = 'beat_01';

  const sala = crearEscenarioSalaNocturna({ conSofa: true, calidezInicial: 0.72 });
  grupo.add(sala.grupo);

  // Partículas sutiles al fondo (pequeñas, lejos de cámara para no parecer burbujas sobre rostros).
  const atmosfera = crearEfectosAtmosfera3D({
    tipo: 'polvo_dorado',
    cantidad: 16,
    area: [3.2, 2.0, 1.2],
    color: 0x7dd3fc,
    conRayos: false,
    semilla: 11,
  });
  atmosfera.grupo.scale.setScalar(0.28);
  atmosfera.grupo.position.set(0, 1.0, -1.25);
  grupo.add(atmosfera.grupo);

  const sinReflejo = (tel) => {
    tel.luzPantalla.position.set(0, 0.35, tel.alto * 0.65);
    tel.mallaPant.material.clearcoat = 0.04;
    tel.mallaPant.material.roughness = 0.72;
  };

  // Pedestales separados 0.96 m en X (anti-solape >= 0.70 m).
  const pedIzq = crearPedestalTelefono({ altura: 0.80, radio: 0.22, color: '#1a2538' });
  pedIzq.grupo.position.set(-0.48, 0, -0.14);
  const pedDer = crearPedestalTelefono({ altura: 0.80, radio: 0.22, color: '#182233' });
  pedDer.grupo.position.set(0.48, 0, -0.14);
  grupo.add(pedIzq.grupo, pedDer.grupo);

  const telPropio = crearTelefonoProcedural({
    alto: 0.60,
    pantalla: 'sms_codigo',
    brillo: 1.08,
    conBase: true,
    colorMarco: '#a8b6c7',
    colorFunda: '#1f5e66',
  });
  sinReflejo(telPropio);
  telPropio.grupo.position.set(-0.48, 0, -0.14);
  telPropio.grupo.rotation.y = 0.20;
  apoyarEnY(telPropio.grupo, pedIzq.superficieY);
  grupo.add(telPropio.grupo);

  const telExtrano = crearTelefonoProcedural({
    alto: 0.60,
    pantalla: 'extrano_nombre',
    brillo: 0.24,
    conBase: true,
    colorMarco: '#6b7a8c',
    colorFunda: '#18212e',
  });
  sinReflejo(telExtrano);
  telExtrano.grupo.position.set(0.48, 0, -0.14);
  telExtrano.grupo.rotation.y = -0.18;
  apoyarEnY(telExtrano.grupo, pedDer.superficieY);
  grupo.add(telExtrano.grupo);

  // Candado mecánico rojo compacto en la esquina inferior-derecha del teléfono (texto 100 % legible).
  const candadoRojo = crearCandadoMecanico({
    colorCuerpo: '#c9333a',
    colorLed: '#ff4d4f',
    escala: 0.22,
  });
  candadoRojo.grupo.position.set(-0.29, pedIzq.superficieY, 0.06);
  candadoRojo.grupo.rotation.y = 0.14;
  const boxCand = new THREE.Box3().setFromObject(candadoRojo.grupo);
  const candAltoBase = pedIzq.superficieY - boxCand.min.y;
  candadoRojo.grupo.position.y += candAltoBase;
  candadoRojo.grupo.visible = false;
  grupo.add(candadoRojo.grupo);

  // Puente de datos cian arqueado entre los teléfonos (sobre la cabeza de 'tú', bajo el cortinero).
  const puente = crearPuenteDatos3D({
    desde: [-0.46, 1.44, -0.10],
    hasta: [0.46, 1.44, -0.10],
    altoArco: 1.08,
    colorTubo: 0x38bdf8,
    colorCuenta: 0xfcd34d,
    radioTubo: 0.011,
    radioCuenta: 0.020,
  });
  grupo.add(puente.grupo);

  const llave = crearLlaveSeisDigitos({
    digitos: ['4', '8', '2', '9', '1', '7'],
    escala: 0.24,
  });
  grupo.add(llave.grupo);

  // Elenco: 'tú' centrado entre los dos teléfonos (ambos brazos visibles y cero choque con sofá).
  const tu = crearPersonajeEstudio3D({ ...ctx.elenco.tu, expresion: 'neutral' });
  tu.grupo.position.set(0.0, 0, -0.54);
  tu.grupo.rotation.y = 0.04;
  apoyarEnY(tu.grupo, 0);
  grupo.add(tu.grupo);

  const extrano = crearPersonajeEstudio3D({ ...ctx.elenco.extrano, expresion: 'smug' });
  extrano.grupo.position.set(0.72, 0, -0.66);
  extrano.grupo.rotation.y = -0.52;
  apoyarEnY(extrano.grupo, 0);
  grupo.add(extrano.grupo);

  // 4 planos PLANOS_CINE_3D ajustados al interior de sala (2 cambios claros en primeros 3 s, nunca > 2.5 s sin evento).
  const planos = [
    {
      ...construirPlanoCine3D('PM_ACCION', { t0: 0, t1: 1.15, objetivo: [0.0, 1.34, -0.22], distancia: 3.05 }),
      encuadre: { tipo: 'PM' },
      desdePos: [0.0, 1.56, 2.94],
      hastaPos: [-0.02, 1.54, 2.76],
      desdeObj: [0.0, 1.34, -0.22],
      hastaObj: [0.0, 1.36, -0.20],
      fov: 58,
    },
    {
      ...construirPlanoCine3D('HOLANDES_TENSION', { t0: 1.15, t1: 2.20, objetivo: [0.0, 1.98, -0.10], distancia: 1.48 }),
      encuadre: { tipo: 'PR' },
      desdePos: [-0.24, 2.04, 1.42],
      hastaPos: [0.24, 2.02, 1.36],
      desdeObj: [-0.08, 1.96, -0.10],
      hastaObj: [0.12, 1.94, -0.10],
      roll: -0.07,
      fov: 52,
    },
    {
      ...construirPlanoCine3D('DOLLY_ZOOM_SHOCK', { t0: 2.20, t1: 4.45, objetivo: [-0.22, 1.24, -0.32], distancia: 2.22 }),
      encuadre: { tipo: 'PP' },
      desdePos: [-0.18, 1.50, 2.06],
      hastaPos: [-0.20, 1.48, 2.28],
      desdeObj: [-0.22, 1.24, -0.28],
      hastaObj: [-0.20, 1.26, -0.34],
      fovDesde: 56,
      fovHasta: 48,
      sacudida: { tImpacto: 2.28, intensidad: 0.08, duracion: 0.28 },
    },
    {
      ...construirPlanoCine3D('ORBITA_REVELACION', { t0: 4.45, t1: 7.0, objetivo: [0.58, 1.26, -0.36], distancia: 2.15 }),
      tipo: 'deslizar',
      encuadre: { tipo: 'PM' },
      desdePos: [0.34, 1.52, 2.02],
      hastaPos: [0.56, 1.54, 1.88],
      desdeObj: [0.58, 1.26, -0.34],
      hastaObj: [0.60, 1.28, -0.38],
      fov: 50,
      transicionSeg: 0.42,
    },
  ];

  // Punto luz puntual cian sobre el extraño al final para rim de silueta.
  const luzRimExt = new THREE.PointLight(0x38bdf8, 0.4, 2.6, 1.5);
  luzRimExt.position.set(1.15, 1.65, -0.95);
  grupo.add(luzRimExt);

  return {
    id: 'beat_01',
    look: 'noir_electrico',
    esEscenario: true,
    grupo,
    actualizar(t, _dur, _p, ctxFrame) {
      sala.actualizar(t);
      atmosfera.actualizar(t);
      ctxFrame.fijarPlano?.((planos.find((x) => t >= x.t0 && t < x.t1) || planos[planos.length - 1]).encuadre.tipo);
      ctxFrame.camaraCine.secuenciaPlanos(t, planos);

      // Movimiento continuo de la llave sobre el arco cian (0 -> 2.18 s, sin cruzar ojos ni cortinero).
      const uLlave = curvas.easeInOutCubic(tramo(t, 0.08, 2.14));
      const llaveVisible = t < 2.22;
      llave.grupo.visible = llaveVisible;
      if (llaveVisible) {
        const pt = puente.curva.getPoint(lim(uLlave * 0.84 + 0.08, 0, 1));
        llave.grupo.position.set(pt.x, pt.y + 0.015 * Math.sin(t * 6), pt.z + 0.04);
        llave.grupo.rotation.set(0.06 * Math.sin(t * 3), 0.04, 0.0);
        llave.actualizar(tramo(t, 0.12, 0.50), 0.55 + 0.45 * Math.sin(t * 8));
      }

      // Puente cian visible solo cuando aporta narrativa (no corta la cara de tú en 2.4 s).
      puente.grupo.visible = t < 2.22 || t >= 4.45;
      puente.actualizar(t * 1.4, t < 2.2 ? 0.55 + 0.4 * tramo(t, 0.1, 0.9) : 0.85);
      puente.setColor(0x38bdf8, 0xfcd34d);

      // Pantalla propia y candado rojo caen al minuto del impacto (2.22 s).
      if (t < 2.22) {
        telPropio.mostrar('sms_codigo', 1.08);
        telPropio.alumbrar(0.55);
        candadoRojo.grupo.visible = false;
      } else {
        telPropio.mostrar('bloqueado', 1.18, 0xef4444);
        telPropio.alumbrar(0.65);
        candadoRojo.grupo.visible = true;
        const kCaida = curvas.easeOutBounce(tramo(t, 2.22, 2.52));
        candadoRojo.grupo.position.y = pedIzq.superficieY + candAltoBase + (1 - kCaida) * 0.65;
        candadoRojo.setApertura(1 - tramo(t, 2.22, 2.34));
      }

      // Teléfono del extraño y silueta en sombra se activan en 4.45 s (sin perforar la pantalla).
      const kExt = curvas.easeOutCubic(tramo(t, 4.45, 5.45));
      telExtrano.mostrar('extrano_nombre', t < 2.22 ? 0.46 : 0.58 + 0.60 * kExt);
      telExtrano.alumbrar(t < 2.22 ? 0.24 : 0.35 + 0.45 * kExt);
      extrano.grupo.visible = t >= 4.25;
      if (extrano.grupo.visible) {
        const lev = curvas.easeOutCubic(tramo(t, 4.25, 5.20));
        extrano.grupo.position.z = -0.82 + lev * 0.18;
        extrano.actualizar({
          animacion: 'respirar',
          expresion: t > 5.6 ? 'malvado' : 'smug',
          t,
          mirada: { x: -0.25, y: -0.1 },
        });
        luzRimExt.intensity = 1.6 + 0.6 * kExt;
      }

      // Actuación viva de 'tú' (sin retroceder contra el brazo del sofá).
      tu.grupo.visible = t < 4.45;
      if (t < 1.15) {
        tu.grupo.position.z = -0.54;
        tu.actualizar({ animacion: 'respirar', expresion: t < 0.55 ? 'neutral' : 'sorpresa', t, mirada: { x: -0.4, y: -0.25 } });
      } else if (t < 2.22) {
        tu.grupo.position.z = -0.54;
        tu.actualizar({ animacion: 'hablar', expresion: 'sorpresa', t, mirada: { x: 0.1, y: -0.1 } });
      } else if (t < 4.45) {
        const kAsusto = tramo(t, 2.22, 2.65);
        tu.grupo.position.z = -0.54 - 0.08 * curvas.easeOutCubic(kAsusto);
        tu.actualizar({
          animacion: 'asustarse',
          animacionAnterior: 'hablar',
          mezclaAnimacion: kAsusto,
          expresion: 'panico',
          expresionAnterior: 'sorpresa',
          mezclaExpresion: kAsusto,
          t,
          mirada: { x: -0.3, y: -0.15 },
        });
      }

      // Destello sutil en el impacto de candado.
      if (t >= 2.22 && t < 2.55) {
        ctxFrame.destello(0.30 * (1 - tramo(t, 2.22, 2.55)), '#ef4444');
      }

      // Rótulos 2D limpios en franja superior (nunca tapan caras).
      if (t < 2.20) {
        ctxFrame.rotulo('CÓDIGO · 6 NÚMEROS', { color: '#e6b64c', opacidad: tramo(t, 0.05, 0.30) });
      } else if (t < 4.45) {
        ctxFrame.rotulo('SESIÓN CERRADA', { color: '#ef4444', opacidad: tramo(t, 2.20, 2.40), escala: 1.0 + 0.06 * (1 - tramo(t, 2.20, 2.50)) });
      } else {
        ctxFrame.rotulo('TU NOMBRE · EN LÍNEA', { color: '#38bdf8', opacidad: tramo(t, 4.45, 4.80) });
      }

      if (tu.grupo.visible) ctxFrame.marcarBoca('tu', tu);
      if (extrano.grupo.visible) ctxFrame.marcarBoca('extrano', extrano);
    },
  };
}
