// Beat 09 (8.67 s): «Ese líquido va despegando tu retina y puede dejarte ciego para siempre. Lo peor es que jamás arde pero sí manda tres señales muy claras.»
// Empalme exacto desde beat_08 (t=7.50 s):
//   cam.pos = (0.46, 0.12, 4.28), lookAt = (0.34, 0.00, -0.22), fov = 38, rotOjo = [0.04, -1.28, 0].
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
const DUR = 8.666667;
const COL_RIM_B08 = new THREE.Color(0x6ad6ff);
const COL_RIM_OSC = new THREE.Color(0xff9b7a);

export const beat09 = {
  id: 'beat_09',
  duracion: DUR,

  preparar(ctx) {
    if (s) return;
    const grupo = new THREE.Group();
    grupo.visible = false;
    ctx.escena.add(grupo);

    const luces = crearLuces(grupo);
    luces.poner({ modo: 'manana', de: [-1.8, 2.8, 2.6], contra: [2.2, 2.0, -1.5] });
    grupo.add(new THREE.AmbientLight(0xe4f0ff, 0.62));

    const estudio = crearEscenarioEstudioOjo();
    const globo = crearGloboOcularTranslucido({ radio: 1.0 });
    globo.raiz.position.set(0.05, -0.06, 0);
    estudio.grupo.add(globo.raiz);

    const luzKey = new THREE.DirectionalLight(0xfff6e5, 1.55);
    luzKey.position.set(-2.4, 2.4, 3.0);
    const luzRim = new THREE.DirectionalLight(0x6ad6ff, 1.15);
    luzRim.position.set(2.8, 1.4, -2.0);
    estudio.grupo.add(luzKey, luzRim);
    grupo.add(estudio.grupo);

    const hab = crearEscenarioParedBlanca();
    const mateo = crearMateo();
    hab.grupo.add(mateo.grupo);
    grupo.add(hab.grupo);

    s = {
      grupo,
      grupoEstudio: estudio.grupo,
      globo,
      luzRim,
      grupoHab: hab.grupo,
      mateo,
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
      s.capa.actualizarPOV({ visible: false, opVineta: 0, velo: 0, tarjetasSenales: null, guiasOjo: null });
    }
  },

  actualizar(ctx, t) {
    if (!s) this.preparar(ctx);
    s.capa.activarGrupo(s.grupo);
    const cam = ctx.camara;
    const h = s.mateo.alto;

    const T_OSC = 2.15;
    const T_MATEO = 4.25;
    const T_CARDS = 6.20;

    // Velos simétricos limpios en T_MATEO, T_CARDS y transición final 09 → 10
    const dM = Math.abs(t - T_MATEO);
    const dCards = Math.abs(t - T_CARDS);
    const veloM = dM < 0.18 ? suave(1 - dM / 0.18) * 0.42 : 0;
    const veloCards = dCards < 0.20 ? suave(1 - dCards / 0.20) * 0.44 : 0;
    const veloFin = t > DUR - 0.24 ? suave(lim((t - (DUR - 0.24)) / 0.24)) * 0.46 : 0;
    const velo = Math.max(veloM, veloCards, veloFin);

    if (t < T_MATEO) {
      s.grupoEstudio.visible = true;
      s.grupoHab.visible = false;

      if (t < T_OSC) {
        // P1: Empalme exacto con beat_08 -> órbita viva mientras la cuña de líquido despega la lámina naranja
        const p1 = suave(lim(t / T_OSC));
        cam.position.copy(V3(0.46, 0.12, 4.28).lerp(V3(0.60, 0.04, 3.84), p1));
        cam.lookAt(V3(0.34, 0.00, -0.22).lerp(V3(0.38, -0.05, -0.22), p1));
        cam.fov = mez(38, 36.2, p1);
        cam.updateProjectionMatrix();

        s.luzRim.color.copy(COL_RIM_B08);
        s.luzRim.intensity = mez(1.15, 1.32, p1);

        s.globo.actualizar({
          t,
          rotOjo: [0.04, mez(-1.28, -1.42, p1), 0],
          encogimiento: 0.56,
          densidadBase: mez(0.62, 0.60, suave(lim(t / 0.50))),
          sombraRetina: 0.18,
          desprendimientoGel: 1.0,
          grietaHerradura: 1.0,
          liquidoRetina: 1.0,
          despegueRetina: p1,
          oscuroDespegado: 0,
        });

        const pts = s.globo.obtenerPuntosGuia();
        const pLiqA = s.capa.proyectar2D(pts.liquidoAtras, cam);
        const pRetD = s.capa.proyectar2D(pts.retinaDespegada, cam);
        const flechas = [];
        const etiquetas = [];

        // Fade secuencial sin solape desde beat_08 (saliente 0..0.16 s, entrante 0.18..0.38 s)
        const opOut08 = 1 - suave(lim(t / 0.16));
        const opIn09 = suave(lim((t - 0.18) / 0.20));
        if (opOut08 > 0.01) {
          const pLiq = s.capa.proyectar2D(pts.liquidoEntrada, cam);
          const pRet = s.capa.proyectar2D(pts.retina, cam);
          const pF1 = s.capa.proyectar2D(pts.flechaLiqIni, cam);
          const pF2 = s.capa.proyectar2D(pts.flechaLiqFin, cam);
          flechas.push({ x1: pF1.x, y1: pF1.y - 36, x2: pF2.x, y2: pF2.y - 36, color: '#42f3ff', opacidad: opOut08 });
          etiquetas.push({ texto: 'LÍQUIDO', x: 255, y: 928, tx: pLiq.x - 4, ty: pLiq.y + 8, color: '#45f0ff', opacidad: opOut08 });
          etiquetas.push({ texto: 'RETINA', x: 555, y: 302, tx: pRet.x, ty: pRet.y, color: '#ff9c4d', opacidad: opOut08 });
        }
        if (opIn09 > 0.01) {
          etiquetas.push({ texto: 'LÍQUIDO ATRÁS', x: 505, y: 318, tx: pLiqA.x, ty: pLiqA.y, color: '#45f0ff', opacidad: opIn09 });
          etiquetas.push({ texto: 'RETINA DESPEGADA', x: 265, y: 932, tx: pRetD.x, ty: pRetD.y, color: '#ff9c4d', opacidad: opIn09 });
        }

        s.capa.actualizarPOV({
          visible: false,
          opVineta: mez(0.28, 0.36, p1),
          velo,
          tarjetasSenales: null,
          guiasOjo: { flechas, etiquetas, opacidad: 1 },
        });
        s.capa.mostrarRotulo({ tag: 'DESPRENDIMIENTO', titulo: 'VA *DESPEGANDO*|TU RETINA', tono: 'alerta' });
      } else {
        // P2: La propia lámina despegada se oscurece con órbita suave y paso de luz fría → tensión cálida
        const p2 = suave(lim((t - T_OSC) / (T_MATEO - T_OSC)));
        cam.position.copy(V3(0.60, 0.04, 3.84).lerp(V3(0.32, 0.16, 4.62), p2));
        cam.lookAt(V3(0.38, -0.05, -0.22).lerp(V3(0.22, 0.00, -0.18), p2));
        cam.fov = mez(36.2, 39.2, p2);
        cam.updateProjectionMatrix();

        s.luzRim.color.copy(COL_RIM_B08).lerp(COL_RIM_OSC, p2 * 0.65);
        s.luzRim.intensity = mez(1.32, 1.18, p2);

        s.globo.actualizar({
          t,
          rotOjo: [0.04, mez(-1.42, -1.22, p2), 0],
          encogimiento: 0.56,
          densidadBase: 0.54,
          sombraRetina: 0.16,
          desprendimientoGel: 1.0,
          grietaHerradura: 1.0,
          liquidoRetina: 1.0,
          despegueRetina: 1.0,
          oscuroDespegado: suave(lim((t - T_OSC) / 1.70)),
          oscuroRetina: p2 * 0.22,
        });

        const pts = s.globo.obtenerPuntosGuia();
        const pLiqA = s.capa.proyectar2D(pts.liquidoAtras, cam);
        const pRetD = s.capa.proyectar2D(pts.retinaDespegada, cam);
        s.capa.actualizarPOV({
          visible: false,
          opVineta: mez(0.36, 0.52, p2),
          velo,
          tarjetasSenales: null,
          guiasOjo: {
            etiquetas: [
              { texto: 'LÍQUIDO ATRÁS', x: 505, y: 318, tx: pLiqA.x, ty: pLiqA.y, color: '#45f0ff', opacidad: 1 },
              { texto: 'RETINA DESPEGADA', x: 265, y: 932, tx: pRetD.x, ty: pRetD.y, color: '#ff6b6b', opacidad: 1 },
            ],
            opacidad: 1,
          },
        });
        s.capa.mostrarRotulo({ tag: 'RIESGO PERMANENTE', titulo: 'CIEGO PARA|*SIEMPRE*', tono: 'alerta' });
      }
    } else if (t < T_CARDS) {
      // P3: Micro-reacción humana de Mateo (entrecierra preocupado por el riesgo → parpadea → ojos limpios sin ardor)
      s.grupoEstudio.visible = false;
      s.grupoHab.visible = true;

      const tm = t - T_MATEO;
      const pm = suave(lim(tm / (T_CARDS - T_MATEO)));
      const pAlivio = suave(lim((tm - 0.58) / 0.42));
      const parp = pulsoParp(t, [4.95, 5.72]);
      const pMano = suave(lim((tm - 0.35) / 0.55));

      // Ojos abiertos limpios (~0.96) con cejas preocupadas al inicio -> alivio tras parpadear
      const abreBase = mez(0.96, 0.96, pAlivio);

      s.mateo.posar({
        pos: [0, h, 0],
        giro: -0.06 + Math.sin(tm * 1.1) * 0.03,
        inclina: mez(0.03, -0.01, pAlivio) + Math.sin(tm * 1.9) * 0.012,
        cabeza: [
          mez(0.06, 0.02, pAlivio),
          mez(-0.06, 0.05, pAlivio) + Math.sin(tm * 1.6) * 0.04,
          mez(-0.05, 0.02, pAlivio),
        ],
        manoD: {
          loc: true,
          en: [mez(-0.34, -0.26, pMano), mez(0.08, 0.90, pMano), mez(0.12, 0.24, pMano)],
          dedos: [0.25, 0.85, 0.15],
          palma: [0.8, 0.1, -0.3],
          pose: 'relajada',
        },
        manoI: { loc: true, en: [0.35, 0.06, 0.10], dedos: [-0.1, -0.9, 0.1], palma: [-0.9, 0.1, 0.1], pose: 'relajada' },
        cara: {
          cejaI: mez(-0.22, 0.10, pAlivio),
          cejaD: mez(-0.18, 0.10, pAlivio),
          abre: lim(abreBase - parp * 0.82),
          mira: [mez(-0.05, 0.02, pAlivio), 0.0],
          boca: mez(-0.14, 0.20, pAlivio),
          abreBoca: mez(0.05, 0.01, pAlivio),
          luz: 0.72,
        },
      });

      cam.position.copy(V3(-0.22, h + 1.48, 2.74).lerp(V3(-0.10, h + 1.48, 2.42), pm));
      cam.lookAt(V3(0.0, h + 1.48, 0.04));
      cam.fov = mez(38, 35.5, pm);
      cam.updateProjectionMatrix();

      s.capa.actualizarPOV({ visible: false, opVineta: mez(0.22, 0.14, pAlivio), velo, tarjetasSenales: null, guiasOjo: null });
      s.capa.mostrarRotulo({ tag: 'SIN ARDOR', titulo: 'NO *ARDE* NI|DUELE NADA', tono: 'azul' });
    } else {
      // P4: Fondo limpio azul-estudio con las 3 tarjetas numeradas desplegándose en cascada
      s.grupoEstudio.visible = true;
      s.grupoHab.visible = false;

      const tc = t - T_CARDS;
      const durC = DUR - T_CARDS;
      const pc = lim(tc / (durC * 0.72));
      const pFondo = suave(lim(tc / durC));

      s.luzRim.color.copy(COL_RIM_B08);
      s.luzRim.intensity = 1.15;

      cam.position.copy(V3(0.55, 0.16, 4.95).lerp(V3(0.42, 0.12, 5.32), pFondo));
      cam.lookAt(V3(0.0, 0.08, 0.0));
      cam.fov = mez(39, 40.5, pFondo);
      cam.updateProjectionMatrix();

      s.globo.actualizar({
        t,
        rotOjo: [0.05, mez(-0.78, -0.58, pFondo), 0],
        encogimiento: 0.50,
        densidadBase: 0.45,
        sombraRetina: 0.18,
        desprendimientoGel: 0.9,
        grietaHerradura: 0.85,
        liquidoRetina: 0.75,
        despegueRetina: 0.55,
      });

      s.capa.actualizarPOV({
        visible: false,
        opVineta: 0.58,
        velo,
        tarjetasSenales: { visible: true, modo: 'lista', progreso: pc, opacidad: 1 },
        guiasOjo: null,
      });
      s.capa.mostrarRotulo({ tag: 'ATENTO A ESTO', titulo: '*3 SEÑALES*|MUY CLARAS', tono: 'azul' });
    }
  },
};
