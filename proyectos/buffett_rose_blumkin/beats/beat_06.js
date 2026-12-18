// beat_06 — «70 HORAS» · tanda 1 (B→C, día). Corte de escala: el sótano
// «sale volando» (cambio de conjunto a mitad de beat) y la tienda grande
// aparece alrededor de Rose, que recorre los pasillos en scooter vigilando
// cada etiqueta mientras un reloj grande marca las horas.
import * as THREE from 'three';
import { fijarCamara3D } from '@libreria/camara3d.js';
import { ventanaOpacidad } from '@libreria/ritmo.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { activarBeatRose } from '../utileria/escenaCompartida.js';
import { caja, cilindro } from '../utileria/props.js';
import { estadoBeat } from '../utileria/estadoMundo.js';

const ESTADO = estadoBeat('beat_06');
const PALABRA_BOMBA = ANCLAS.beat_06.palabras.find((p) => p.txt.toLowerCase().includes('scooter'));
const T_BOMBA = PALABRA_BOMBA ? PALABRA_BOMBA.t0 : 7.0;
const T_CORTE = 2.4;
let conjuntoActual = null;
let relojGrupo = null;
let manoHora = null;
let manoMinuto = null;

function suavizar(x) {
  const t = Math.max(0, Math.min(1, x));
  return t * t * (3 - 2 * t);
}
function interpolar(a, b, t) {
  return a + (b - a) * t;
}

export const beat06 = {
  id: 'beat_06',
  duracion: ANCLAS.beat_06.duracion,
  actualizar(ctx, tLocal, progreso) {
    const r = activarBeatRose(ctx, 'beat_06', {
      atmosfera: 'calido',
      visibles: ['mundo_sotano_b', 'rose'],
      alActivar: (refs, gs) => {
        conjuntoActual = 'B';
        refs.rose.grupo.position.set(...ESTADO.roseScooterInicio.posicion);
        refs.rose.grupo.rotation.y = 0.6;
        // Reloj grande de la tienda (solo existe en la fase C).
        relojGrupo = new THREE.Group();
        relojGrupo.name = 'reloj_tienda';
        relojGrupo.position.set(...ESTADO.reloj.posicion);
        const cara = cilindro('reloj_cara', 0.55, 0.08, 0xf7f2e4, { rotacion: [Math.PI / 2, 0, 0] });
        relojGrupo.add(cara);
        manoHora = new THREE.Group();
        manoHora.add(caja('reloj_hora', 0.06, 0.3, 0.03, 0x241a12, { posicion: [0, 0.13, 0.06] }));
        manoMinuto = new THREE.Group();
        manoMinuto.add(caja('reloj_minuto', 0.045, 0.42, 0.03, 0xa63a2e, { posicion: [0, 0.18, 0.07] }));
        relojGrupo.add(manoHora, manoMinuto);
        relojGrupo.visible = false;
        gs.agregarTemporal(relojGrupo);
      },
    });
    const fx = crearFXPantalla(null, { ctx });

    // Corte de escala B→C a mitad de beat: cambia el conjunto visible.
    const conjunto = tLocal < T_CORTE ? 'B' : 'C';
    if (conjunto !== conjuntoActual) {
      conjuntoActual = conjunto;
      if (conjunto === 'C') {
        r._gestor.mostrarSolo(['mundo_tienda_c', 'rose', 'scooter']);
        if (relojGrupo) relojGrupo.visible = true;
      }
    }

    // Rose: de pie en el sótano; tras el corte cruza la tienda en scooter.
    const cruce = suavizar((tLocal - T_CORTE) / 3.8);
    const xScooter = interpolar(ESTADO.roseScooterInicio.posicion[0], ESTADO.roseScooterFin.posicion[0], cruce);
    if (cruce > 0) {
      r.scooter.grupo.position.set(xScooter, 0, ESTADO.roseScooterFin.posicion[2]);
      r.scooter.grupo.rotation.y = Math.PI / 2;
      r.rose.grupo.position.set(xScooter - 0.26, 0.32 + Math.sin(tLocal * 9) * 0.012 * (cruce < 1 ? 1 : 0), ESTADO.roseScooterFin.posicion[2]);
      r.rose.grupo.rotation.y = Math.PI / 2;
      r.rose.posar('sentarse', progreso);
    } else {
      r.rose.grupo.position.set(...ESTADO.roseScooterInicio.posicion);
      r.rose.grupo.rotation.y = 0.6;
      r.rose.posar('neutral', progreso);
    }

    // El reloj marca las horas sin parar (manecillas deterministas).
    if (manoHora && conjuntoActual === 'C') {
      manoHora.rotation.z = -tLocal * 1.1;
      manoMinuto.rotation.z = -tLocal * 4.2;
    }

    // Cámara: travelling en B y seguimiento lateral en C.
    const mezcla = suavizar((tLocal - (T_CORTE - 0.4)) / 0.8);
    const posX = interpolar(ESTADO.camaraB.posicion[0], interpolar(ESTADO.camaraC.posicion[0], xScooter * 0.55, cruce), mezcla);
    const posY = interpolar(ESTADO.camaraB.posicion[1], ESTADO.camaraC.posicion[1], mezcla);
    const posZ = interpolar(ESTADO.camaraB.posicion[2], ESTADO.camaraC.posicion[2], mezcla);
    const objX = interpolar(ESTADO.camaraB.objetivo[0], xScooter * 0.8, mezcla);
    const objY = interpolar(ESTADO.camaraB.objetivo[1], ESTADO.camaraC.objetivo[1], mezcla);
    fijarCamara3D(ctx, {
      pos: [posX, posY, posZ],
      objetivo: [objX, objY, ESTADO.camaraC.objetivo[2]],
      zoom: interpolar(1.08, 1.16, suavizar(progreso)),
    });

    const progBomba = Math.max(0, Math.min(1, (tLocal - (T_BOMBA - 0.1)) / 0.18));
    if (progBomba > 0) fx.flash(progBomba);

    ctx.hud.mostrarTitularPop('70 HORAS', 'negro', tLocal, 0.12);
    void ventanaOpacidad;
  },
};
