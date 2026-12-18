// beat_05 — «LA GUERRA DE PRECIOS» · tanda 1 (escenario C, día).
// Los rivales cierran la puerta con candado empujándola, Rose sigue vendiendo
// barato y el juez, tras golpear el mazo en el juzgado en miniatura, le
// compra la alfombra: el sello verde cae sobre el recibo en «juez».
import { fijarCamara3D } from '@libreria/camara3d.js';
import { ventanaOpacidad } from '@libreria/ritmo.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { activarBeatRose } from '../utileria/escenaCompartida.js';
import { caja, crearRolloAlfombra } from '../utileria/props.js';
import { estadoBeat } from '../utileria/estadoMundo.js';

const ESTADO = estadoBeat('beat_05');
const PALABRA_BOMBA = ANCLAS.beat_05.palabras.find((p) => p.txt.toLowerCase().includes('juez'));
const T_BOMBA = PALABRA_BOMBA ? PALABRA_BOMBA.t0 : 7.4;
let puertaCandado = null;
let selloVerde = null;

function suavizar(x) {
  const t = Math.max(0, Math.min(1, x));
  return t * t * (3 - 2 * t);
}
function interpolar(a, b, t) {
  return a + (b - a) * t;
}

export const beat05 = {
  id: 'beat_05',
  duracion: ANCLAS.beat_05.duracion,
  actualizar(ctx, tLocal, progreso) {
    const r = activarBeatRose(ctx, 'beat_05', {
      atmosfera: 'estudio_claro',
      visibles: ['mundo_tienda_c', 'rose', 'juez', 'rival_1', 'rival_2'],
      alActivar: (refs, gs) => {
        refs.rose.grupo.position.set(...ESTADO.rose.posicion);
        refs.rose.grupo.rotation.y = ESTADO.rose.rotY;
        refs.juez.grupo.position.set(...ESTADO.juez.posicion);
        refs.juez.grupo.rotation.y = ESTADO.juez.rotY;
        refs.rival_1.grupo.position.set(...ESTADO.rival_1.posicion);
        refs.rival_1.grupo.rotation.y = ESTADO.rival_1.rotY;
        refs.rival_2.grupo.position.set(...ESTADO.rival_2.posicion);
        refs.rival_2.grupo.rotation.y = ESTADO.rival_2.rotY;
        // Plataforma y atril del juzgado en miniatura.
        gs.agregarTemporal(caja('juzgado_plataforma', 2.6, 0.35, 1.6, 0x6b4a2f, {
          posicion: [ESTADO.juez.posicion[0], 0.17, ESTADO.juez.posicion[2]],
        }));
        gs.agregarTemporal(caja('juzgado_atril', 1.3, 1.05, 0.5, 0x7a5636, {
          posicion: [...ESTADO.atril.posicion.slice(0, 1), 0.52, ESTADO.atril.posicion[2]],
        }));
        gs.agregarTemporal(caja('juzgado_recibo', 0.55, 0.03, 0.4, 0xf7f2e4, {
          posicion: [ESTADO.atril.posicion[0], 1.06, ESTADO.atril.posicion[2] + 0.05],
        }));
        // Puerta que los rivales cierran de golpe al principio del beat.
        puertaCandado = caja('puerta_candado', 0.95, 2.1, 0.08, 0x5d6a72, {
          posicion: [2.05, 1.05, -1.7],
        });
        gs.agregarTemporal(puertaCandado);
        // Sello verde de la compra, sobre el recibo al final del beat.
        selloVerde = caja('sello_verde_compra', 0.34, 0.16, 0.34, 0x2e8b57, {
          posicion: [ESTADO.atril.posicion[0], 1.7, ESTADO.atril.posicion[2] + 0.05],
        });
        gs.agregarTemporal(selloVerde);
        // Rollo que el juez compra, apoyado junto al atril.
        const rolloCompra = crearRolloAlfombra(0x2e6b4a);
        rolloCompra.position.set(ESTADO.atril.posicion[0] + 0.95, 0.35, ESTADO.atril.posicion[2] + 0.3);
        gs.agregarTemporal(rolloCompra);
      },
    });
    const fx = crearFXPantalla(null, { ctx });

    const avance = suavizar(progreso);
    fijarCamara3D(ctx, {
      pos: [interpolar(0.6, 0.2, avance), interpolar(1.6, 1.5, avance), interpolar(6.2, 5.6, avance)],
      objetivo: [...ESTADO.camara.objetivo],
      zoom: interpolar(1.08, 1.16, avance),
    });

    // La puerta se cierra en el primer segundo y ya no se abre.
    if (puertaCandado) {
      puertaCandado.rotation.y = interpolar(-1.1, 0, suavizar(tLocal / 1.1));
    }

    // Rose sigue vendiendo; el juez golpea el mazo dos veces cerca de la bomba.
    r.rose.posar(progreso > 0.55 ? 'hablar' : 'neutral', progreso);
    const golpe = (tLocal > T_BOMBA - 0.5 && tLocal < T_BOMBA + 0.7) ? Math.sin((tLocal - (T_BOMBA - 0.5)) * 14) * 0.07 : 0;
    r.juez.grupo.rotation.x = golpe;
    r.juez.posar('neutral', progreso);
    r.rival_1.posar('neutral', progreso);
    r.rival_2.posar('neutral', progreso);
    r.rival_1.grupo.position.y = Math.max(0, Math.sin(tLocal * 2.6)) * 0.02;

    // El sello verde cae sobre el recibo justo en «juez» (antes no existe).
    if (selloVerde) {
      selloVerde.visible = tLocal >= T_BOMBA - 0.4;
      const caida = suavizar((tLocal - (T_BOMBA - 0.35)) / 0.35);
      selloVerde.position.y = interpolar(1.7, 1.16, caida);
      selloVerde.rotation.y = interpolar(0.7, 0.12, caida);
    }

    const progBomba = Math.max(0, Math.min(1, (tLocal - (T_BOMBA - 0.1)) / 0.18));
    if (progBomba > 0) fx.flash(progBomba);

    ctx.hud.mostrarTitularPop('LA GUERRA DE PRECIOS', 'negro', tLocal, 0.12);
    void ventanaOpacidad;
  },
};
