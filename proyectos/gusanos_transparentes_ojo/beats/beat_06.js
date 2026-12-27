// Beat 06 (8.3333 s): «Ver unas pocas sombras viejas es completamente normal durante toda tu vida. Pero casi nadie sabe que esa gelatina está pegada atrás de tu ojo.»
// Cámara continua empalmada desde beat_05 (t=8.00) hasta beat_07 (t=0.00):
//   0.00–0.45 s: Pull-back desde la retina del globo ocular hacia Mateo sereno en habitación luminosa.
//   0.45–4.10 s: Plano medio cálido de Mateo tranquilo mirando por la ventana con 2 sombras tenues + acento verde-calma.
//   4.10–4.75 s: Dolly-in continuo hacia el ojo derecho de Mateo abriendo en globo_ocular_translucido.
//   4.75–8.3333 s: Órbita lateral-posterior continua alrededor del globo iluminando en ámbar el anclaje posterior del gel a la retina.
// Empalme inicial (t = 0.00 s) ← beat_05 (t = 8.00 s):
//   cam.pos = (0.64, 0.18, 3.85), lookAt = (0.04, 0.10, -0.15), fov = 37, rotOjo = [0.05, -0.62, 0],
//   densidadBase = 0.14, sombraRetina = 0.10, hazLuz = 0.15.
// Empalme final (t = 8.3333 s) → beat_07 (t = 0.00 s):
//   cam.pos = (0.30, 0.14, 5.88), lookAt = (0.02, 0.02, -0.06), fov = 40, rotOjo = [0.04, -1.24, 0],
//   encogimiento = 0.30, densidadBase = 0.68, sombraRetina = 0.28, anclajePosterior = 1.0, haloVentana = 0.45, luzRim = #ffcb80 (1.05).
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

export const beat06 = {
  id: 'beat_06',
  duracion: 8.3333,

  preparar(ctx) {
    if (s) return;
    const grupo = new THREE.Group();
    grupo.visible = false;
    ctx.escena.add(grupo);

    const luces = crearLuces(grupo);
    luces.poner({ modo: 'manana', de: [-1.8, 2.8, 2.6], contra: [2.2, 2.0, -1.5] });
    grupo.add(new THREE.AmbientLight(0xe4f0ff, 0.65));

    const hab = crearEscenarioParedBlanca();
    const mateo = crearMateo();
    hab.grupo.add(mateo.grupo);
    grupo.add(hab.grupo);

    const estudio = crearEscenarioEstudioOjo();
    const globo = crearGloboOcularTranslucido({ radio: 1.0 });
    globo.raiz.position.set(0.05, -0.06, 0);
    estudio.grupo.add(globo.raiz);

    const luzKey = new THREE.DirectionalLight(0xfff6e5, 1.55);
    luzKey.position.set(-2.4, 2.6, 3.0);
    const luzRim = new THREE.DirectionalLight(0xffcb80, 1.05);
    luzRim.position.set(2.8, 1.4, -2.0);
    estudio.grupo.add(luzKey, luzRim);
    grupo.add(estudio.grupo);

    s = {
      grupo,
      grupoHab: hab.grupo,
      mateo,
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

    const T_MATEO = 0.45;
    const T_GLOBO = 4.45;

    const dC1 = Math.abs(t - T_MATEO);
    const dC2 = Math.abs(t - T_GLOBO);
    const velo = Math.max(
      dC1 < 0.18 ? suave(1 - dC1 / 0.18) * 0.38 : 0,
      dC2 < 0.18 ? suave(1 - dC2 / 0.18) * 0.40 : 0,
    );

    if (t < T_MATEO) {
      // Empalme exacto con beat_05: (0.64, 0.18, 3.85), lookAt (0.04, 0.10, -0.15), fov 37, rotY -0.62, densidad 0.14, sombra 0.10, hazLuz 0.15
      s.grupoHab.visible = false;
      s.grupoEstudio.visible = true;

      const p0 = suave(lim(t / T_MATEO));
      cam.position.set(mez(0.64, -0.10, p0), mez(0.18, 0.06, p0), mez(3.85, 2.25, p0));
      cam.lookAt(mez(0.04, 0.0, p0), mez(0.10, 0.04, p0), mez(-0.15, 0.0, p0));
      cam.fov = mez(37, 34, p0);
      cam.updateProjectionMatrix();

      s.luzRim.color.setHex(0xffcb80);
      s.luzRim.intensity = mez(0.95, 1.10, p0);

      s.globo.actualizar({
        t,
        rotOjo: [0.05, mez(-0.62, -0.25, p0), 0],
        encogimiento: 0.20,
        densidadBase: mez(0.14, 0.45, p0),
        sombraRetina: mez(0.10, 0.22, p0),
        hazLuz: mez(0.15, 0.0, p0),
        capilaresRetina: 1 - p0,
      });

      s.capa.actualizarPOV({ visible: false, opVineta: mez(0.18, 0.05, p0), velo, guiasOjo: null });
      s.capa.mostrarRotulo({ tag: 'CALMA · ES COMÚN', titulo: 'POCAS SOMBRAS|ES *NORMAL*', tono: 'verde' });
    } else if (t < T_GLOBO) {
      s.grupoHab.visible = true;
      s.grupoEstudio.visible = false;

      const tm = t - T_MATEO;
      const durM = T_GLOBO - T_MATEO;
      const pPull = suave(lim(tm / 0.55));
      const pPush = suave(lim((tm - (durM - 0.72)) / 0.72));
      const pTilt = suave(lim((tm - 0.45) / 2.25));
      const parp = pulsoParp(t, [1.45, 2.95]);
      const resp = Math.sin(tm * 1.85);

      s.mateo.posar({
        pos: [0, h, 0],
        giro: mez(-0.18, -0.04, suave(lim(tm / durM))) + Math.sin(tm * 0.9) * 0.025,
        inclina: -0.02 + resp * 0.015,
        cabeza: [
          0.02 + Math.sin(tm * 1.15) * 0.028 * (1 - pPush),
          mez(0.16, 0.02, pPush) + Math.sin(tm * 0.85) * 0.06 * (1 - pPush),
          mez(0.06, -0.05, pTilt) * (1 - pPush) + Math.sin(tm * 1.35) * 0.022 * (1 - pPush),
        ],
        manoD: {
          loc: true,
          en: [-0.33, 0.09 + resp * 0.012, 0.13],
          dedos: [0.1, -0.9, 0.1],
          palma: [0.9, 0.1, 0.1],
          pose: 'relajada',
        },
        manoI: {
          loc: true,
          en: [0.34, 0.07 - resp * 0.008, 0.11],
          dedos: [-0.1, -0.9, 0.1],
          palma: [-0.9, 0.1, 0.1],
          pose: 'relajada',
        },
        cara: {
          cejaI: mez(0.14 + 0.12 * Math.sin(tm * 1.45), 0.06, pPush),
          cejaD: mez(0.18 + 0.10 * Math.cos(tm * 1.25), 0.06, pPush),
          abre: lim(0.96 - parp * 0.86),
          mira: [
            mez(0.12 + Math.sin(tm * 0.95) * 0.07, 0.0, pPush),
            mez(0.06 + Math.cos(tm * 0.72) * 0.035, 0.01, pPush),
          ],
          boca: mez(0.40 + 0.08 * Math.sin(tm * 1.1), 0.18, pPush),
          abreBoca: 0.01,
          luz: 0.74,
        },
      });

      const ojoD = s.mateo.punto('ojoD');
      const posIni = ojoD.clone().add(V3(-0.04, 0.06, 0.88));
      const posMedio = V3(-0.26 + Math.sin(tm * 0.75) * 0.14, h + 1.50 + Math.cos(tm * 0.65) * 0.04, 2.92);
      const posCerca = ojoD.clone().add(V3(-0.02, 0.02, 0.45));

      const objOjo = ojoD.clone();
      const objMedio = V3(0.0, h + 1.44, 0.04);

      const pos = posIni.clone().lerp(posMedio, pPull).lerp(posCerca, pPush);
      const obj = objOjo.clone().lerp(objMedio, pPull).lerp(objOjo, pPush);

      cam.position.copy(pos);
      cam.lookAt(obj);
      cam.fov = mez(mez(34, 39, pPull), 28.5, pPush);
      cam.updateProjectionMatrix();

      // Dos sombras muy tenues y tranquilas flotando despacio a la derecha sin tapar el rostro
      const opTenue = pPull * (1 - pPush) * 0.22;
      s.capa.actualizarPOV({
        visible: opTenue > 0.02,
        t,
        despX: 160 + Math.sin(t * 0.6) * 18,
        despY: -120 + Math.cos(t * 0.5) * 12,
        rot: -5,
        opacidad: opTenue,
        opVineta: pPush * 0.22,
        velo,
        guiasOjo: null,
      });

      s.capa.mostrarRotulo({
        tag: t < 3.65 ? 'CALMA · ES COMÚN' : 'PERO CUIDADO',
        titulo: t < 3.65 ? 'POCAS SOMBRAS|ES *NORMAL*' : 'CASI NADIE|*SABE ESTO*',
        tono: t < 3.65 ? 'verde' : 'azul',
      });
    } else {
      // Órbita continua a vista lateral de corte limpio: iris izq | gel celeste | anclaje dorado | retina naranja | esclera blanca
      s.grupoHab.visible = false;
      s.grupoEstudio.visible = true;

      const tg = t - T_GLOBO;
      const durG = 8.3333 - T_GLOBO;
      const pEntra = suave(lim(tg / 0.68));
      const pOrb = suave(lim(tg / durG));
      const pAsienta = suave(lim((tg - 0.68) / (durG - 0.68)));

      const pos0 = V3(-0.18, 0.08, 2.55);
      const pos1 = V3(0.62, 0.22, 5.30);
      const pos2 = V3(0.30, 0.14, 5.88); // empalme exacto con beat_07

      const obj0 = V3(0.0, 0.04, 0.0);
      const obj1 = V3(0.06, 0.05, -0.05);
      const obj2 = V3(0.02, 0.02, -0.06); // empalme exacto con beat_07

      const pos = pos0.clone().lerp(pos1, pEntra).lerp(pos2, pAsienta);
      const obj = obj0.clone().lerp(obj1, pEntra).lerp(obj2, pAsienta);

      cam.position.copy(pos);
      cam.lookAt(obj);
      cam.fov = mez(mez(35.5, 41, pEntra), 40, pAsienta);
      cam.updateProjectionMatrix();

      const kAnc = suave(lim((tg - 0.65) / 1.05));
      const pulsoAnc = Math.sin(lim((tg - 1.35) / 1.25) * Math.PI);
      s.luzRim.color.setHex(0xffcb80);
      s.luzRim.intensity = 1.05 + 0.30 * Math.max(0, pulsoAnc);

      // Giro dinámico 3/4 → corte lateral exacto (-1.24)
      const rotY = mez(mez(-0.56, -1.32, pEntra), -1.24, pAsienta);

      s.globo.actualizar({
        t,
        rotOjo: [0.04, rotY, 0],
        encogimiento: mez(0.18, 0.30, pOrb),
        densidadBase: 0.68,
        sombraRetina: 0.28,
        hazLuz: 0,
        anclajePosterior: kAnc,
        haloVentana: mez(0.15, 0.45, kAnc),
      });

      const pts = s.globo.obtenerPuntosGuia();
      const pGel = s.capa.proyectar2D(pts.gel, cam);
      const pRet = s.capa.proyectar2D(pts.retina, cam);
      const pAnc = s.capa.proyectar2D(pts.anclaje, cam);
      const opGuias = suave(lim((tg - 0.55) / 0.45));
      const etiquetas = [];
      if (opGuias > 0.05) {
        etiquetas.push({ texto: 'GEL VÍTREO', x: 185, y: 312, tx: pGel.x, ty: pGel.y, color: '#70e8ff', opacidad: opGuias });
        etiquetas.push({ texto: 'RETINA', x: 545, y: 312, tx: pRet.x, ty: pRet.y, color: '#ff9c4d', opacidad: opGuias });
      }
      if (kAnc > 0.12) {
        etiquetas.push({ texto: 'ANCLAJE', x: 525, y: 924, tx: pAnc.x, ty: pAnc.y, color: '#ffd84d', opacidad: kAnc });
      }

      s.capa.actualizarPOV({
        visible: false,
        opVineta: 0.16,
        velo,
        guiasOjo: etiquetas.length ? { etiquetas, opacidad: 1 } : null,
      });
      s.capa.mostrarRotulo({
        tag: 'ANCLAJE POSTERIOR',
        titulo: 'ESTÁ *PEGADA*|ATRÁS DEL OJO',
        tono: 'azul',
      });
    }
  },
};
