// Beat 08 (7.50 s): «Tu retina no tiene receptores de dolor para avisarte que se rompió. Entonces mucha gente espera varios días mientras entra líquido por esa grieta.»
// Cámara continua empalmada desde beat_07 (t=8.5333) y lista para beat_09 (t=0.00):
//   0.00–2.65 s: Órbita lenta y silenciosa alrededor de la grieta abierta en calma (sin dolor).
//   2.65–3.15 s: Pull-back óptico saliendo del ojo hacia Mateo tranquilo en su sala sin ninguna molestia.
//   3.15–5.05 s: Mateo sereno mientras el calendario pasa DÍA 1 → DÍA 2 → DÍA 3 y la cámara hace dolly-in hacia su ojo.
//   5.05–5.55 s: Cruce óptico continuo de vuelta a globo_ocular_translucido en vista lateral-posterior.
//   5.55–7.50 s: Órbita continua observando cómo el líquido cristalino celeste entra por la grieta y empieza a despegar la retina.
// Empalme final (t = 7.50 s) → beat_09 (t = 0.00 s):
//   cam.pos = (0.46, 0.12, 4.28), lookAt = (0.34, 0.00, -0.22), fov = 38, rotOjo = [0.04, -1.28, 0], liquidoRetina = 1.0.
import * as THREE from 'three';
import { V3, lim, suave, mez, crearLuces } from '@libreria/piezas3d/index.js';
import { crearGloboOcularTranslucido } from '../utileria/globoOcularTranslucido.js';
import { crearEscenarioParedBlanca, crearEscenarioEstudioOjo } from '../utileria/escenarios.js';
import { crearMateo } from '../utileria/mateo.js';
import { obtenerCapaPOV } from '../utileria/capaPOV.js';

let s = null;
const pulsoParp = (t, lista, d = 0.16) => lista.reduce((m, c) => {
  const x = Math.abs(t - c);
  return x < d ? Math.max(m, Math.cos((x / d) * Math.PI * 0.5) ** 2) : m;
}, 0);
const COL_RIM_B07 = new THREE.Color(0xffa46b);
const COL_RIM_B08 = new THREE.Color(0x6ad6ff);
const COL_RIM_LIQ = new THREE.Color(0x4ef4ff);
const COL_AMB_B07 = new THREE.Color(0xdcecff);
const COL_AMB_B08 = new THREE.Color(0xe4f0ff);
const COL_DIA_1 = new THREE.Color(0xfff6e5);
const COL_DIA_2 = new THREE.Color(0xffe1b5);
const COL_DIA_3 = new THREE.Color(0xd6ebff);

export const beat08 = {
  id: 'beat_08',
  duracion: 7.5,

  preparar(ctx) {
    if (s) return;
    const grupo = new THREE.Group();
    grupo.visible = false;
    ctx.escena.add(grupo);

    const luces = crearLuces(grupo);
    luces.poner({ modo: 'manana', de: [-1.8, 2.8, 2.6], contra: [2.2, 2.0, -1.5] });
    const amb = new THREE.AmbientLight(0xdcecff, 0.60);
    grupo.add(amb);

    const hab = crearEscenarioParedBlanca();
    const mateo = crearMateo();
    const luzDia = new THREE.DirectionalLight(0xfff6e5, 0.72);
    luzDia.position.set(-2.0, 2.5, 2.4);
    hab.grupo.add(mateo.grupo, luzDia);
    grupo.add(hab.grupo);

    const estudio = crearEscenarioEstudioOjo();
    const globo = crearGloboOcularTranslucido({ radio: 1.0 });
    globo.raiz.position.set(0.05, -0.06, 0);
    estudio.grupo.add(globo.raiz);

    const luzKey = new THREE.DirectionalLight(0xfff6e5, 1.55);
    luzKey.position.set(-2.4, 2.4, 3.0);
    const luzRim = new THREE.DirectionalLight(0xffa46b, 1.10);
    luzRim.position.set(2.8, 1.4, -2.0);
    estudio.grupo.add(luzKey, luzRim);
    grupo.add(estudio.grupo);

    s = {
      grupo,
      amb,
      grupoHab: hab.grupo,
      mateo,
      luzDia,
      grupoEstudio: estudio.grupo,
      globo,
      luzRim,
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
    const h = s.mateo.alto;

    const T_MATEO = 2.75;
    const T_LIQUIDO = 5.15;

    const dC1 = Math.abs(t - T_MATEO);
    const dC2 = Math.abs(t - T_LIQUIDO);
    const velo = Math.max(
      dC1 < 0.18 ? suave(1 - dC1 / 0.18) * 0.38 : 0,
      dC2 < 0.18 ? suave(1 - dC2 / 0.18) * 0.40 : 0,
    );

    if (t < T_MATEO) {
      // Empalme exacto con beat_07: (0.46, 0.12, 4.35), lookAt (0.34, 0.02, -0.22), fov 38, rotY -1.28, anclaje 0.48, luzRim #ffa46b
      s.grupoHab.visible = false;
      s.grupoEstudio.visible = true;

      const p07 = suave(lim(t / 1.05));
      const p1 = suave(lim(t / (T_MATEO - 0.45)));
      const pSale = suave(lim((t - (T_MATEO - 0.45)) / 0.45));

      const pos0 = V3(0.46, 0.12, 4.35);
      const pos1 = V3(0.36, 0.16, 4.62);
      const pos2 = V3(-0.12, 0.08, 2.55);

      const obj0 = V3(0.34, 0.02, -0.22);
      const obj1 = V3(0.28, 0.02, -0.20);
      const obj2 = V3(0.0, 0.04, 0.0);

      const pos = pos0.clone().lerp(pos1, p1).lerp(pos2, pSale);
      const obj = obj0.clone().lerp(obj1, p1).lerp(obj2, pSale);

      cam.position.copy(pos);
      cam.lookAt(obj);
      cam.fov = mez(mez(38, 39.2, p1), 33, pSale);
      cam.updateProjectionMatrix();

      s.amb.color.copy(COL_AMB_B07).lerp(COL_AMB_B08, p07);
      s.amb.intensity = mez(0.60, 0.64, p07);
      s.luzRim.color.copy(COL_RIM_B07).lerp(COL_RIM_B08, p07);
      s.luzRim.intensity = mez(1.10, 1.15, p07);

      const rotCalma = mez(-1.28, -1.16, Math.sin(p1 * Math.PI * 0.72));

      s.globo.actualizar({
        t,
        rotOjo: [0.04, mez(rotCalma, -0.45, pSale), 0],
        encogimiento: 0.56,
        densidadBase: mez(0.72, 0.68, p07),
        sombraRetina: mez(0.24, 0.22, p07),
        anclajePosterior: mez(0.48, 0.25, p07),
        desprendimientoGel: 1.0,
        tironRetina: mez(0.55, 0.10, p1),
        grietaHerradura: 1.0,
      });

      const pts = s.globo.obtenerPuntosGuia();
      const pGri = s.capa.proyectar2D(pts.grieta, cam);
      const pRet = s.capa.proyectar2D(pts.retina, cam);
      const opG = 1 - pSale;
      const opOut07 = (1 - suave(lim(t / 0.16))) * opG;
      const opIn08 = suave(lim((t - 0.18) / 0.20)) * opG;

      // Fade secuencial B07 → B08 (cero solape: saliente 0..0.16 s, entrante 0.18..0.38 s)
      const etiquetas = [];
      if (opOut07 > 0.01) {
        etiquetas.push({ texto: 'RETINA', x: 560, y: 292, tx: pRet.x, ty: pRet.y, color: '#ff9c4d', opacidad: opOut07 });
        etiquetas.push({ texto: 'GRIETA', x: 475, y: 920, tx: pGri.x, ty: pGri.y, color: '#fff3e2', opacidad: opOut07 });
      }
      if (opIn08 > 0.01) {
        etiquetas.push({ texto: 'GRIETA', x: 525, y: 292, tx: pGri.x, ty: pGri.y, color: '#fff3e2', opacidad: opIn08 });
        etiquetas.push({ texto: 'SIN DOLOR', x: 245, y: 928, tx: pGri.x - 16, ty: pGri.y + 18, color: '#6ee7b7', opacidad: opIn08 });
      }

      s.capa.actualizarPOV({
        visible: false,
        opVineta: mez(0.30, 0.18, p1),
        velo,
        guiasOjo: etiquetas.length ? { etiquetas, opacidad: 1 } : null,
      });
      s.capa.mostrarRotulo({ tag: 'TRAMPA SILENCIOSA', titulo: 'SIN RECEPTORES|DE *DOLOR*', tono: 'alerta' });
    } else if (t < T_LIQUIDO) {
      // Mateo completamente tranquilo en su sala mientras pasan los días (Día 1 -> Día 2 -> Día 3)
      s.grupoHab.visible = true;
      s.grupoEstudio.visible = false;

      const tm = t - T_MATEO;
      const durM = T_LIQUIDO - T_MATEO;
      const pPull = suave(lim(tm / 0.45));
      const pPush = suave(lim((tm - (durM - 0.55)) / 0.55));
      const pDias = lim((tm - 0.15) / (durM - 0.45));
      const parp = pulsoParp(t, [3.35, 4.48]);

      // Paso sutil de luz entre Día 1 -> Día 2 -> Día 3 para que el fondo se sienta vivo
      if (pDias < 0.5) {
        s.luzDia.color.copy(COL_DIA_1).lerp(COL_DIA_2, suave(pDias * 2));
      } else {
        s.luzDia.color.copy(COL_DIA_2).lerp(COL_DIA_3, suave((pDias - 0.5) * 2));
      }
      s.luzDia.position.set(mez(-2.2, 2.2, pDias), 2.5 + Math.sin(pDias * Math.PI) * 0.8, 2.4);

      // Pequeña curva curiosa/encogimiento ligero de hombros en DÍA 2 («todo tranquilo, no duele nada»)
      const encoge = Math.sin(lim((pDias - 0.22) / 0.48) * Math.PI);

      s.mateo.posar({
        pos: [0, h, 0],
        giro: -0.10 + Math.sin(t * 0.95) * 0.04,
        inclina: -0.02 + Math.sin(tm * 1.9) * 0.015,
        cabeza: [
          0.02 - encoge * 0.04,
          0.06 + Math.sin(tm * 1.6) * 0.07 * (1 - pPush),
          0.02 + encoge * 0.08 * (1 - pPush),
        ],
        manoD: {
          loc: true,
          en: [-0.34, 0.08 + encoge * 0.06, 0.12 + encoge * 0.05],
          dedos: [0.1, -0.9, 0.1],
          palma: [0.9, 0.1, 0.1],
          pose: 'relajada',
        },
        manoI: {
          loc: true,
          en: [0.35, 0.06 + encoge * 0.05, 0.10 + encoge * 0.04],
          dedos: [-0.1, -0.9, 0.1],
          palma: [-0.9, 0.1, 0.1],
          pose: 'relajada',
        },
        cara: {
          cejaI: 0.12 + encoge * 0.18,
          cejaD: 0.12 + encoge * 0.04,
          abre: lim(0.96 - parp * 0.86),
          mira: [0.04 + Math.sin(tm * 1.45) * 0.08 * (1 - pPush), 0.02 + encoge * 0.03],
          boca: 0.30 + encoge * 0.10,
          abreBoca: 0.01,
          luz: 0.72,
        },
      });

      const ojoD = s.mateo.punto('ojoD');
      const posIni = ojoD.clone().add(V3(-0.04, 0.04, 0.85));
      const posMedio = V3(-0.26 + Math.sin(tm * 1.0) * 0.12, h + 1.50, 2.86);
      const posCerca = ojoD.clone().add(V3(-0.02, 0.02, 0.45));

      const objOjo = ojoD.clone();
      const objMedio = V3(0.0, h + 1.44, 0.04);

      const pos = posIni.clone().lerp(posMedio, pPull).lerp(posCerca, pPush);
      const obj = objOjo.clone().lerp(objMedio, pPull).lerp(objOjo, pPush);

      cam.position.copy(pos);
      cam.lookAt(obj);
      cam.fov = mez(mez(33, 39, pPull), 29, pPush);
      cam.updateProjectionMatrix();

      const dia = pDias < 0.34 ? 1 : pDias < 0.67 ? 2 : 3;
      const pulsoDia = Math.abs(Math.sin(pDias * Math.PI * 3));
      const opCal = pPull * (1 - pPush);

      s.capa.actualizarPOV({
        visible: false,
        calendario: opCal > 0.02 ? { visible: true, dia, pulso: pulsoDia, opacidad: opCal } : null,
        opVineta: pPush * 0.25,
        velo,
        guiasOjo: null,
      });
      s.capa.mostrarRotulo({ tag: 'CALMA ENGAÑOSA', titulo: 'ESPERAN *VARIOS*|DÍAS SIN DOLOR', tono: 'azul' });
    } else {
      // Vuelta continua a globo_ocular_translucido: push-in macro vivo cuando el líquido cruza la grieta
      s.grupoHab.visible = false;
      s.grupoEstudio.visible = true;

      const tl = t - T_LIQUIDO;
      const durL = 7.5 - T_LIQUIDO;
      const pEntra = suave(lim(tl / 0.55));
      const pMacro = suave(lim((tl - 0.55) / 1.05));
      const pSettle = suave(lim((tl - 1.55) / (durL - 1.55)));
      const pOrb = suave(lim(tl / durL));

      const pos0 = V3(-0.14, 0.08, 2.55);
      const pos1 = V3(0.46, 0.16, 4.52);
      const posM = V3(0.54, 0.08, 3.86);
      const pos2 = V3(0.46, 0.12, 4.28); // empalme exacto con beat_09

      const obj0 = V3(0.0, 0.04, 0.0);
      const obj1 = V3(0.28, 0.02, -0.18);
      const objM = V3(0.38, -0.02, -0.24);
      const obj2 = V3(0.34, 0.00, -0.22); // empalme exacto con beat_09

      const pos = pos0.clone().lerp(pos1, pEntra).lerp(posM, pMacro).lerp(pos2, pSettle);
      const obj = obj0.clone().lerp(obj1, pEntra).lerp(objM, pMacro).lerp(obj2, pSettle);

      cam.position.copy(pos);
      cam.lookAt(obj);
      cam.fov = mez(mez(mez(35, 39, pEntra), 36.5, pMacro), 38, pSettle);
      cam.updateProjectionMatrix();

      const kLiq = suave(lim((tl - 0.12) / (durL - 0.22)));
      const pulsoLiq = Math.sin(pMacro * Math.PI) * (1 - pSettle);
      s.amb.color.copy(COL_AMB_B08);
      s.amb.intensity = 0.64;
      s.luzRim.color.copy(COL_RIM_B08).lerp(COL_RIM_LIQ, pulsoLiq * 0.7);
      s.luzRim.intensity = 1.15 + pulsoLiq * 0.35;

      s.globo.actualizar({
        t,
        rotOjo: [0.04, mez(mez(-1.05, -1.34, pMacro), -1.28, pSettle), 0],
        encogimiento: 0.56,
        densidadBase: 0.62,
        sombraRetina: 0.18,
        desprendimientoGel: 1.0,
        grietaHerradura: 1.0,
        liquidoRetina: kLiq,
      });

      const pts = s.globo.obtenerPuntosGuia();
      const pLiq = s.capa.proyectar2D(pts.liquidoEntrada, cam);
      const pRet = s.capa.proyectar2D(pts.retina, cam);
      const pF1 = s.capa.proyectar2D(pts.flechaLiqIni, cam);
      const pF2 = s.capa.proyectar2D(pts.flechaLiqFin, cam);
      const opGui = suave(lim((tl - 0.25) / 0.45));

      s.capa.actualizarPOV({
        visible: false,
        opVineta: mez(0.18, 0.28, kLiq),
        velo,
        guiasOjo: opGui > 0.05 ? {
          flechas: [{ x1: pF1.x, y1: pF1.y - 36, x2: pF2.x, y2: pF2.y - 36, color: '#42f3ff', opacidad: opGui }],
          etiquetas: [
            { texto: 'LÍQUIDO', x: 255, y: 928, tx: pLiq.x - 4, ty: pLiq.y + 8, color: '#45f0ff', opacidad: opGui },
            { texto: 'RETINA', x: 555, y: 302, tx: pRet.x, ty: pRet.y, color: '#ff9c4d', opacidad: opGui },
          ],
          opacidad: 1,
        } : null,
      });
      s.capa.mostrarRotulo({ tag: 'FILTRACIÓN INTERNA', titulo: 'ENTRA *LÍQUIDO*|POR LA GRIETA', tono: 'alerta' });
    }
  },
};
