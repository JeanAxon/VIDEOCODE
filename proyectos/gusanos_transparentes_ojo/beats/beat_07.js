// Beat 07 (8.5333 s): «Al desprenderse de golpe ese gel puede jalar con fuerza tu retina. El problema es que uno de cada siete tirones la rasga en silencio.»
// Plano secuencia 100 % continuo sobre globo_ocular_translucido, empalmado desde beat_06 (t=8.3333) hasta beat_08 (t=0.00):
//   0.00–2.45 s: El gel se desprende bruscamente hacia adelante mientras la cámara hace dolly-in hacia el punto de anclaje trasero.
//   2.45–4.35 s: Tirón mecánico fuerte jalando un pliegue visible de la retina trasera.
//   4.35–6.30 s: Dolly-out ligero + indicador limpio «1 DE CADA 7» (7 ojos en zona media-baja) mientras empieza a abrirse la grieta.
//   6.30–8.5333 s: Acercamiento suave a la grieta limpia en forma de herradura (cero sangre ni gore).
// Empalme inicial (t = 0.00 s) ← beat_06 (t = 8.3333 s):
//   cam.pos = (0.30, 0.14, 5.88), lookAt = (0.02, 0.02, -0.06), fov = 40, rotOjo = [0.04, -1.24, 0],
//   encogimiento = 0.30, densidadBase = 0.68, sombraRetina = 0.28, anclajePosterior = 1.0, haloVentana = 0.45, luzRim = #ffcb80 (1.05).
// Empalme final (t = 8.5333 s) → beat_08 (t = 0.00 s):
//   cam.pos = (0.46, 0.12, 4.35), lookAt = (0.34, 0.02, -0.22), fov = 38, rotOjo = [0.04, -1.28, 0],
//   anclajePosterior = 0.48, tironRetina = 0.55, grietaHerradura = 1.0, luzRim = #ffa46b (1.10).
import * as THREE from 'three';
import { V3, lim, suave, mez, crearLuces } from '@libreria/piezas3d/index.js';
import { crearGloboOcularTranslucido } from '../utileria/globoOcularTranslucido.js';
import { crearEscenarioEstudioOjo } from '../utileria/escenarios.js';
import { obtenerCapaPOV } from '../utileria/capaPOV.js';

let s = null;
const COL_RIM_B06 = new THREE.Color(0xffcb80);
const COL_RIM_B07 = new THREE.Color(0xffa46b);
const COL_RIM_PULSO = new THREE.Color(0xffe078);
const COL_AMB_B06 = new THREE.Color(0xe4f0ff);
const COL_AMB_B07 = new THREE.Color(0xdcecff);

const imp = (t, t0, decaimiento = 5.2, freq = 38) => {
  const dt = t - t0;
  if (dt <= 0 || dt > 1.2) return 0;
  return Math.exp(-dt * decaimiento) * Math.sin(dt * freq);
};

const pulsoSnap = (t, t0, subida = 0.11, decaimiento = 3.0) => {
  const dt = t - t0;
  if (dt <= 0 || dt > 1.8) return 0;
  return suave(lim(dt / subida)) * Math.exp(-Math.max(0, dt - subida) * decaimiento);
};

export const beat07 = {
  id: 'beat_07',
  duracion: 8.5333,

  preparar(ctx) {
    if (s) return;
    const grupo = new THREE.Group();
    grupo.visible = false;
    ctx.escena.add(grupo);

    const luces = crearLuces(grupo);
    luces.poner({ modo: 'manana', de: [-2.0, 2.8, 3.0], contra: [2.4, 1.8, -2.0] });
    const amb = new THREE.AmbientLight(0xe4f0ff, 0.65);
    grupo.add(amb);

    const estudio = crearEscenarioEstudioOjo();
    const globo = crearGloboOcularTranslucido({ radio: 1.0 });
    globo.raiz.position.set(0.05, -0.06, 0);
    estudio.grupo.add(globo.raiz);

    const luzKey = new THREE.DirectionalLight(0xfff6e5, 1.55);
    luzKey.position.set(-2.4, 2.4, 3.0);
    const luzRim = new THREE.DirectionalLight(0xffcb80, 1.05);
    luzRim.position.set(2.8, 1.4, -2.0);
    const luzPulso = new THREE.PointLight(0xffcb52, 0.0, 4.2);
    luzPulso.position.set(0.95, 0.05, 0.35);
    estudio.grupo.add(luzKey, luzRim, luzPulso);
    grupo.add(estudio.grupo);

    s = {
      grupo,
      globo,
      amb,
      luzRim,
      luzPulso,
      capa: obtenerCapaPOV(ctx.contenedor),
    };
  },

  entrar(ctx) {
    if (!s) this.preparar(ctx);
    s.grupo.visible = true;
  },

  salir() {
    if (s) {
      s.grupo.visible = false;
      s.capa.actualizarPOV({ visible: false, opVineta: 0, velo: 0, guiasOjo: null });
    }
  },

  actualizar(ctx, t) {
    if (!s) this.preparar(ctx);
    s.capa.activarGrupo(s.grupo);
    const cam = ctx.camara;

    const T_TIRON = 2.35;
    const T_UNO_SIETE = 4.35;
    const T_GRIETA = 6.25;

    const p06 = suave(lim(t / 0.85));
    const p1 = suave(lim(t / T_TIRON));
    const p3 = suave(lim((t - T_UNO_SIETE) / (T_GRIETA - T_UNO_SIETE)));
    const p4 = suave(lim((t - T_GRIETA) / (8.5333 - T_GRIETA)));

    const kDesp = suave(lim((t - 0.35) / 1.65));
    const kTiron = suave(lim((t - 2.05) / 1.15)) * mez(1.0, 0.55, p4);
    const kGrieta = suave(lim((t - 5.10) / 1.45));
    const kUnoSiete = suave(lim((t - T_UNO_SIETE) / 0.35)) * (1 - suave(lim((t - 5.90) / 0.35)));

    // Snap zoom + micro-shake amortiguado en «SE SUELTA DE GOLPE» (0.85 s) y «SE RASGA EN SILENCIO» (6.35 s)
    const snapSuelta = pulsoSnap(t, 0.85, 0.10, 2.8);
    const snapRasga = pulsoSnap(t, 6.35, 0.11, 2.6);
    const shakeSuelta = imp(t, 0.85, 5.2, 38) * 0.032;
    const shakeRasga = imp(t, 6.35, 5.8, 42) * 0.028;
    const shakeTiron = kTiron * (1 - kGrieta) * 0.018;

    // Trayectoria continua dinámica con macro agresivo en la grieta y empalmes exactos 06→07 / 07→08
    const pos0 = V3(0.30, 0.14, 5.88);
    const pos1 = V3(0.42, 0.10, 4.42);
    const pos2 = V3(0.30, 0.20, 5.12);
    const pos3 = V3(0.46, 0.12, 4.35); // empalme exacto con beat_08

    const obj0 = V3(0.02, 0.02, -0.06);
    const obj1 = V3(0.28, 0.02, -0.18);
    const obj2 = V3(0.16, -0.08, -0.14);
    const obj3 = V3(0.34, 0.02, -0.22); // empalme exacto con beat_08

    const pos = pos0.clone().lerp(pos1, p1).lerp(pos2, p3).lerp(pos3, p4);
    const obj = obj0.clone().lerp(obj1, p1).lerp(obj2, p3).lerp(obj3, p4);

    // Macro agresivo temporal al rasgarse la retina (vuelve suave a 4.35 en t=8.5333)
    const macroZ = snapRasga * 0.72;
    const macroX = snapRasga * 0.08;
    const offX = shakeSuelta + shakeRasga + Math.sin(t * 34) * shakeTiron;
    const offY = (shakeSuelta * 0.65 - shakeRasga * 0.7) + Math.cos(t * 29) * shakeTiron;

    cam.position.set(pos.x + macroX + offX, pos.y + offY, pos.z - macroZ);
    cam.lookAt(obj);
    cam.fov = mez(mez(mez(40, 38.8, p1), 40.2, p3), 38, p4) - snapSuelta * 3.1 - snapRasga * 2.8;
    cam.updateProjectionMatrix();

    // Órbita dinámica (~20° pico a pico) conservando el corte lateral limpio y empalmes exactos (-1.24 → -1.28)
    const rA = suave(lim(t / 1.45));
    const rB = suave(lim((t - 1.45) / 1.90));
    const rC = suave(lim((t - 3.35) / 2.90));
    const rD = suave(lim((t - 6.25) / 2.2833));
    const rotY = mez(mez(mez(mez(-1.24, -1.04, rA), -1.38, rB), -1.18, rC), -1.28, rD);

    // Pulso cálido en la luz de borde y el anclaje cuando el filamento elástico se estira al máximo (se apaga antes del empalme 07→08)
    const kPulsoCalido = lim(kTiron * (1 - kGrieta * 0.72) * (1 - p4) * (0.72 + 0.28 * Math.sin(t * 8.2)));
    s.amb.color.copy(COL_AMB_B06).lerp(COL_AMB_B07, p06);
    s.amb.intensity = mez(0.65, 0.60, p06);
    s.luzRim.color.copy(COL_RIM_B06).lerp(COL_RIM_B07, p06).lerp(COL_RIM_PULSO, kPulsoCalido * 0.72 + snapRasga * 0.35);
    s.luzRim.intensity = mez(1.05, 1.10, p06) + kPulsoCalido * 0.68 + snapRasga * 0.36;
    s.luzPulso.intensity = kPulsoCalido * 2.1 + snapRasga * 0.9;

    s.globo.actualizar({
      t,
      rotOjo: [0.04, rotY, 0],
      encogimiento: mez(0.30, 0.56, kDesp),
      densidadBase: mez(0.68, 0.72, p06),
      sombraRetina: mez(0.28, 0.24, p06),
      haloVentana: mez(0.45, 0.0, p06),
      anclajePosterior: 1 - kGrieta * 0.52,
      desprendimientoGel: kDesp,
      tironRetina: kTiron,
      grietaHerradura: kGrieta,
    });

    const pts = s.globo.obtenerPuntosGuia();
    const pGel = s.capa.proyectar2D(pts.gel, cam);
    const pRet = s.capa.proyectar2D(pts.retina, cam);
    const pAnc = s.capa.proyectar2D(pts.anclaje, cam);
    const pGri = s.capa.proyectar2D(pts.grieta, cam);
    const pF1 = s.capa.proyectar2D(pts.flechaTironIni, cam);
    const pF2 = s.capa.proyectar2D(pts.flechaTironFin, cam);

    const opOut06 = 1 - suave(lim(t / 0.16));
    const opIn07 = suave(lim((t - 0.18) / 0.20));
    const opOutT1 = 1 - suave(lim((t - (T_UNO_SIETE - 0.18)) / 0.16));
    const opInT2 = suave(lim((t - (T_UNO_SIETE + 0.02)) / 0.18));
    const opOutT2 = 1 - suave(lim((t - (T_GRIETA - 0.18)) / 0.16));
    const opInT3 = suave(lim((t - (T_GRIETA + 0.02)) / 0.18));

    const etiquetas = [];
    const flechas = [];

    // Transición secuencial B06 → B07 (cero solape: saliente 0..0.16 s, entrante 0.18..0.38 s)
    if (opOut06 > 0.01) {
      etiquetas.push({ texto: 'GEL VÍTREO', x: 185, y: 312, tx: pGel.x, ty: pGel.y, color: '#70e8ff', opacidad: opOut06 });
      etiquetas.push({ texto: 'ANCLAJE', x: 525, y: 924, tx: pAnc.x, ty: pAnc.y, color: '#ffd84d', opacidad: opOut06 });
    }

    // Tramo 1: GEL SE ENCOGE, flecha y JALA LA RETINA (fade secuencial también hacia T_UNO_SIETE)
    const opT1 = opIn07 * opOutT1;
    if (opT1 > 0.01) {
      etiquetas.push({ texto: 'GEL SE ENCOGE', x: 205, y: 296, tx: pGel.x, ty: pGel.y, color: '#70e8ff', opacidad: opT1 });
      if (kDesp > 0.25) {
        const yOff = 46 + kPulsoCalido * 4;
        flechas.push({
          x1: pF1.x, y1: pF1.y - yOff, x2: pF2.x, y2: pF2.y - yOff,
          color: kPulsoCalido > 0.35 ? '#ffe780' : '#ffd84d',
          opacidad: lim((kDesp - 0.25) / 0.35) * (1 - kGrieta * 0.85) * opT1,
        });
      }
      if (kTiron > 0.20) {
        etiquetas.push({ texto: 'JALA LA RETINA', x: 360, y: 942, tx: (pF1.x + pF2.x) * 0.5, ty: (pF1.y + pF2.y) * 0.5 + 8, color: '#ffd84d', opacidad: lim(kTiron * 1.4) * opT1 });
      }
    }
    // RETINA única en T0→T1 (glisa suave sin duplicarse)
    if (opOutT1 > 0.01) {
      const kGlisa = suave(lim(t / 0.38));
      etiquetas.push({ texto: 'RETINA', x: mez(545, 560, kGlisa), y: mez(312, 296, kGlisa), tx: pRet.x, ty: pRet.y, color: '#ff9c4d', opacidad: opOutT1 });
    }

    // Tramo 2: 1 DE CADA 7 (zona baja y=885 despejada, RETINA→GRIETA secuencial)
    const opT2 = opInT2 * opOutT2;
    if (opT2 > 0.01) {
      etiquetas.push({ texto: 'GEL', x: 155, y: 286, tx: pGel.x, ty: pGel.y, color: '#70e8ff', opacidad: opT2 });
      const opRetOut = 1 - suave(lim((kGrieta - 0.12) / 0.14));
      const opGriIn = suave(lim((kGrieta - 0.28) / 0.16));
      if (opRetOut > 0.01) {
        etiquetas.push({ texto: 'RETINA', x: 555, y: 286, tx: pRet.x, ty: pRet.y, color: '#ff9c4d', opacidad: opT2 * opRetOut });
      }
      if (opGriIn > 0.01) {
        etiquetas.push({ texto: 'GRIETA', x: 555, y: 286, tx: pGri.x, ty: pGri.y, color: '#fff3e2', opacidad: opT2 * opGriIn });
      }
    }

    // Tramo 3: RETINA y GRIETA (empalme exacto hacia fade secuencial de B08)
    if (opInT3 > 0.01) {
      etiquetas.push({ texto: 'RETINA', x: 560, y: 292, tx: pRet.x, ty: pRet.y, color: '#ff9c4d', opacidad: opInT3 });
      etiquetas.push({ texto: 'GRIETA', x: 475, y: 920, tx: pGri.x, ty: pGri.y, color: '#fff3e2', opacidad: opInT3 });
    }

    s.capa.actualizarPOV({
      visible: false,
      unoDeSiete: kUnoSiete > 0.02 ? { visible: true, progreso: kUnoSiete, opacidad: kUnoSiete } : null,
      guiasOjo: { etiquetas, flechas, opacidad: 1 },
      opVineta: mez(0.16, 0.30, kGrieta),
      velo: 0,
    });

    if (t < T_TIRON) {
      s.capa.mostrarRotulo({ tag: 'DESPRENDIMIENTO VÍTREO', titulo: 'SE SUELTA|*DE GOLPE*', tono: 'alerta' });
    } else if (t < T_UNO_SIETE) {
      s.capa.mostrarRotulo({ tag: 'TRACCIÓN MECÁNICA', titulo: '*JALA* CON FUERZA|TU RETINA', tono: 'alerta' });
    } else if (t < T_GRIETA) {
      s.capa.mostrarRotulo({ tag: 'DATO CLÍNICO', titulo: '*1 DE CADA 7*|LA RASGA', tono: 'alerta' });
    } else {
      s.capa.mostrarRotulo({ tag: 'DESGARRO EN HERRADURA', titulo: 'SE RASGA EN|*SILENCIO*', tono: 'alerta' });
    }
  },
};
