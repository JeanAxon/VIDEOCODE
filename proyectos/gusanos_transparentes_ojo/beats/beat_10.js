// Beat 10 (7.20 s): «La primera es una lluvia repentina de muchas manchas nuevas de golpe. La segunda son relámpagos de luz laterales cuando ese gel está jalando.»
// P1 (0.00–2.95 s): POV habitación clara + insignia 1 + lluvia súbita de 38 manchas oscuras nuevas.
// P2 (2.95–4.95 s): Habitación tenue real (crepúsculo acogedor) + insignia 2 + 2 arcos periféricos laterales WCAG-safe (>1.0 s) + micro-reacción de Mateo girando hacia el destello.
// P3 (4.95–7.20 s): Globo ocular translúcido con push-in macro vivo mostrando cada tirón del gel generando el arco luminoso.
import * as THREE from 'three';
import { V3, lim, suave, mez, crearLuces, mate, malla } from '@libreria/piezas3d/index.js';
import { crearGloboOcularTranslucido } from '../utileria/globoOcularTranslucido.js';
import { crearEscenarioParedBlanca, crearEscenarioEstudioOjo } from '../utileria/escenarios.js';
import { crearMateo } from '../utileria/mateo.js';
import { obtenerCapaPOV } from '../utileria/capaPOV.js';

let s = null;
const DUR = 7.2;
const COL_NOCHE_LUZ = new THREE.Color(0x263a60);
const COL_NOCHE_PARED = new THREE.Color(0x1b2940);
const COL_RIM_B10 = new THREE.Color(0x6ad6ff);
const COL_RIM_JAL = new THREE.Color(0xffe184);

function crearArcoBordeDerecho(contenedor) {
  const host = contenedor || document.querySelector?.('#raiz, #escenario, #app') || document.body;
  if (!host?.appendChild) return { style: { opacity: '0' } };
  const prev = host.querySelector?.('#b10-arco-der');
  if (prev) prev.remove();
  const pos = host === document.body ? 'fixed' : 'absolute';
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('id', 'b10-arco-der');
  svg.setAttribute('viewBox', '0 0 1080 1920');
  svg.setAttribute('preserveAspectRatio', 'none');
  svg.style.cssText = `position:${pos};inset:0;width:100%;height:100%;pointer-events:none;z-index:26;opacity:0;`;
  svg.innerHTML = `
    <defs>
      <filter id="b10Glow" x="-80%" y="-20%" width="260%" height="140%">
        <feGaussianBlur stdDeviation="16" result="b"/>
        <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
    </defs>
    <path d="M 968 420 Q 912 860 976 1300" fill="none" stroke="#5ceeff" stroke-width="46" stroke-linecap="round" opacity="0.30" filter="url(#b10Glow)"/>
    <path d="M 966 445 Q 920 860 974 1275" fill="none" stroke="#c8fbff" stroke-width="18" stroke-linecap="round" opacity="0.88" filter="url(#b10Glow)"/>
    <path d="M 965 480 Q 928 860 971 1240" fill="none" stroke="#ffffff" stroke-width="6" stroke-linecap="round" opacity="0.96"/>
  `;
  host.appendChild(svg);
  return svg;
}

const imp = (t, t0, decaimiento = 5.5, freq = 36) => {
  const dt = t - t0;
  if (dt <= 0 || dt > 0.9) return 0;
  return Math.exp(-dt * decaimiento) * Math.sin(dt * freq);
};

export const beat10 = {
  id: 'beat_10',
  duracion: DUR,

  preparar(ctx) {
    if (s) return;
    const grupo = new THREE.Group();
    grupo.visible = false;
    ctx.escena.add(grupo);

    // 1. Habitación con sus propias luces (manana en P1, tenue/crepúsculo real en P2)
    const hab = crearEscenarioParedBlanca();
    const lucesHab = crearLuces(hab.grupo);
    lucesHab.poner({ modo: 'manana', de: [-1.8, 2.8, 2.6], contra: [2.2, 2.0, -1.5] });
    hab.grupo.add(new THREE.AmbientLight(0xe6f0ff, 0.65));

    // Detectar cara visible de la pared trasera y guardar luces + TODOS los materiales de la habitación ANTES de añadir a Mateo
    let zPared = -2.2;
    hab.grupo.updateMatrixWorld(true);
    hab.grupo.traverse((o) => {
      if (o.isMesh && o.geometry) {
        const box = new THREE.Box3().setFromObject(o);
        const ancho = box.max.x - box.min.x;
        const alto = box.max.y - box.min.y;
        const prof = box.max.z - box.min.z;
        if (ancho > 3.0 && alto > 2.0 && prof < 0.8 && box.max.z < -0.5) {
          zPared = Math.max(zPared, box.max.z);
        }
      }
    });

    const lucesHabOrig = [];
    hab.grupo.traverse((o) => {
      if (o.isLight) lucesHabOrig.push({ obj: o, intensity: o.intensity, color: o.color.clone() });
    });
    const vistosMat = new Set();
    const matsHabOrig = [];
    hab.grupo.traverse((o) => {
      if (o.isMesh && o.material) {
        const arr = Array.isArray(o.material) ? o.material : [o.material];
        for (const m of arr) {
          if (m && !vistosMat.has(m)) {
            vistosMat.add(m);
            matsHabOrig.push({
              mat: m,
              color: m.color ? m.color.clone() : null,
              emissiveIntensity: typeof m.emissiveIntensity === 'number' ? m.emissiveIntensity : null,
              envMapIntensity: typeof m.envMapIntensity === 'number' ? m.envMapIntensity : null,
            });
          }
        }
      }
    });

    const mateo = crearMateo();
    mateo.grupo.visible = false;
    hab.grupo.add(mateo.grupo);

    const h = mateo.alto;

    // Decorado tenue acogedor visible solo en P2 (aplique suave sin quemar la pared + cuadro en penumbra + luz rim lateral)
    const grupoTenue = new THREE.Group();
    grupoTenue.visible = false;
    const baseAplique = malla(new THREE.BoxGeometry(0.14, 0.26, 0.08), mate('#221d1d', { roughness: 0.7 }), -0.88, 2.46, zPared + 0.04);
    const pantallaAplique = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.16, 0.24, 18, 1, true),
      new THREE.MeshBasicMaterial({ color: '#c9884a', side: THREE.DoubleSide }),
    );
    pantallaAplique.position.set(-0.88, 2.58, zPared + 0.13);
    const luzAplique = new THREE.PointLight(0xffad5c, 0.58, 4.8);
    luzAplique.position.set(-0.82, 2.56, zPared + 0.60);

    const marcoCuadro = malla(new THREE.BoxGeometry(0.78, 0.54, 0.04), mate('#141a24', { roughness: 0.78 }), 0.76, 2.52, zPared + 0.02);
    const telaCuadro = malla(new THREE.PlaneGeometry(0.68, 0.44), mate('#22334d', { roughness: 0.88 }), 0.76, 2.52, zPared + 0.044);

    // Luz puntual de corto alcance solo para Mateo (ilumina rostro y ojos sin tocar la pared trasera en z≈-2.2)
    const luzMateoTenue = new THREE.PointLight(0xc2d8f5, 0.0, 3.4, 2);
    luzMateoTenue.position.set(-0.85, h + 1.72, 1.35);
    const luzFlashPared = new THREE.PointLight(0x88eeff, 0.0, 3.6, 2);
    luzFlashPared.position.set(1.55, h + 1.55, 0.85);

    grupoTenue.add(baseAplique, pantallaAplique, luzAplique, marcoCuadro, telaCuadro, luzMateoTenue, luzFlashPared);
    hab.grupo.add(grupoTenue);
    grupo.add(hab.grupo);

    // 2. Estudio ocular independiente (sin contaminación de la atenuación de P2)
    const estudio = crearEscenarioEstudioOjo();
    const lucesEst = crearLuces(estudio.grupo);
    lucesEst.poner({ modo: 'manana', de: [-1.8, 2.8, 2.6], contra: [2.2, 2.0, -1.5] });
    estudio.grupo.add(new THREE.AmbientLight(0xe6f0ff, 0.65));

    const globo = crearGloboOcularTranslucido({ radio: 1.0 });
    globo.raiz.position.set(0.05, -0.06, 0);
    estudio.grupo.add(globo.raiz);

    const luzKey = new THREE.DirectionalLight(0xfff6e5, 1.55);
    luzKey.position.set(-2.4, 2.4, 3.0);
    const luzRim = new THREE.DirectionalLight(0x6ad6ff, 1.2);
    luzRim.position.set(2.8, 1.4, -2.0);
    estudio.grupo.add(luzKey, luzRim);
    grupo.add(estudio.grupo);

    const aplicarLuzHab = (kNoche) => {
      for (const l of lucesHabOrig) {
        l.obj.color.copy(l.color).lerp(COL_NOCHE_LUZ, kNoche);
        l.obj.intensity = mez(l.intensity, l.intensity * 0.10, kNoche);
      }
      for (const m of matsHabOrig) {
        if (m.color) m.mat.color.copy(m.color).lerp(COL_NOCHE_PARED, kNoche * 0.84);
        if (m.emissiveIntensity !== null) m.mat.emissiveIntensity = mez(m.emissiveIntensity, m.emissiveIntensity * 0.10, kNoche);
        if (m.envMapIntensity !== null) m.mat.envMapIntensity = mez(m.envMapIntensity, 0.10, kNoche);
      }
    };

    const capa = obtenerCapaPOV(ctx.contenedor);
    const arcoDer = crearArcoBordeDerecho(
      ctx.contenedor || ctx.renderizador?.domElement?.parentElement || ctx.canvas?.parentElement,
    );

    s = {
      grupo,
      grupoHab: hab.grupo,
      mateo,
      grupoTenue,
      luzMateoTenue,
      luzFlashPared,
      aplicarLuzHab,
      arcoDer,
      zPared,
      grupoEstudio: estudio.grupo,
      globo,
      luzRim,
      capa,
    };
  },

  entrar(ctx) {
    if (!s) this.preparar(ctx);
    s.grupo.visible = true;
  },

  salir() {
    if (s) {
      s.aplicarLuzHab(0);
      s.arcoDer.style.opacity = '0';
      s.grupo.visible = false;
      s.capa.actualizarPOV({
        visible: false,
        opVineta: 0,
        velo: 0,
        lluviaManchas: null,
        relampagoLateral: null,
        tarjetasSenales: null,
        guiasOjo: null,
      });
    }
  },

  actualizar(ctx, t) {
    if (!s) this.preparar(ctx);
    s.capa.activarGrupo(s.grupo);
    const cam = ctx.camara;
    const h = s.mateo.alto;

    const T_S2 = 2.95;
    const T_MAT = 4.00; // micro-reacción rápida de Mateo girando hacia el destello #2
    const T_OJO = 4.95;

    // Velos simétricos suaves en entrada 09→10, cortes internos y salida 10→11
    const veloIni = t < 0.24 ? suave(1 - lim(t / 0.24)) * 0.46 : 0;
    const d1 = Math.abs(t - T_S2);
    const dM = Math.abs(t - T_MAT);
    const d2 = Math.abs(t - T_OJO);
    const veloFin = t > DUR - 0.24 ? suave(lim((t - (DUR - 0.24)) / 0.24)) * 0.46 : 0;
    const velo = Math.max(
      veloIni,
      d1 < 0.20 ? suave(1 - d1 / 0.20) * 0.42 : 0,
      dM < 0.11 ? suave(1 - dM / 0.11) * 0.30 : 0,
      d2 < 0.20 ? suave(1 - d2 / 0.20) * 0.44 : 0,
      veloFin,
    );

    if (t < T_S2) {
      // P1: POV habitación clara + lluvia súbita de 38 manchas y hebras nuevas
      s.grupoHab.visible = true;
      s.mateo.grupo.visible = false;
      s.grupoTenue.visible = false;
      s.grupoEstudio.visible = false;
      s.arcoDer.style.opacity = '0';
      s.aplicarLuzHab(0);

      const p1 = suave(lim(t / T_S2));
      cam.position.set(mez(-0.14, 0.16, p1), 2.55 + Math.sin(p1 * Math.PI) * 0.04, mez(1.30, 0.88, p1));
      cam.lookAt(mez(0.08, -0.08, p1), 2.55, -2.2);
      cam.fov = mez(44.5, 42.5, p1);
      cam.updateProjectionMatrix();

      const pLlu = lim((t - 0.35) / 1.15);
      s.capa.actualizarPOV({
        visible: false,
        opVineta: 0.18,
        velo,
        lluviaManchas: { visible: true, progreso: pLlu, t, opacidad: 0.96 },
        relampagoLateral: null,
        tarjetasSenales: { visible: true, modo: 'insignia', numero: 1, opacidad: 1 },
        guiasOjo: null,
      });
      s.capa.mostrarRotulo({ tag: 'SEÑAL 1 DE 3', titulo: '*LLUVIA* DE|MANCHAS NUEVAS', tono: 'alerta' });
    } else if (t < T_OJO) {
      // P2: Habitación tenue oscura real (pared azul-gris ~20–30 %) + 2 arcos periféricos laterales WCAG-safe (>1.0 s entre pulsos)
      s.grupoHab.visible = true;
      s.grupoTenue.visible = true;
      s.grupoEstudio.visible = false;
      s.aplicarLuzHab(1.0);

      const t2 = t - T_S2;
      // Dos destellos separados 1.03 s (centros t2=0.55 y t2=1.58): suaves y WCAG-safe (< 1 Hz)
      const pulso = (c) => {
        const d = Math.abs(t2 - c);
        return d < 0.38 ? Math.cos((d / 0.38) * Math.PI * 0.5) ** 1.3 : 0;
      };
      const intensidad = Math.max(pulso(0.55), pulso(1.58));

      if (t < T_MAT) {
        // P2a: POV habitación tenue oscura encuadrada a altura de pared/cuadro (y=2.55)
        s.mateo.grupo.visible = false;
        s.luzMateoTenue.intensity = 0;
        s.luzFlashPared.intensity = intensidad * 0.42;
        s.arcoDer.style.opacity = '0';

        const p2v = suave(lim(t2 / (T_MAT - T_S2)));
        cam.position.set(mez(-0.08, 0.08, p2v), 2.55, mez(1.64, 1.36, p2v));
        cam.lookAt(0.0, 2.55, s.zPared);
        cam.fov = mez(45, 43.5, p2v);
        cam.updateProjectionMatrix();

        s.capa.actualizarPOV({
          visible: false,
          opVineta: 0.46,
          velo,
          lluviaManchas: null,
          relampagoLateral: { visible: true, intensidad },
          tarjetasSenales: { visible: true, modo: 'insignia', numero: 2, opacidad: 1 },
          guiasOjo: null,
        });
      } else {
        // P2b: Mateo bien abierto de ojos mirando lateral hacia el arco cian pegado al borde derecho extremo (x ~ 920–970)
        s.mateo.grupo.visible = true;
        s.luzMateoTenue.intensity = 2.6;
        s.luzFlashPared.intensity = intensidad * 2.2;
        s.arcoDer.style.opacity = String(intensidad.toFixed(3));

        const tm = t - T_MAT;
        const pm = suave(lim(tm / (T_OJO - T_MAT)));
        const kGiro = suave(lim((t2 - 1.24) / 0.24));

        s.mateo.posar({
          pos: [0, h, 0],
          giro: mez(-0.06, 0.14, kGiro),
          inclina: -0.01 - kGiro * 0.02,
          cabeza: [
            mez(0.01, -0.03, kGiro),
            mez(0.02, 0.28, kGiro),
            mez(0.01, -0.03, kGiro),
          ],
          manoD: { loc: true, en: [-0.33, 0.10 + kGiro * 0.04, 0.14], dedos: [0.1, -0.9, 0.1], palma: [0.9, 0.1, 0.1], pose: 'relajada' },
          manoI: { loc: true, en: [0.34, 0.08 + kGiro * 0.04, 0.14], dedos: [-0.1, -0.9, 0.1], palma: [-0.9, 0.1, 0.1], pose: 'relajada' },
          cara: {
            cejaI: mez(0.08, 0.30, kGiro),
            cejaD: mez(0.08, 0.28, kGiro),
            abre: 0.96,
            mira: [mez(0.06, 0.42, kGiro), mez(0.02, 0.04, kGiro)],
            boca: mez(0.04, -0.04, kGiro),
            abreBoca: mez(0.01, 0.04, kGiro),
            luz: 0.80 + intensidad * 0.20,
          },
        });

        // Encuadre desplazado ligeramente a la izquierda para dejar libre el borde derecho extremo (x ~ 920–970)
        cam.position.copy(V3(-0.08, h + 1.50, 2.34).lerp(V3(-0.02, h + 1.50, 2.12), pm));
        cam.lookAt(V3(0.24, h + 1.49, 0.02));
        cam.fov = mez(38, 36.5, pm);
        cam.updateProjectionMatrix();

        s.capa.actualizarPOV({
          visible: false,
          opVineta: 0.46,
          velo,
          lluviaManchas: null,
          relampagoLateral: null,
          tarjetasSenales: { visible: true, modo: 'insignia', numero: 2, opacidad: 1 },
          guiasOjo: null,
        });
      }
      s.capa.mostrarRotulo({ tag: 'SEÑAL 2 DE 3', titulo: '*RELÁMPAGOS*|LATERALES', tono: 'azul' });
    } else {
      // P3: Macro vivo del globo ocular mostrando el gel jalando la retina al ritmo del destello
      s.grupoHab.visible = false;
      s.mateo.grupo.visible = false;
      s.grupoTenue.visible = false;
      s.arcoDer.style.opacity = '0';
      s.grupoEstudio.visible = true;
      s.globo.raiz.visible = true;

      const t3 = t - T_OJO;
      const p3 = suave(lim(t3 / (DUR - T_OJO)));

      const jalon = (c) => {
        const d = Math.abs(t3 - c);
        return d < 0.34 ? Math.cos((d / 0.34) * Math.PI * 0.5) ** 1.3 : 0;
      };
      const kJalon = Math.max(jalon(0.55), jalon(1.60));
      const shakeJ = (imp(t3, 0.55, 6.0, 38) + imp(t3, 1.60, 6.0, 40)) * 0.024;

      const pos = V3(0.38, 0.16, 4.82).lerp(V3(0.52, 0.08, 4.02), p3);
      cam.position.set(pos.x + shakeJ, pos.y + shakeJ * 0.5, pos.z - kJalon * 0.18);
      cam.lookAt(V3(0.24, 0.04, -0.16).lerp(V3(0.36, 0.02, -0.24), p3));
      cam.fov = mez(39.5, 36.8, p3) - kJalon * 1.4;
      cam.updateProjectionMatrix();

      s.luzRim.color.copy(COL_RIM_B10).lerp(COL_RIM_JAL, kJalon * 0.8);
      s.luzRim.intensity = 1.2 + kJalon * 0.65;

      s.globo.actualizar({
        t,
        rotOjo: [0.04, mez(-1.20, -1.32, p3) - kJalon * 0.04, 0],
        encogimiento: 0.56,
        densidadBase: 0.62,
        sombraRetina: 0.20,
        desprendimientoGel: 0.92 + kJalon * 0.08,
        anclajePosterior: 0.65,
        tironRetina: 0.38 + kJalon * 0.62,
        grietaHerradura: 0.85,
        destelloTraccion: kJalon,
      });

      const pts = s.globo.obtenerPuntosGuia();
      const pGel = s.capa.proyectar2D(pts.gel, cam);
      const pAnc = s.capa.proyectar2D(pts.anclaje, cam);
      const pF1 = s.capa.proyectar2D(pts.flechaTironIni, cam);
      const pF2 = s.capa.proyectar2D(pts.flechaTironFin, cam);

      s.capa.actualizarPOV({
        visible: false,
        opVineta: 0.28,
        velo,
        lluviaManchas: null,
        relampagoLateral: null,
        tarjetasSenales: null,
        guiasOjo: {
          flechas: [{ x1: pF1.x, y1: pF1.y - 46 - kJalon * 4, x2: pF2.x, y2: pF2.y - 46 - kJalon * 4, color: kJalon > 0.35 ? '#fff08a' : '#74efff', opacidad: 0.94 }],
          etiquetas: [
            { texto: 'GEL VÍTREO', x: 185, y: 296, tx: pGel.x, ty: pGel.y, color: '#70e8ff', opacidad: 1 },
            { texto: 'JALÓN = DESTELLO', x: 360, y: 932, tx: pAnc.x, ty: pAnc.y, color: '#ffd84d', opacidad: 1 },
          ],
          opacidad: 1,
        },
      });
      s.capa.mostrarRotulo({ tag: 'CAUSA FÍSICA', titulo: 'EL GEL ESTÁ|*JALANDO*', tono: 'alerta' });
    }
  },
};
