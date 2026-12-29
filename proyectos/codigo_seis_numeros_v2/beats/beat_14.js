// Beat 14 (7.67 s · noir_electrico · Mesa oscura -> Sala nocturna)
// "Cambia la clave de tu buzón o pide a tu operador quitarlo. Llama directo a tu hermana entonces antes de mandar un solo código."
import * as THREE from 'three';
import {
  crearPersonajeEstudio3D,
  construirPlanoCine3D,
  curvas,
  lim,
} from '@libreria/estudio3d/index.js';
import {
  crearPlataformaEstudio,
  crearMesaEscritorioPBR,
  crearPedestalTelefono,
  crearTelefonoProcedural,
  crearCandadoMecanico,
  crearTimbreOndas,
  crearFondoEstudio,
  apoyarEnY,
} from '../utileria/piezas_estafa.js';
import { crearContestadorBuzonVoz } from '../utileria/piezas_mecanismo.js';
import { crearEscenarioSalaNocturna } from '../utileria/escenarios_noche.js';
import { crearMano } from '../utileria/_reuso/cuenta_congelada_definitivo/utileria/mano.js';

const tramo = (t, a, b) => lim((t - a) / Math.max(0.001, b - a), 0, 1);

function sinReflejo(tel) {
  tel.luzPantalla.position.set(0, 0.35, tel.alto * 0.65);
  tel.mallaPant.material.clearcoat = 0.04;
  tel.mallaPant.material.roughness = 0.72;
}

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

  const manga = new THREE.Mesh(new THREE.CylinderGeometry(0.041 * escala, 0.056 * escala, 0.65 * escala, 20), matManga);
  manga.rotation.x = Math.PI / 2;
  manga.position.set(0, -0.002 * escala, -0.415 * escala);

  muneca.castShadow = true;
  manga.castShadow = true;
  mano.add(muneca, puno, manga);
}

export function crearBeat14(ctx) {
  const grupo = new THREE.Group();
  grupo.name = 'beat_14';

  // --- Sub-escena A (0.00 -> 3.65 s): Mesa oscura PBR + contestador_buzon_voz ---
  const grupoMesa = new THREE.Group();
  const plat = crearPlataformaEstudio({ radio: 4.2 });
  const fondo = crearFondoEstudio({ colorCentro: '#6c3228', colorBorde: '#141016', y: 1.28, z: -1.65 });
  const mesa = crearMesaEscritorioPBR({ ancho: 3.4, fondo: 1.15, altura: 0.78 });
  const mesaY = mesa.superficieY;
  grupoMesa.add(plat, fondo.malla, mesa.grupo);

  const buzon = crearContestadorBuzonVoz({ escala: 1.10 });
  buzon.grupo.position.set(-0.04, 0, 0.04);
  buzon.grupo.rotation.y = 0.08;
  apoyarEnY(buzon.grupo, mesaY);
  grupoMesa.add(buzon.grupo);

  const candadoSello = crearCandadoMecanico({
    colorCuerpo: '#0f7a58',
    colorLed: '#34d399',
    escala: 0.17,
  });
  candadoSello.grupo.position.set(0.36, mesaY, 0.08);
  candadoSello.grupo.rotation.y = -0.18;
  const cajaCand = new THREE.Box3().setFromObject(candadoSello.grupo);
  const candOffsetY = mesaY - cajaCand.min.y;
  candadoSello.grupo.position.y += candOffsetY;
  candadoSello.grupo.visible = false;
  grupoMesa.add(candadoSello.grupo);

  // Mano discreta desde abajo-derecha para pulsar y cambiar la clave de fábrica sin tapar la pantalla OLED.
  const colorPiel = ctx?.elenco?.tu?.piel || '#e6b18f';
  const matMano = new THREE.MeshStandardMaterial({ color: colorPiel, roughness: 0.56, metalness: 0.03 });
  const mano = crearMano(matMano, { lado: 1, escala: 0.78, uñas: true });
  mano.poner('uno');
  mano.orientar(new THREE.Vector3(-0.12, 0.20, -0.97), new THREE.Vector3(0, -1, 0));
  agregarMangaTu(mano, colorPiel, ctx?.elenco?.tu?.ropa || '#2b6f7c', 0.78);
  grupoMesa.add(mano);

  const luzBuzon = new THREE.PointLight(0xef4444, 0.95, 1.9, 1.4);
  luzBuzon.position.set(0.18, mesaY + 0.48, 0.56);
  grupoMesa.add(luzBuzon);

  // --- Sub-escena B (3.65 -> 7.67 s): Sala nocturna + llamada real con hermana ---
  const grupoSala = new THREE.Group();
  const sala = crearEscenarioSalaNocturna({ conSofa: true, calidezInicial: 0.88 });
  grupoSala.add(sala.grupo);

  const pedTel = crearPedestalTelefono({ altura: 0.72, radio: 0.19, color: '#1a2538' });
  pedTel.grupo.position.set(0.0, 0, -0.02);
  grupoSala.add(pedTel.grupo);

  const telLlamada = crearTelefonoProcedural({
    alto: 0.44,
    pantalla: 'llamada_hermana',
    brillo: 1.08,
    conBase: true,
    colorMarco: '#a8b6c7',
    colorFunda: '#1f5e66',
  });
  sinReflejo(telLlamada);
  telLlamada.grupo.position.set(0.0, 0, -0.02);
  apoyarEnY(telLlamada.grupo, pedTel.superficieY);
  grupoSala.add(telLlamada.grupo);

  // Ondas verdes de llamada real (radio exterior a la pantalla, sin tapar texto).
  const timbre = crearTimbreOndas({ color: '#34d399', radioBase: 0.25 });
  timbre.grupo.position.set(0.0, pedTel.superficieY + 0.24, -0.02);
  grupoSala.add(timbre.grupo);

  const luzLlamada = new THREE.PointLight(0x34d399, 0.50, 1.45, 1.5);
  luzLlamada.position.set(0.0, 1.12, 0.26);
  const luzCalidaRostros = new THREE.PointLight(0xffe2be, 0.72, 2.8, 1.4);
  luzCalidaRostros.position.set(0.0, 1.65, 0.65);
  grupoSala.add(luzLlamada, luzCalidaRostros);

  const tu = crearPersonajeEstudio3D({ ...ctx.elenco.tu, expresion: 'alivio' });
  tu.grupo.position.set(-0.34, 0, -0.58);
  tu.grupo.rotation.y = 0.28;
  apoyarEnY(tu.grupo, 0);
  grupoSala.add(tu.grupo);

  const hermana = crearPersonajeEstudio3D({ ...ctx.elenco.hermana, expresion: 'alivio' });
  hermana.grupo.position.set(0.36, 0, -0.56);
  hermana.grupo.rotation.y = -0.32;
  apoyarEnY(hermana.grupo, 0);
  grupoSala.add(hermana.grupo);

  grupoSala.visible = false;
  grupo.add(grupoMesa, grupoSala);

  // 4 planos PLANOS_CINE_3D (2 en mesa, 2 en sala; z <= 2.3).
  const planos = [
    {
      ...construirPlanoCine3D('PM_ACCION', { t0: 0, t1: 1.98, objetivo: [0.02, mesaY + 0.16, 0.04], distancia: 1.38 }),
      encuadre: { tipo: 'PM' },
      desdePos: [0.62, mesaY + 0.56, 1.34],
      hastaPos: [0.34, mesaY + 0.44, 1.26],
      desdeObj: [0.02, mesaY + 0.15, 0.04],
      hastaObj: [0.02, mesaY + 0.16, 0.04],
      fov: 50,
    },
    {
      ...construirPlanoCine3D('CONTRAPICADO_HEROE', { t0: 1.98, t1: 3.65, objetivo: [0.06, mesaY + 0.18, 0.04], distancia: 1.24 }),
      encuadre: { tipo: 'PR' },
      desdePos: [-0.52, mesaY + 0.24, 1.22],
      hastaPos: [-0.30, mesaY + 0.26, 1.16],
      desdeObj: [0.02, mesaY + 0.16, 0.04],
      hastaObj: [0.10, mesaY + 0.18, 0.04],
      fov: 48,
      transicionSeg: 0.04,
    },
    {
      ...construirPlanoCine3D('OTS_CONFRONTACION', { t0: 3.65, t1: 5.65, objetivo: [0.02, 1.04, -0.44], distancia: 2.34 }),
      encuadre: { tipo: 'OTS' },
      desdePos: [-0.20, 1.38, 2.38],
      hastaPos: [0.04, 1.36, 2.22],
      desdeObj: [0.02, 1.02, -0.38],
      hastaObj: [0.02, 1.04, -0.46],
      fov: 54,
    },
    {
      ...construirPlanoCine3D('PP_EMOCION', { t0: 5.65, t1: 7.67, objetivo: [0.02, 1.34, -0.52], distancia: 1.88 }),
      encuadre: { tipo: 'PP' },
      desdePos: [0.06, 1.42, 1.92],
      hastaPos: [0.0, 1.40, 1.78],
      desdeObj: [0.02, 1.30, -0.52],
      hastaObj: [0.02, 1.34, -0.54],
      fov: 49,
      transicionSeg: 0.04,
    },
  ];

  return {
    id: 'beat_14',
    look: 'noir_electrico',
    esEscenario: true,
    grupo,
    actualizar(t, _dur, _p, ctxFrame) {
      const enSala = t >= 3.65;
      grupoMesa.visible = !enSala;
      grupoSala.visible = enSala;
      ctxFrame.aplicarLook('noir_electrico', { esEscenario: enSala });
      ctxFrame.fijarPlano?.((planos.find((x) => t >= x.t0 && t < x.t1) || planos[planos.length - 1]).encuadre.tipo);
      ctxFrame.camaraCine.secuenciaPlanos(t, planos);

      if (!enSala) {
        fondo.setTono(t < 1.98 ? '#78342a' : '#1a6650', t < 1.98 ? '#181014' : '#0c1816', 1.16);
        // 0.0 -> 1.40: buzón abierto con clave de fábrica 0000; mano entra y pulsa @ 1.40 s (click_suave_01).
        const sellado = t >= 1.40;
        const kTap = Math.sin(tramo(t, 1.22, 1.54) * Math.PI);
        const kOut = curvas.easeInCubic(tramo(t, 1.65, 2.25));
        const kIn = curvas.easeOutCubic(tramo(t, 0.08, 0.92));

        mano.visible = t < 2.28;
        if (mano.visible) {
          mano.position.set(
            0.10 + 0.20 * (1 - kIn) + 0.26 * kOut,
            mesaY + 0.153 - 0.022 * kTap - 0.08 * (1 - kIn) - 0.08 * kOut,
            0.28 + 0.08 * (1 - kIn) + 0.16 * kOut,
          );
        }

        buzon.abrirTapa(sellado ? 0 : 0.38 * (1 - tramo(t, 1.0, 1.40)));
        if (!sellado) {
          buzon.resaltarTeclas(['0'], '#ef4444', 0.95 + 0.35 * Math.sin(t * 10));
          buzon.setOnda(t, '#ef4444', 'CLAVE: 0000');
          buzon.setPiloto('#ef4444', 1.6);
          luzBuzon.color.set(0xef4444);
          luzBuzon.intensity = 0.95;
        } else if (t < 2.25) {
          buzon.resaltarTeclas(['7', '9', '4', '2'], '#5ba689', 1.08);
          buzon.setOnda(t * 0.6, '#5ba689', 'CLAVE CAMBIADA');
          buzon.setPiloto('#5ba689', 1.45);
          luzBuzon.color.set(0x5ba689);
          luzBuzon.intensity = 1.25;
        } else {
          buzon.resaltarTeclas(['#'], '#5ba689', 0.98);
          buzon.setOnda(t * 0.25, '#5ba689', 'BUZÓN SELLADO');
          buzon.setPiloto('#5ba689', 0.65);
          luzBuzon.color.set(0x5ba689);
          luzBuzon.intensity = 0.90;
        }

        // Candado verde baja al costado derecho tras sellar el buzón.
        candadoSello.grupo.visible = t >= 2.15;
        if (candadoSello.grupo.visible) {
          const kCae = curvas.easeOutBounce(tramo(t, 2.15, 2.55));
          candadoSello.grupo.position.y = mesaY + candOffsetY + (1 - kCae) * 0.36;
          candadoSello.setApertura(1 - tramo(t, 2.40, 2.58));
        }

        if (t >= 1.40 && t < 1.68) {
          ctxFrame.destello(0.18 * (1 - tramo(t, 1.40, 1.68)), '#10b981');
        }

        if (t < 1.40) {
          ctxFrame.rotulo('CAMBIA TU CLAVE', { color: '#e6b64c', opacidad: tramo(t, 0.06, 0.30) });
        } else {
          ctxFrame.rotulo('BUZÓN SELLADO', { color: '#10b981', opacidad: tramo(t, 1.40, 1.66) });
        }
      } else {
        // 3.65 -> 7.67: llamada directa en sala nocturna (sin llave expuesta).
        const tS = t - 3.65;
        sala.setCalidez(0.88 + 0.14 * curvas.easeInOutCubic(tramo(tS, 0.0, 2.4)) + 0.03 * Math.sin(tS * 2.1));

        // Ondas verdes sincronizadas con timbre_telefono_fijo @ 3.9 s.
        const kTimbre = tramo(t, 3.82, 4.15) * (0.78 + 0.22 * Math.sin(t * 7.5));
        timbre.poner(kTimbre, t);
        telLlamada.alumbrar(0.75 + 0.35 * Math.sin(t * 5.0));
        luzLlamada.intensity = 0.42 + 0.22 * kTimbre;

        const kAlivio = curvas.easeInOutCubic(tramo(t, 5.25, 6.20));
        const kFeliz = curvas.easeInOutCubic(tramo(t, 6.45, 7.25));

        tu.actualizar({
          animacion: t < 5.75 ? 'hablar' : 'respirar',
          animacionAnterior: t < 5.75 ? 'respirar' : 'hablar',
          mezclaAnimacion: t < 5.75 ? tramo(t, 3.65, 4.15) : tramo(t, 5.75, 6.35),
          expresion: kFeliz > 0.5 ? 'feliz' : 'alivio',
          expresionAnterior: kFeliz > 0.5 ? 'alivio' : 'neutral',
          mezclaExpresion: kFeliz > 0.5 ? kFeliz : kAlivio,
          t,
          mirada: { x: 0.42, y: -0.05 },
        });

        hermana.actualizar({
          animacion: t >= 4.45 && t < 6.40 ? 'hablar' : 'respirar',
          animacionAnterior: t >= 4.45 && t < 6.40 ? 'respirar' : 'hablar',
          mezclaAnimacion: t >= 4.45 && t < 6.40 ? tramo(t, 4.45, 4.95) : tramo(t, 6.40, 6.90),
          expresion: kFeliz > 0.5 ? 'feliz' : 'alivio',
          expresionAnterior: kFeliz > 0.5 ? 'alivio' : 'neutral',
          mezclaExpresion: kFeliz > 0.5 ? kFeliz : kAlivio,
          t,
          mirada: { x: -0.42, y: -0.04 },
        });

        if (t < 5.65) {
          ctxFrame.rotulo('LLAMA A TU HERMANA', { color: '#10b981', opacidad: tramo(t, 3.70, 3.98) });
        } else {
          ctxFrame.rotulo('VOZ REAL CONFIRMADA', { color: '#10b981', opacidad: tramo(t, 5.65, 5.95) });
        }

        ctxFrame.marcarBoca('tu', tu);
        ctxFrame.marcarBoca('hermana', hermana);
      }
    },
  };
}
