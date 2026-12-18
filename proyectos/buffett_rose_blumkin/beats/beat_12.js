// beat_12 — «JUSTO ENFRENTE» · piloto Fase 0.5 (escenario D, atardecer).
// Plano general de la calle con grúa hacia abajo: Rose cruza en scooter
// hasta el local vacío y lo señala; el cartel rojo cae del aire y queda
// clavado frente a su fachada en la palabra «enfrente». Warren y dos
// empleados miran desde la tienda grande. Escena compartida (§6.7): las
// fachadas son las mismas del beat 01 porque el mundo se construye una vez.
import { fijarCamara3D } from '@libreria/camara3d.js';
import { ventanaOpacidad } from '@libreria/ritmo.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { activarBeatRose } from '../utileria/escenaCompartida.js';
import { estadoBeat, ALTURA_ACERA } from '../utileria/estadoMundo.js';

const ESTADO = estadoBeat('beat_12');
const PALABRA_BOMBA = ANCLAS.beat_12.palabras.find((p) => p.txt.toLowerCase().includes('enfrente'));
const T_BOMBA = PALABRA_BOMBA ? PALABRA_BOMBA.t0 : 4.1;
const T_CRUCE_INI = 0.7;
const T_CRUCE_FIN = Math.max(1.2, T_BOMBA - 0.25);

function suavizar(x) {
  const t = Math.max(0, Math.min(1, x));
  return t * t * (3 - 2 * t);
}
function interpolar(a, b, t) {
  return a + (b - a) * t;
}

export const beat12 = {
  id: 'beat_12',
  duracion: ANCLAS.beat_12.duracion,
  actualizar(ctx, tLocal, progreso) {
    const r = activarBeatRose(ctx, 'beat_12', {
      atmosfera: 'calido',
      visibles: ['mundo_calle_d', 'cartel_rojo', 'rose', 'warren', 'scooter', 'empleado_1', 'empleado_2'],
      alActivar: (refs) => {
        refs.warren.grupo.position.set(...ESTADO.warren.posicion);
        refs.warren.grupo.rotation.y = ESTADO.warren.rotY;
        refs.empleado_1.grupo.position.set(...ESTADO.empleados[0].posicion);
        refs.empleado_1.grupo.rotation.y = ESTADO.empleados[0].rotY;
        refs.empleado_2.grupo.position.set(...ESTADO.empleados[1].posicion);
        refs.empleado_2.grupo.rotation.y = ESTADO.empleados[1].rotY;
        refs.cartel_rojo.position.set(...ESTADO.cartel.posicionAire);
        refs.cartel_rojo.rotation.set(...ESTADO.cartel.rotacionAire);
        refs.cartel_rojo.userData.material.emissiveIntensity = 0.15;
      },
    });
    const fx = crearFXPantalla(null, { ctx });

    // Cámara: grúa de arriba abajo durante el primer tramo y empuje final.
    const grua = suavizar(tLocal / 2.2);
    fijarCamara3D(ctx, {
      pos: [0, interpolar(ESTADO.camara.posicion[1], 1.7, grua), interpolar(ESTADO.camara.posicion[2], 10.2, grua)],
      objetivo: [0, interpolar(ESTADO.camara.objetivo[1], 1.2, grua), ESTADO.camara.objetivo[2]],
      zoom: interpolar(1.0, 1.06, suavizar((tLocal - 2.2) / 3)),
    });

    // Rose cruza la calle en scooter y se detiene frente al local vacío.
    const cruce = suavizar((tLocal - T_CRUCE_INI) / (T_CRUCE_FIN - T_CRUCE_INI));
    const xScooter = interpolar(ESTADO.roseScooter.posicionInicio[0], ESTADO.roseScooter.posicionFin[0], cruce);
    r.scooter.grupo.position.set(xScooter, ALTURA_ACERA, ESTADO.roseScooter.posicionInicio[2]);
    r.scooter.grupo.rotation.y = ESTADO.roseScooter.rotY;
    const bamboleo = cruce > 0 && cruce < 1 ? Math.sin(tLocal * 9) * 0.012 : 0;
    r.rose.grupo.position.set(xScooter - 0.26, ALTURA_ACERA + 0.32 + bamboleo, ESTADO.roseScooter.posicionInicio[2]);
    r.rose.grupo.rotation.y = ESTADO.roseScooter.rotY;
    r.rose.posar(cruce >= 1 ? 'hablar' : 'sentarse', progreso);

    // Warren y empleados miran desde la tienda grande; sorpresa en la bomba.
    r.warren.posar(tLocal >= T_BOMBA ? 'sorpresa' : 'neutral', progreso);
    for (const [i, emp] of [r.empleado_1, r.empleado_2].entries()) {
      emp.posar('neutral', progreso);
      emp.grupo.position.set(
        ESTADO.empleados[i].posicion[0] + Math.sin(tLocal * 1.7 + i * 1.3) * 0.02,
        ESTADO.empleados[i].posicion[1],
        ESTADO.empleados[i].posicion[2]
      );
    }

    // El cartel cae del aire y queda clavado frente a la fachada de Rose.
    const tCaida = T_BOMBA - 0.15;
    const pCaida = Math.max(0, Math.min(1, (tLocal - tCaida) / 0.55));
    r._gestor.mostrar('cartel_rojo', tLocal >= tCaida);
    const caida = pCaida * pCaida;
    r.cartel_rojo.position.set(
      interpolar(ESTADO.cartel.posicionAire[0], ESTADO.cartel.posicionClavado[0], caida),
      interpolar(ESTADO.cartel.posicionAire[1], ESTADO.cartel.posicionClavado[1], caida),
      interpolar(ESTADO.cartel.posicionAire[2], ESTADO.cartel.posicionClavado[2], caida)
    );
    r.cartel_rojo.rotation.set(
      interpolar(ESTADO.cartel.rotacionAire[0], ESTADO.cartel.rotacionClavado[0], caida),
      interpolar(ESTADO.cartel.rotacionAire[1], ESTADO.cartel.rotacionClavado[1], caida),
      interpolar(ESTADO.cartel.rotacionAire[2], ESTADO.cartel.rotacionClavado[2], caida)
    );
    r.cartel_rojo.userData.material.emissiveIntensity = 0.15 + 1.3 * caida;

    // Fase B: FX de pantalla en la bomba («enfrente»).
    const progBomba = Math.max(0, Math.min(1, (tLocal - (T_BOMBA - 0.1)) / 0.18));
    if (progBomba > 0) fx.flash(progBomba);

    ctx.hud.mostrarTitularPop('JUSTO ENFRENTE', 'negro', tLocal, 0.12);
    void ventanaOpacidad;
  },
};
