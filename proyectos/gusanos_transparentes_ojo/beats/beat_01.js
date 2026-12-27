// Beat 01 (6.00 s): «Ves un gusano transparente dentro de tu ojo. Si se multiplica de golpe, puede dejarte ciego sin dolor.»
// Cámara continua (plano secuencia sin cortes secos):
//   0.00–1.10 s: POV mirando el cielo azul arriba (mismo escenario exterior) mientras el gusano escapa.
//   1.10–1.75 s: Tilt-down continuo + ligero dolly-out bajando la cámara del cielo al rostro de Mateo mirando arriba.
//   1.75–2.35 s: Dolly-in continuo hacia el ojo derecho de Mateo con transición óptica suave hacia globo_ocular_translucido.
//   2.35–6.00 s: Dolly-out + órbita continua 3/4 alrededor del globo ocular con multiplicación súbita y oscurecimiento de retina.
// Empalme final (t = 6.00 s) → beat_02 (t = 0.00 s):
//   cam.pos = (0.68, 0.16, 4.30), lookAt = (0.04, 0.14, 0.0), fov = 40, rotOjo = [0.05, -0.76, 0], pupila = 0.195.
import * as THREE from 'three';
import { V3, lim, suave, mez, crearLuces } from '@libreria/piezas3d/index.js';
import { crearGloboOcularTranslucido } from '../utileria/globoOcularTranslucido.js';
import { crearEscenarioCieloExterior, crearEscenarioEstudioOjo } from '../utileria/escenarios.js';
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

let s = null;

export const beat01 = {
  id: 'beat_01',
  duracion: 6.0,

  preparar(ctx) {
    if (s) return;
    const grupo = new THREE.Group();
    grupo.visible = false;
    ctx.escena.add(grupo);

    const luces = crearLuces(grupo);
    luces.poner({ modo: 'sol', de: [2.2, 3.2, 2.8], contra: [-2.0, 2.0, -1.8] });
    grupo.add(new THREE.AmbientLight(0xddeeff, 0.62));

    // Exterior soleado continuo (cielo arriba + Mateo abajo en el mismo mundo 3D)
    const ext = crearEscenarioCieloExterior();
    const mateo = crearMateo();
    ext.grupo.add(mateo.grupo);
    grupo.add(ext.grupo);

    // Estudio anatómico limpio con globo ocular externo translúcido
    const estudio = crearEscenarioEstudioOjo();
    const globo = crearGloboOcularTranslucido({ radio: 1.0 });
    globo.raiz.position.set(0.05, -0.06, 0);
    estudio.grupo.add(globo.raiz);

    const luzOjoKey = new THREE.DirectionalLight(0xfff6e8, 1.5);
    luzOjoKey.position.set(-2.4, 2.6, 3.2);
    const luzOjoRim = new THREE.DirectionalLight(0x88ccff, 0.95);
    luzOjoRim.position.set(2.8, 1.4, -2.0);
    estudio.grupo.add(luzOjoKey, luzOjoRim);
    grupo.add(estudio.grupo);

    s = {
      grupo,
      grupoExterior: ext.grupo,
      mateo,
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
    const h = s.mateo.alto;

    const T_BAJA = 1.05;
    const T_MATEO = 1.65;
    const T_CRUCE = 2.28;
    const T_MULT = 3.10;
    const T_CIEGO = 4.44;

    // Velo óptico muy breve en el cruce óptico a través de la pupila (T_CRUCE ± 0.14 s)
    const dCruce = Math.abs(t - T_CRUCE);
    const velo = dCruce < 0.16 ? (1 - dCruce / 0.16) * 0.34 : 0;

    if (t < T_CRUCE) {
      s.grupoExterior.visible = true;
      s.grupoEstudio.visible = false;

      const pBaja = suave(lim((t - T_BAJA) / (T_MATEO - T_BAJA)));
      const pDolly = suave(lim((t - T_MATEO) / (T_CRUCE - T_MATEO)));
      const parp = pulsoParp(t, [1.36]);
      const curOjo = Math.sin(lim((t - T_BAJA) / 0.85) * Math.PI);

      s.mateo.posar({
        pos: [0, h, 0],
        giro: mez(-0.20, -0.04, pDolly) + curOjo * 0.03,
        inclina: mez(-0.06, -0.02, pDolly),
        cabeza: [
          mez(-0.25, -0.07, pDolly) + Math.sin(t * 2.2) * 0.015,
          mez(0.18, 0.03, pDolly) - curOjo * 0.04,
          -0.04 + curOjo * 0.02,
        ],
        manoD: { loc: true, en: [-0.34, 0.08 + curOjo * 0.03, 0.12], dedos: [0.1, -0.9, 0.1], palma: [0.9, 0.1, 0.1], pose: 'relajada' },
        manoI: { loc: true, en: [0.35, 0.06 + curOjo * 0.02, 0.10], dedos: [-0.1, -0.9, 0.1], palma: [-0.9, 0.1, 0.1], pose: 'relajada' },
        cara: {
          cejaI: mez(0.18, 0.38, pBaja) - 0.10 * pDolly,
          cejaD: mez(0.14, 0.30, pBaja) - 0.08 * pDolly,
          abre: lim(0.98 - parp * 0.85),
          mira: [mez(0.28, 0.02, pDolly), mez(0.32, 0.05, pDolly)],
          boca: mez(-0.06, -0.14, pBaja),
          abreBoca: 0.01 + curOjo * 0.025,
          luz: 0.65,
        },
      });

      const ojoD = s.mateo.punto('ojoD');
      // P0 (cielo arriba con push-in gancho) -> P1 (rostro Mateo con aire arriba para rótulo) -> P2 (dolly-in al ojo derecho)
      const pCielo = suave(lim(t / T_BAJA));
      const posCielo = V3(mez(-0.26, -0.04, pCielo), h + mez(1.52, 1.62, pCielo), mez(3.48, 2.86, pCielo));
      const objCielo = V3(mez(-0.08, 0.30, pCielo), h + mez(5.4, 4.95, pCielo), -5.5);

      const posMateo = V3(-0.34, h + 1.50, 2.86);
      const objMateo = V3(-0.02, h + 1.44, 0.05);

      const posOjo = ojoD.clone().add(V3(-0.02, 0.02, 0.42));
      const objOjo = ojoD.clone();

      const pos = posCielo.clone().lerp(posMateo, pBaja).lerp(posOjo, pDolly);
      const obj = objCielo.clone().lerp(objMateo, pBaja).lerp(objOjo, pDolly);

      cam.position.copy(pos);
      cam.lookAt(obj);
      cam.fov = mez(mez(mez(50, 44, pCielo), 39, pBaja), 28, pDolly);
      cam.updateProjectionMatrix();

      const huida = suave(lim((t - 0.14) / 0.90));
      const opGus = 1 - suave(lim((t - T_BAJA) / 0.42));
      s.capa.actualizarPOV({
        visible: opGus > 0.02,
        t,
        despX: mez(-28, 138, huida),
        despY: mez(16, -108, huida),
        rot: mez(-10, 20, huida),
        opacidad: opGus,
        opVineta: pDolly * 0.30,
        velo,
      });

      if (t < 1.25) {
        s.capa.mostrarRotulo({ tag: 'PRIMERA PERSONA', titulo: '¿*GUSANOS*|FLOTANDO?', tono: 'azul' });
      } else {
        s.capa.mostrarRotulo({ tag: 'DENTRO DE TU OJO', titulo: 'FLOTAN *ADENTRO*', tono: 'azul' });
      }
    } else {
      s.grupoExterior.visible = false;
      s.grupoEstudio.visible = true;

      const tg = t - T_CRUCE;
      const pRevela = suave(lim(tg / 0.85));
      const pOrb = suave(lim((t - T_MULT) / (6.0 - T_MULT)));
      const pMult = suave(lim((t - T_MULT) / 1.15));
      const pCiego = suave(lim((t - T_CIEGO) / 1.10));

      // Golpes sutiles de push-in sobre palabras clave (se anulan a 0 en t = 6.00)
      const punchMult = Math.sin(lim((t - T_MULT) / 0.72) * Math.PI);
      const punchCiego = Math.sin(lim((t - T_CIEGO) / 1.15) * Math.PI);
      const arcoOrb = Math.sin(pOrb * Math.PI);

      // Dolly-out suave desde el iris hacia 3/4 completo, luego arco orbital continuo hasta empalme exacto beat_02
      const posIni = V3(-0.32, 0.06, 2.35);
      const posMed = V3(0.02, 0.24, 4.78);
      const posFin = V3(0.68, 0.16, 4.30);

      const pos = posIni.clone().lerp(posMed, pRevela).lerp(posFin, pOrb);
      pos.x += arcoOrb * 0.14;
      pos.y -= arcoOrb * 0.08;
      pos.z -= punchMult * 0.26 + punchCiego * 0.22;

      cam.position.copy(pos);
      cam.lookAt(mez(0.0, 0.04, pRevela), mez(0.06, 0.14, pRevela), 0.0);
      cam.fov = mez(mez(34, 39, pRevela), 40, pOrb) - punchMult * 2.6 - punchCiego * 2.0;
      cam.updateProjectionMatrix();

      s.globo.actualizar({
        t,
        rotOjo: [0.05 - arcoOrb * 0.04, mez(mez(-0.18, -0.56, pRevela), -0.76, pOrb) - arcoOrb * 0.12, 0],
        densidadBase: 1.0,
        multiplicacion: pMult,
        sombraRetina: mez(0.55, 0.85, pMult),
        oscuroRetina: pCiego,
        pupila: mez(0.175, 0.195, pMult),
        haloVentana: mez(0.30, 0.0, pMult),
      });

      s.capa.actualizarPOV({ visible: false, opVineta: mez(0.22, 0.56, pCiego), velo });

      if (t < T_MULT) {
        s.capa.mostrarRotulo({ tag: 'VISTA EXTERNA', titulo: 'FLOTAN EN EL|*GEL INTERNO*', tono: 'azul' });
      } else {
        s.capa.mostrarRotulo({
          tag: 'ALERTA · SIN DOLOR',
          titulo: pCiego > 0.35 ? 'PUEDE DEJARTE|*CIEGO*' : 'SI SE *MULTIPLICAN*|DE GOLPE',
          tono: 'alerta',
        });
      }
    }
  },
};
