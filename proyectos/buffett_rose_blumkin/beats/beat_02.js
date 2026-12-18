// beat_02 — «LA SEÑORA B» · tanda 1 (escenario C, día).
// Plano medio de Rose detrás del mostrador: el cliente la llama «señora B»
// y ella le entrega un rollo de alfombra sin mirarlo. El desenfoque óptico
// se probó aquí y quedó descartado (§6.5: su pase bloquea el screenshot).
import { fijarCamara3D } from '@libreria/camara3d.js';
import { ventanaOpacidad } from '@libreria/ritmo.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { activarBeatRose } from '../utileria/escenaCompartida.js';
import { crearRolloAlfombra, caja } from '../utileria/props.js';
import { estadoBeat } from '../utileria/estadoMundo.js';

const ESTADO = estadoBeat('beat_02');
const PALABRA_BOMBA = ANCLAS.beat_02.palabras.find((p) => p.txt.toLowerCase().includes('blumkin'));
const T_BOMBA = PALABRA_BOMBA ? PALABRA_BOMBA.t0 : 2.3;
let rolloEntrega = null;

function suavizar(x) {
  const t = Math.max(0, Math.min(1, x));
  return t * t * (3 - 2 * t);
}
function interpolar(a, b, t) {
  return a + (b - a) * t;
}

export const beat02 = {
  id: 'beat_02',
  duracion: ANCLAS.beat_02.duracion,
  actualizar(ctx, tLocal, progreso) {
    const r = activarBeatRose(ctx, 'beat_02', {
      atmosfera: 'estudio_claro',
      visibles: ['mundo_tienda_c', 'rose', 'empleado_1'],
      alActivar: (refs, gs) => {
        refs.rose.grupo.position.set(...ESTADO.rose.posicion);
        refs.rose.grupo.rotation.y = ESTADO.rose.rotY;
        refs.empleado_1.grupo.position.set(...ESTADO.cliente.posicion);
        refs.empleado_1.grupo.rotation.y = ESTADO.cliente.rotY;
        // Mostrador temporal de la tienda (se descarta al cambiar de beat).
        const mostrador = caja('tienda_mostrador_beat02', 2.6, 1.05, 0.85, 0x7a5636, {
          posicion: [...ESTADO.mostrador.posicion.slice(0, 2), ESTADO.mostrador.posicion[2]],
        });
        mostrador.position.y = 0.52;
        gs.agregarTemporal(mostrador);
        rolloEntrega = crearRolloAlfombra(0x2e6f7a);
        rolloEntrega.scale.setScalar(0.85);
        gs.agregarTemporal(rolloEntrega);
      },
    });
    const fx = crearFXPantalla(null, { ctx });

    // Sin desenfoque óptico: su pase de profundidad bloqueó el screenshot
    // (>30 s/frame en ver:beats). Descartado por §6.5; la profundidad la dan
    // atmósfera y composición, no el lente.

    const avance = suavizar(progreso);
    fijarCamara3D(ctx, {
      pos: [interpolar(0.7, 0.3, avance), interpolar(1.55, 1.5, avance), interpolar(4.8, 4.4, avance)],
      objetivo: [...ESTADO.camara.objetivo],
      zoom: interpolar(1.12, 1.18, avance),
    });

    // Rose entrega el rollo sin mirarlo; el cliente reacciona en la bomba.
    const entrega = suavizar((tLocal - 1.1) / 1.1);
    if (rolloEntrega) {
      rolloEntrega.position.set(
        interpolar(-0.55, 1.0, entrega),
        interpolar(1.15, 1.05, entrega) + Math.sin(tLocal * 3) * 0.015,
        interpolar(-1.1, 0.35, entrega)
      );
      rolloEntrega.rotation.x = interpolar(0.5, 1.25, entrega);
    }
    r.rose.posar(entrega > 0 && entrega < 1 ? 'hablar' : 'neutral', progreso);
    r.empleado_1.posar(tLocal >= T_BOMBA ? 'sorpresa' : 'neutral', progreso);

    const progBomba = Math.max(0, Math.min(1, (tLocal - (T_BOMBA - 0.1)) / 0.18));
    if (progBomba > 0) fx.flash(progBomba);

    ctx.hud.mostrarTitularPop('LA SEÑORA B', 'negro', tLocal, 0.12);
    void ventanaOpacidad;
  },
};
