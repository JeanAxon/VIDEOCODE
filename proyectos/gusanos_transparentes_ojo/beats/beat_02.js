// Beat 02 (7.2333 s): «Por eso nunca salen aunque te talles duro o te eches gotas. Todo tu ojo está lleno por dentro de una gelatina casi transparente.»
// Cámara continua empalmada desde beat_01 (t=6.00) hasta beat_03 (t=0.00):
//   0.00–0.48 s: Continúa desde globo_ocular_translucido de beat_01 y hace push-in óptico saliendo hacia Mateo en habitación luminosa.
//   0.48–2.18 s: Mateo tallándose el ojo con dolly-in suave hacia su ojo derecho.
//   2.18–2.65 s: Cruce óptico continuo hacia el perfil 3/4 de globo_ocular_translucido mientras baja el gotero.
//   2.65–4.25 s: Órbita suave frente a la córnea mientras la gota resbala por fuera y el gusano sigue intacto adentro.
//   4.15–7.2333 s: Micro-dolly orbital frente a la córnea/gel celeste y barrido final 3/4 revelando la gelatina pulsante.
// Empalme final (t = 7.2333 s) → beat_03 (t = 0.00 s):
//   cam.pos = (0.88, 0.24, 4.46), lookAt = (0.04, 0.14, 0.0), fov = 38, rotOjo = [0.05, -0.60, 0], pulsoGel = 1.0, pupila = 0.175.
import * as THREE from 'three';
import { V3, lim, suave, mez, crearLuces } from '@libreria/piezas3d/index.js';
import { crearGloboOcularTranslucido } from '../utileria/globoOcularTranslucido.js';
import { crearEscenarioParedBlanca, crearEscenarioEstudioOjo } from '../utileria/escenarios.js';
import { crearGoteroOftalmico } from '../utileria/goteroOftalmico.js';
import { crearMateo } from '../utileria/mateo.js';
import { obtenerCapaPOV } from '../utileria/capaPOV.js';

function pulsoParp(t, tiempos, dur = 0.14) {
  let m = 0;
  for (const tc of tiempos) {
    const d = Math.abs(t - tc);
    if (d < dur * 0.5) {
      const k = 1 - d / (dur * 0.5);
      const s = k * k * (3 - 2 * k);
      if (s > m) m = s;
    }
  }
  return m;
}

const COLOR_KEY_SOL = new THREE.Color(0xfff6e8);
const COLOR_KEY_MAN = new THREE.Color(0xfff8ec);
const COLOR_RIM_SOL = new THREE.Color(0x88ccff);
const COLOR_RIM_MAN = new THREE.Color(0x88d2ff);

let s = null;

export const beat02 = {
  id: 'beat_02',
  duracion: 7.2333,

  preparar(ctx) {
    if (s) return;
    const grupo = new THREE.Group();
    grupo.visible = false;
    ctx.escena.add(grupo);

    // Transición suave de luz sol (final B01) → manana (B02) en los primeros 0.42 s
    const gLuzSol = new THREE.Group();
    crearLuces(gLuzSol).poner({ modo: 'sol', de: [2.2, 3.2, 2.8], contra: [-2.0, 2.0, -1.8] });
    gLuzSol.add(new THREE.AmbientLight(0xddeeff, 0.62));
    grupo.add(gLuzSol);
    const lucesSol = [];
    gLuzSol.traverse((o) => { if (o.isLight) lucesSol.push({ l: o, base: o.intensity }); });

    const gLuzMan = new THREE.Group();
    crearLuces(gLuzMan).poner({ modo: 'manana', de: [-1.8, 2.8, 2.6], contra: [2.2, 2.0, -1.5] });
    gLuzMan.add(new THREE.AmbientLight(0xe4f0ff, 0.65));
    grupo.add(gLuzMan);
    const lucesMan = [];
    gLuzMan.traverse((o) => { if (o.isLight) lucesMan.push({ l: o, base: o.intensity }); });

    const hab = crearEscenarioParedBlanca();
    const mateo = crearMateo();
    hab.grupo.add(mateo.grupo);
    grupo.add(hab.grupo);

    const estudio = crearEscenarioEstudioOjo();
    const globo = crearGloboOcularTranslucido({ radio: 1.0 });
    globo.raiz.position.set(0.05, -0.06, 0);
    estudio.grupo.add(globo.raiz);

    const gotero = crearGoteroOftalmico({ escala: 0.72 });
    gotero.grupo.position.set(-0.92, 1.02, 0.68);
    gotero.grupo.rotation.set(0.12, 0.25, -2.55);
    estudio.grupo.add(gotero.grupo);

    const luzKey = new THREE.DirectionalLight(0xfff6e8, 1.50);
    luzKey.position.set(-2.4, 2.6, 3.2);
    const luzRim = new THREE.DirectionalLight(0x88ccff, 0.95);
    luzRim.position.set(2.8, 1.4, -2.0);
    estudio.grupo.add(luzKey, luzRim);
    grupo.add(estudio.grupo);

    s = {
      grupo,
      gLuzSol,
      lucesSol,
      gLuzMan,
      lucesMan,
      luzKey,
      luzRim,
      grupoHab: hab.grupo,
      mateo,
      grupoEstudio: estudio.grupo,
      globo,
      gotero,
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
    const h = s.mateo.alto;

    const T_SALE_OJO = 0.42;
    const T_GOTAS = 2.25;
    const T_GEL = 4.15;

    const dC1 = Math.abs(t - T_SALE_OJO);
    const dC2 = Math.abs(t - T_GOTAS);
    const velo = Math.max(
      dC1 < 0.14 ? (1 - dC1 / 0.14) * 0.30 : 0,
      dC2 < 0.14 ? (1 - dC2 / 0.14) * 0.32 : 0,
    );

    const pLuz = suave(lim(t / 0.42));
    s.gLuzSol.visible = pLuz < 0.999;
    s.gLuzMan.visible = pLuz > 0.001;
    for (const x of s.lucesSol) x.l.intensity = x.base * (1 - pLuz);
    for (const x of s.lucesMan) x.l.intensity = x.base * pLuz;

    s.luzKey.color.copy(COLOR_KEY_SOL).lerp(COLOR_KEY_MAN, pLuz);
    s.luzKey.intensity = mez(1.50, 1.55, pLuz);
    s.luzKey.position.set(mez(-2.4, -2.2, pLuz), 2.6, mez(3.2, 3.0, pLuz));
    s.luzRim.color.copy(COLOR_RIM_SOL).lerp(COLOR_RIM_MAN, pLuz);
    s.luzRim.intensity = mez(0.95, 1.05, pLuz);
    s.luzRim.position.set(mez(2.8, 2.6, pLuz), mez(1.4, 1.6, pLuz), mez(-2.0, -1.8, pLuz));

    // Costura de pupila 01→02 (0.195 → 0.175 en los primeros 0.35 s)
    const pupilaEmp = mez(0.195, 0.175, suave(lim(t / 0.35)));

    if (t < T_SALE_OJO) {
      // Empalme exacto con final de beat_01: (0.68, 0.16, 4.30), fov 40, rotOjo [0.05, -0.76, 0], pupila 0.195
      s.grupoHab.visible = false;
      s.grupoEstudio.visible = true;
      s.gotero.grupo.visible = false;

      const p0 = suave(lim(t / T_SALE_OJO));
      cam.position.set(mez(0.68, -0.10, p0), mez(0.16, 0.08, p0), mez(4.30, 2.40, p0));
      cam.lookAt(mez(0.04, 0.0, p0), mez(0.14, 0.04, p0), 0.0);
      cam.fov = mez(40, 32, p0);
      cam.updateProjectionMatrix();

      s.globo.actualizar({
        t,
        rotOjo: [0.05, mez(-0.76, -0.20, p0), 0],
        densidadBase: 1.0,
        multiplicacion: 1 - p0,
        sombraRetina: mez(0.85, 0.50, p0),
        oscuroRetina: 1 - p0,
        pupila: pupilaEmp,
        haloVentana: 0.0,
      });
      s.capa.actualizarPOV({ visible: false, opVineta: mez(0.56, 0.10, p0), velo });
      s.capa.mostrarRotulo({ tag: 'NO ESTÁN AFUERA', titulo: 'NO SALEN AUNQUE|TE *TALLES*', tono: 'azul' });
    } else if (t < T_GOTAS) {
      s.grupoHab.visible = true;
      s.grupoEstudio.visible = false;

      const tm = t - T_SALE_OJO;
      const durM = T_GOTAS - T_SALE_OJO;
      const pPull = suave(lim(tm / 0.45));
      const pPush = suave(lim((tm - (durM - 0.52)) / 0.52));
      const subeMano = suave(lim((tm - 0.22) / 0.46)) * (1 - suave(lim((tm - (durM - 0.48)) / 0.35)));
      const vaiven = Math.sin(t * 10.5) * 0.024 * subeMano;
      const parp = pulsoParp(t, [0.76, 1.66]);
      const cejaPulso = Math.sin(t * 6.5) * 0.05 * subeMano;

      s.mateo.posar({
        pos: [0, h, 0],
        giro: -0.14 + Math.sin(t * 1.6) * 0.045,
        inclina: mez(-0.03, 0.04, subeMano),
        cabeza: [-0.07 - 0.03 * subeMano, 0.09 + vaiven * 1.4, -0.04 - 0.05 * subeMano],
        manoD: {
          loc: true,
          en: [
            mez(-0.35, -0.18 + vaiven, subeMano),
            mez(0.08, 1.25 + Math.abs(vaiven) * 0.48, subeMano),
            mez(0.10, 0.34, subeMano),
          ],
          dedos: [0.35, 0.85, -0.3],
          palma: [0.1, -0.2, -0.9],
          pose: subeMano > 0.35 ? 'puño' : 'relajada',
        },
        manoI: {
          loc: true,
          en: [0.35, 0.05 + subeMano * 0.03, 0.10],
          dedos: [-0.1, -0.9, 0.15],
          palma: [-0.9, 0.1, 0.1],
          pose: 'relajada',
        },
        cara: {
          cejaI: mez(0.16, -0.32, subeMano) + cejaPulso,
          cejaD: mez(0.12, -0.44, subeMano) - cejaPulso,
          abre: lim(0.98 - Math.max(parp * 0.85, subeMano * 0.48)),
          mira: [0.06 + vaiven * 0.8, 0.06],
          boca: mez(-0.14, -0.36, subeMano),
          abreBoca: 0.015 + subeMano * 0.025,
          luz: 0.65,
        },
      });

      const ojoD = s.mateo.punto('ojoD');
      const posCercaIni = ojoD.clone().add(V3(-0.04, 0.05, 0.85));
      const posPlano = V3(-0.24 + Math.sin(tm * 1.4) * 0.08, h + 1.50, 2.84);
      const posCercaFin = ojoD.clone().add(V3(-0.03, 0.02, 0.48));

      const objCerca = ojoD.clone();
      const objPlano = V3(0.0, h + 1.44, 0.04);

      const pos = posCercaIni.clone().lerp(posPlano, pPull).lerp(posCercaFin, pPush);
      const obj = objCerca.clone().lerp(objPlano, pPull).lerp(objCerca, pPush);

      cam.position.copy(pos);
      cam.lookAt(obj);
      cam.fov = mez(mez(34, 39, pPull), 30, pPush);
      cam.updateProjectionMatrix();

      s.capa.actualizarPOV({ visible: false, opVineta: pPush * 0.25, velo });
      s.capa.mostrarRotulo({ tag: 'NO ESTÁN AFUERA', titulo: 'NO SALEN AUNQUE|TE *TALLES*', tono: 'azul' });
    } else {
      // Plano secuencia continuo en estudio: gotero + gota externa -> micro-dolly orbital gel celeste -> barrido 3/4 empalme beat_03
      s.grupoHab.visible = false;
      s.grupoEstudio.visible = true;

      const tp = t - T_GOTAS;
      const pEntra = suave(lim(tp / 0.50));
      const pGotas = suave(lim(tp / (T_GEL - T_GOTAS)));
      const pGelA = suave(lim((t - T_GEL) / 1.40));
      const pGelB = suave(lim((t - 5.55) / (7.2333 - 5.55)));
      const arcoGelB = Math.sin(pGelB * Math.PI);

      // Gotero entra desde arriba-izquierda y se retira suavemente
      const entraGotero = suave(lim((tp - 0.10) / 0.35));
      const saleGotero = 1 - suave(lim((tp - 1.45) / 0.42));
      const kGot = entraGotero * saleGotero;
      s.gotero.grupo.visible = kGot > 0.01;
      s.gotero.grupo.position.set(mez(-1.55, -0.82, kGot), mez(1.55, 0.96, kGot), 0.92);
      s.gotero.grupo.rotation.set(0.10, 0.25, -2.52 - Math.sin(tp * 4.5) * 0.06);

      const pCaida = lim((tp - 0.25) / 0.45);
      s.gotero.gota.visible = kGot > 0.05 && pCaida < 0.98;
      s.gotero.gota.position.y = mez(0.72, 1.36, suave(pCaida));

      const pResbala = lim((tp - 0.60) / 1.15);
      const punchGota = Math.sin(lim((tp - 0.60) / 0.85) * Math.PI);

      // Trayectoria continua con micro-dolly sobre la córnea/gel (4.15–5.55) y barrido orbital al empalme exacto de beat_03 (5.55–7.2333)
      const pos0 = V3(-0.34, 0.14, 2.95);
      const pos1 = V3(-0.14, 0.26, 4.78);
      const pos2 = V3(0.08, 0.24, 4.66);
      const pos2b = V3(-0.22, 0.06, 3.82); // micro-dolly hacia córnea y cáscara Fresnel del gel
      const pos3 = V3(0.88, 0.24, 4.46); // empalme exacto con beat_03

      const pos = pos0.clone().lerp(pos1, pEntra).lerp(pos2, pGotas).lerp(pos2b, pGelA).lerp(pos3, pGelB);
      pos.y += arcoGelB * 0.22;
      pos.z -= punchGota * 0.22;

      const obj = V3(mez(0.0, 0.04, pEntra), mez(0.12, 0.14, pEntra), 0.0)
        .lerp(V3(-0.02, 0.06, 0.06), pGelA * (1 - pGelB));

      cam.position.copy(pos);
      cam.lookAt(obj);
      cam.fov = mez(mez(mez(34, 39, pEntra), 34, pGelA), 38, pGelB) - punchGota * 2.2;
      cam.updateProjectionMatrix();

      const kPulso = suave(lim((t - 4.55) / 0.65));
      const rotY = mez(mez(mez(-0.78, -0.66, pGotas), -0.34, pGelA), -0.60, pGelB);
      const rotX = 0.05 + Math.sin(pGelA * Math.PI) * 0.04 - arcoGelB * 0.05;
      s.globo.actualizar({
        t,
        rotOjo: [rotX, rotY, 0],
        pulsoGel: kPulso,
        densidadBase: 1.0,
        sombraRetina: mez(0.48, 0.52, pGelB),
        pupila: 0.175,
        haloVentana: mez(0.15, 0.65, Math.max(pGelA * 0.7, pGelB)),
        gota: { activa: pResbala > 0.01 && pResbala < 0.99, progreso: pResbala },
      });

      s.capa.actualizarPOV({ visible: false, opVineta: 0.20, velo });

      if (t < T_GEL) {
        s.capa.mostrarRotulo({ tag: 'BARRERA DE LA CÓRNEA', titulo: 'LAS GOTAS RESBALAN|*POR FUERA*', tono: 'azul' });
      } else {
        s.capa.mostrarRotulo({
          tag: 'HUMOR VÍTREO',
          titulo: t < 5.15 ? 'LLENO POR|*DENTRO*' : '*GELATINA*|TRANSPARENTE',
          tono: 'azul',
        });
      }
    }
  },
};
