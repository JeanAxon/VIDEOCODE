// Beat 04 (8.0 s · noir_electrico · Mesa oscura PBR)
// "El mensaje dice que ella puso tu número por error al cambiar teléfono. Pero ese código es la llave oficial que abre tu cuenta nueva."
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
  apoyarEnY,
  formaRedondeada,
} from '../utileria/piezas_estafa.js';
import { crearMarcoFotoPerfil } from '../utileria/piezas_mecanismo.js';

const tramo = (t, a, b) => lim((t - a) / Math.max(0.001, b - a), 0, 1);

export function crearBeat04(_ctx) {
  const grupo = new THREE.Group();
  grupo.name = 'beat_04';

  const plat = crearPlataformaEstudio({ radio: 4.2 });
  const mesa = crearMesaEscritorioPBR({ ancho: 3.4, fondo: 1.15, altura: 0.78 });
  const mesaY = mesa.superficieY;
  grupo.add(plat, mesa.grupo);

  const sinReflejo = (tel) => {
    tel.luzPantalla.position.set(0, 0.32, tel.alto * 0.65);
    tel.mallaPant.material.clearcoat = 0.04;
    tel.mallaPant.material.roughness = 0.72;
  };

  // Pequeña base/cuna oscura PBR apoyada exactamente en mesaY para que la llave no flote en reposo.
  const cuna = new THREE.Mesh(
    new THREE.ExtrudeGeometry(formaRedondeada(0.34, 0.11, 0.020), {
      depth: 0.024,
      bevelEnabled: true,
      bevelThickness: 0.004,
      bevelSize: 0.004,
      bevelSegments: 2,
    }).rotateX(Math.PI / 2).center(),
    new THREE.MeshStandardMaterial({ color: 0x1a263a, metalness: 0.52, roughness: 0.36 }),
  );
  cuna.position.set(0.14, mesaY + 0.016, 0.22);
  cuna.receiveShadow = true;
  cuna.castShadow = true;
  apoyarEnY(cuna, mesaY);
  const cunaTopY = new THREE.Box3().setFromObject(cuna).max.y;
  grupo.add(cuna);

  // Marco de retrato de la hermana (izquierda trasera, nombre completo visible sin choque).
  const marcoHerm = crearMarcoFotoPerfil({ retrato: 'hermana', escala: 0.72, conPeana: true });
  marcoHerm.grupo.position.set(-0.56, 0, -0.22);
  marcoHerm.grupo.rotation.y = 0.22;
  apoyarEnY(marcoHerm.grupo, mesaY);
  grupo.add(marcoHerm.grupo);

  // Dos teléfonos separados 0.72 m en X (anti-solape >= 0.70 m).
  const telIzq = crearTelefonoProcedural({
    alto: 0.52,
    pantalla: 'chat_hermana_error',
    brillo: 1.08,
    conBase: true,
    colorMarco: '#a8b6c7',
    colorFunda: '#283d54',
  });
  sinReflejo(telIzq);
  telIzq.grupo.position.set(-0.22, 0, 0.08);
  telIzq.grupo.rotation.y = 0.14;
  apoyarEnY(telIzq.grupo, mesaY);
  grupo.add(telIzq.grupo);

  const telDer = crearTelefonoProcedural({
    alto: 0.52,
    pantalla: 'extrano_nombre',
    brillo: 0.18,
    conBase: true,
    colorMarco: '#6b7a8c',
    colorFunda: '#18212e',
  });
  sinReflejo(telDer);
  telDer.grupo.position.set(0.50, 0, -0.02);
  telDer.grupo.rotation.y = -0.18;
  apoyarEnY(telDer.grupo, mesaY);
  grupo.add(telDer.grupo);

  // Llave oficial de latón de 6 tambores (4-8-2-9-1-7) compacta para verse completa en 9:16.
  const llave = crearLlaveSeisDigitos({
    digitos: ['4', '8', '2', '9', '1', '7'],
    escala: 0.26,
  });
  llave.grupo.position.set(0.14, 0, 0.22);
  apoyarEnY(llave.grupo, cunaTopY);
  const llaveReposoY = llave.grupo.position.y;
  grupo.add(llave.grupo);

  // Arco sutil que despierta al entrar la llave en el teléfono derecho.
  const puente = crearPuenteDatos3D({
    desde: [-0.08, mesaY + 0.30, 0.06],
    hasta: [0.40, mesaY + 0.30, -0.02],
    altoArco: 0.28,
    colorTubo: 0x10b981,
    colorCuenta: 0xfcd34d,
    radioTubo: 0.009,
    radioCuenta: 0.018,
  });
  grupo.add(puente.grupo);

  // Luz cálida lateral para resaltar latón cepillado en el contrapicado.
  const luzLaton = new THREE.PointLight(0xffd27a, 0.9, 1.8, 1.5);
  luzLaton.position.set(0.18, mesaY + 0.65, 0.58);
  grupo.add(luzLaton);

  const planos = [
    {
      ...construirPlanoCine3D('PM_ACCION', { t0: 0, t1: 3.15, objetivo: [-0.04, mesaY + 0.24, 0.02], distancia: 2.58 }),
      encuadre: { tipo: 'PM' },
      desdePos: [-0.46, mesaY + 0.72, 2.66],
      hastaPos: [0.16, mesaY + 0.48, 2.18],
      desdeObj: [-0.14, mesaY + 0.22, 0.0],
      hastaObj: [0.06, mesaY + 0.22, 0.04],
      fov: 55,
    },
    {
      ...construirPlanoCine3D('CONTRAPICADO_HEROE', { t0: 3.15, t1: 5.65, objetivo: [0.14, mesaY + 0.34, 0.16], distancia: 1.05 }),
      encuadre: { tipo: 'PR' },
      desdePos: [0.02, mesaY + 0.18, 1.18],
      hastaPos: [0.20, mesaY + 0.28, 1.08],
      desdeObj: [0.14, mesaY + 0.32, 0.18],
      hastaObj: [0.16, mesaY + 0.38, 0.16],
      fov: 48,
      transicionSeg: 0.38,
    },
    {
      ...construirPlanoCine3D('OTS_CONFRONTACION', { t0: 5.65, t1: 8.0, objetivo: [0.24, mesaY + 0.28, -0.02], distancia: 1.85 }),
      encuadre: { tipo: 'OTS' },
      desdePos: [-0.14, mesaY + 0.56, 1.86],
      hastaPos: [0.14, mesaY + 0.52, 1.78],
      desdeObj: [0.18, mesaY + 0.26, 0.0],
      hastaObj: [0.32, mesaY + 0.26, -0.02],
      fov: 52,
      transicionSeg: 0.36,
    },
  ];

  return {
    id: 'beat_04',
    look: 'noir_electrico',
    esEscenario: false,
    grupo,
    actualizar(t, _dur, _p, ctxFrame) {
      ctxFrame.fijarPlano?.((planos.find((x) => t >= x.t0 && t < x.t1) || planos[planos.length - 1]).encuadre.tipo);
      ctxFrame.camaraCine.secuenciaPlanos(t, planos);

      // Inclinación inocente del marco de hermana al decir "por error".
      const kErr = Math.sin(tramo(t, 1.55, 2.75) * Math.PI);
      marcoHerm.grupo.rotation.z = -0.07 * kErr;
      marcoHerm.setGlow(0xe6b64c, 0.45 + 0.45 * kErr);
      marcoHerm.grupo.position.x = -0.56 - 0.16 * curvas.easeInOutCubic(tramo(t, 3.10, 4.10));

      // Animación de la llave: reposo -> elevación heroica -> inserción en teléfono derecho.
      const kAlza = curvas.easeOutBack(tramo(t, 3.18, 4.15));
      const kViaje = curvas.easeInOutCubic(tramo(t, 5.65, 6.55));
      if (t < 3.18) {
        llave.grupo.position.set(0.14, llaveReposoY, 0.22);
        llave.grupo.rotation.set(0, 0.08, 0);
        llave.actualizar(0.35 + 0.35 * tramo(t, 1.8, 3.1), 0.38);
      } else if (t < 5.65) {
        llave.grupo.position.set(0.14, llaveReposoY + 0.26 * Math.min(1.06, kAlza), 0.22);
        llave.grupo.rotation.set(0.14 * Math.sin(t * 2.5), -0.18 + 0.22 * tramo(t, 3.2, 5.6), 0.04);
        llave.actualizar(tramo(t, 3.3, 4.9), 0.85);
      } else {
        llave.grupo.position.set(
          0.14 + 0.24 * kViaje,
          llaveReposoY + 0.26 - 0.06 * kViaje,
          0.22 - 0.24 * kViaje,
        );
        llave.grupo.rotation.set(0, -0.22, 0);
        llave.actualizar(1, 0.95);
      }

      // Puente y cambio de estado de ambos teléfonos al encajar la llave (6.35 s).
      const abierto = t >= 6.32;
      const kAbre = curvas.easeOutCubic(tramo(t, 6.32, 6.95));
      puente.grupo.visible = t >= 5.75;
      puente.actualizar(t * 1.6, tramo(t, 5.75, 6.45));
      puente.setColor(abierto ? 0x10b981 : 0xf59e0b, abierto ? 0x6ee7b7 : 0xfcd34d);

      telDer.mostrar('extrano_nombre', abierto ? 0.55 + 0.65 * kAbre : 0.18, abierto ? 0x10b981 : 0x38bdf8);
      telDer.alumbrar(abierto ? 0.45 + 0.95 * kAbre : 0.12);

      telIzq.mostrar(abierto ? 'bloqueado' : 'chat_hermana_error', 1.08, abierto ? 0xef4444 : 0xf59e0b);
      telIzq.alumbrar(abierto ? 1.12 : 0.88);
      luzLaton.intensity = t >= 3.15 && t < 5.7 ? 1.65 : 0.85;

      if (t >= 6.32 && t < 6.62) {
        ctxFrame.destello(0.24 * (1 - tramo(t, 6.32, 6.62)), '#10b981');
      }

      if (t < 3.15) {
        ctxFrame.rotulo('«FUE UN ERROR»', { color: '#e6b64c', opacidad: tramo(t, 0.06, 0.30) });
      } else if (t < 5.65) {
        ctxFrame.rotulo('LLAVE OFICIAL', { color: '#e6b64c', opacidad: tramo(t, 3.15, 3.42) });
      } else {
        ctxFrame.rotulo('ABRE TU CUENTA', { color: '#38bdf8', opacidad: tramo(t, 5.65, 5.90) });
      }
    },
  };
}
