// Beat 04 (6.8333 s): «Haz la prueba cinco segundos mirando una pared blanca para cazar uno. Verás que siempre escapa porque ese gel gira y empuja la sombra.»
// Cámara continua empalmada desde beat_03 (t=8.5333) hasta beat_05 (t=0.00):
//   0.00–0.55 s: Push-in óptico desde globo_ocular_translucido atravesando la pupila hacia la pared blanca POV.
//   0.55–4.55 s: POV pared blanca + cronómetro 5 s + persecución con mira y micro-paneo suave de cámara.
//   4.55–5.10 s: Pull-back óptico saliendo de la pared blanca hacia la órbita superior-3/4 de globo_ocular_translucido.
//   5.10–6.8333 s: Órbita superior-3/4 continua con el globo girando rápido y el gel arrastrando la sombra por inercia.
// Empalme final (t = 6.8333 s) → beat_05 (t = 0.00 s):
//   cam.pos = (0.36, 0.48, 4.55), lookAt = (0.04, 0.14, 0.0), fov = 39, rotOjo = [0.08, -0.66, 0].
import * as THREE from 'three';
import { V3, lim, suave, mez, crearLuces } from '@libreria/piezas3d/index.js';
import { crearGloboOcularTranslucido } from '../utileria/globoOcularTranslucido.js';
import { crearEscenarioEstudioOjo, crearTexturaParedBlanca } from '../utileria/escenarios.js';
import { obtenerCapaPOV } from '../utileria/capaPOV.js';

let s = null;

export const beat04 = {
  id: 'beat_04',
  duracion: 6.8333,

  preparar(ctx) {
    if (s) return;
    const grupo = new THREE.Group();
    grupo.visible = false;
    ctx.escena.add(grupo);

    const luces = crearLuces(grupo);
    luces.poner({ modo: 'manana', de: [-2.0, 2.8, 3.0], contra: [2.4, 1.8, -2.0] });
    const luzAmb = new THREE.AmbientLight(0xdcecff, 0.60);
    grupo.add(luzAmb);

    const grupoPared = new THREE.Group();
    const planoPared = new THREE.Mesh(
      new THREE.PlaneGeometry(18, 28),
      new THREE.MeshBasicMaterial({ map: crearTexturaParedBlanca(), side: THREE.DoubleSide }),
    );
    planoPared.position.set(0, 0, -9);
    grupoPared.add(planoPared);
    grupo.add(grupoPared);

    const estudio = crearEscenarioEstudioOjo();
    const globo = crearGloboOcularTranslucido({ radio: 1.0 });
    globo.raiz.position.set(0.05, -0.06, 0);
    estudio.grupo.add(globo.raiz);

    const luzKey = new THREE.DirectionalLight(0xfff6e5, 1.55);
    luzKey.position.set(-2.5, 2.4, 3.2);
    const luzRim = new THREE.DirectionalLight(0x88ccff, 0.95);
    luzRim.position.set(2.8, 1.5, -2.0);
    estudio.grupo.add(luzKey, luzRim);
    grupo.add(estudio.grupo);

    s = {
      grupo,
      luzAmb,
      luzKey,
      luzRim,
      grupoPared,
      grupoEstudio: estudio.grupo,
      globo,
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
      s.capa.actualizarPOV({ visible: false, opVineta: 0, velo: 0 });
    }
  },

  actualizar(ctx, t) {
    if (!s) this.preparar(ctx);
    s.capa.activarGrupo(s.grupo);
    const cam = ctx.camara;

    const T_ENTRA_POV = 0.50;
    const T_CAZAR = 2.55;
    const T_SALE_POV = 4.65;

    const dC1 = Math.abs(t - T_ENTRA_POV);
    const dC2 = Math.abs(t - T_SALE_POV);
    const velo = Math.max(
      dC1 < 0.14 ? (1 - dC1 / 0.14) * 0.34 : 0,
      dC2 < 0.14 ? (1 - dC2 / 0.14) * 0.32 : 0,
    );

    // Costura lumínica 03→04 suave en los primeros 0.35 s
    const pEmp = suave(lim(t / 0.35));
    s.luzAmb.intensity = mez(0.60, 0.62, pEmp);
    s.luzKey.position.set(mez(-2.5, -2.4, pEmp), mez(2.4, 2.6, pEmp), mez(3.2, 3.0, pEmp));
    s.luzRim.position.set(mez(2.8, 2.6, pEmp), mez(1.5, 1.6, pEmp), -2.0);

    if (t < T_ENTRA_POV) {
      // Empalme exacto con beat_03: (0.18, 0.22, 4.68), lookAt (0.02, 0.14, -0.04), fov 37, haloVentana 0.12→0
      s.grupoPared.visible = false;
      s.grupoEstudio.visible = true;

      const p0 = suave(lim(t / T_ENTRA_POV));
      cam.position.set(mez(0.18, -0.35, p0), mez(0.22, 0.04, p0), mez(4.68, 2.05, p0));
      cam.lookAt(mez(0.02, -0.04, p0), mez(0.14, 0.02, p0), mez(-0.04, 0.20, p0));
      cam.fov = mez(37, 44, p0);
      cam.updateProjectionMatrix();

      s.globo.actualizar({
        t,
        rotOjo: [0.05, mez(-0.80, -0.25, p0), 0],
        encogimiento: 0.85,
        densidadBase: 1.0,
        sombraRetina: 0.95,
        hazLuz: 1 - p0 * 0.6,
        pupila: mez(0.125, 0.22, p0),
        haloVentana: mez(0.12, 0.0, pEmp),
      });

      s.capa.actualizarPOV({ visible: false, opVineta: mez(0.28, 0.08, p0), velo });
      s.capa.mostrarRotulo({ tag: 'PRUEBA · 5 SEGUNDOS', titulo: 'MIRA UNA|*PARED BLANCA*', tono: 'azul' });
    } else if (t < T_SALE_POV) {
      s.grupoPared.visible = true;
      s.grupoEstudio.visible = false;

      const pCrono = lim((t - T_ENTRA_POV) / (T_SALE_POV - T_ENTRA_POV));
      const apareceGusano = suave(lim((t - 0.62) / 0.55));

      if (t < T_CAZAR) {
        const pPan = suave(lim((t - T_ENTRA_POV) / (T_CAZAR - T_ENTRA_POV)));
        // Anticipación breve (0.45 s antes de cazar) llevando el flotador/mira a (0,0) sin salto en T_CAZAR
        const antCaza = 1 - suave(lim((t - (T_CAZAR - 0.45)) / 0.45));
        const gx = Math.sin(t * 1.65) * 26 * antCaza;
        const gy = Math.cos(t * 1.25) * 18 * antCaza;
        cam.fov = mez(46, 42.5, pPan);
        cam.position.set(mez(-0.14, 0.10, pPan) + gx * 0.005, mez(0.05, -0.05, pPan) - gy * 0.004, mez(4.2, 3.5, pPan));
        cam.lookAt(gx * 0.012, -gy * 0.010, -9);
        cam.updateProjectionMatrix();

        s.capa.actualizarPOV({
          visible: true,
          t,
          despX: gx,
          despY: gy,
          rot: -4 + Math.sin(t * 1.6) * 7 * antCaza,
          opacidad: apareceGusano,
          crono: { visible: true, progreso: pCrono },
          mira: null,
          opVineta: 0.08,
          velo,
        });
        s.capa.mostrarRotulo({ tag: 'PRUEBA · 5 SEGUNDOS', titulo: 'MIRA UNA|*PARED BLANCA*', tono: 'azul' });
      } else {
        const tc = t - T_CAZAR;
        const p1 = suave(lim(tc / 0.72));
        const p2 = suave(lim((tc - 0.68) / 0.72));
        const p3 = suave(lim((tc - 1.36) / 0.70));

        const gusX = mez(0, -135, p1) + mez(0, 310, p2) + mez(0, -210, p3);
        const gusY = mez(0, -104, p1) + mez(0, -40, p2) + mez(0, 165, p3);
        const miraX = 345 + mez(90, -85, p1) + mez(0, 215, p2) + mez(0, -155, p3);
        const miraY = 585 + mez(95, -55, p1) + mez(0, -48, p2) + mez(0, 125, p3);

        // Paneo reactivo siguiendo los saltos del flotador al intentar cazarlo
        cam.fov = 42.5 - Math.sin(lim(tc / 2.1) * Math.PI) * 1.8;
        cam.position.set(
          0.10 + mez(0, -0.46, p1) + mez(0, 0.92, p2) + mez(0, -0.58, p3),
          -0.05 + mez(0, 0.22, p1) + mez(0, 0.08, p2) + mez(0, -0.28, p3),
          3.5,
        );
        cam.lookAt(
          mez(0, -0.78, p1) + mez(0, 1.56, p2) + mez(0, -1.02, p3),
          mez(0, 0.42, p1) + mez(0, 0.16, p2) + mez(0, -0.52, p3),
          -9,
        );
        cam.updateProjectionMatrix();

        s.capa.actualizarPOV({
          visible: true,
          t,
          despX: gusX,
          despY: gusY,
          rot: mez(-4, -22, p1) + mez(0, 48, p2) + mez(0, -34, p3),
          opacidad: 1 - suave(lim((t - (T_SALE_POV - 0.22)) / 0.22)),
          crono: { visible: true, progreso: pCrono },
          mira: { visible: true, x: miraX, y: miraY, escala: 0.94 + Math.sin(tc * 9.0) * 0.08, opacidad: 0.94 },
          opVineta: 0.12,
          velo,
        });
        s.capa.mostrarRotulo({
          tag: 'INTENTA ENFOCARLO',
          titulo: tc < 1.05 ? 'INTENTA *CAZAR*|UNO' : 'SIEMPRE SE|*ESCAPA*',
          tono: 'azul',
        });
      }
    } else {
      // Giro rápido con inercia clara del gel celeste y pull-back ágil hacia empalme beat_05
      s.grupoPared.visible = false;
      s.grupoEstudio.visible = true;

      const to = t - T_SALE_POV;
      const durO = 6.8333 - T_SALE_POV;
      const pPull = suave(lim(to / 0.48));
      const p3 = lim(to / durO);

      // Sacada ocular ágil con sobrepaso de inercia (envuelve suavemente a 0 al inicio y al final)
      const envGiro = Math.sin(p3 * Math.PI);
      const giroOjo = Math.sin(p3 * Math.PI * 2.5) * 0.56 * envGiro;
      const desfaseY = -Math.cos(p3 * Math.PI * 2.5 - 0.35) * 0.44 * envGiro;
      const desfaseX = Math.sin(p3 * Math.PI * 2.5 - 0.35) * 0.18 * envGiro;

      const posIni = V3(-0.18, 0.24, 2.55);
      const posMed = V3(0.58, 0.62, 4.78);
      const posFin = V3(0.36, 0.48, 4.55); // empalme exacto con beat_05

      const pos = posIni.clone().lerp(posMed, pPull).lerp(posFin, suave(p3));
      cam.position.copy(pos);
      cam.lookAt(0.04, 0.14, 0.0);
      cam.fov = mez(mez(34, 40, pPull), 39, suave(p3));
      cam.updateProjectionMatrix();

      s.globo.actualizar({
        t,
        rotOjo: [0.08 + envGiro * 0.05, -0.66 + giroOjo, 0],
        desfaseGel: [desfaseX, desfaseY, 0],
        encogimiento: 0.45,
        densidadBase: 1.0,
        sombraRetina: 0.85,
        hazLuz: 0.35,
        haloVentana: 0.30,
      });

      s.capa.actualizarPOV({ visible: false, opVineta: 0.22, velo });
      s.capa.mostrarRotulo({ tag: 'INERCIA DEL GEL', titulo: 'AL GIRAR, EMPUJA|LA *SOMBRA*', tono: 'azul' });
    }
  },
};
