// Beat 11 (7.0 s · noir_electrico · Mesa oscura PBR)
// "La pantalla te pide esperar siete días cuando él puso clave nueva. Pero casi nadie sabe que él ya salió con tu código nuevo."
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
  crearCandadoMecanico,
  crearFondoEstudio,
  apoyarEnY,
} from '../utileria/piezas_estafa.js';
import { crearCalendarioSieteDias } from '../utileria/piezas_mecanismo.js';

const tramo = (t, a, b) => lim((t - a) / Math.max(0.001, b - a), 0, 1);

export function crearBeat11(_ctx) {
  const grupo = new THREE.Group();
  grupo.name = 'beat_11';

  const plat = crearPlataformaEstudio({ radio: 4.2 });
  const fondo = crearFondoEstudio({ colorCentro: '#614620', colorBorde: '#12141b', y: 1.32, z: -2.25 });
  const mesa = crearMesaEscritorioPBR({ ancho: 3.4, fondo: 1.15, altura: 0.78 });
  const mesaY = mesa.superficieY;
  grupo.add(plat, fondo.malla, mesa.grupo);

  const sinReflejo = (tel) => {
    tel.luzPantalla.position.set(0, 0.35, tel.alto * 0.65);
    tel.mallaPant.material.clearcoat = 0.04;
    tel.mallaPant.material.roughness = 0.72;
  };

  // Teléfono propio al frente-izquierda ('espera_siete_dias').
  const telPropio = crearTelefonoProcedural({
    alto: 0.48,
    pantalla: 'espera_siete_dias',
    brillo: 1.04,
    conBase: true,
    colorMarco: '#9ab0c4',
    colorFunda: '#1f5e66',
  });
  sinReflejo(telPropio);
  telPropio.grupo.position.set(-0.44, 0, 0.26);
  telPropio.grupo.rotation.y = 0.14;
  apoyarEnY(telPropio.grupo, mesaY);
  grupo.add(telPropio.grupo);

  // Calendario flip de 7 días con candado ámbar colgado de su argolla en la barra superior.
  const cal = crearCalendarioSieteDias({ escala: 0.88, conCandado: true });
  cal.grupo.position.set(0.02, 0, 0.18);
  cal.grupo.rotation.y = -0.06;
  apoyarEnY(cal.grupo, mesaY);
  grupo.add(cal.grupo);

  // Teléfono del extraño detrás-derecha del calendario (despejado del extremo de la barra).
  const telExtrano = crearTelefonoProcedural({
    alto: 0.48,
    pantalla: 'bloqueado',
    brillo: 1.12,
    conBase: true,
    colorMarco: '#6b7a8c',
    colorFunda: '#18212e',
  });
  sinReflejo(telExtrano);
  telExtrano.grupo.position.set(0.56, 0, -0.34);
  telExtrano.grupo.rotation.y = 2.195;
  apoyarEnY(telExtrano.grupo, mesaY);
  grupo.add(telExtrano.grupo);

  // Candado rojo cerrado apoyado en mesa junto al teléfono bloqueado del extraño (dentro de encuadre 9:16).
  const candadoRojo = crearCandadoMecanico({
    colorCuerpo: '#c9333a',
    colorLed: '#ff4d4f',
    escala: 0.22,
  });
  candadoRojo.grupo.position.set(0.50, 0, -0.06);
  candadoRojo.grupo.rotation.y = 0.0;
  apoyarEnY(candadoRojo.grupo, mesaY);
  candadoRojo.setApertura(0);
  grupo.add(candadoRojo.grupo);

  // Luz ámbar frontal (candado 7 días) + luz roja trasera (revelación del bloqueo del ladrón).
  const luzAmbar = new THREE.PointLight(0xcfa963, 1.05, 1.8, 1.5);
  luzAmbar.position.set(0.18, mesaY + 0.56, 0.62);
  const luzRoja = new THREE.PointLight(0xc96f6f, 1.25, 2.2, 1.5);
  luzRoja.position.set(0.95, mesaY + 0.52, -0.78);
  grupo.add(luzAmbar, luzRoja);

  const planos = [
    {
      ...construirPlanoCine3D('PM_ACCION', { t0: 0, t1: 2.35, objetivo: [0.02, mesaY + 0.28, 0.10], distancia: 2.48 }),
      encuadre: { tipo: 'PM' },
      desdePos: [-0.32, mesaY + 0.54, 2.52],
      hastaPos: [-0.08, mesaY + 0.48, 2.38],
      desdeObj: [0.0, mesaY + 0.28, 0.10],
      hastaObj: [0.04, mesaY + 0.28, 0.08],
      fov: 54,
    },
    {
      ...construirPlanoCine3D('ORBITA_REVELACION', { t0: 2.35, t1: 4.70, objetivo: [0.10, mesaY + 0.26, -0.02], distancia: 2.28 }),
      encuadre: { tipo: 'PM' },
      centro: [0.10, mesaY + 0.26, -0.02],
      radio: 2.28,
      altura: 0.46,
      anguloInicio: 0.45,
      anguloFin: 2.30,
      fov: 54,
      transicionSeg: 0.04,
    },
    {
      ...construirPlanoCine3D('PP_EMOCION', { t0: 4.70, t1: 7.00, objetivo: [0.54, mesaY + 0.24, -0.26], distancia: 1.56 }),
      encuadre: { tipo: 'PP' },
      desdePos: [1.72, mesaY + 0.50, -1.04],
      hastaPos: [1.46, mesaY + 0.46, -0.88],
      desdeObj: [0.52, mesaY + 0.24, -0.28],
      hastaObj: [0.56, mesaY + 0.24, -0.28],
      fov: 48,
      transicionSeg: 0.04,
    },
  ];

  return {
    id: 'beat_11',
    look: 'noir_electrico',
    esEscenario: false,
    grupo,
    actualizar(t, _dur, _p, ctxFrame) {
      ctxFrame.fijarPlano?.((planos.find((x) => t >= x.t0 && t < x.t1) || planos[planos.length - 1]).encuadre.tipo);
      ctxFrame.camaraCine.secuenciaPlanos(t, planos);
      if (t < 2.35) fondo.setTono('#6c5024', '#16141a', 1.15);
      else if (t < 4.70) fondo.setTono('#24506a', '#0e1622', 1.12);
      else fondo.setTono('#1a6650', '#0c1816', 1.16);

      // DÍA 1 nítido hasta t=1.35 (seg 1.2 limpio); luego pasa limpiamente a DÍA 2 sin hoja trasera tiesa ni tarjeta asomando.
      const pulsoHoja = Math.sin(tramo(t, 1.35, 2.05) * Math.PI);
      const diaVal = t < 1.35 ? 0 : curvas.easeInOutCubic(tramo(t, 1.35, 1.95));
      cal.setDia(diaVal);
      if (Array.isArray(cal.placas)) {
        const enGiro = diaVal > 0.001 && diaVal < 0.999;
        cal.placas.forEach((pl, idx) => {
          const obj = pl?.piv || pl;
          if (!obj || !obj.rotation) return;
          // Oculta cada hoja en cuanto rebasa el eje de anillas para no dejar una lámina blanca rígida detrás.
          const pasoEje = obj.rotation.x < -1.15;
          if (diaVal <= 0.001) {
            obj.visible = idx === 0;
          } else if (enGiro) {
            obj.visible = (idx === 0 && !pasoEje) || idx === 1;
          } else {
            // DÍA 2 asentado y limpio: ninguna tarjeta previa ni posterior asoma detrás.
            obj.visible = idx === 1;
          }
        });
      }
      if (cal.candado) {
        cal.candado.grupo.rotation.z = Math.sin(t * 9.5) * 0.16 * Math.max(0.25, pulsoHoja);
        cal.candado.setApertura(0);
      }

      // Revelación detrás del calendario: telExtrano ya está en 'bloqueado' rojo.
      const enRevelacion = t >= 3.45;
      const kRev = curvas.easeOutCubic(tramo(t, 3.45, 4.10));
      telExtrano.mostrar('bloqueado', enRevelacion ? 1.05 + 0.25 * kRev : 0.72, 0xc96f6f);
      telExtrano.alumbrar(enRevelacion ? 1.25 : 0.45);
      telPropio.mostrar('espera_siete_dias', 1.02, 0xcfa963);
      telPropio.alumbrar(0.82);

      if (t >= 3.48 && t < 3.82) {
        ctxFrame.destello(0.18 * (1 - tramo(t, 3.48, 3.82)), '#10b981');
      }

      if (t < 3.75) {
        ctxFrame.rotulo('ESPERA · 7 DÍAS', { color: '#e6b64c', opacidad: tramo(t, 0.06, 0.30) });
      } else if (t < 5.05) {
        ctxFrame.rotulo('ÉL YA SALIÓ', { color: '#10b981', opacidad: tramo(t, 3.75, 4.02) });
      } else {
        ctxFrame.rotulo('TU CÓDIGO LO EXPULSÓ', { color: '#10b981', opacidad: tramo(t, 5.05, 5.32) });
      }
    },
  };
}
