// Beat 11 (7.20 s): «La tercera es una sombra como cortina tapando parte de tu vista. Llegar el mismo día permite sellar esa grieta con láser en consultorio.»
// P1 (0.00–3.00 s): POV habitación clara + insignia 3 + cortina gris oscura deslizándose desde la derecha.
// P2 (3.00–4.95 s): Consultorio luminoso con emisor_laser_consultorio alineado frente a globo_ocular_translucido.
// P3 (4.95–7.20 s): Acercamiento 3/4 con haz láser verde-esmeralda dibujando un anillo de puntitos sellando la grieta.
import * as THREE from 'three';
import { V3, lim, suave, mez, crearLuces } from '@libreria/piezas3d/index.js';
import { crearGloboOcularTranslucido } from '../utileria/globoOcularTranslucido.js';
import { crearEscenarioParedBlanca } from '../utileria/escenarios.js';
import { crearEscenarioConsultorioLaser, crearEmisorLaserConsultorio } from '../utileria/tanda3Extras.js';
import { obtenerCapaPOV } from '../utileria/capaPOV.js';

let s = null;
const DUR = 7.2;
const COL_RIM_LASER = new THREE.Color(0x52f2b4);
const COL_RIM_PULSO = new THREE.Color(0xb0ffde);

export const beat11 = {
  id: 'beat_11',
  duracion: DUR,

  preparar(ctx) {
    if (s) return;
    const grupo = new THREE.Group();
    grupo.visible = false;
    ctx.escena.add(grupo);

    const luces = crearLuces(grupo);
    luces.poner({ modo: 'manana', de: [-1.8, 2.8, 2.6], contra: [2.2, 2.0, -1.5] });
    grupo.add(new THREE.AmbientLight(0xeaf5ff, 0.68));

    const hab = crearEscenarioParedBlanca();
    grupo.add(hab.grupo);

    const cons = crearEscenarioConsultorioLaser();
    const globo = crearGloboOcularTranslucido({ radio: 1.0 });
    globo.raiz.position.set(0.05, -0.06, 0);
    cons.grupo.add(globo.raiz);

    const emisor = crearEmisorLaserConsultorio();
    // Alineado exactamente con la normal frontal (+Z local) del ojo rotado en Y = -0.76 rad
    const dirCornea = V3(Math.sin(-0.76), 0, Math.cos(-0.76)).normalize();
    emisor.grupo.position.copy(globo.raiz.position).addScaledVector(dirCornea, 1.72);
    emisor.grupo.position.y = 0.0;
    emisor.grupo.lookAt(globo.raiz.position.x, 0.0, globo.raiz.position.z);
    cons.grupo.add(emisor.grupo);

    const luzKey = new THREE.DirectionalLight(0xf4fffc, 1.65);
    luzKey.position.set(-2.2, 2.6, 3.2);
    const luzRim = new THREE.DirectionalLight(0x52f2b4, 1.25);
    luzRim.position.set(2.8, 1.4, -2.0);
    const luzPulsoEmisor = new THREE.PointLight(0x4dffbc, 0.0, 4.5);
    luzPulsoEmisor.position.copy(globo.raiz.position).addScaledVector(dirCornea, 1.15);
    cons.grupo.add(luzKey, luzRim, luzPulsoEmisor);
    grupo.add(cons.grupo);

    s = {
      grupo,
      grupoHab: hab.grupo,
      grupoCons: cons.grupo,
      globo,
      emisor,
      luzRim,
      luzPulsoEmisor,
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
      s.capa.actualizarPOV({
        visible: false,
        opVineta: 0,
        velo: 0,
        cortinaGris: null,
        tarjetasSenales: null,
      });
    }
  },

  actualizar(ctx, t) {
    if (!s) this.preparar(ctx);
    s.capa.activarGrupo(s.grupo);
    const cam = ctx.camara;

    const T_CONS = 3.00;
    const T_SELLO = 4.95;

    // Velos simétricos suaves en entrada 10→11, corte T_CONS y salida 11→12 (elimina el pop consultorio→estudio)
    const veloIni = t < 0.24 ? suave(1 - lim(t / 0.24)) * 0.46 : 0;
    const d1 = Math.abs(t - T_CONS);
    const veloFin = t > DUR - 0.28 ? suave(lim((t - (DUR - 0.28)) / 0.28)) * 0.52 : 0;
    const velo = Math.max(
      veloIni,
      d1 < 0.20 ? suave(1 - d1 / 0.20) * 0.44 : 0,
      veloFin,
    );

    if (t < T_CONS) {
      // P1: POV habitación clara + insignia 3 + cortina gris fluida con ligero zoom-in dramático
      s.grupoHab.visible = true;
      s.grupoCons.visible = false;

      const p1 = suave(lim(t / T_CONS));
      const pCortina = suave(lim((t - 0.20) / 2.30));
      cam.position.set(mez(0.12, -0.10, p1), 2.55, mez(1.32, 0.86, p1));
      cam.lookAt(mez(-0.04, 0.04, p1), 2.55, -2.2);
      cam.fov = mez(45, 38.5, p1);
      cam.updateProjectionMatrix();

      s.capa.actualizarPOV({
        visible: false,
        opVineta: mez(0.18, 0.30, pCortina),
        velo,
        cortinaGris: { visible: true, progreso: pCortina, opacidad: 1 },
        tarjetasSenales: { visible: true, modo: 'insignia', numero: 3, opacidad: 1 },
      });
      s.capa.mostrarRotulo({ tag: 'SEÑAL 3 DE 3', titulo: 'SOMBRA COMO|*CORTINA*', tono: 'alerta' });
    } else if (t < T_SELLO) {
      // P2: Consultorio luminoso con dolly lateral suave hacia el emisor láser armado
      s.grupoHab.visible = false;
      s.grupoCons.visible = true;

      const t2 = t - T_CONS;
      const p2 = suave(lim(t2 / (T_SELLO - T_CONS)));
      cam.position.copy(V3(1.18, 0.22, 6.45).lerp(V3(0.76, 0.16, 5.55), p2));
      cam.lookAt(V3(-0.72, -0.14, 0.48).lerp(V3(-0.28, -0.04, 0.20), p2));
      cam.fov = mez(45, 41, p2);
      cam.updateProjectionMatrix();

      const kAct = suave(lim((t2 - 0.60) / 1.15));
      const pulsoArm = 0.5 + 0.5 * Math.sin(t * 7.2);
      s.emisor.matAnilloVerde.opacity = 0.62 + 0.38 * pulsoArm;
      s.luzRim.color.copy(COL_RIM_LASER);
      s.luzRim.intensity = 1.25 + kAct * 0.25 * pulsoArm;
      s.luzPulsoEmisor.intensity = kAct * (0.6 + 0.65 * pulsoArm);

      s.globo.actualizar({
        t,
        rotOjo: [0.05, -0.76, 0],
        encogimiento: 0.50,
        densidadBase: 0.55,
        sombraRetina: 0.18,
        desprendimientoGel: 0.90,
        grietaHerradura: 1.0,
        liquidoRetina: 0.62,
        despegueRetina: 0.38,
        laserSello: kAct * 0.22,
      });

      s.capa.actualizarPOV({
        visible: false,
        opVineta: 0.18,
        velo,
        cortinaGris: null,
        tarjetasSenales: null,
      });
      s.capa.mostrarRotulo({ tag: 'MISMO DÍA', titulo: 'EN *CONSULTORIO*|A TIEMPO', tono: 'verde' });
    } else {
      // P3: Haz láser verde-esmeralda con 4 pulsos progresivos de sellado esmeralda
      s.grupoHab.visible = false;
      s.grupoCons.visible = true;

      const t3 = t - T_SELLO;
      const dur3 = DUR - T_SELLO;
      const p3 = suave(lim(t3 / dur3));

      // Cadencia de 4 pulsos suaves de disparo láser sobre rampa continua (0.22 → 1.0)
      let pulsoSello = 0;
      for (const c of [0.30, 0.78, 1.26, 1.74]) {
        const d = Math.abs(t3 - c);
        if (d < 0.20) pulsoSello = Math.max(pulsoSello, Math.cos((d / 0.20) * Math.PI * 0.5) ** 1.4);
      }
      const pStepped = lim(p3 + Math.sin(p3 * Math.PI * 4) * 0.035);
      const kLaser = mez(0.22, 1.0, pStepped);

      const pPush = suave(lim(t3 / (dur3 * 0.85)));
      const pEnd = suave(lim((t3 - dur3 * 0.85) / (dur3 * 0.15)));
      cam.position.copy(V3(0.76, 0.16, 5.55).lerp(V3(0.62, 0.18, 4.10), pPush).lerp(V3(0.68, 0.20, 4.18), pEnd));
      cam.lookAt(V3(-0.28, -0.04, 0.20).lerp(V3(0.08, 0.10, -0.06), p3));
      cam.fov = mez(41, 38, p3);
      cam.updateProjectionMatrix();

      s.emisor.matAnilloVerde.opacity = 0.85 + 0.15 * pulsoSello;
      s.luzRim.color.copy(COL_RIM_LASER).lerp(COL_RIM_PULSO, pulsoSello * 0.7);
      s.luzRim.intensity = 1.25 + pulsoSello * 0.72;
      s.luzPulsoEmisor.intensity = 0.8 + pulsoSello * 1.9;

      s.globo.actualizar({
        t,
        rotOjo: [0.05, -0.76, 0],
        encogimiento: 0.48,
        densidadBase: 0.55,
        sombraRetina: 0.18,
        desprendimientoGel: 0.85,
        grietaHerradura: 1.0,
        liquidoRetina: mez(0.62, 0.08, p3),
        despegueRetina: mez(0.38, 0.0, p3),
        laserSello: kLaser,
      });

      s.capa.actualizarPOV({
        visible: false,
        opVineta: mez(0.18, 0.12, p3),
        velo,
        cortinaGris: null,
        tarjetasSenales: null,
      });
      s.capa.mostrarRotulo({ tag: 'SELLO LÁSER', titulo: '*SELLA* LA GRIETA|CON LÁSER', tono: 'verde' });
    }
  },
};
