// Beat 03 (8.5333 s): «Con los años ese relleno se encoge y forma pequeños grumos sueltos. Entonces frente a mucha luz proyectan sombras que parecen hilos en tu vista.»
// Plano secuencia 100 % continuo empalmado desde beat_02 (t=7.2333) hasta beat_04 (t=0.00):
//   0.00–2.25 s: Órbita lateral marcada (-0.60 → -0.88) mientras el gel celeste se encoge (con rampa 02→03 en 0.00–0.40 s).
//   2.25–4.45 s: Macro abierto al gel celeste, grumo de colágeno y retina naranja (-0.88 → -1.08, labio blanco fuera del centro).
//   4.45–6.45 s: Giro a 3/4 elevado (-1.08 → -0.92) y disparo del haz de luz entrando por la pupila.
//   6.45–8.5333 s: Pull-back revelando las sombras proyectadas en la retina naranja hasta empalme beat_04.
// Empalme final (t = 8.5333 s) → beat_04 (t = 0.00 s):
//   cam.pos = (0.18, 0.22, 4.68), lookAt = (0.02, 0.14, -0.04), fov = 37, rotOjo = [0.05, -0.80, 0], haloVentana = 0.12.
import * as THREE from 'three';
import { V3, lim, suave, mez, crearLuces } from '@libreria/piezas3d/index.js';
import { crearGloboOcularTranslucido } from '../utileria/globoOcularTranslucido.js';
import { crearEscenarioEstudioOjo } from '../utileria/escenarios.js';
import { obtenerCapaPOV } from '../utileria/capaPOV.js';

const COLOR_KEY_B02 = new THREE.Color(0xfff8ec);
const COLOR_KEY_B03 = new THREE.Color(0xfff6e5);
const COLOR_RIM_B02 = new THREE.Color(0x88d2ff);
const COLOR_RIM_B03 = new THREE.Color(0x88ccff);

let s = null;

export const beat03 = {
  id: 'beat_03',
  duracion: 8.5333,

  preparar(ctx) {
    if (s) return;
    const grupo = new THREE.Group();
    grupo.visible = false;
    ctx.escena.add(grupo);

    // Costura lumínica 02→03 (ambos manana, ligera diferencia de dirección e intensidad)
    const gLuzIni = new THREE.Group();
    crearLuces(gLuzIni).poner({ modo: 'manana', de: [-1.8, 2.8, 2.6], contra: [2.2, 2.0, -1.5] });
    gLuzIni.add(new THREE.AmbientLight(0xe4f0ff, 0.65));
    grupo.add(gLuzIni);
    const lucesIni = [];
    gLuzIni.traverse((o) => { if (o.isLight) lucesIni.push({ l: o, base: o.intensity }); });

    const gLuzFin = new THREE.Group();
    crearLuces(gLuzFin).poner({ modo: 'manana', de: [-2.0, 2.8, 3.0], contra: [2.4, 1.8, -2.0] });
    gLuzFin.add(new THREE.AmbientLight(0xdcecff, 0.60));
    grupo.add(gLuzFin);
    const lucesFin = [];
    gLuzFin.traverse((o) => { if (o.isLight) lucesFin.push({ l: o, base: o.intensity }); });

    const estudio = crearEscenarioEstudioOjo();
    const globo = crearGloboOcularTranslucido({ radio: 1.0 });
    globo.raiz.position.set(0.05, -0.06, 0);
    estudio.grupo.add(globo.raiz);

    const luzKey = new THREE.DirectionalLight(0xfff8ec, 1.55);
    luzKey.position.set(-2.2, 2.6, 3.0);
    const luzRim = new THREE.DirectionalLight(0x88d2ff, 1.05);
    luzRim.position.set(2.6, 1.6, -1.8);
    estudio.grupo.add(luzKey, luzRim);
    grupo.add(estudio.grupo);

    s = {
      grupo,
      gLuzIni,
      lucesIni,
      gLuzFin,
      lucesFin,
      luzKey,
      luzRim,
      grupoEstudio: estudio.grupo,
      globo,
      capa: obtenerCapaPOV(ctx.contenedor),
    };
  },

  entrar(ctx) {
    if (!s) this.preparar(ctx);
    s.grupo.visible = true;
    s.grupoEstudio.visible = true;
    s.globo.raiz.visible = true;
  },

  salir() {
    if (s) {
      s.grupo.visible = false;
      s.capa.actualizarPOV({ visible: false, opVineta: 0, velo: 0 });
    }
  },

  actualizar(ctx, t) {
    if (!s) this.preparar(ctx);
    s.grupo.visible = true;
    s.grupoEstudio.visible = true;
    s.globo.raiz.visible = true;
    s.capa.activarGrupo(s.grupo);
    const cam = ctx.camara;

    const T_EMP = 0.40;
    const T_GRUMOS = 2.25;
    const T_LUZ = 4.45;
    const T_SOMBRA = 6.45;

    // Rampa exacta 02→03 en los primeros 0.40 s
    const pEmp = suave(lim(t / T_EMP));
    s.gLuzIni.visible = pEmp < 0.999;
    s.gLuzFin.visible = pEmp > 0.001;
    for (const x of s.lucesIni) x.l.intensity = x.base * (1 - pEmp);
    for (const x of s.lucesFin) x.l.intensity = x.base * pEmp;

    s.luzKey.color.copy(COLOR_KEY_B02).lerp(COLOR_KEY_B03, pEmp);
    s.luzKey.position.set(mez(-2.2, -2.5, pEmp), mez(2.6, 2.4, pEmp), mez(3.0, 3.2, pEmp));
    s.luzRim.color.copy(COLOR_RIM_B02).lerp(COLOR_RIM_B03, pEmp);
    s.luzRim.intensity = mez(1.05, 0.95, pEmp);
    s.luzRim.position.set(mez(2.6, 2.8, pEmp), mez(1.6, 1.5, pEmp), mez(-1.8, -2.0, pEmp));

    const p1 = suave(lim(t / T_GRUMOS));
    const p2 = suave(lim((t - T_GRUMOS) / (T_LUZ - T_GRUMOS)));
    const p3 = suave(lim((t - T_LUZ) / (T_SOMBRA - T_LUZ)));
    const p4 = suave(lim((t - T_SOMBRA) / (8.5333 - T_SOMBRA)));

    const kEncoge = suave(lim((t - 0.55) / 1.55));
    const kPulso = mez(1.0, 0.0, pEmp);
    // densidadBase: 1.0 → 0.28 (0..0.40 s) → 1.0 (1.95..3.50 s)
    const kGrumos = t < T_EMP
      ? mez(1.0, 0.28, pEmp)
      : mez(0.28, 1.0, suave(lim((t - 1.95) / 1.55)));
    const kLuz = suave(lim((t - 4.55) / 0.80));
    // sombraRetina: 0.52 → 0.26 (0..0.40 s) → 0.95 (5.20..6.20 s); opSombra derivada: 0.52 → 0.14 → 0.95
    const kSombra = t < T_EMP
      ? mez(0.52, 0.26, pEmp)
      : mez(0.26, 0.95, suave(lim((t - 5.20) / 1.00)));
    const kPupila = t < T_EMP
      ? mez(0.175, 0.185, pEmp)
      : mez(0.185, 0.125, kLuz);

    // 4 sub-momentos continuos (≤ 2.25 s c/u):
    // B02 → perfil lateral gel encogido → macro grumos colágeno → haz de luz frontal-3/4 → sombras en retina (B04)
    const pos0 = V3(0.88, 0.24, 4.46);
    const pos1 = V3(0.78, 0.04, 3.98);
    const pos2 = V3(0.44, 0.06, 3.88);
    const pos3 = V3(0.28, 0.28, 4.28);
    const pos4 = V3(0.18, 0.22, 4.68);

    const obj0 = V3(0.04, 0.14, 0.0);
    const obj1 = V3(0.08, 0.08, -0.04);
    const obj2 = V3(0.08, 0.04, -0.08);
    const obj3 = V3(0.04, 0.08, -0.08);
    const obj4 = V3(0.02, 0.14, -0.04);

    const pos = pos0.clone().lerp(pos1, p1).lerp(pos2, p2).lerp(pos3, p3).lerp(pos4, p4);
    const obj = obj0.clone().lerp(obj1, p1).lerp(obj2, p2).lerp(obj3, p3).lerp(obj4, p4);

    cam.position.copy(pos);
    cam.lookAt(obj);
    cam.fov = mez(mez(mez(mez(38, 35, p1), 35.5, p2), 36, p3), 37, p4);
    cam.updateProjectionMatrix();

    // Órbita abierta hacia la ventana lateral: -0.60 → -0.88 → -1.08 (gel+grumo+retina sin corte central) → -0.92 → -0.80
    const rotY = mez(mez(mez(mez(-0.60, -0.88, p1), -1.08, p2), -0.92, p3), -0.80, p4);
    const rotX = mez(mez(mez(mez(0.05, 0.10, p1), 0.03, p2), 0.04, p3), 0.05, p4);

    s.globo.actualizar({
      t,
      rotOjo: [rotX, rotY, 0],
      encogimiento: kEncoge * 0.85,
      pulsoGel: kPulso,
      densidadBase: kGrumos,
      sombraRetina: kSombra,
      hazLuz: kLuz,
      pupila: kPupila,
      haloVentana: mez(0.65, 0.12, kLuz),
    });

    s.capa.actualizarPOV({ visible: false, opVineta: mez(0.20, 0.28, kLuz), velo: 0 });

    if (t < T_GRUMOS) {
      s.capa.mostrarRotulo({ tag: 'CON LOS AÑOS', titulo: 'EL GEL SE|*ENCOGE*', tono: 'azul' });
    } else if (t < T_LUZ) {
      s.capa.mostrarRotulo({ tag: 'COLÁGENO', titulo: 'PEQUEÑOS *GRUMOS*|SUELTOS', tono: 'azul' });
    } else {
      s.capa.mostrarRotulo({
        tag: kSombra > 0.55 ? 'NO SON GUSANOS' : 'FRENTE A MUCHA LUZ',
        titulo: kSombra > 0.55 ? 'SON *SOMBRAS*|EN TU RETINA' : 'LA LUZ ATRAVIESA|LOS *GRUMOS*',
        tono: 'azul',
      });
    }
  },
};
