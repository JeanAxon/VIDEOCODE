// Beat 12 (7.93 s): «Ver pocos hilos viejos es normal pero un cambio brusco nunca espera. Mándaselo hoy a tus padres porque reconocer esas tres señales salva la vista.»
// Empalme exacto desde beat_11 (t=7.20 s):
//   cam.pos = (0.68, 0.20, 4.18), lookAt = (0.08, 0.10, -0.06), fov = 38, rotOjo = [0.05, -0.76, 0].
import * as THREE from 'three';
import { V3, lim, suave, mez, crearLuces } from '@libreria/piezas3d/index.js';
import { crearGloboOcularTranslucido } from '../utileria/globoOcularTranslucido.js';
import { crearEscenarioEstudioOjo } from '../utileria/escenarios.js';
import { crearMateo } from '../utileria/mateo.js';
import {
  crearEscenarioSalaFamiliar,
  crearPadresConLentes,
  crearTelefonoCompartido,
} from '../utileria/tanda3Extras.js';
import { obtenerCapaPOV } from '../utileria/capaPOV.js';

let s = null;
const DUR = 7.933333;
const COL_RIM_CALMA = new THREE.Color(0x6ad6ff);
const COL_RIM_ALERTA = new THREE.Color(0xff8a6b);

// Parpadeo determinista 0 (abierto) → 1 (cerrado) en cada instante de la lista
const pulsoParp = (t, lista, d = 0.16) => lista.reduce((m, c) => {
  const x = Math.abs(t - c);
  return x < d ? Math.max(m, Math.cos((x / d) * Math.PI * 0.5) ** 2) : m;
}, 0);

// Agarre natural del teléfono: 4 dedos y palma escondidos detrás del chasis (x interior, z <= -0.023),
// pulgar redondeado abrazando el bisel negro externo (sin tocar tarjetas 1/2/3, 3 SEÑALES ni SALVA LA VISTA).
const POSE_AGARRE_MOVIL = {
  d: [
    [0.06, 0.10, 0.06, -0.02],
    [0.08, 0.12, 0.08, -0.04],
    [0.10, 0.14, 0.10, -0.06],
    [0.14, 0.18, 0.12, -0.10],
  ],
  p: [
    [-0.42, -0.78, 0.46],
    [-0.52, -0.22, 0.83],
  ],
};

function calcularAgarreMovil(telefonoGrupo, lado) {
  // lado: -1 mano derecha (borde izquierdo en pantalla), +1 mano izquierda (borde derecho en pantalla)
  const s = lado;
  const escTel = telefonoGrupo.scale.x || 1;
  const k = escTel / 1.42;
  const pLocal = V3(s * 0.203 * k / escTel, -0.142 * k / escTel, -0.056 * k / escTel);
  const en = telefonoGrupo.localToWorld(pLocal).toArray();
  const q = telefonoGrupo.quaternion;
  const dedos = V3(-s * 0.68, 0.73, 0.02).normalize().applyQuaternion(q).toArray();
  const palma = V3(-s * 0.05, -0.04, 0.998).normalize().applyQuaternion(q).toArray();
  // Polo de codo hacia abajo/afuera/adelante para antebrazos en diagonal natural sin tocar a los padres
  const codo = [s * 0.44, -0.88, 0.20];
  return { en, dedos, palma, codo, pose: POSE_AGARRE_MOVIL };
}

export const beat12 = {
  id: 'beat_12',
  duracion: DUR,

  preparar(ctx) {
    if (s) return;
    const grupo = new THREE.Group();
    grupo.visible = false;
    ctx.escena.add(grupo);

    // 1. Escena estudio ocular (contraste normal vs cambio brusco)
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

    // 2. Sala familiar cálida con Mateo + padres con lentes + teléfono compartido
    const sala = crearEscenarioSalaFamiliar();
    const lucesSala = crearLuces(sala.grupo);
    lucesSala.poner({ modo: 'atardecer', de: [-2.4, 2.6, 2.8], contra: [2.2, 2.2, -1.6] });
    sala.grupo.add(new THREE.AmbientLight(0xffe9ce, 0.72));

    const mateo = crearMateo();
    const { papa, mama } = crearPadresConLentes();
    const telefono = crearTelefonoCompartido({ escala: 1.42 });

    sala.grupo.add(papa.grupo, mateo.grupo, mama.grupo, telefono.grupo);
    grupo.add(sala.grupo);

    s = {
      grupo,
      grupoEstudio: estudio.grupo,
      globo,
      luzRim,
      grupoSala: sala.grupo,
      mateo,
      papa,
      mama,
      telefono,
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
      s.capa.actualizarPOV({ visible: false, opVineta: 0, velo: 0, alertaCambio: null });
    }
  },

  actualizar(ctx, t) {
    if (!s) this.preparar(ctx);
    s.capa.activarGrupo(s.grupo);
    const cam = ctx.camara;

    const T_ALERTA = 1.75;
    const T_FAMILIA = 3.45;
    const T_TEL = 5.65;

    // Velos simétricos suaves en entrada 11→12 (elimina pop consultorio+láser→estudio+ojo sano) y en corte T_FAMILIA
    const veloIni = t < 0.28 ? suave(1 - lim(t / 0.28)) * 0.52 : 0;
    const dFam = Math.abs(t - T_FAMILIA);
    const velo = Math.max(
      veloIni,
      dFam < 0.20 ? suave(1 - dFam / 0.20) * 0.44 : 0,
    );

    if (t < T_FAMILIA) {
      s.grupoEstudio.visible = true;
      s.grupoSala.visible = false;

      if (t < T_ALERTA) {
        // P1: Ojo tranquilo con pocos hilos suaves (normal)
        const p1 = suave(lim(t / T_ALERTA));
        cam.position.copy(V3(0.68, 0.20, 4.18).lerp(V3(0.74, 0.22, 4.35), p1));
        cam.lookAt(V3(0.08, 0.10, -0.06).lerp(V3(0.04, 0.10, 0.0), p1));
        cam.fov = 38;
        cam.updateProjectionMatrix();

        s.luzRim.color.copy(COL_RIM_CALMA);
        s.luzRim.intensity = 1.15;

        s.globo.actualizar({
          t,
          rotOjo: [0.05, mez(-0.76, -0.68, p1), 0],
          encogimiento: 0.28,
          densidadBase: 0.52,
          sombraRetina: 0.34,
          haloVentana: 0.20,
        });

        s.capa.actualizarPOV({ visible: false, opVineta: 0.14, velo, alertaCambio: null });
        s.capa.mostrarRotulo({ tag: 'REGLA DE ORO', titulo: 'POCOS HILOS:|*NORMAL*', tono: 'verde' });
      } else {
        // P2: Contraste súbito de cambio brusco + barra compacta de 3 señales
        const t2 = t - T_ALERTA;
        const p2 = suave(lim(t2 / (T_FAMILIA - T_ALERTA)));
        cam.position.copy(V3(0.74, 0.22, 4.35).lerp(V3(0.60, 0.17, 3.86), p2));
        cam.lookAt(V3(0.04, 0.10, 0.0));
        cam.fov = mez(38, 35.5, p2);
        cam.updateProjectionMatrix();

        s.luzRim.color.copy(COL_RIM_CALMA).lerp(COL_RIM_ALERTA, p2 * 0.85);
        s.luzRim.intensity = mez(1.15, 1.48, p2);

        s.globo.actualizar({
          t,
          rotOjo: [0.05, mez(-0.68, -0.82, p2), 0],
          encogimiento: 0.50,
          densidadBase: 0.72,
          multiplicacion: suave(lim(t2 / 0.9)) * 0.55,
          sombraRetina: 0.55,
          haloVentana: 0.78,
        });

        s.capa.actualizarPOV({
          visible: false,
          opVineta: 0.32,
          velo,
          alertaCambio: { visible: true, opacidad: suave(lim(t2 / 0.35)) },
        });
        s.capa.mostrarRotulo({ tag: 'EMERGENCIA', titulo: 'CAMBIO BRUSCO:|*NUNCA ESPERA*', tono: 'alerta' });
      }
    } else {
      // Escena familiar cálida en sofá (Papá izq, Mateo centro, Mamá der) + teléfono compartido
      s.grupoEstudio.visible = false;
      s.grupoSala.visible = true;

      const tf = t - T_FAMILIA;
      const asiente = Math.sin(tf * 3.1) * 0.06;
      const respP = Math.sin(tf * 1.9);
      const respM = Math.sin(tf * 1.7 + 0.8);
      const respA = Math.sin(tf * 2.1 + 1.6);
      const parpM = pulsoParp(t, [4.55, 6.25]);
      const parpP = pulsoParp(t, [4.85]);
      const parpA = pulsoParp(t, [5.95]);

      const enClose = t >= T_TEL;
      const pTel = enClose ? suave(lim((t - T_TEL) / 0.95)) : 0;
      const pHold = enClose ? suave(lim((t - T_TEL) / (DUR - T_TEL))) : 0;
      const pSonr = suave(lim(tf / 2.2));

      // Posición del celular: frente al pecho de Mateo, leve respiración en el cierre
      const telX = 0.0;
      const telY = mez(1.18, 1.24, pTel) + respM * 0.006;
      const telZ = mez(0.46, 0.62, pTel);
      s.telefono.grupo.position.set(telX, telY, telZ);
      s.telefono.grupo.rotation.set(
        mez(-0.10, -0.22, pTel) + Math.sin(tf * 1.4) * 0.012,
        mez(-0.04, 0.0, pTel) + Math.cos(tf * 1.1) * 0.010,
        0,
      );
      s.telefono.grupo.updateMatrixWorld(true);

      const manoDMovil = calcularAgarreMovil(s.telefono.grupo, -1);
      const manoIMovil = calcularAgarreMovil(s.telefono.grupo, 1);

      // Todos sentados en el sofá con respiración viva, leve balanceo y parpadeos reales aplicados
      s.papa.posar({
        pos: [-0.84, 0.56, -0.14],
        giro: 0.24 + Math.sin(tf * 1.1) * 0.025,
        inclina: 0.05 + respP * 0.018,
        cabeza: [0.05 + asiente * 0.75, 0.18 + Math.sin(tf * 1.3) * 0.03, -0.02 + respP * 0.018],
        pies: [[-0.92, 0.09, 0.44], [-0.68, 0.09, 0.48]],
        rodillas: [[0.1, 0.4, 1], [0.0, 0.4, 1]],
        manoD: { loc: true, en: [-0.28, 0.14 + respP * 0.008, 0.28], dedos: [0.1, -0.2, 0.9], palma: [0.5, 0.7, 0.1], codo: [-0.45, -0.68, -0.45], pose: 'relajada' },
        manoI: { loc: true, en: [0.22, 0.14 + respP * 0.008, 0.28], dedos: [-0.1, -0.2, 0.9], palma: [-0.5, 0.7, 0.1], codo: [0.32, -0.78, -0.35], pose: 'relajada' },
        cara: { cejaI: 0.15, cejaD: 0.15, abre: lim(0.96 - parpP * 0.85), mira: [0.20, -0.04], boca: mez(0.46, 0.58, pSonr), abreBoca: 0.01, luz: 0.68 },
      });

      s.mama.posar({
        pos: [0.84, 0.56, -0.14],
        giro: -0.24 + Math.cos(tf * 1.0) * 0.025,
        inclina: 0.04 + respA * 0.018,
        cabeza: [0.05 - asiente * 0.55, -0.18 - Math.sin(tf * 1.2) * 0.03, 0.02 - respA * 0.018],
        pies: [[0.68, 0.09, 0.48], [0.92, 0.09, 0.44]],
        rodillas: [[0.0, 0.4, 1], [-0.1, 0.4, 1]],
        manoD: { loc: true, en: [-0.22, 0.14 + respA * 0.008, 0.28], dedos: [0.1, -0.2, 0.9], palma: [0.5, 0.7, 0.1], codo: [-0.32, -0.78, -0.35], pose: 'relajada' },
        manoI: { loc: true, en: [0.28, 0.14 + respA * 0.008, 0.28], dedos: [-0.1, -0.2, 0.9], palma: [-0.5, 0.7, 0.1], codo: [0.45, -0.68, -0.45], pose: 'relajada' },
        cara: { cejaI: 0.16, cejaD: 0.16, abre: lim(0.96 - parpA * 0.85), mira: [-0.20, -0.04], boca: mez(0.50, 0.62, pSonr), abreBoca: 0.01, luz: 0.68 },
      });

      s.mateo.posar({
        pos: [0.0, 0.56, 0.06],
        giro: Math.sin(tf * 0.9) * 0.018,
        inclina: 0.02 + respM * 0.014,
        cabeza: [0.04 + respM * 0.015, Math.sin(tf * 1.1) * 0.028, Math.cos(tf * 1.0) * 0.016],
        pies: [[-0.14, 0.09, 0.60], [0.14, 0.09, 0.60]],
        rodillas: [[0.05, 0.4, 1], [-0.05, 0.4, 1]],
        manoD: manoDMovil,
        manoI: manoIMovil,
        cara: { cejaI: 0.14, cejaD: 0.14, abre: lim(0.96 - parpM * 0.85), mira: [0.0, -0.06], boca: mez(0.48, 0.58, pSonr), abreBoca: 0.01, luz: 0.72 },
      });

      if (!enClose) {
        // P3: Plano medio cálido con push-in continuo hacia los 3 y el celular
        const p3 = suave(lim(tf / (T_TEL - T_FAMILIA)));
        cam.position.copy(V3(-0.06, 1.56, 5.25).lerp(V3(0.0, 1.50, 4.48), p3));
        cam.lookAt(V3(0.0, 1.52, -0.06).lerp(V3(0.0, 1.44, 0.06), p3));
        cam.fov = mez(52, 50.5, p3);
        cam.updateProjectionMatrix();

        s.capa.actualizarPOV({ visible: false, opVineta: 0.08, velo, alertaCambio: null });
        s.capa.mostrarRotulo({ tag: 'COMPÁRTELO HOY', titulo: 'MÁNDALO A TUS|*PADRES*', tono: 'azul' });
      } else {
        // P4: Push-in continuo en leve picado al celular «3 SEÑALES» (sin dedos en pantalla y con leve avance vivo en el cierre)
        const basePos = V3(0.0, 1.50, 4.48).lerp(V3(0.0, 1.62, 1.66), pTel);
        cam.position.set(basePos.x, basePos.y, basePos.z - pHold * 0.10);
        cam.lookAt(V3(0.0, 1.44, 0.06).lerp(V3(0.0, 1.32, 0.62), pTel));
        cam.fov = mez(50.5, 44, pTel) - pHold * 1.2;
        cam.updateProjectionMatrix();

        s.capa.actualizarPOV({ visible: false, opVineta: 0.12, velo: 0, alertaCambio: null });
        s.capa.mostrarRotulo({ tag: 'SALVA LA VISTA', titulo: '*3 SEÑALES*|SALVAN LA VISTA', tono: 'verde' });
      }
    }
  },
};
