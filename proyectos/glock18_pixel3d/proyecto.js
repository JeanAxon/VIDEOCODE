// Réplica v2 de «¿Cómo funciona una Glock 18?» en @libreria/pixel3d (270x480 -> 1080x1920 4x).
// Dirección de cámara 3/4 cinematográfica continua (Catmull-Rom C1), cero cortes bruscos indeseados
// y loop infinito exacto (28.80 s · 30 fps · 864 frames).
import {
  montarProyectoPixel3D,
  crearHabitacionRetro3D,
  dibujarFondoAtardecerVaporwave,
  dibujarBarraSuperior,
  dibujarCajaRPG,
  dibujarCallout3D,
  evaluarCamaraCine,
} from '@libreria/pixel3d/index.js';
import { crearModeloGlock18 } from './modeloGlock18.js';

const DURACION = 28.8;
const FPS = 30;

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * clamp(t, 0, 1);
const smooth = (t) => {
  const x = clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
};
const progreso = (t, t0, t1) => clamp((t - t0) / Math.max(0.0001, t1 - t0), 0, 1);

// Pose 3/4 heroica compartida por t=0.0 y t=28.8 (arma COMPLETA + fogonazo + cargador con aire por los 4 lados)
const CAM_HERO_INICIO = { pos: [-5.2, 2.2, 19.2], mira: [0.35, -0.45, 0], fov: 36, roll: 0 };

// Dos tomas cinematográficas continuas (C1 Catmull-Rom):
// - Toma 1 (0.00..3.80): Habitación 3D retro, plano 3/4 entero → push-in suave al casquillo en cámara lenta
// - Toma 2 (3.80..28.80): Un solo plano secuencia continuo por los 5 pasos, órbita al selector, ráfaga total y regreso exacto a t=0
const TOMAS_CAMARA = [
  [
    { t: 0.0, ...CAM_HERO_INICIO },
    { t: 1.6, pos: [-4.4, 2.0, 17.6], mira: [0.3, -0.3, 0], fov: 35 },
    { t: 2.7, pos: [-2.6, 1.75, 11.8], mira: [0.35, 0.55, 0], fov: 34 },
    { t: 3.79, pos: [-1.4, 1.55, 8.6], mira: [0.35, 0.8, 0], fov: 33 },
  ],
  [
    // 03.80 s: Entra Cutaway Sunset — arma entera en 3/4 diagonal con horizonte dorado y sol arriba
    { t: 3.8, pos: [-4.8, 2.0, 19.0], mira: [0.3, -0.25, 0], fov: 36 },
    // Paso 1: zoom diagonal 3/4 hacia gatillo + percutor + fulminante
    { t: 5.2, pos: [-3.4, 1.5, 10.6], mira: [-0.25, 0.35, 0], fov: 34 },
    { t: 7.4, pos: [-2.8, 1.35, 9.4], mira: [0.05, 0.4, 0], fov: 34 },
    // Paso 2: tracking 3/4 siguiendo la bala y pólvora a lo largo del cañón
    { t: 8.8, pos: [-1.6, 1.25, 8.8], mira: [0.75, 0.45, 0], fov: 34 },
    { t: 11.3, pos: [1.2, 1.15, 8.8], mira: [2.45, 0.55, 0], fov: 34 },
    // Paso 3: retrocede a plano medio 3/4 (corredera) y vuelve al expulsor + vaina volando
    { t: 12.4, pos: [-4.2, 1.85, 16.4], mira: [0.2, 0.1, 0], fov: 35 },
    { t: 14.2, pos: [-2.6, 1.5, 9.8], mira: [-0.2, 0.65, 0], fov: 34 },
    // Paso 4: muelle recuperador + columna de balas subiendo en el cargador
    { t: 16.2, pos: [-2.4, 1.2, 11.0], mira: [0.05, -0.05, 0], fov: 34 },
    { t: 18.4, pos: [-2.6, 1.1, 9.8], mira: [0.0, 0.2, 0], fov: 34 },
    // Paso 5: órbita continua hacia el costado trasero izquierdo para ver el selector rojo (sin corte!)
    { t: 19.8, pos: [-4.8, 1.45, 7.6], mira: [-1.65, 0.45, 0.35], fov: 33 },
    { t: 21.0, pos: [-4.5, 1.4, 7.8], mira: [-1.6, 0.45, 0.35], fov: 33 },
    // Abre suavemente a plano 3/4 completo para aceleración X2 y ráfaga de 33 balas (fogonazo visible)
    { t: 22.0, pos: [-4.8, 2.0, 19.2], mira: [0.35, -0.35, 0], fov: 36 },
    { t: 25.0, pos: [-4.9, 2.05, 19.2], mira: [0.35, -0.38, 0], fov: 36 },
    // Cierre de carcasa y retorno continuo a la pose EXACTA de t=0.0 (loop infinito)
    { t: 26.8, pos: [-5.1, 2.15, 19.2], mira: [0.35, -0.42, 0], fov: 36 },
    { t: 28.8, ...CAM_HERO_INICIO },
  ],
];

function totalChars(lineas) {
  return lineas.reduce((acc, segs) => acc + segs.reduce((s, x) => s + x.texto.length, 0), 0);
}

function charsTypewriter(t, tInicio, lineas, vel = 30) {
  const tot = totalChars(lineas);
  const vis = Math.floor(Math.max(0, t - tInicio) * vel);
  return { vis: Math.min(tot, vis), activo: vis < tot && t >= tInicio };
}

montarProyectoPixel3D({
  duracion: DURACION,
  fps: FPS,
  fov: 35,

  construir(motor) {
    const habitacion = crearHabitacionRetro3D();
    motor.escena.add(habitacion);

    const glock = crearModeloGlock18();
    // Inclinación diagonal heroica (+11° hacia arriba-derecha) para dinamismo 3D constante
    glock.raiz.rotation.z = 0.16;
    glock.raiz.position.set(0, -0.5, 0);
    motor.escena.add(glock.raiz);

    window.AUDITAR_FISICA = () => glock.auditarFisica();

    return { habitacion, glock };
  },

  actualizar(motor, estado, t) {
    const { habitacion, glock } = estado;

    // 1) Modo visual
    const esCutawaySunset = t >= 3.8 && t < 25.4;
    const mostrarSelectorExterior = t >= 19.35 && t < 21.35;
    const cutawayActivo = esCutawaySunset && !mostrarSelectorExterior;
    habitacion.visible = !esCutawaySunset;

    // Micro flash blanco de 2 frames en el corte limpio de entrada a Rayos X (3.80 s)
    const flashBlanco = t >= 3.79 && t < 3.88 ? 1 - progreso(t, 3.79, 3.88) : 0;

    // 2) Cinemática mecánica determinista
    let mec = {
      cutaway: cutawayActivo,
      gatillo: 0,
      percutor: 0,
      ignicion: 0,
      progresoBala: 0,
      retroceso: 0,
      expulsionVaina: 0,
      alimentacion: 0,
      fogonazo: 0,
      selectorAuto: true,
      balasConsumidas: 0,
      casquilloReal: null,
      casquilloReal2: null,
    };

    let vibX = 0;
    let vibY = 0;
    let rotRetroceso = 0;
    let shakeCamX = 0;
    let shakeCamY = 0;

    if (t < 1.8) {
      const fase = (t * 20) % 1;
      mec.gatillo = 1;
      mec.retroceso = Math.sin(fase * Math.PI);
      mec.fogonazo = fase < 0.35 ? 1 - fase / 0.35 : 0;
      vibX = -mec.retroceso * 0.14;
      vibY = mec.retroceso * 0.07;
      rotRetroceso = mec.retroceso * 0.055;
      shakeCamX = Math.sin(t * 95) * 0.04;
      shakeCamY = Math.cos(t * 110) * 0.04;
      const u1 = (t * 6.5) % 1;
      const u2 = (t * 6.5 + 0.5) % 1;
      mec.casquilloReal = { x: 0.35 - u1 * 1.15, y: 1.62 + u1 * 2.1 - u1 * u1 * 1.1, z: 0.55 + u1 * 0.75, rx: u1 * 7, rz: u1 * 9 };
      mec.casquilloReal2 = { x: 0.25 - u2 * 1.25, y: 1.62 + u2 * 1.9 - u2 * u2 * 1.0, z: 0.55 + u2 * 0.6, rx: u2 * 6, rz: -u2 * 8 };
    } else if (t < 3.8) {
      const p = progreso(t, 1.8, 3.8);
      const easeFreno = 1 - Math.pow(1 - p, 3);
      mec.gatillo = 1;
      mec.retroceso = lerp(0.55, 0.12, easeFreno);
      mec.fogonazo = p < 0.15 ? 1 - p / 0.15 : 0;
      const u1 = 0.22 + easeFreno * 0.26;
      const u2 = 0.05 + easeFreno * 0.18;
      mec.casquilloReal = { x: 0.35 - u1 * 0.65, y: 1.68 + u1 * 1.35, z: 0.62 + u1 * 0.25, rx: u1 * 4.5, rz: 0.6 + u1 * 3.2 };
      mec.casquilloReal2 = { x: 0.28 - u2 * 0.45, y: 1.62 + u2 * 0.72, z: 0.62, rx: u2 * 3, rz: -0.4 + u2 * 2.1 };
    } else if (t < 7.8) {
      mec.gatillo = smooth(progreso(t, 4.4, 5.8));
      mec.percutor = smooth(progreso(t, 5.9, 7.3));
    } else if (t < 11.5) {
      const p = progreso(t, 7.8, 11.5);
      mec.gatillo = 1;
      mec.percutor = 1;
      mec.ignicion = smooth(progreso(t, 7.8, 8.6));
      mec.progresoBala = Math.pow(p, 1.15) * 1.18;
      mec.fogonazo = p > 0.78 ? smooth(progreso(p, 0.78, 0.92)) * (1 - progreso(p, 0.92, 1.0)) : 0;
    } else if (t < 15.4) {
      // Paso 3: corredera retrocede completa (11.6..13.1) dejando ventana abierta, luego expulsor saca vaina (13.1..15.3)
      const pCorr = smooth(progreso(t, 11.6, 13.1));
      const pVaina = smooth(progreso(t, 13.1, 15.3));
      mec.gatillo = 1;
      mec.percutor = 1 - pCorr;
      mec.progresoBala = 2.0;
      mec.retroceso = pCorr;
      mec.expulsionVaina = pVaina;
    } else if (t < 19.35) {
      // Paso 4 físico en 2 tramos:
      // 15.4..16.6: corredera atrás (1.0), siguiente bala sube verticalmente por el pozo abierto (alim 0 -> 0.42)
      // 16.6..18.8: corredera regresa adelante (1 -> 0) empujando la bala horizontalmente a la recámara (alim 0.42 -> 1.0)
      mec.gatillo = 1;
      mec.progresoBala = 2.0;
      mec.expulsionVaina = 1.0;
      if (t < 16.6) {
        mec.retroceso = 1.0;
        mec.alimentacion = smooth(progreso(t, 15.5, 16.6)) * 0.42;
      } else if (t < 18.85) {
        const pAvance = smooth(progreso(t, 16.6, 18.85));
        mec.retroceso = 1.0 - pAvance;
        mec.alimentacion = 0.42 + pAvance * 0.58;
      } else {
        mec.retroceso = 0;
        mec.progresoBala = 0;
        mec.expulsionVaina = 0;
        mec.alimentacion = 0;
      }
    } else if (t < 21.35) {
      mec.selectorAuto = t >= 20.15;
      mec.gatillo = 0.6;
    } else if (t < 25.4) {
      const pAcel = progreso(t, 21.35, 23.0);
      const ciclos = t < 23.0 ? Math.pow(pAcel, 2.3) * 5.0 : 5.0 + (t - 23.0) * 16.0;
      const f = ciclos % 1;
      mec.gatillo = 1;
      mec.balasConsumidas = Math.min(31, ciclos);
      // Corredera retrocede en f ∈ [0, 0.58] para mantener ventana abierta mientras la vaina despega en f ∈ [0.20, 0.95]
      mec.retroceso = f < 0.58 ? Math.sin((f / 0.58) * Math.PI) : 0;
      mec.progresoBala = f < 0.30 ? f / 0.30 : 2.0;
      mec.ignicion = f < 0.18 ? 1 : 0;
      mec.fogonazo = f < 0.24 ? 1 - f / 0.24 : 0;
      mec.expulsionVaina = f > 0.20 ? (f - 0.20) / 0.80 : 0;
      if (t >= 23.0) {
        vibX = -mec.retroceso * 0.16;
        vibY = mec.retroceso * 0.08;
        rotRetroceso = mec.retroceso * 0.05;
        shakeCamX = Math.sin(t * 105) * 0.05;
        shakeCamY = Math.cos(t * 92) * 0.05;
      }
    } else {
      const pCierre = smooth(progreso(t, 25.4, 27.6));
      const faseFinal = (t * 20) % 1;
      const amp = t > 28.1 ? progreso(t, 28.1, 28.8) : (1 - pCierre) * 0.35;
      mec.retroceso = Math.sin(faseFinal * Math.PI) * amp;
      vibX = -mec.retroceso * 0.08;
    }

    // 3) Evaluar cámara cinematográfica C1 continua + shake amortiguado
    evaluarCamaraCine(t, TOMAS_CAMARA, motor.camara, {
      shakeX: shakeCamX,
      shakeY: shakeCamY,
      respiracion: t < 3.8 || t > 25.4 ? 0.03 : 0.05,
    });

    glock.raiz.position.set(vibX, -0.5 + vibY, 0);
    glock.raiz.rotation.set(0, 0, 0.16 + rotRetroceso);
    glock.aplicarEstado(mec);

    return {
      flashBlanco,
      dibujarFondo(ctx, w, h) {
        if (esCutawaySunset) {
          dibujarFondoAtardecerVaporwave(ctx, t, w, h);
        }
      },

      dibujarHUD(ctx) {
        // --- A) BARRA SUPERIOR ---
        let hudTop = {
          etiquetaModo: '▶ VELOCIDAD REAL',
          progresoLed: 1.0,
          multiplicador: '',
          multiplicadorGrande: '',
          cadenciaValor: '1210/MIN',
        };

        if (t < 1.8) {
          const cad = 1193 + Math.round(Math.sin(t * 24) * 17);
          hudTop.cadenciaValor = `${cad}/MIN`;
        } else if (t < 3.8) {
          const p = progreso(t, 1.8, 3.8);
          const cad = Math.round(lerp(1193, 5, Math.pow(p, 0.6)));
          hudTop.etiquetaModo = 'FRENANDO...';
          hudTop.progresoLed = lerp(0.9, 0.12, p);
          hudTop.multiplicador = p < 0.5 ? 'X8 MÁS LENTO' : 'X256 MÁS LENTO';
          hudTop.cadenciaValor = `${cad}/MIN`;
        } else if (t < 19.35) {
          hudTop.etiquetaModo = 'CÁMARA LENTA 1/300';
          hudTop.progresoLed = 0.09;
          hudTop.cadenciaValor = '4/MIN';
        } else if (t < 23.0) {
          const p = progreso(t, 19.35, 23.0);
          if (p < 0.35) {
            hudTop.etiquetaModo = 'CÁMARA LENTA 1/75';
            hudTop.progresoLed = 0.22;
            hudTop.cadenciaValor = '16/MIN';
          } else if (p < 0.7) {
            hudTop.etiquetaModo = 'CÁMARA LENTA 1/19';
            hudTop.progresoLed = 0.48;
            hudTop.cadenciaValor = '64/MIN';
          } else {
            hudTop.etiquetaModo = 'CÁMARA LENTA 1/5';
            hudTop.progresoLed = 0.75;
            hudTop.cadenciaValor = '256/MIN';
          }
          hudTop.multiplicadorGrande = Math.floor(t * 8) % 2 === 0 ? 'X2' : '';
        } else {
          const cad = t < 25.4 ? 1197 + Math.round(Math.sin(t * 20) * 11) : 1200;
          hudTop.etiquetaModo = '▶ VELOCIDAD REAL';
          hudTop.progresoLed = 1.0;
          hudTop.cadenciaValor = `${cad}/MIN`;
        }
        dibujarBarraSuperior(ctx, hudTop);

        // --- B) CAJAS RPG PROPORCIONADAS (2x2 en 270x480) ---
        if (t < 1.8) {
          dibujarCajaRPG(ctx, {
            y: 66,
            ancho: 222,
            alto: 54,
            lineas: [
              [{ texto: '¿CÓMO FUNCIONA' }],
              [{ texto: 'UNA ' }, { texto: 'GLOCK 18', color: '#FF4242' }, { texto: '?' }],
            ],
            pildora: { texto: '20 BALAS POR SEGUNDO', colorFondo: '#FFE640', colorTexto: '#000000' },
          });
          if (t >= 0.85) {
            const l2 = [
              [{ texto: 'DEMASIADO ' }, { texto: 'RÁPIDO', color: '#FFE640' }],
              [{ texto: 'PARA VERLO' }],
            ];
            const tw = charsTypewriter(t, 0.85, l2, 34);
            dibujarCajaRPG(ctx, {
              y: 148,
              ancho: 224,
              alto: 48,
              bordeInterno: null,
              lineas: l2,
              charsVisibles: tw.vis,
              cursorActivo: tw.activo,
            });
          }
        } else if (t < 3.8) {
          dibujarCajaRPG(ctx, {
            y: 148,
            ancho: 224,
            alto: 48,
            bordeInterno: null,
            lineas: [
              [{ texto: 'DEMASIADO ' }, { texto: 'RÁPIDO', color: '#FFE640' }],
              [{ texto: 'PARA VERLO' }],
            ],
          });
        } else if (t < 7.8) {
          const lin = [
            [{ texto: 'EL GATILLO SUELTA' }],
            [{ texto: 'EL ' }, { texto: 'PERCUTOR', color: '#FFE640' }],
          ];
          const tw = charsTypewriter(t, 3.85, lin, 26);
          dibujarCajaRPG(ctx, { y: 66, ancho: 234, alto: 54, pasoNumero: 1, lineas: lin, charsVisibles: tw.vis, cursorActivo: tw.activo });
        } else if (t < 9.7) {
          const lin = [
            [{ texto: 'EL GAS EMPUJA' }],
            [{ texto: 'LA ' }, { texto: 'BALA', color: '#FFE640' }],
          ];
          const tw = charsTypewriter(t, 7.85, lin, 28);
          dibujarCajaRPG(ctx, { y: 66, ancho: 224, alto: 54, pasoNumero: 2, lineas: lin, charsVisibles: tw.vis, cursorActivo: tw.activo });
        } else if (t < 11.5) {
          const lin = [
            [{ texto: 'SALE A MÁS DE' }],
            [{ texto: '1.200 KM/H', color: '#FFE640' }],
          ];
          const tw = charsTypewriter(t, 9.75, lin, 30);
          dibujarCajaRPG(ctx, { y: 66, ancho: 224, alto: 54, pasoNumero: 2, lineas: lin, charsVisibles: tw.vis, cursorActivo: tw.activo });
        } else if (t < 13.5) {
          const lin = [
            [{ texto: 'EL GOLPE TIRA LA' }],
            [{ texto: 'CORREDERA', color: '#FFE640' }, { texto: ' ATRÁS' }],
          ];
          const tw = charsTypewriter(t, 11.55, lin, 30);
          dibujarCajaRPG(ctx, { y: 66, ancho: 234, alto: 54, pasoNumero: 3, lineas: lin, charsVisibles: tw.vis, cursorActivo: tw.activo });
        } else if (t < 15.4) {
          const lin = [
            [{ texto: 'EL EXPULSOR SACA' }],
            [{ texto: 'LA ' }, { texto: 'VAINA', color: '#FFE640' }, { texto: ' VACÍA' }],
          ];
          const tw = charsTypewriter(t, 13.55, lin, 30);
          dibujarCajaRPG(ctx, { y: 66, ancho: 234, alto: 54, pasoNumero: 3, lineas: lin, charsVisibles: tw.vis, cursorActivo: tw.activo });
        } else if (t < 17.3) {
          const lin = [
            [{ texto: 'EL ' }, { texto: 'MUELLE', color: '#FFE640' }, { texto: ' LA' }],
            [{ texto: 'DEVUELVE' }],
          ];
          const tw = charsTypewriter(t, 15.45, lin, 30);
          dibujarCajaRPG(ctx, { y: 66, ancho: 224, alto: 54, pasoNumero: 4, lineas: lin, charsVisibles: tw.vis, cursorActivo: tw.activo });
        } else if (t < 19.35) {
          const lin = [
            [{ texto: 'Y METE LA' }],
            [{ texto: 'SIGUIENTE ' }, { texto: 'BALA', color: '#FFE640' }],
          ];
          const tw = charsTypewriter(t, 17.35, lin, 30);
          dibujarCajaRPG(ctx, { y: 66, ancho: 224, alto: 54, pasoNumero: 4, lineas: lin, charsVisibles: tw.vis, cursorActivo: tw.activo });
        } else if (t < 23.0) {
          const lin = [
            [{ texto: 'SELECTOR ABAJO:', color: '#FFE640' }],
            [{ texto: 'SE REPITE SOLO' }],
            [{ texto: 'MIENTRAS APRIETES' }],
          ];
          const tw = charsTypewriter(t, 19.4, lin, 34);
          dibujarCajaRPG(ctx, { y: 64, ancho: 238, alto: 66, pasoNumero: 5, lineas: lin, charsVisibles: tw.vis, cursorActivo: tw.activo });
        } else if (t < 25.3) {
          const lin = [
            [{ texto: '33 BALAS', color: '#FFE640' }, { texto: ' EN MENOS' }],
            [{ texto: 'DE 2 SEGUNDOS' }],
          ];
          const tw = charsTypewriter(t, 23.05, lin, 36);
          dibujarCajaRPG(ctx, { y: 66, ancho: 234, alto: 54, lineas: lin, charsVisibles: tw.vis, cursorActivo: tw.activo });
        } else if (t < 27.3) {
          const lin = [
            [{ texto: 'SOLO PARA ' }, { texto: 'POLICÍA', color: '#FFE640' }],
            [{ texto: 'Y ' }, { texto: 'EJÉRCITO', color: '#FFE640' }],
          ];
          const tw = charsTypewriter(t, 25.35, lin, 32);
          dibujarCajaRPG(ctx, { y: 66, ancho: 228, alto: 54, lineas: lin, charsVisibles: tw.vis, cursorActivo: tw.activo });
        } else if (t < 27.95) {
          dibujarCajaRPG(ctx, { y: 66, ancho: 222, alto: 54, lineas: [] });
        } else {
          dibujarCajaRPG(ctx, {
            y: 66,
            ancho: 222,
            alto: 54,
            lineas: [
              [{ texto: '¿CÓMO FUNCIONA' }],
              [{ texto: 'UNA ' }, { texto: 'GLOCK 18', color: '#FF4242' }, { texto: '?' }],
            ],
            pildora: { texto: '20 BALAS POR SEGUNDO', colorFondo: '#FFE640', colorTexto: '#000000' },
          });
        }

        // --- C) CALLOUTS 3D PROYECTADOS ---
        const anclas = glock.obtenerAnclas();
        const cam = motor.camara;

        if (t >= 4.7 && t < 7.7) {
          dibujarCallout3D(ctx, { texto: 'GATILLO', pos3D: anclas.gatillo, camara: cam, offsetX: 28, offsetY: 44, progresoTexto: progreso(t, 4.7, 5.2) });
          if (t >= 5.6) {
            dibujarCallout3D(ctx, { texto: 'PERCUTOR', pos3D: anclas.percutor, camara: cam, offsetX: -56, offsetY: -44, progresoTexto: progreso(t, 5.6, 6.1) });
          }
          if (t >= 6.4) {
            dibujarCallout3D(ctx, { texto: 'FULMINANTE', pos3D: anclas.fulminante, camara: cam, offsetX: -14, offsetY: 36, progresoTexto: progreso(t, 6.4, 6.9) });
          }
        } else if (t >= 8.0 && t < 11.4) {
          if (t < 9.5) {
            dibujarCallout3D(ctx, { texto: 'PÓLVORA', pos3D: anclas.polvora, camara: cam, offsetX: -46, offsetY: 42, progresoTexto: progreso(t, 8.0, 8.4) });
          }
          if (t >= 8.6) {
            dibujarCallout3D(ctx, { texto: 'BALA', pos3D: anclas.bala, camara: cam, offsetX: 12, offsetY: -42, progresoTexto: progreso(t, 8.6, 9.0) });
          }
          if (t >= 9.6) {
            dibujarCallout3D(ctx, { texto: 'CAÑÓN', pos3D: anclas.canon, camara: cam, offsetX: -56, offsetY: 42, progresoTexto: progreso(t, 9.6, 10.0) });
          }
        } else if (t >= 11.8 && t < 15.2) {
          if (t < 13.4) {
            dibujarCallout3D(ctx, { texto: 'CORREDERA', pos3D: anclas.corredera, camara: cam, offsetX: -32, offsetY: -42, progresoTexto: progreso(t, 11.8, 12.2) });
          } else {
            dibujarCallout3D(ctx, { texto: 'EXPULSOR', pos3D: anclas.expulsor, camara: cam, offsetX: -62, offsetY: 44, progresoTexto: progreso(t, 13.5, 13.9) });
            dibujarCallout3D(ctx, { texto: 'VAINA', pos3D: anclas.vaina, camara: cam, offsetX: 30, offsetY: -28, progresoTexto: progreso(t, 13.6, 14.0) });
          }
        } else if (t >= 15.7 && t < 19.1) {
          if (t < 17.3) {
            dibujarCallout3D(ctx, { texto: 'MUELLE', pos3D: anclas.muelle, camara: cam, offsetX: 20, offsetY: 32, progresoTexto: progreso(t, 15.7, 16.1) });
            dibujarCallout3D(ctx, { texto: 'CARGADOR', pos3D: anclas.cargador, camara: cam, offsetX: 22, offsetY: 18, progresoTexto: progreso(t, 16.0, 16.5) });
          } else {
            dibujarCallout3D(ctx, { texto: 'SIGUIENTE BALA', pos3D: anclas.siguienteBala, camara: cam, offsetX: -24, offsetY: 42, progresoTexto: progreso(t, 17.4, 17.9) });
          }
        } else if (t >= 19.6 && t < 21.25) {
          dibujarCallout3D(ctx, { texto: 'ARRIBA = 1', pos3D: anclas.selectorArriba, camara: cam, offsetX: -8, offsetY: -36, progresoTexto: progreso(t, 19.6, 20.0) });
          dibujarCallout3D(ctx, { texto: 'ABAJO = AUTO', pos3D: anclas.selectorAbajo, camara: cam, offsetX: -14, offsetY: 36, progresoTexto: progreso(t, 20.0, 20.4) });
        }
      },
    };
  },
});
