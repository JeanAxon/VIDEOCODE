// Beat 07 (8.13 s · alerta_dramatica · Mesa oscura PBR)
// "Nadie revisa la clave de fábrica que trae su buzón de voz. Cuatro ceros o uno dos tres cuatro bastan para oír tus números."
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
  crearLlaveSeisDigitos,
  crearPuenteDatos3D,
  crearFondoEstudio,
  apoyarEnY,
} from '../utileria/piezas_estafa.js';
import { crearContestadorBuzonVoz } from '../utileria/piezas_mecanismo.js';
import { crearMano } from '../utileria/_reuso/cuenta_congelada_definitivo/utileria/mano.js';

const tramo = (t, a, b) => lim((t - a) / Math.max(0.001, b - a), 0, 1);

export function crearBeat07(_ctx) {
  const grupo = new THREE.Group();
  grupo.name = 'beat_07';

  const plat = crearPlataformaEstudio({ radio: 4.2 });
  const fondo = crearFondoEstudio({ colorCentro: '#5c4623', colorBorde: '#121218', y: 1.32, z: -1.65 });
  const mesa = crearMesaEscritorioPBR({ ancho: 3.4, fondo: 1.15, altura: 0.78 });
  const mesaY = mesa.superficieY;
  grupo.add(plat, fondo.malla, mesa.grupo);

  const sinReflejo = (tel) => {
    tel.luzPantalla.position.set(0, 0.35, tel.alto * 0.65);
    tel.mallaPant.material.clearcoat = 0.04;
    tel.mallaPant.material.roughness = 0.72;
  };

  // Contestador / buzón de voz PBR héroe en primer plano (sin personaje humano).
  const buzon = crearContestadorBuzonVoz({ escala: 1.06 });
  buzon.grupo.position.set(-0.18, 0, 0.08);
  buzon.grupo.rotation.y = 0.14;
  apoyarEnY(buzon.grupo, mesaY);
  grupo.add(buzon.grupo);

  // Teléfono del extraño separado 0.76 m en X del contestador.
  const telExtrano = crearTelefonoProcedural({
    alto: 0.45,
    pantalla: 'extrano_nombre',
    brillo: 0.22,
    conBase: true,
    colorMarco: '#6b7a8c',
    colorFunda: '#18212e',
  });
  sinReflejo(telExtrano);
  telExtrano.grupo.position.set(0.58, 0, -0.06);
  telExtrano.grupo.rotation.y = -0.24;
  apoyarEnY(telExtrano.grupo, mesaY);
  grupo.add(telExtrano.grupo);

  // Mano oscura reutilizada con manga unida al eje local -Z (entra limpia desde abajo-derecha sin tapar OLED).
  const escalaMano = 0.85;
  const matMano = new THREE.MeshStandardMaterial({ color: 0x263142, roughness: 0.52, metalness: 0.14 });
  const mano = crearMano(matMano, { lado: 1, escala: escalaMano, uñas: false });
  mano.poner('uno');
  mano.orientar(new THREE.Vector3(-0.12, -0.15, -0.98), new THREE.Vector3(0, -1, 0));
  const manga = new THREE.Mesh(
    new THREE.CylinderGeometry(0.044 * escalaMano, 0.068 * escalaMano, 1.35 * escalaMano, 18),
    new THREE.MeshStandardMaterial({ color: 0x0e1420, roughness: 0.85, metalness: 0.05 }),
  );
  manga.rotation.x = Math.PI / 2;
  manga.position.set(0, -0.002 * escalaMano, -0.705 * escalaMano);
  mano.add(manga);
  const manoPivot = mano;
  manoPivot.visible = false;
  grupo.add(manoPivot);

  // Llave de latón de 6 tambores que emerge del altavoz del buzón y cruza en arco limpio hacia telExtrano.
  const llave = crearLlaveSeisDigitos({
    digitos: ['4', '8', '2', '9', '1', '7'],
    escala: 0.22,
  });
  llave.grupo.visible = false;
  grupo.add(llave.grupo);

  const puenteAudio = crearPuenteDatos3D({
    desde: [-0.28, mesaY + 0.18, 0.12],
    hasta: [0.46, mesaY + 0.28, -0.04],
    altoArco: 0.44,
    colorTubo: 0xf59e0b,
    colorCuenta: 0xfcd34d,
    radioTubo: 0.010,
    radioCuenta: 0.018,
  });
  puenteAudio.grupo.visible = false;
  grupo.add(puenteAudio.grupo);

  // Acentos cálido/alerta sobre teclado y rejilla del contestador.
  const luzTeclas = new THREE.PointLight(0xf59e0b, 1.05, 1.9, 1.4);
  luzTeclas.position.set(-0.08, mesaY + 0.52, 0.54);
  const luzAlerta = new THREE.PointLight(0xef4444, 0.45, 2.2, 1.5);
  luzAlerta.position.set(0.42, mesaY + 0.56, 0.46);
  grupo.add(luzTeclas, luzAlerta);

  // Curva alta de la llave (se mantiene por debajo de y=1.32, despejando 0.24 m debajo de la barbilla de `extrano`).
  const curvaLlave = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(-0.30, mesaY + 0.14, 0.18),
    new THREE.Vector3(0.08, mesaY + 0.50, 0.22),
    new THREE.Vector3(0.48, mesaY + 0.25, -0.04),
  );

  const planos = [
    {
      ...construirPlanoCine3D('PG_ESTABLECIMIENTO', { t0: 0, t1: 2.05, objetivo: [0.16, mesaY + 0.20, 0.02], distancia: 2.15 }),
      encuadre: { tipo: 'PG' },
      desdePos: [0.76, mesaY + 0.96, 2.02],
      hastaPos: [0.46, mesaY + 0.76, 1.88],
      desdeObj: [0.18, mesaY + 0.20, 0.02],
      hastaObj: [0.14, mesaY + 0.20, 0.02],
      fov: 54,
    },
    {
      ...construirPlanoCine3D('PM_ACCION', { t0: 2.05, t1: 4.10, objetivo: [-0.18, mesaY + 0.16, 0.10], distancia: 1.54 }),
      encuadre: { tipo: 'PM' },
      desdePos: [-0.74, mesaY + 0.44, 1.48],
      hastaPos: [-0.56, mesaY + 0.48, 1.40],
      desdeObj: [-0.20, mesaY + 0.16, 0.09],
      hastaObj: [-0.16, mesaY + 0.17, 0.10],
      fov: 48,
      transicionSeg: 0.04,
    },
    {
      ...construirPlanoCine3D('CONTRAPICADO_HEROE', { t0: 4.10, t1: 6.10, objetivo: [0.08, mesaY + 0.25, 0.03], distancia: 1.72 }),
      encuadre: { tipo: 'PR' },
      desdePos: [0.78, mesaY + 0.78, 1.66],
      hastaPos: [0.58, mesaY + 0.64, 1.56],
      desdeObj: [0.02, mesaY + 0.24, 0.04],
      hastaObj: [0.14, mesaY + 0.26, 0.02],
      fov: 52,
      transicionSeg: 0.04,
    },
    {
      ...construirPlanoCine3D('DOLLY_ZOOM_SHOCK', { t0: 6.10, t1: 8.13, objetivo: [0.46, mesaY + 0.25, -0.04], distancia: 1.24 }),
      encuadre: { tipo: 'PP' },
      desdePos: [0.04, mesaY + 0.38, 1.24],
      hastaPos: [0.24, mesaY + 0.34, 1.14],
      desdeObj: [0.38, mesaY + 0.26, -0.02],
      hastaObj: [0.54, mesaY + 0.25, -0.05],
      fov: 46,
      transicionSeg: 0.04,
    },
  ];

  // Posiciones exactas en mundo de teclas 1,2,3,4 del contestador (escala 1.06, rotY 0.14 en -0.18,0,0.08).
  const taps = [
    { dig: '1', t: 3.62, pos: [-0.112, 0.218, 0.134] },
    { dig: '2', t: 3.86, pos: [-0.062, 0.218, 0.127] },
    { dig: '3', t: 4.10, pos: [-0.012, 0.218, 0.120] },
    { dig: '4', t: 4.34, pos: [-0.108, 0.194, 0.167] },
  ];

  return {
    id: 'beat_07',
    look: 'alerta_dramatica',
    esEscenario: false,
    grupo,
    actualizar(t, _dur, _p, ctxFrame) {
      ctxFrame.fijarPlano?.((planos.find((x) => t >= x.t0 && t < x.t1) || planos[planos.length - 1]).encuadre.tipo);
      ctxFrame.camaraCine.secuenciaPlanos(t, planos);
      if (t < 2.05) fondo.setTono('#695026', '#16141a', 1.15);
      else if (t < 4.10) fondo.setTono('#2c4460', '#0e1622', 1.08);
      else if (t < 6.10) fondo.setTono('#6e2c26', '#161014', 1.15);
      else fondo.setTono('#7a2228', '#140c10', 1.18);
      if (t >= 6.10) {
        const kVertigo = curvas.easeInOutCubic(tramo(t, 6.10, 6.90));
        ctxFrame.camara.fov = 48 + 5 * kVertigo;
        ctxFrame.camara.updateProjectionMatrix();
      }

      // Teclas y OLED: 0000 primero, luego mano marca 1-2-3-4 y abre la tapa (cajon_metal_01 en 4.3 s).
      if (t < 3.45) {
        const parp = Math.sin(t * 9) > 0 ? 1.25 : 0.40;
        const seqDig = ['0', '1', '2', '3'][Math.floor(t * 2) % 4];
        buzon.resaltarTeclas([t < 1.8 ? '0' : seqDig], '#cfa963', parp);
        buzon.setOnda(t * 1.4, '#cfa963', 'CLAVE: 0000');
        buzon.setPiloto('#cfa963', (t >= 2.05 ? 1.15 : 0.9) + 0.65 * Math.sin(t * 7));
        luzTeclas.intensity = (t >= 2.05 ? 1.25 : 0.85) + 0.65 * (0.5 + 0.5 * Math.sin(t * 6));
        buzon.abrirTapa(0);
      } else if (t < 4.55) {
        let activoDig = '1';
        let objetivo = taps[0].pos;
        let empuje = 0;
        for (const tp of taps) {
          if (t >= tp.t - 0.12) {
            activoDig = tp.dig;
            objetivo = tp.pos;
            empuje = Math.sin(tramo(t, tp.t - 0.08, tp.t + 0.10) * Math.PI);
          }
        }
        buzon.resaltarTeclas([activoDig], '#ef4444', 1.45);
        buzon.setOnda(t, '#ef4444', 'CLAVE: 1-2-3-4');
        buzon.setPiloto('#ef4444', 1.6);
        buzon.abrirTapa(curvas.easeOutBack(tramo(t, 4.25, 4.65)));

        manoPivot.visible = true;
        const kIn = curvas.easeOutCubic(tramo(t, 3.20, 3.55));
        // Compensación exacta del largo de la mano (~0.128 m en eje dedosHacia = -0.12,-0.15,-0.98).
        manoPivot.position.set(
          objetivo[0] + 0.015,
          mesaY + objetivo[1] + 0.024 + 0.12 * (1 - kIn) - 0.024 * empuje,
          objetivo[2] + 0.126 + 0.12 * (1 - kIn),
        );
      } else {
        const kSale = curvas.easeInCubic(tramo(t, 4.55, 5.15));
        manoPivot.visible = kSale < 0.98;
        manoPivot.position.set(-0.14, mesaY + 0.26 + 0.34 * kSale, 0.42 + 0.22 * kSale);

        buzon.resaltarTeclas(['1', '2', '3', '4'], '#ef4444', 1.25);
        buzon.setOnda(t * 1.4, '#ef4444', 'ACCESO · ABIERTO');
        buzon.setPiloto('#ef4444', 1.9 + 0.6 * Math.sin(t * 14));
        buzon.abrirTapa(1);
      }

      // Emergencia y vuelo alto de la llave 4-8-2-9-1-7 (llaves_tintinear_01 en 5.5 s).
      const kLlave = curvas.easeInOutCubic(tramo(t, 5.38, 7.05));
      llave.grupo.visible = t >= 5.30;
      if (t >= 5.30) {
        const posL = curvaLlave.getPoint(kLlave);
        llave.grupo.position.copy(posL);
        llave.grupo.rotation.set(0.08 * Math.sin(t * 4), -0.18 + 0.30 * kLlave, 0.06 * Math.sin(kLlave * Math.PI));
        llave.actualizar(tramo(t, 5.45, 6.45), 0.95);
      }

      puenteAudio.grupo.visible = t >= 5.38;
      puenteAudio.actualizar(t * 1.9, tramo(t, 5.38, 6.05));
      puenteAudio.setColor(t >= 7.0 ? 0xef4444 : 0xf59e0b, 0xfcd34d);

      const recibido = t >= 7.02;
      const kRec = curvas.easeOutCubic(tramo(t, 7.02, 7.55));
      telExtrano.mostrar('extrano_nombre', recibido ? 0.55 + 0.62 * kRec : 0.22, recibido ? 0xef4444 : 0x38bdf8);
      telExtrano.alumbrar(recibido ? 0.50 + 0.85 * kRec : 0.16);
      luzAlerta.intensity = recibido ? 1.55 : 0.45 + 0.65 * tramo(t, 4.25, 5.35);

      if (t >= 7.02 && t < 7.32) {
        ctxFrame.destello(0.20 * (1 - tramo(t, 7.02, 7.32)), '#ef4444');
      }

      if (t < 2.05) {
        ctxFrame.rotulo('CLAVE DE FÁBRICA', { color: '#e6b64c', opacidad: tramo(t, 0.08, 0.28) });
      } else if (t < 3.45) {
        ctxFrame.rotulo('CLAVE: 0000', { color: '#e6b64c', opacidad: tramo(t, 2.05, 2.23) });
      } else if (t < 4.10) {
        ctxFrame.rotulo('CLAVE: 1234', { color: '#ef4444', opacidad: tramo(t, 3.45, 3.63) });
      } else if (t < 6.10) {
        ctxFrame.rotulo('BUZÓN ABIERTO', { color: '#ef4444', opacidad: tramo(t, 4.10, 4.28) });
      } else {
        ctxFrame.rotulo('OYEN TUS 6 NÚMEROS', { color: '#ef4444', opacidad: tramo(t, 6.10, 6.28) });
      }
    },
  };
}
