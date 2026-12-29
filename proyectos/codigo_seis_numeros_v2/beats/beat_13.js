// Beat 13 (8.33 s · noir_electrico · Mesa oscura PBR)
// "Antes de que pase entra a cuenta en ajustes y busca dos pasos. Pon la verificación con contraseña segura y deja escrito tu propio correo."
import * as THREE from 'three';
import {
  construirPlanoCine3D,
  curvas,
  lim,
} from '@libreria/estudio3d/index.js';
import {
  crearPlataformaEstudio,
  crearMesaEscritorioPBR,
  crearTelefonoProcedural,
  crearCandadoMecanico,
  crearFondoEstudio,
  apoyarEnY,
} from '../utileria/piezas_estafa.js';
import { crearLlaveDosPasosEscudo } from '../utileria/piezas_mecanismo.js';
import { crearMano } from '../utileria/_reuso/cuenta_congelada_definitivo/utileria/mano.js';

const tramo = (t, a, b) => lim((t - a) / Math.max(0.001, b - a), 0, 1);

function sinReflejo(tel) {
  tel.luzPantalla.position.set(0, 0.35, tel.alto * 0.65);
  tel.mallaPant.material.clearcoat = 0.04;
  tel.mallaPant.material.roughness = 0.72;
}

/** Agrega muñeca y manga turquesa de 'tú' a la raíz de crearMano para no dejar mano cortada. */
function agregarMangaTu(mano, colorPiel = '#e6b18f', colorManga = '#2b6f7c', escala = 0.84) {
  const matPiel = new THREE.MeshStandardMaterial({ color: colorPiel, roughness: 0.56, metalness: 0.03 });
  const matPuno = new THREE.MeshStandardMaterial({ color: '#1b2c3b', roughness: 0.72, metalness: 0.06 });
  const matManga = new THREE.MeshStandardMaterial({ color: colorManga, roughness: 0.82, metalness: 0.04 });

  const muneca = new THREE.Mesh(new THREE.CylinderGeometry(0.032 * escala, 0.035 * escala, 0.08 * escala, 18), matPiel);
  muneca.rotation.x = Math.PI / 2;
  muneca.position.set(0, -0.002 * escala, -0.032 * escala);

  const puno = new THREE.Mesh(new THREE.CylinderGeometry(0.039 * escala, 0.041 * escala, 0.036 * escala, 18), matPuno);
  puno.rotation.x = Math.PI / 2;
  puno.position.set(0, -0.002 * escala, -0.082 * escala);

  const manga = new THREE.Mesh(new THREE.CylinderGeometry(0.041 * escala, 0.068 * escala, 1.35 * escala, 20), matManga);
  manga.rotation.x = Math.PI / 2;
  manga.position.set(0, -0.002 * escala, -0.765 * escala);

  muneca.castShadow = true;
  manga.castShadow = true;
  mano.add(muneca, puno, manga);
}

export function crearBeat13(ctx) {
  const grupo = new THREE.Group();
  grupo.name = 'beat_13';

  const plat = crearPlataformaEstudio({ radio: 4.2 });
  const fondo = crearFondoEstudio({ colorCentro: '#244e6b', colorBorde: '#0d1520', y: 1.32, z: -1.65 });
  const mesa = crearMesaEscritorioPBR({ ancho: 3.4, fondo: 1.15, altura: 0.78 });
  const mesaY = mesa.superficieY;
  grupo.add(plat, fondo.malla, mesa.grupo);

  // Teléfono izquierdo con ajustes_dos_pasos (separado claramente del escudo y dentro de 9:16).
  const telPropio = crearTelefonoProcedural({
    alto: 0.50,
    pantalla: 'ajustes_dos_pasos',
    brillo: 1.06,
    conBase: true,
    colorMarco: '#a8b6c7',
    colorFunda: '#1f5e66',
  });
  sinReflejo(telPropio);
  telPropio.grupo.position.set(-0.34, 0, -0.02);
  telPropio.grupo.rotation.y = 0.14;
  apoyarEnY(telPropio.grupo, mesaY);
  grupo.add(telPropio.grupo);

  // Escudo/llave de verificación en dos pasos a la derecha (0 mm flotación).
  const escudo = crearLlaveDosPasosEscudo({ escala: 0.84 });
  escudo.grupo.position.set(0.20, 0, 0.08);
  escudo.grupo.rotation.y = -0.10;
  apoyarEnY(escudo.grupo, mesaY);
  escudo.setBloques(0);
  escudo.setCorreo(0);
  escudo.setEscudoActivo(0.08);
  grupo.add(escudo.grupo);

  // Aro de pulso esmeralda sobre el tapete bajo el escudo.
  const matAro = new THREE.MeshBasicMaterial({
    color: 0x34d399,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const aroPulso = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.008, 12, 56), matAro);
  aroPulso.rotation.x = Math.PI / 2;
  aroPulso.position.set(0.18, mesaY + 0.006, 0.08);
  grupo.add(aroPulso);

  // Candado mecánico verde compacto apoyado en mesaY frente al canto inferior derecho de telPropio.
  const candadoVerde = crearCandadoMecanico({
    colorCuerpo: '#159c70',
    colorLed: '#34d399',
    escala: 0.21,
  });
  candadoVerde.grupo.position.set(-0.17, mesaY, 0.22);
  candadoVerde.grupo.rotation.y = 0.08;
  const cajaCand = new THREE.Box3().setFromObject(candadoVerde.grupo);
  const candBaseOffsetY = mesaY - cajaCand.min.y;
  candadoVerde.grupo.position.y += candBaseOffsetY;
  candadoVerde.grupo.visible = false;
  grupo.add(candadoVerde.grupo);

  // Mano discreta desde abajo-derecha (pose fija 'uno') para no tapar los 9 caracteres K9m2·x7P4.
  const colorPiel = ctx?.elenco?.tu?.piel || '#e6b18f';
  const matMano = new THREE.MeshStandardMaterial({ color: colorPiel, roughness: 0.56, metalness: 0.03 });
  const mano = crearMano(matMano, { lado: 1, escala: 0.72, uñas: true });
  mano.poner('uno');
  mano.orientar(new THREE.Vector3(-0.08, 0.42, -0.90), new THREE.Vector3(0, -1, 0));
  agregarMangaTu(mano, colorPiel, ctx?.elenco?.tu?.ropa || '#2b6f7c', 0.72);
  mano.visible = false;
  grupo.add(mano);

  // Luces locales para realzar aluminio cepillado, esmeralda y cápsula de correo.
  const luzEsmeralda = new THREE.PointLight(0x34d399, 0.35, 2.2, 1.4);
  luzEsmeralda.position.set(0.20, mesaY + 0.52, 0.62);
  const luzCorreo = new THREE.PointLight(0x38bdf8, 0.55, 1.8, 1.5);
  luzCorreo.position.set(0.56, mesaY + 0.38, 0.42);
  grupo.add(luzEsmeralda, luzCorreo);

  // 4 planos PLANOS_CINE_3D distintos y contrastados (t=7.0 encuadra limpio teléfono + escudo + @ CORREO PROPIO).
  const planos = [
    {
      ...construirPlanoCine3D('PM_ACCION', { t0: 0, t1: 2.10, objetivo: [0.02, mesaY + 0.25, 0.04], distancia: 2.28 }),
      encuadre: { tipo: 'PM' },
      desdePos: [-0.72, mesaY + 0.72, 2.20],
      hastaPos: [-0.46, mesaY + 0.58, 2.12],
      desdeObj: [0.02, mesaY + 0.24, 0.02],
      hastaObj: [0.02, mesaY + 0.24, 0.04],
      fov: 54,
    },
    {
      ...construirPlanoCine3D('CONTRAPICADO_HEROE', { t0: 2.10, t1: 4.20, objetivo: [0.18, mesaY + 0.26, 0.06], distancia: 1.56 }),
      encuadre: { tipo: 'PR' },
      desdePos: [0.76, mesaY + 0.34, 1.48],
      hastaPos: [0.58, mesaY + 0.30, 1.42],
      desdeObj: [0.18, mesaY + 0.26, 0.06],
      hastaObj: [0.18, mesaY + 0.26, 0.06],
      fov: 48,
      transicionSeg: 0.04,
    },
    {
      ...construirPlanoCine3D('HOLANDES_TENSION', { t0: 4.20, t1: 6.20, objetivo: [0.06, mesaY + 0.24, 0.08], distancia: 1.88 }),
      encuadre: { tipo: 'PM' },
      desdePos: [-0.34, mesaY + 0.86, 1.72],
      hastaPos: [-0.14, mesaY + 0.74, 1.66],
      desdeObj: [0.06, mesaY + 0.24, 0.08],
      hastaObj: [0.10, mesaY + 0.24, 0.08],
      fov: 52,
      transicionSeg: 0.04,
    },
    {
      ...construirPlanoCine3D('PP_EMOCION', { t0: 6.20, t1: 8.33, objetivo: [0.02, mesaY + 0.24, 0.06], distancia: 2.28 }),
      encuadre: { tipo: 'PP' },
      desdePos: [0.06, mesaY + 0.42, 2.34],
      hastaPos: [-0.02, mesaY + 0.40, 2.22],
      desdeObj: [0.02, mesaY + 0.24, 0.06],
      hastaObj: [0.02, mesaY + 0.24, 0.06],
      fov: 55,
      transicionSeg: 0.04,
    },
  ];

  return {
    id: 'beat_13',
    look: 'noir_electrico',
    esEscenario: false,
    grupo,
    actualizar(t, _dur, _p, ctxFrame) {
      ctxFrame.fijarPlano?.((planos.find((x) => t >= x.t0 && t < x.t1) || planos[planos.length - 1]).encuadre.tipo);
      ctxFrame.camaraCine.secuenciaPlanos(t, planos);
      if (t < 2.10) fondo.setTono('#2c5c82', '#101a28', 1.15);
      else if (t < 4.20) fondo.setTono('#1a6450', '#0c1816', 1.12);
      else if (t < 6.20) fondo.setTono('#187858', '#0a1c16', 1.20);
      else fondo.setTono('#226078', '#0e1a24', 1.14);

      // 0.0 -> 2.38: teléfono muestra ajustes; escudo se posiciona con suavidad.
      const kEntradaEsc = curvas.easeOutCubic(tramo(t, 0.45, 1.65));
      escudo.grupo.position.x = 0.23 - 0.03 * kEntradaEsc;
      escudo.grupo.rotation.y = -0.14 + 0.04 * kEntradaEsc + 0.04 * curvas.easeInOutCubic(tramo(t, 5.6, 7.0));

      telPropio.alumbrar(0.55 + 0.42 * tramo(t, 0.10, 0.85));

      // 1.75 -> 4.20: bloques alfanuméricos K9m2·x7P4 entran (sync teclado_escribir_01 @ 1.8 s).
      const progBloques = curvas.easeInOutCubic(tramo(t, 1.75, 4.18));
      escudo.setBloques(progBloques);

      // Mano guía e inserta los bloques (2.40 -> 4.75 s) y se retira limpia antes del correo.
      const manoActiva = t >= 2.38 && t < 5.15;
      mano.visible = manoActiva;
      if (manoActiva) {
        const kIn = curvas.easeOutCubic(tramo(t, 2.38, 3.05));
        const kOut = curvas.easeInCubic(tramo(t, 4.55, 5.15));
        const barrido = tramo(t, 3.05, 4.15);
        const empuje = Math.sin(tramo(t, 3.05, 4.20) * Math.PI * 3) * 0.012;
        mano.position.set(
          0.06 + barrido * 0.20 + 0.18 * (1 - kIn) + 0.26 * kOut,
          mesaY + 0.16 - 0.015 * Math.sin(barrido * Math.PI) - 0.08 * (1 - kIn) - 0.08 * kOut,
          0.27 - 0.02 * kIn - empuje + 0.16 * kOut,
        );
      }

      // 4.20 s: activación esmeralda del escudo (sync escudo_activar @ 4.2 s).
      const kAct = curvas.easeOutCubic(tramo(t, 4.20, 4.75));
      escudo.setEscudoActivo(0.08 + 1.05 * kAct);
      luzEsmeralda.intensity = 0.32 + 1.35 * kAct;

      // 4.92 -> 5.20 s: candado verde baja y cierra firme (sync candado_cerrar_01 @ 5.2 s).
      candadoVerde.grupo.visible = t >= 4.86;
      if (candadoVerde.grupo.visible) {
        const kCae = curvas.easeOutBounce(tramo(t, 4.86, 5.22));
        candadoVerde.grupo.position.y = mesaY + candBaseOffsetY + (1 - kCae) * 0.42;
        candadoVerde.setApertura(1 - tramo(t, 5.10, 5.24));
      }

      // 5.75 -> 6.80 s: cápsula @ CORREO PROPIO se acopla al costado derecho del escudo.
      const kCorreo = curvas.easeInOutCubic(tramo(t, 5.75, 6.80));
      escudo.setCorreo(kCorreo);
      luzCorreo.intensity = 0.45 + 0.72 * kCorreo;

      // Aro de pulso en ambos momentos clave (4.20 y 6.80 s).
      let opAro = 0;
      let scAro = 1;
      if (t >= 4.20 && t < 5.05) {
        const u = tramo(t, 4.20, 5.05);
        opAro = 0.65 * (1 - u);
        scAro = 0.9 + 0.95 * u;
      } else if (t >= 6.80 && t < 7.65) {
        const u = tramo(t, 6.80, 7.65);
        opAro = 0.72 * (1 - u);
        scAro = 0.95 + 1.0 * u;
      }
      matAro.opacity = opAro;
      aroPulso.scale.setScalar(scAro);

      // Destellos limpios de confirmación.
      if (t >= 4.20 && t < 4.52) {
        ctxFrame.destello(0.20 * (1 - tramo(t, 4.20, 4.52)), '#10b981');
      } else if (t >= 6.80 && t < 7.12) {
        ctxFrame.destello(0.22 * (1 - tramo(t, 6.80, 7.12)), '#10b981');
      }

      // Rótulos superiores (franja y=68 px, <= 5 palabras, colores semánticos).
      if (t < 2.38) {
        ctxFrame.rotulo('AJUSTES · DOS PASOS', { color: '#38bdf8', opacidad: tramo(t, 0.06, 0.30) });
      } else if (t < 5.58) {
        ctxFrame.rotulo('CONTRASEÑA SEGURA', {
          color: '#10b981',
          opacidad: tramo(t, 2.38, 2.66),
          escala: 1.0 + 0.05 * (1 - tramo(t, 4.20, 4.55)) * (t >= 4.20 ? 1 : 0),
        });
      } else {
        ctxFrame.rotulo('DOS PASOS · ACTIVO', { color: '#10b981', opacidad: tramo(t, 5.58, 5.86) });
      }
    },
  };
}
