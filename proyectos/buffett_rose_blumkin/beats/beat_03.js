// beat_03 — «SIN INGLÉS» · tanda 1 (escenario A, día frío).
// Mapa pintado en 3D: la línea de viaje (aldea → tren → barco → ciudad) se
// recorre con Rose diminuta y maleta; un globo con signos de interrogación
// marca el idioma y un billete de 66 dólares baja volando hasta su mano en
// la palabra «inglés». Cámara cenital que baja siguiendo el trayecto.
import * as THREE from 'three';
import { fijarCamara3D } from '@libreria/camara3d.js';
import { ventanaOpacidad } from '@libreria/ritmo.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { activarBeatRose } from '../utileria/escenaCompartida.js';
import { caja, esfera } from '../utileria/props.js';
import { estadoBeat } from '../utileria/estadoMundo.js';

const ESTADO = estadoBeat('beat_03');
const PALABRA_BOMBA = ANCLAS.beat_03.palabras.find((p) => p.txt.toLowerCase().includes('inglés'));
const T_BOMBA = PALABRA_BOMBA ? PALABRA_BOMBA.t0 : 6.0;
let maleta = null;
let globo = null;
let billete = null;

function suavizar(x) {
  const t = Math.max(0, Math.min(1, x));
  return t * t * (3 - 2 * t);
}
function interpolar(a, b, t) {
  return a + (b - a) * t;
}

export const beat03 = {
  id: 'beat_03',
  duracion: ANCLAS.beat_03.duracion,
  actualizar(ctx, tLocal, progreso) {
    const r = activarBeatRose(ctx, 'beat_03', {
      atmosfera: 'exterior_sol',
      visibles: ['mundo_camino_a', 'rose'],
      alActivar: (refs, gs) => {
        refs.rose.grupo.position.set(...ESTADO.rose.posicionInicio);
        refs.rose.grupo.rotation.y = ESTADO.rose.rotY;
        // Maleta temporal en la mano (no cuelga de Rose: así no persiste a otros beats).
        maleta = new THREE.Group();
        maleta.name = 'maleta_rose';
        maleta.add(caja('maleta_cuerpo', 0.34, 0.42, 0.16, 0x7a5636));
        maleta.add(caja('maleta_asas', 0.2, 0.05, 0.05, 0x4a3826, { posicion: [0, 0.26, 0] }));
        gs.agregarTemporal(maleta);
        // Globo de diálogo con signos de interrogación (esferas, sin texto).
        globo = new THREE.Group();
        globo.name = 'globo_idioma';
        const burbuja = esfera('globo_burbuja', 0.3, 0xf7f2e4, { escala: [1.25, 0.95, 0.55] });
        globo.add(burbuja);
        const puntos = [[0, 0.12, 0.17], [0.06, 0.02, 0.18], [0, -0.09, 0.17], [0, -0.18, 0.17]];
        for (const [x, y, z] of puntos) {
          globo.add(esfera('globo_signo', 0.032, 0x241a12, { posicion: [x, y, z] }));
        }
        gs.agregarTemporal(globo);
        // Billete que baja volando hasta la mano de Rose.
        billete = caja('billete_66', 0.36, 0.02, 0.2, 0x7a9a5a);
        gs.agregarTemporal(billete);
      },
    });
    const fx = crearFXPantalla(null, { ctx });

    // Rose recorre la ruta de la izquierda (aldea/tren) a la derecha (barco).
    const avance = suavizar(tLocal / (ANCLAS.beat_03.duracion * 0.92));
    const xRose = interpolar(ESTADO.rose.posicionInicio[0], ESTADO.rose.posicionFin[0], avance);
    const zRose = interpolar(ESTADO.rose.posicionInicio[2], ESTADO.rose.posicionFin[2], avance);
    r.rose.grupo.position.set(xRose, 0, zRose);
    r.rose.grupo.rotation.y = ESTADO.rose.rotY;
    r.rose.posar('caminar', progreso);

    if (maleta) maleta.position.set(xRose + 0.38, 0.52 + Math.sin(tLocal * 7) * 0.02, zRose + 0.1);
    if (globo) globo.position.set(xRose + 0.1, 2.05 + Math.sin(tLocal * 2.2) * 0.04, zRose);

    // El billete cae en el último tramo hasta la mano de Rose.
    const caida = suavizar((tLocal - (T_BOMBA - 0.7)) / 0.7);
    if (billete) {
      billete.position.set(
        interpolar(ESTADO.billete.posicionInicio[0], ESTADO.billete.posicionFin[0], avance * 0.5 + caida * 0.5),
        interpolar(ESTADO.billete.posicionInicio[1], ESTADO.billete.posicionFin[1], caida * caida),
        interpolar(ESTADO.billete.posicionInicio[2], ESTADO.billete.posicionFin[2], caida)
      );
      billete.rotation.set(caida * 2.5, tLocal * (1 - caida) * 2, 0);
    }

    // Cámara cenital que baja y sigue el trayecto.
    const baja = suavizar(progreso);
    fijarCamara3D(ctx, {
      pos: [xRose * 0.35, interpolar(ESTADO.camara.posicion[1], 2.3, baja), interpolar(ESTADO.camara.posicion[2], 6.2, baja)],
      objetivo: [xRose * 0.55, interpolar(ESTADO.camara.objetivo[1], 1.0, baja), ESTADO.camara.objetivo[2]],
      zoom: interpolar(1.0, 1.08, baja),
    });

    const progBomba = Math.max(0, Math.min(1, (tLocal - (T_BOMBA - 0.1)) / 0.18));
    if (progBomba > 0) fx.flash(progBomba);

    ctx.hud.mostrarTitularPop('SIN INGLÉS', 'negro', tLocal, 0.12);
    void ventanaOpacidad;
  },
};
