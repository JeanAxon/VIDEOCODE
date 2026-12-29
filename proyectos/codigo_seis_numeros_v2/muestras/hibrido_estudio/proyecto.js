// Muestra 3: Híbrido Estudio 3D + Mecanismo PBR en el mismo fotograma (prueba de combinación).
import * as THREE from 'three';
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import {
  componerEscena3D,
  crearPersonajeEstudio3D,
  crearEscenarioSalaHogar3D,
  aplicarLookCine3D,
} from '@libreria/estudio3d/index.js';
import {
  crearEntornoEstudioPMREM,
  crearMesaEscritorioPBR,
  crearTelefonoProcedural,
  crearLlaveSeisDigitos,
  crearCandadoMecanico,
  crearPuenteDatos3D,
  oscurecerSalaNocturna,
} from '../mecanismo_llave/piezas_estafa.js';
import manifiesto from './proyecto.json';
import anclas from './anclas.json';

const contenedor = document.getElementById('app');
const base = crearEscenaBase({ contenedor, colorFondo: 0x0b1426, tipoCamara: 'perspectiva', fov: 45, grosorContorno: 0 });
base.renderizador.toneMapping = THREE.ACESFilmicToneMapping;
base.renderizador.toneMappingExposure = 1.06;
base.renderizador.shadowMap.type = THREE.PCFSoftShadowMap;
// Entorno PMREM compartido para que los metales PBR reflejen la sala nocturna
base.escena.environment = crearEntornoEstudioPMREM(base.renderizador, { oscuro: true });

const { id, duracion } = manifiesto.beats[0];
const palabras = anclas[id]?.palabras || [];
const tPal = (txt, defecto) => {
  const hit = palabras.find((p) => p.txt.toLowerCase().includes(txt));
  return hit ? hit.t0 : defecto;
};
const tCodigo = tPal('código', 0.69);
const tCierra = tPal('cierra', 3.19);
const tOtro = tPal('otro', 4.81);

const suave = (v) => {
  const x = Math.max(0, Math.min(1, v));
  return x * x * (3 - 2 * x);
};
const tramo = (t, a, b) => suave((t - a) / Math.max(0.001, b - a));
const mez = (a, b, k) => a + (b - a) * k;

const gancho = componerEscena3D({
  id,
  duracion,
  atmosfera: 'noche',
  construir(ctx, { grupo }) {
    aplicarLookCine3D(ctx, 'noir_electrico', { conSombras: true, conPostOptico: false });

    const sala = crearEscenarioSalaHogar3D({ semilla: 3 });
    oscurecerSalaNocturna(sala.grupo, 0.36);
    grupo.add(sala.grupo);

    // Escritorio PBR con faldón frontal (sin patas flacas sueltas)
    const mesa = crearMesaEscritorioPBR({ ancho: 2.35, fondo: 0.92, altura: 0.78 });
    mesa.grupo.position.set(0, 0, -0.34);
    grupo.add(mesa.grupo);

    // Protagonista de Estudio 3D centrado atrás (rostro libre arriba de la mesa y entre los dos teléfonos)
    const persona = crearPersonajeEstudio3D({
      modo: '3d_completo',
      vestuario: 'camisa',
      ropa: '#2b6f7c',
      pantalon: '#1b2432',
      colorPelo: '#2a1d17',
      piel: '#e6b18f',
      gorro: 'copete',
      altura: 1.88,
      semilla: 24,
    });
    persona.grupo.position.set(0, 0, -1.24);
    grupo.add(persona.grupo);

    // Luces unificadas sobre personaje y maqueta PBR
    const luzEscritorio = new THREE.PointLight(0xffdfb0, 2.2, 6, 1.4);
    luzEscritorio.position.set(-0.4, 2.0, 1.2);
    grupo.add(luzEscritorio);

    const luzCian = new THREE.PointLight(0x38bdf8, 1.85, 5.5, 1.4);
    luzCian.position.set(1.25, 1.5, 0.45);
    grupo.add(luzCian);

    // Dos teléfonos PBR apoyados sobre mesa.superficieY, ambos completos dentro de 9:16
    const ALTO_TEL = 0.64;
    const Y_TEL = mesa.superficieY + ALTO_TEL * 0.5445;

    const telPropio = crearTelefonoProcedural({
      colorMarco: '#b8c4d4',
      colorFunda: '#1a5f66',
      alto: ALTO_TEL,
      pantalla: 'sms_codigo',
      brillo: 1.05,
      conBase: true,
    });
    telPropio.grupo.position.set(-0.52, Y_TEL, -0.18);
    telPropio.grupo.rotation.y = 0.24;
    grupo.add(telPropio.grupo);

    const telExtrano = crearTelefonoProcedural({
      colorMarco: '#424f60',
      colorFunda: '#101620',
      alto: ALTO_TEL,
      pantalla: 'apagada',
      brillo: 1.0,
      conBase: true,
    });
    telExtrano.grupo.position.set(0.52, Y_TEL, -0.18);
    telExtrano.grupo.rotation.y = -0.24;
    grupo.add(telExtrano.grupo);

    // Puente de datos arqueado a altura del pecho/escritorio (despeja el rostro)
    const puente = crearPuenteDatos3D({
      desde: [-0.36, 1.02, -0.08],
      hasta: [0.36, 1.02, -0.08],
      altoArco: 0.08,
    });
    grupo.add(puente.grupo);

    // Llave de 6 números PBR frente al escritorio (tambores derechos, sin tapar la cara ni pantallas)
    const llave = crearLlaveSeisDigitos({ digitos: ['4', '8', '2', '9', '1', '7'], escala: 0.44 });
    grupo.add(llave.grupo);

    // Candados compactos en la corona superior de cada teléfono
    const candadoPropio = crearCandadoMecanico({ colorCuerpo: '#c92a35', colorLed: '#ff4d4f', escala: 0.30 });
    candadoPropio.grupo.position.set(-0.52, 1.56, -0.10);
    candadoPropio.grupo.rotation.y = 0.24;
    grupo.add(candadoPropio.grupo);

    const candadoExtrano = crearCandadoMecanico({ colorCuerpo: '#2a3647', colorLed: '#38bdf8', escala: 0.30 });
    candadoExtrano.grupo.position.set(0.52, 1.56, -0.10);
    candadoExtrano.grupo.rotation.y = -0.24;
    grupo.add(candadoExtrano.grupo);

    return { sala, persona, telPropio, telExtrano, puente, llave, candadoPropio, candadoExtrano };
  },
  planosCamara: [
    {
      t0: 0,
      t1: tCierra,
      tipo: 'deslizar',
      desdePos: [-0.10, 1.54, 3.68],
      hastaPos: [0.0, 1.52, 3.50],
      desdeObj: [0, 1.24, -0.58],
      hastaObj: [0, 1.24, -0.58],
      fovDesde: 45,
      fovHasta: 45,
    },
    {
      t0: tCierra,
      t1: duracion,
      tipo: 'deslizar',
      desdePos: [0.0, 1.52, 3.50],
      hastaPos: [0.10, 1.48, 3.42],
      desdeObj: [0, 1.24, -0.58],
      hastaObj: [0.02, 1.22, -0.54],
      fovDesde: 45,
      fovHasta: 45,
    },
  ],
  actualizar(ctx, t, p, { elementos }) {
    const { sala, persona, telPropio, telExtrano, puente, llave, candadoPropio, candadoExtrano } = elementos;
    sala.actualizar(t);

    const kAlinea = tramo(t, 0.1, tCodigo + 1.05);
    const kViaje = tramo(t, tCierra - 0.35, tOtro + 0.45);
    const kBloqueo = tramo(t, tCierra - 0.15, tCierra + 0.15);
    const kAbre = tramo(t, tOtro + 0.5, tOtro + 1.15);

    // Actuación del personaje atrás
    let expr = 'feliz';
    let exprAnt = 'neutral';
    let mezExpr = 1;
    let anim = 'hablar';
    let animAnt = 'respirar';
    let mezAnim = 1;
    if (t >= tCierra - 0.1 && t < tOtro + 0.55) {
      exprAnt = 'feliz';
      expr = 'panico';
      mezExpr = tramo(t, tCierra - 0.1, tCierra + 0.35);
      animAnt = 'hablar';
      anim = 'asustarse';
      mezAnim = mezExpr;
    } else if (t >= tOtro + 0.55) {
      exprAnt = 'panico';
      expr = 'sorpresa';
      mezExpr = tramo(t, tOtro + 0.55, tOtro + 1.0);
      animAnt = 'asustarse';
      anim = 'asustarse';
    }
    persona.actualizar({
      animacion: anim,
      animacionAnterior: animAnt,
      mezclaAnimacion: mezAnim,
      expresion: expr,
      expresionAnterior: exprAnt,
      mezclaExpresion: mezExpr,
      t,
      progreso: p,
      camara: ctx.camara,
    });

    // Llave ubicada al frente del escritorio (y = 0.90) sin tapar cara ni pantallas
    llave.actualizar(kAlinea, 0.52);
    if (t < tCierra - 0.35) {
      llave.grupo.position.set(0, 0.91 + Math.sin(t * 2.2) * 0.015, 0.16);
      llave.grupo.rotation.set(0.08, Math.sin(t * 1.1) * 0.08, 0);
      llave.grupo.scale.setScalar(0.42);
    } else if (t < tOtro + 0.45) {
      llave.grupo.position.set(mez(-0.18, 0.18, kViaje), mez(0.92, 1.05, Math.sin(kViaje * Math.PI) * 0.8 + kViaje * 0.2), mez(0.16, 0.10, kViaje));
      llave.grupo.rotation.set(0.05, mez(0, -0.22, kViaje), -0.1 * Math.sin(kViaje * Math.PI));
      llave.grupo.scale.setScalar(0.39);
    } else {
      const inserta = tramo(t, tOtro + 0.45, tOtro + 0.9);
      llave.grupo.position.set(mez(0.18, 0.08, inserta), mez(0.94, 0.96, inserta), mez(0.10, 0.06, inserta));
      llave.grupo.rotation.set(0, -0.24, inserta * 0.16);
      llave.grupo.scale.setScalar(0.36);
    }

    puente.actualizar(t, tramo(t, tCodigo + 0.6, tCierra) * (1 - 0.35 * kAbre));

    // Candados y pantallas sincronizados
    const bloqueado = t >= tCierra;
    candadoPropio.grupo.position.set(-0.52, mez(1.72, 1.54, kBloqueo), -0.12);
    candadoPropio.setApertura(1 - kBloqueo);
    telPropio.mostrar(bloqueado ? 'bloqueado' : 'sms_codigo', bloqueado ? 0.96 : 1.04);
    telPropio.alumbrar(bloqueado ? 1.0 : 1.05);

    const abierto = t >= tOtro + 0.55;
    candadoExtrano.setApertura(kAbre);
    candadoExtrano.setColor(abierto ? '#16a34a' : '#2a3647', abierto ? '#4ade80' : '#38bdf8');
    candadoExtrano.grupo.position.set(0.52, 1.54 + kAbre * 0.05, -0.12);
    telExtrano.mostrar(abierto ? 'extrano_nombre' : 'apagada', abierto ? 1.1 : 0.1);
    telExtrano.alumbrar(abierto ? 1.15 : 0.0);
  },
});

crearTimeline(base, crearHUD({ contenedor }), sincronizarBeatsConProyecto([gancho], manifiesto), { fpsPorDefecto: 30 });
