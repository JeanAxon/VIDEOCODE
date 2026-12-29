// Beat 02 (7.9 s · alerta_dramatica · Sala nocturna)
// "Tu hijo te escribe asustado porque le acabas de pedir dinero urgente. Intentas abrir tu aplicación para frenarlo y te deja fuera al instante."
import * as THREE from 'three';
import {
  crearPersonajeEstudio3D,
  construirPlanoCine3D,
  curvas,
  lim,
} from '@libreria/estudio3d/index.js';
import {
  crearTelefonoProcedural,
  crearCandadoMecanico,
  crearPedestalTelefono,
  apoyarEnY,
} from '../utileria/piezas_estafa.js';
import { crearEscenarioSalaNocturna } from '../utileria/escenarios_noche.js';
import { crearBilletes } from '../utileria/_reuso/cuenta_congelada_definitivo/utileria/papeles.js';

const tramo = (t, a, b) => lim((t - a) / Math.max(0.001, b - a), 0, 1);

export function crearBeat02(ctx) {
  const grupo = new THREE.Group();
  grupo.name = 'beat_02';

  const sala = crearEscenarioSalaNocturna({ conSofa: true, calidezInicial: 0.34 });
  grupo.add(sala.grupo);

  const sinReflejo = (tel) => {
    tel.luzPantalla.position.set(0, 0.35, tel.alto * 0.65);
    tel.mallaPant.material.clearcoat = 0.04;
    tel.mallaPant.material.roughness = 0.72;
  };

  // Mitad A (0..4.35 s): Hijo recibe solicitud urgente + fajo de billetes.
  const grupoHijo = new THREE.Group();
  const hijo = crearPersonajeEstudio3D({ ...ctx.elenco.hijo, expresion: 'sorpresa' });
  hijo.grupo.position.set(-0.34, 0, -0.54);
  hijo.grupo.rotation.y = 0.24;
  apoyarEnY(hijo.grupo, 0);
  grupoHijo.add(hijo.grupo);

  const pedHijo = crearPedestalTelefono({ altura: 0.80, radio: 0.30, color: '#1b1d2e' });
  pedHijo.grupo.position.set(0.20, 0, -0.14);
  grupoHijo.add(pedHijo.grupo);

  const telHijo = crearTelefonoProcedural({
    alto: 0.60,
    pantalla: 'chat_hijo_urgente',
    brillo: 1.15,
    conBase: true,
    colorMarco: '#9ba8b8',
    colorFunda: '#28453a',
  });
  sinReflejo(telHijo);
  telHijo.grupo.position.set(0.11, 0, -0.18);
  telHijo.grupo.rotation.y = -0.16;
  apoyarEnY(telHijo.grupo, pedHijo.superficieY);
  grupoHijo.add(telHijo.grupo);

  const billetes = crearBilletes('#ef4444', { alto: 0.055 });
  billetes.scale.setScalar(1.08);
  billetes.position.set(0.24, 0, 0.02);
  billetes.rotation.y = -0.32;
  apoyarEnY(billetes, pedHijo.superficieY);
  grupoHijo.add(billetes);

  const luzAlertaHijo = new THREE.PointLight(0xef4444, 0.72, 2.4, 1.5);
  luzAlertaHijo.position.set(0.45, 1.38, 0.45);
  grupoHijo.add(luzAlertaHijo);
  grupo.add(grupoHijo);

  // Mitad B (4.35..7.90 s): Tú golpeando tu teléfono bloqueado.
  const grupoTu = new THREE.Group();
  const tu = crearPersonajeEstudio3D({ ...ctx.elenco.tu, expresion: 'panico' });
  tu.grupo.position.set(-0.26, 0, -0.60);
  tu.grupo.rotation.y = 0.22;
  apoyarEnY(tu.grupo, 0);
  grupoTu.add(tu.grupo);

  const pedTu = crearPedestalTelefono({ altura: 0.80, radio: 0.25, color: '#211824' });
  pedTu.grupo.position.set(0.22, 0, -0.16);
  grupoTu.add(pedTu.grupo);

  const telPropio = crearTelefonoProcedural({
    alto: 0.60,
    pantalla: 'bloqueado',
    brillo: 1.20,
    conBase: true,
    colorMarco: '#a8b6c7',
    colorFunda: '#1f5e66',
  });
  sinReflejo(telPropio);
  telPropio.grupo.position.set(0.22, 0, -0.16);
  telPropio.grupo.rotation.y = -0.20;
  apoyarEnY(telPropio.grupo, pedTu.superficieY);
  grupoTu.add(telPropio.grupo);

  const candado = crearCandadoMecanico({ colorCuerpo: '#c9333a', colorLed: '#ff4d4f', escala: 0.24 });
  candado.grupo.position.set(0.36, pedTu.superficieY, 0.04);
  candado.grupo.rotation.y = -0.18;
  const boxC = new THREE.Box3().setFromObject(candado.grupo);
  const offsetYCand = pedTu.superficieY - boxC.min.y;
  candado.grupo.position.y += offsetYCand;
  grupoTu.add(candado.grupo);

  grupoTu.visible = false;
  grupo.add(grupoTu);

  const planos = [
    {
      ...construirPlanoCine3D('PP_EMOCION', { t0: 0, t1: 2.05, objetivo: [-0.28, 1.34, -0.50], distancia: 1.55 }),
      encuadre: { tipo: 'PP' },
      desdePos: [-0.08, 1.48, 1.05],
      hastaPos: [-0.14, 1.44, 0.90],
      desdeObj: [-0.28, 1.32, -0.54],
      hastaObj: [-0.30, 1.36, -0.54],
      fov: 48,
    },
    {
      ...construirPlanoCine3D('OTS_CONFRONTACION', { t0: 2.05, t1: 4.35, objetivo: [0.02, 1.18, -0.22], distancia: 1.85 }),
      encuadre: { tipo: 'OTS' },
      desdePos: [-0.08, 1.50, 1.72],
      hastaPos: [0.02, 1.46, 1.56],
      desdeObj: [-0.04, 1.18, -0.22],
      hastaObj: [0.02, 1.14, -0.18],
      fov: 54,
      transicionSeg: 0.36,
    },
    {
      ...construirPlanoCine3D('HOLANDES_TENSION', { t0: 4.35, t1: 6.20, objetivo: [0.04, 1.24, -0.34], distancia: 1.75 }),
      encuadre: { tipo: 'PR' },
      desdePos: [-0.06, 1.46, 1.46],
      hastaPos: [0.10, 1.40, 1.32],
      desdeObj: [0.02, 1.24, -0.32],
      hastaObj: [0.08, 1.20, -0.26],
      roll: -0.08,
      fov: 52,
    },
    {
      ...construirPlanoCine3D('DOLLY_ZOOM_SHOCK', { t0: 6.20, t1: 7.90, objetivo: [0.18, 1.14, -0.16], distancia: 1.48 }),
      encuadre: { tipo: 'PP' },
      desdePos: [0.12, 1.34, 1.28],
      hastaPos: [0.16, 1.32, 1.56],
      desdeObj: [0.16, 1.16, -0.22],
      hastaObj: [0.12, 1.20, -0.30],
      fovDesde: 56,
      fovHasta: 45,
      sacudida: { tImpacto: 6.38, intensidad: 0.085, duracion: 0.30 },
    },
  ];

  return {
    id: 'beat_02',
    look: 'alerta_dramatica',
    esEscenario: true,
    grupo,
    actualizar(t, _dur, _p, ctxFrame) {
      sala.actualizar(t);
      ctxFrame.fijarPlano?.((planos.find((x) => t >= x.t0 && t < x.t1) || planos[planos.length - 1]).encuadre.tipo);
      ctxFrame.camaraCine.secuenciaPlanos(t, planos);

      const enHijo = t < 4.35;
      grupoHijo.visible = enHijo;
      grupoTu.visible = !enHijo;

      if (enHijo) {
        const kDinero = curvas.easeOutBack(tramo(t, 2.08, 2.48));
        billetes.visible = t >= 2.02;
        if (billetes.visible) {
          billetes.position.x = 0.36 - 0.10 * Math.min(1.06, kDinero);
          billetes.rotation.y = -0.32 + 0.05 * Math.sin(t * 4.5);
        }
        luzAlertaHijo.intensity = 0.65 + 0.55 * (0.5 + 0.5 * Math.sin(t * 6.5));
        const miedo = t > 1.05;
        hijo.actualizar({
          animacion: miedo ? 'asustarse' : 'respirar',
          expresion: miedo ? 'panico' : 'sorpresa',
          expresionAnterior: 'sorpresa',
          mezclaExpresion: tramo(t, 1.05, 1.45),
          t,
          mirada: { x: 0.35, y: -0.25 },
        });
        ctxFrame.marcarBoca('hijo', hijo);
      } else {
        const kGolpe = t >= 6.32 ? Math.sin(tramo(t, 6.32, 6.72) * Math.PI * 3) * (1 - tramo(t, 6.32, 6.78)) : 0;
        candado.grupo.position.x = 0.36 + 0.020 * Math.sin(t * 36) * (t > 4.6 && t < 6.8 ? 1 : 0);
        candado.grupo.position.y = pedTu.superficieY + offsetYCand + Math.abs(kGolpe) * 0.09;
        candado.setApertura(0);
        telPropio.mostrar('bloqueado', 1.15 + 0.3 * Math.abs(kGolpe), 0xef4444);

        const exp = t > 6.55 ? 'decepcion' : 'panico';
        tu.actualizar({
          animacion: t > 6.45 ? 'encoger_hombros' : 'hablar',
          expresion: exp,
          expresionAnterior: 'panico',
          mezclaExpresion: tramo(t, 6.55, 6.95),
          t,
          mirada: { x: 0.35, y: -0.2 },
        });
        if (t >= 6.34 && t < 6.62) {
          ctxFrame.destello(0.30 * (1 - tramo(t, 6.34, 6.62)), '#ef4444');
        }
        ctxFrame.marcarBoca('tu', tu);
      }

      if (t < 2.05) {
        ctxFrame.rotulo('MENSAJE URGENTE', { color: '#ef4444', opacidad: tramo(t, 0.05, 0.28) });
      } else if (t < 4.35) {
        ctxFrame.rotulo('PIDE DINERO URGENTE', { color: '#ef4444', opacidad: tramo(t, 2.05, 2.28) });
      } else if (t < 6.20) {
        ctxFrame.rotulo('APP BLOQUEADA', { color: '#ef4444', opacidad: tramo(t, 4.35, 4.58) });
      } else {
        ctxFrame.rotulo('FUERA AL INSTANTE', { color: '#ef4444', opacidad: tramo(t, 6.20, 6.42) });
      }
    },
  };
}
