// beat_04 — «VENDE BARATO» · tanda 1 (escenario B, luz de bombilla).
// Entrada por la escalera hasta el plano medio del mostrador: Rose cuelga
// su cartel hecho a mano, el esposo asoma desde la trampilla y lo señala, y
// las monedas de los quinientos dólares quedan sobre la mesa.
import { fijarCamara3D } from '@libreria/camara3d.js';
import { ventanaOpacidad } from '@libreria/ritmo.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { activarBeatRose } from '../utileria/escenaCompartida.js';
import { caja, cilindro } from '../utileria/props.js';
import { estadoBeat } from '../utileria/estadoMundo.js';

const ESTADO = estadoBeat('beat_04');
const PALABRA_BOMBA = ANCLAS.beat_04.palabras.find((p) => p.txt.toLowerCase().includes('verdad'));
const T_BOMBA = PALABRA_BOMBA ? PALABRA_BOMBA.t0 : 7.2;
let cartelMano = null;

function suavizar(x) {
  const t = Math.max(0, Math.min(1, x));
  return t * t * (3 - 2 * t);
}
function interpolar(a, b, t) {
  return a + (b - a) * t;
}

export const beat04 = {
  id: 'beat_04',
  duracion: ANCLAS.beat_04.duracion,
  actualizar(ctx, tLocal, progreso) {
    const r = activarBeatRose(ctx, 'beat_04', {
      atmosfera: 'calido',
      visibles: ['mundo_sotano_b', 'rose', 'empleado_2'],
      alActivar: (refs, gs) => {
        refs.rose.grupo.position.set(...ESTADO.rose.posicion);
        refs.rose.grupo.rotation.y = ESTADO.rose.rotY;
        refs.empleado_2.grupo.position.set(...ESTADO.esposo.posicion);
        refs.empleado_2.grupo.rotation.y = ESTADO.esposo.rotY;
        // Trampilla tras el mostrador desde la que asoma el esposo.
        gs.agregarTemporal(caja('sotano_trampilla', 1.1, 0.55, 0.9, 0x6b4a2f, {
          posicion: [ESTADO.esposo.posicion[0], 0.27, ESTADO.esposo.posicion[2]],
        }));
        // Cartel hecho a mano: empieza en la mano de Rose y acaba en la pared.
        cartelMano = caja('cartel_hecho_a_mano', 0.85, 0.55, 0.04, 0xf1e9da, {
          posicion: [...ESTADO.cartelMano.posicionInicio],
        });
        gs.agregarTemporal(cartelMano);
        // Monedas de los quinientos sobre la tapa del mostrador.
        for (const [x, z] of [[-0.2, 0.55], [0.25, 0.7], [0.65, 0.5]]) {
          gs.agregarTemporal(cilindro('moneda_500', 0.09, 0.03, 0xd9a21b, { posicion: [x, 1.12, z] }));
        }
      },
    });
    const fx = crearFXPantalla(null, { ctx });

    // Entrada desde la escalera hasta el mostrador (un solo travelling).
    const avance = suavizar(progreso);
    fijarCamara3D(ctx, {
      pos: [
        interpolar(ESTADO.camara.posicion[0], 0.1, avance),
        interpolar(ESTADO.camara.posicion[1], 1.55, avance),
        interpolar(ESTADO.camara.posicion[2], 4.7, avance),
      ],
      objetivo: [...ESTADO.camara.objetivo],
      zoom: interpolar(1.05, 1.14, avance),
    });

    // Rose cuelga el cartel al principio y luego escucha.
    const cuelga = suavizar((tLocal - 1.0) / 1.2);
    if (cartelMano) {
      cartelMano.position.set(
        interpolar(ESTADO.cartelMano.posicionInicio[0], ESTADO.cartelMano.posicionFin[0], cuelga),
        interpolar(ESTADO.cartelMano.posicionInicio[1], ESTADO.cartelMano.posicionFin[1], cuelga),
        interpolar(ESTADO.cartelMano.posicionInicio[2], ESTADO.cartelMano.posicionFin[2], cuelga)
      );
    }
    r.rose.posar(cuelga > 0 && cuelga < 1 ? 'hablar' : 'neutral', progreso);

    // El esposo asoma sobre la trampilla y señala el cartel al colocarlo.
    r.empleado_2.posar(cuelga >= 1 ? 'hablar' : 'neutral', progreso);
    r.empleado_2.grupo.position.y = ESTADO.esposo.posicion[1] + Math.sin(tLocal * 2.4) * 0.02;

    const progBomba = Math.max(0, Math.min(1, (tLocal - (T_BOMBA - 0.1)) / 0.18));
    if (progBomba > 0) fx.flash(progBomba);

    ctx.hud.mostrarTitularPop('VENDE BARATO', 'negro', tLocal, 0.12);
    void ventanaOpacidad;
  },
};
