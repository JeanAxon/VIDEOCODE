// beat_01 — «UNA ABUELA RIVAL» · piloto Fase 0.5 (escenario D, atardecer).
// Frame 0 = portada: plano general bajo de la calle, Rose en primer plano
// derecho frente a su tienda recién estrenada (cartel aún apagado) y Warren
// diminuto al fondo con expresión de sorpresa. En la palabra «rival» el
// cartel rojo se enciende, Warren retrocede un paso y cae el FX de pantalla.
// Escena compartida (§6.7): el mundo se construye una vez en
// utileria/escenaCompartida.js y este beat solo activa sus visibles.
import { fijarCamara3D } from '@libreria/camara3d.js';
import { ventanaOpacidad } from '@libreria/ritmo.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { activarBeatRose } from '../utileria/escenaCompartida.js';
import { estadoBeat } from '../utileria/estadoMundo.js';

const ESTADO = estadoBeat('beat_01');
const PALABRA_BOMBA = ANCLAS.beat_01.palabras.find((p) => p.txt.toLowerCase().includes('rival'));
const T_BOMBA = PALABRA_BOMBA ? PALABRA_BOMBA.t0 : 1.8;

function suavizar(x) {
  const t = Math.max(0, Math.min(1, x));
  return t * t * (3 - 2 * t);
}
function interpolar(a, b, t) {
  return a + (b - a) * t;
}

export const beat01 = {
  id: 'beat_01',
  duracion: ANCLAS.beat_01.duracion,
  actualizar(ctx, tLocal, progreso) {
    const r = activarBeatRose(ctx, 'beat_01', {
      atmosfera: 'calido',
      visibles: ['mundo_calle_d', 'cartel_rojo', 'rose', 'warren', 'scooter'],
      alActivar: (refs) => {
        refs.rose.grupo.position.set(...ESTADO.rose.posicion);
        refs.rose.grupo.rotation.y = ESTADO.rose.rotY;
        refs.warren.grupo.position.set(...ESTADO.warren.posicion);
        refs.warren.grupo.rotation.y = ESTADO.warren.rotY;
        refs.scooter.grupo.position.set(...ESTADO.scooter.posicion);
        refs.scooter.grupo.rotation.y = ESTADO.scooter.rotY;
        refs.cartel_rojo.position.set(...ESTADO.cartel.posicion);
        refs.cartel_rojo.rotation.set(...ESTADO.cartel.rotacion);
      },
    });
    const fx = crearFXPantalla(null, { ctx });

    // Cámara: empuje lento continuo sobre el plano general bajo (§6.4).
    const avance = suavizar(progreso);
    fijarCamara3D(ctx, {
      pos: [interpolar(ESTADO.camara.posicion[0], 0, avance), ESTADO.camara.posicion[1], ESTADO.camara.posicion[2]],
      objetivo: [0, interpolar(ESTADO.camara.objetivo[1], 1.45, avance), ESTADO.camara.objetivo[2]],
      zoom: interpolar(1.0, 1.09, avance),
    });

    // Animación determinista por tiempo desde las bases de estadoMundo.
    const pulso = suavizar((tLocal - (T_BOMBA - 0.1)) / 0.25);
    r.rose.posar('neutral', progreso);
    r.rose.grupo.position.set(
      ESTADO.rose.posicion[0] + Math.sin(tLocal * 2.1) * 0.03,
      ESTADO.rose.posicion[1],
      ESTADO.rose.posicion[2]
    );
    r.rose.grupo.scale.setScalar(1 + 0.05 * Math.sin(Math.min(1, pulso) * Math.PI));

    r.warren.posar('sorpresa', progreso);
    const retroceso = suavizar((tLocal - T_BOMBA) / 0.45);
    r.warren.grupo.position.set(
      ESTADO.warren.posicion[0] - 0.35 * retroceso,
      ESTADO.warren.posicion[1],
      ESTADO.warren.posicion[2] - 0.2 * retroceso
    );

    // El cartel se enciende en la palabra «rival» y se queda encendido.
    r._gestor.mostrar('cartel_rojo', true);
    r.cartel_rojo.position.set(...ESTADO.cartel.posicion);
    r.cartel_rojo.userData.material.emissiveIntensity = 0.15 + 1.5 * suavizar((tLocal - T_BOMBA) / 0.2);

    // Fase B: FX de pantalla en la bomba.
    const progBomba = Math.max(0, Math.min(1, (tLocal - (T_BOMBA - 0.1)) / 0.18));
    if (progBomba > 0) fx.flash(progBomba);

    ctx.hud.mostrarTitularPop('UNA ABUELA RIVAL', 'negro', tLocal, 0.12);
    void ventanaOpacidad;
  },
};
