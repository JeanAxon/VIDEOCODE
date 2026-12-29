// Beat 15 (8.93 s · calido_cierre · Sala nocturna cálida)
// "Ningún familiar necesita tu código de seis números para arreglar su teléfono. Mándaselo hoy a tus papás antes de que les escriban con tu cara."
import * as THREE from 'three';
import {
  crearPersonajeEstudio3D,
  construirPlanoCine3D,
  crearEfectosAtmosfera3D,
  curvas,
  lim,
} from '@libreria/estudio3d/index.js';
import {
  crearMesaEscritorioPBR,
  crearTelefonoProcedural,
  crearLlaveSeisDigitos,
  crearCandadoMecanico,
  apoyarEnY,
} from '../utileria/piezas_estafa.js';
import { crearLlaveDosPasosEscudo } from '../utileria/piezas_mecanismo.js';
import { crearEscenarioSalaNocturna } from '../utileria/escenarios_noche.js';

const tramo = (t, a, b) => lim((t - a) / Math.max(0.001, b - a), 0, 1);

function sinReflejo(tel) {
  tel.luzPantalla.position.set(0, 0.35, tel.alto * 0.65);
  tel.mallaPant.material.clearcoat = 0.04;
  tel.mallaPant.material.roughness = 0.72;
}

export function crearBeat15(ctx) {
  const grupo = new THREE.Group();
  grupo.name = 'beat_15';

  // Sala nocturna que transita a calidez de lámpara 1.35 (#ffcf8a), conservando pared pizarra azul.
  const sala = crearEscenarioSalaNocturna({ conSofa: true, calidezInicial: 1.0 });
  grupo.add(sala.grupo);

  // Polvo dorado cálido tenue al fondo (espejo cálido del beat_01).
  const atmosfera = crearEfectosAtmosfera3D({
    tipo: 'polvo_dorado',
    cantidad: 14,
    area: [2.8, 1.8, 1.0],
    color: 0xffd79e,
    conRayos: false,
    semilla: 29,
  });
  atmosfera.grupo.scale.setScalar(0.26);
  atmosfera.grupo.position.set(0, 1.15, -1.10);
  grupo.add(atmosfera.grupo);

  // Mesa baja oscura PBR al frente (despeja rostros y piernas del sofá).
  const mesa = crearMesaEscritorioPBR({ ancho: 1.56, fondo: 0.62, altura: 0.74 });
  mesa.grupo.position.set(0.0, 0, -0.02);
  const mesaY = mesa.superficieY;
  grupo.add(mesa.grupo);

  // Mini escudo de dos pasos en la esquina trasera izquierda (eco de beat_13).
  const escudoMini = crearLlaveDosPasosEscudo({ escala: 0.42 });
  escudoMini.grupo.position.set(-0.44, 0, -0.14);
  escudoMini.grupo.rotation.y = 0.24;
  escudoMini.setBloques(1);
  escudoMini.setCorreo(1);
  escudoMini.setEscudoActivo(0.95);
  apoyarEnY(escudoMini.grupo, mesaY);
  grupo.add(escudoMini.grupo);

  // Llave de latón vieja reposando plana e inerte sobre la mesa.
  const llaveVieja = crearLlaveSeisDigitos({
    digitos: ['4', '8', '2', '9', '1', '7'],
    escala: 0.24,
    colorLaton: 0x7b6f5b,
    colorEmisivo: 0x1a1712,
  });
  llaveVieja.grupo.rotation.set(Math.PI / 2, 0.0, 0.28);
  llaveVieja.grupo.position.set(-0.24, 0, 0.14);
  llaveVieja.actualizar(1, 0.04);
  apoyarEnY(llaveVieja.grupo, mesaY);
  grupo.add(llaveVieja.grupo);

  // Teléfono propio protegido (inicia en ajustes_dos_pasos y cambia a chat_papas_enviado @ 4.9 s).
  const telPropio = crearTelefonoProcedural({
    alto: 0.44,
    pantalla: 'ajustes_dos_pasos',
    brillo: 1.06,
    conBase: true,
    colorMarco: '#cbd5e1',
    colorFunda: '#1f5e66',
  });
  sinReflejo(telPropio);
  telPropio.grupo.position.set(0.12, 0, -0.02);
  telPropio.grupo.rotation.y = -0.10;
  apoyarEnY(telPropio.grupo, mesaY);
  grupo.add(telPropio.grupo);

  // Candado mecánico verde cerrado junto al teléfono (espejo opuesto al rojo de beat_01).
  const candadoVerde = crearCandadoMecanico({
    colorCuerpo: '#0f7a58',
    colorLed: '#34d399',
    escala: 0.20,
  });
  candadoVerde.grupo.position.set(0.34, mesaY, 0.14);
  candadoVerde.grupo.rotation.y = -0.16;
  candadoVerde.setApertura(0);
  apoyarEnY(candadoVerde.grupo, mesaY);
  grupo.add(candadoVerde.grupo);

  // Luz cálida suave sobre la mesa para resguardo familiar.
  const luzMesa = new THREE.PointLight(0xffcf8a, 1.05, 3.4, 1.35);
  luzMesa.position.set(-0.42, mesaY + 0.78, 0.65);
  grupo.add(luzMesa);

  // Elenco familiar constante (juntos sin recorte lateral y despejados del sofá trasero).
  const tu = crearPersonajeEstudio3D({ ...ctx.elenco.tu, expresion: 'orgulloso' });
  tu.grupo.position.set(-0.44, 0, -0.56);
  tu.grupo.rotation.y = 0.22;
  apoyarEnY(tu.grupo, 0);
  grupo.add(tu.grupo);

  const mama = crearPersonajeEstudio3D({ ...ctx.elenco.mama, expresion: 'neutral' });
  mama.grupo.position.set(0.0, 0, -0.62);
  mama.grupo.rotation.y = 0.04;
  apoyarEnY(mama.grupo, 0);
  grupo.add(mama.grupo);

  const papa = crearPersonajeEstudio3D({ ...ctx.elenco.papa, expresion: 'neutral' });
  papa.grupo.position.set(0.44, 0, -0.58);
  papa.grupo.rotation.y = -0.20;
  apoyarEnY(papa.grupo, 0);
  grupo.add(papa.grupo);

  // 3 planos PLANOS_CINE_3D (cierre cálido familiar, encuadre completo sin recorte lateral y teléfono arriba de subtítulos y=860).
  const planos = [
    {
      ...construirPlanoCine3D('PM_ACCION', { t0: 0, t1: 3.45, objetivo: [-0.04, mesaY + 0.12, 0.02], distancia: 1.72 }),
      encuadre: { tipo: 'PM' },
      desdePos: [-0.14, mesaY + 0.58, 2.06],
      hastaPos: [-0.06, mesaY + 0.54, 1.92],
      desdeObj: [-0.04, mesaY + 0.48, -0.14],
      hastaObj: [-0.02, mesaY + 0.46, -0.12],
      fov: 54,
    },
    {
      ...construirPlanoCine3D('ORBITA_REVELACION', { t0: 3.45, t1: 5.75, objetivo: [0.0, 0.90, -0.46], distancia: 2.52 }),
      tipo: 'deslizar',
      encuadre: { tipo: 'PM' },
      desdePos: [-0.14, 1.32, 2.42],
      hastaPos: [0.08, 1.34, 2.58],
      desdeObj: [-0.02, 0.90, -0.34],
      hastaObj: [0.0, 0.88, -0.48],
      fov: 56,
      transicionSeg: 0.42,
    },
    {
      ...construirPlanoCine3D('PG_ESTABLECIMIENTO', { t0: 5.75, t1: 8.93, objetivo: [0.0, 0.88, -0.58], distancia: 2.66 }),
      encuadre: { tipo: 'PG' },
      desdePos: [0.06, 1.34, 2.58],
      hastaPos: [0.0, 1.34, 2.68],
      desdeObj: [0.0, 0.88, -0.56],
      hastaObj: [0.0, 0.88, -0.58],
      fov: 56,
      transicionSeg: 0.45,
    },
  ];

  return {
    id: 'beat_15',
    look: 'calido_cierre',
    esEscenario: true,
    grupo,
    actualizar(t, _dur, _p, ctxFrame) {
      atmosfera.actualizar(t);
      ctxFrame.fijarPlano?.((planos.find((x) => t >= x.t0 && t < x.t1) || planos[planos.length - 1]).encuadre.tipo);
      ctxFrame.camaraCine.secuenciaPlanos(t, planos);

      // Calidez de la lámpara sube suavemente a 1.35 (#ffcf8a) para el cierre protector.
      const kCalido = curvas.easeInOutCubic(tramo(t, 2.20, 6.45));
      const respiroLuz = 0.03 * Math.sin(t * 2.0);
      const calidez = 0.96 + 0.39 * kCalido + respiroLuz;
      sala.setCalidez(calidez);
      luzMesa.intensity = 0.95 + 0.55 * kCalido + 0.04 * Math.sin(t * 2.2);
      ctxFrame.aplicarLook('calido_cierre', { esEscenario: true, calidez: 0.94 + 0.22 * kCalido });

      // Pequeño asentamiento inerte de la llave vieja (sync llaves_tintinear_01 @ 1.3 s).
      if (t >= 1.24 && t < 1.85) {
        const u = tramo(t, 1.24, 1.85);
        llaveVieja.grupo.rotation.z = 0.28 + Math.sin(u * Math.PI * 5) * 0.035 * (1 - u);
      } else {
        llaveVieja.grupo.rotation.z = 0.28;
      }

      // Escudo mini respira sutilmente.
      escudoMini.setEscudoActivo(0.85 + 0.25 * Math.sin(t * 2.6));

      // Teléfono envía aviso a papás @ 4.90 s (sync celular_mensaje @ 4.9 s).
      const enviado = t >= 4.90;
      if (enviado) {
        telPropio.mostrar('chat_papas_enviado', 1.10, 0xffcf8a);
        telPropio.alumbrar(0.85 + 0.28 * (1 - tramo(t, 4.90, 5.60)));
      } else {
        telPropio.mostrar('ajustes_dos_pasos', 1.06, 0x10b981);
        telPropio.alumbrar(0.70 + 0.14 * Math.sin(t * 3.0));
      }

      if (t >= 4.90 && t < 5.22) {
        ctxFrame.destello(0.16 * (1 - tramo(t, 4.90, 5.22)), '#ffcf8a');
      }

      // Actuación familiar serena (pausa de suspenso 6.16 -> 6.78 s abre a sonrisas).
      const kSaludo = tramo(t, 4.35, 5.40);
      const kSonriePapas = curvas.easeInOutCubic(tramo(t, 6.12, 7.15));

      tu.actualizar({
        animacion: t >= 4.35 && t < 6.0 ? 'saludando' : 'respirar',
        animacionAnterior: t >= 4.35 && t < 6.0 ? 'respirar' : 'saludando',
        mezclaAnimacion: t >= 4.35 && t < 6.0 ? kSaludo : tramo(t, 6.0, 6.75),
        expresion: t >= 5.2 ? 'feliz' : 'orgulloso',
        expresionAnterior: 'orgulloso',
        mezclaExpresion: tramo(t, 5.2, 6.0),
        t,
        mirada: { x: 0.22, y: -0.06 },
      });

      mama.actualizar({
        animacion: 'respirar',
        expresion: kSonriePapas > 0.45 ? 'feliz' : 'neutral',
        expresionAnterior: 'neutral',
        mezclaExpresion: kSonriePapas,
        t: t + 0.6,
        mirada: { x: 0.04, y: -0.10 },
      });

      papa.actualizar({
        animacion: 'respirar',
        expresion: kSonriePapas > 0.5 ? 'orgulloso' : 'neutral',
        expresionAnterior: 'neutral',
        mezclaExpresion: kSonriePapas,
        t: t + 1.2,
        mirada: { x: -0.18, y: -0.08 },
      });

      // Rótulos finales limpios (franja superior, <= 5 palabras).
      if (t < 3.45) {
        ctxFrame.rotulo('NINGÚN CÓDIGO', { color: '#e6b64c', opacidad: tramo(t, 0.08, 0.34) });
      } else if (t < 5.75) {
        ctxFrame.rotulo('ENVÍASELO HOY', { color: '#10b981', opacidad: tramo(t, 3.45, 3.74) });
      } else {
        ctxFrame.rotulo('MÁNDALO HOY', {
          color: '#e6b64c',
          opacidad: tramo(t, 5.75, 6.05),
          escala: 1.0 + 0.04 * Math.sin(tramo(t, 6.20, 7.10) * Math.PI),
        });
      }

      ctxFrame.marcarBoca('tu', tu);
      ctxFrame.marcarBoca('mama', mama);
      ctxFrame.marcarBoca('papa', papa);
    },
  };
}
