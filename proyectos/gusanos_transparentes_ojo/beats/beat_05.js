// Beat 05 (8.00 s): «Pero los puntitos blancos rápidos bailando en el cielo azul son otra cosa. Son tus propios glóbulos blancos cruzando los capilares de tu retina.»
// Cámara continua empalmada desde beat_04 (t=6.8333) hasta beat_06 (t=0.00):
//   0.00–0.50 s: Push-in óptico desde globo_ocular_translucido saliendo hacia el cielo azul profundo (POV).
//   0.50–3.05 s: POV cielo azul profundo con 24 puntitos blancos brillantes rápidos en zigzag.
//   3.05–4.50 s: Comparador limpio en movimiento: hilo gris lento (izq) vs puntitos blancos rápidos (der).
//   4.50–5.05 s: Pull-back + órbita continua hacia globo_ocular_translucido enfocando la retina trasera.
//   5.05–8.00 s: Dolly-in + órbita suave sobre los micro-capilares translúcidos de la retina con glóbulos blancos cruzando en fila.
// Empalme final (t = 8.00 s) → beat_06 (t = 0.00 s):
//   cam.pos = (0.64, 0.18, 3.85), lookAt = (0.04, 0.10, -0.15), fov = 37, rotOjo = [0.05, -0.62, 0], densidadBase = 0.14, sombraRetina = 0.10, hazLuz = 0.15.
import * as THREE from 'three';
import { V3, lim, suave, mez, crearLuces } from '@libreria/piezas3d/index.js';
import { crearGloboOcularTranslucido } from '../utileria/globoOcularTranslucido.js';
import { crearEscenarioEstudioOjo, crearTexturaCielo } from '../utileria/escenarios.js';
import { obtenerCapaPOV } from '../utileria/capaPOV.js';

let s = null;

export const beat05 = {
  id: 'beat_05',
  duracion: 8.0,

  preparar(ctx) {
    if (s) return;
    const grupo = new THREE.Group();
    grupo.visible = false;
    ctx.escena.add(grupo);

    // Transición suave de luz manana (final B04) → sol (B05) en los primeros 0.48 s
    const gLuzMan = new THREE.Group();
    crearLuces(gLuzMan).poner({ modo: 'manana', de: [-2.0, 2.8, 3.0], contra: [2.4, 1.8, -2.0] });
    gLuzMan.add(new THREE.AmbientLight(0xdcecff, 0.62));
    grupo.add(gLuzMan);
    const lucesMan = [];
    gLuzMan.traverse((o) => { if (o.isLight) lucesMan.push({ l: o, base: o.intensity }); });

    const gLuzSol = new THREE.Group();
    crearLuces(gLuzSol).poner({ modo: 'sol', de: [-2.0, 2.8, 3.0], contra: [2.4, 1.8, -2.0] });
    gLuzSol.add(new THREE.AmbientLight(0xdceeff, 0.64));
    grupo.add(gLuzSol);
    const lucesSol = [];
    gLuzSol.traverse((o) => { if (o.isLight) lucesSol.push({ l: o, base: o.intensity }); });

    const grupoCielo = new THREE.Group();
    const planoCielo = new THREE.Mesh(
      new THREE.PlaneGeometry(18, 28),
      new THREE.MeshBasicMaterial({ map: crearTexturaCielo(), color: 0x6cb8ff, side: THREE.DoubleSide }),
    );
    planoCielo.position.set(0, 0, -9);
    grupoCielo.add(planoCielo);
    grupo.add(grupoCielo);

    const estudio = crearEscenarioEstudioOjo();
    const globo = crearGloboOcularTranslucido({ radio: 1.0 });
    globo.raiz.position.set(0.05, -0.06, 0);
    estudio.grupo.add(globo.raiz);

    const luzKey = new THREE.DirectionalLight(0xfff6e5, 1.55);
    luzKey.position.set(-2.4, 2.6, 3.0);
    const luzRim = new THREE.DirectionalLight(0x88ccff, 0.95);
    luzRim.position.set(2.6, 1.6, -2.0);
    estudio.grupo.add(luzKey, luzRim);
    grupo.add(estudio.grupo);

    s = {
      grupo,
      gLuzMan,
      lucesMan,
      gLuzSol,
      lucesSol,
      luzRim,
      grupoCielo,
      planoCielo,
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

    const T_CIELO = 0.48;
    const T_COMP = 3.05;
    const T_RETINA = 4.65;

    const dC1 = Math.abs(t - T_CIELO);
    const dC2 = Math.abs(t - T_RETINA);
    const velo = Math.max(
      dC1 < 0.14 ? (1 - dC1 / 0.14) * 0.34 : 0,
      dC2 < 0.14 ? (1 - dC2 / 0.14) * 0.34 : 0,
    );

    const pLuz = suave(lim(t / T_CIELO));
    s.gLuzMan.visible = pLuz < 0.999;
    s.gLuzSol.visible = pLuz > 0.001;
    for (const x of s.lucesMan) x.l.intensity = x.base * (1 - pLuz);
    for (const x of s.lucesSol) x.l.intensity = x.base * pLuz;
    s.luzRim.intensity = mez(0.95, 1.05, pLuz);

    if (t < T_CIELO) {
      // Empalme exacto con beat_04: (0.36, 0.48, 4.55), lookAt (0.04, 0.14, 0.0), fov 39
      s.grupoCielo.visible = false;
      s.grupoEstudio.visible = true;

      const p0 = suave(lim(t / T_CIELO));
      cam.position.set(mez(0.36, -0.18, p0), mez(0.48, 0.06, p0), mez(4.55, 2.10, p0));
      cam.lookAt(mez(0.04, 0.0, p0), mez(0.14, 0.04, p0), 0.0);
      cam.fov = mez(39, 44, p0);
      cam.updateProjectionMatrix();

      s.globo.actualizar({
        t,
        rotOjo: [mez(0.08, 0.04, p0), mez(-0.66, -0.22, p0), 0],
        encogimiento: 0.45,
        densidadBase: 1.0,
        sombraRetina: 0.85,
        hazLuz: 0.35,
        haloVentana: 0.30,
      });

      s.capa.actualizarPOV({ visible: false, opVineta: mez(0.22, 0.06, p0), velo });
      s.capa.mostrarRotulo({ tag: 'CIELO AZUL', titulo: 'PUNTITOS *BLANCOS*|RÁPIDOS', tono: 'azul' });
    } else if (t < T_RETINA) {
      s.grupoCielo.visible = true;
      s.grupoEstudio.visible = false;

      const tc = t - T_CIELO;
      const pPan = suave(lim(tc / (T_RETINA - T_CIELO)));
      const pComp = suave(lim((t - T_COMP) / 0.45));
      const derivaX = Math.sin(tc * 1.15) * 0.24;
      const derivaY = Math.cos(tc * 0.90) * 0.18;

      s.planoCielo.position.set(-derivaX * 0.55, -derivaY * 0.45, -9);
      cam.fov = mez(46, 41.5, pPan) - Math.sin(pComp * Math.PI) * 1.4;
      cam.position.set(mez(-0.44, 0.42, pPan) + derivaX, mez(-0.18, 0.22, pPan) + derivaY, mez(3.9, 3.15, pPan));
      cam.lookAt(mez(-0.18, 0.24, pPan), mez(-0.04, 0.22, pPan), -9);
      cam.updateProjectionMatrix();

      const enComp = t >= T_COMP;
      const opComp = suave(lim((t - T_COMP) / 0.35)) * (1 - suave(lim((t - (T_RETINA - 0.25)) / 0.25)));
      const opPunt = suave(lim(tc / 0.30)) * (1 - suave(lim((t - (T_RETINA - 0.20)) / 0.20)));

      s.capa.actualizarPOV({
        visible: enComp,
        t,
        despX: -165 + Math.sin(t * 1.35) * 18,
        despY: 18 + Math.cos(t * 1.05) * 14,
        rot: -8 + Math.sin(t * 1.1) * 4,
        opacidad: opComp * 0.92,
        puntitosAzules: { visible: true, t: t * 1.45, opacidad: opPunt, soloDerecha: enComp },
        comparador: { visible: enComp, opacidad: opComp },
        opVineta: 0.10,
        velo,
      });

      s.capa.mostrarRotulo({
        tag: enComp ? 'NO SON LO MISMO' : 'FENÓMENO DEL CIELO AZUL',
        titulo: enComp ? 'SON *OTRA COSA*' : 'PUNTITOS *BLANCOS*|EN ZIGZAG',
        tono: 'azul',
      });
    } else {
      // Macro push-in a capilares translúcidos + cambio de ángulo orbital cerrando exacto en contrato 05→06
      s.grupoCielo.visible = false;
      s.grupoEstudio.visible = true;

      const tr = t - T_RETINA;
      const pMacro = suave(lim(tr / 1.60));
      const pFin = suave(lim((tr - 1.60) / (8.0 - T_RETINA - 1.60)));

      const pos0 = V3(-0.18, 0.08, 2.55);
      const pos1 = V3(0.86, 0.04, 3.28);
      const pos2 = V3(0.64, 0.18, 3.85); // contrato exacto 05→06

      const obj0 = V3(0.02, 0.04, -0.25);
      const obj1 = V3(0.18, 0.04, -0.28);
      const obj2 = V3(0.04, 0.10, -0.15); // contrato exacto 05→06

      const pos = pos0.clone().lerp(pos1, pMacro).lerp(pos2, pFin);
      const obj = obj0.clone().lerp(obj1, pMacro).lerp(obj2, pFin);

      cam.position.copy(pos);
      cam.lookAt(obj);
      cam.fov = mez(mez(35, 33, pMacro), 37, pFin);
      cam.updateProjectionMatrix();

      const kCap = suave(lim((tr - 0.10) / 0.45));
      s.globo.actualizar({
        t,
        rotOjo: [mez(0.06, 0.05, pFin), mez(mez(-0.70, -0.92, pMacro), -0.62, pFin), 0],
        encogimiento: 0.20,
        densidadBase: 0.14,
        sombraRetina: 0.10,
        hazLuz: 0.15,
        capilaresRetina: kCap,
      });

      s.capa.actualizarPOV({ visible: false, opVineta: 0.18, velo });
      s.capa.mostrarRotulo({
        tag: 'CAPILARES DE TU RETINA',
        titulo: 'TUS *GLÓBULOS*|BLANCOS',
        tono: 'azul',
      });
    }
  },
};
