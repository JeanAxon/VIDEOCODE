// Beat 03 · «La suegra tenía razón en algo…» · ella: victoria · la mesa: asombro.
import { armarBeat } from '../utileria/montaje.js';
import { cena, montarEn, TODOS } from '../utileria/mundo.js';
import { posarFamilia, apoyo, EMOCION, MESA } from '../utileria/familia.js';
import { GESTO, SUEGRA_QUIETA } from '../utileria/gestos.js';
import { agarrarCanto } from '../utileria/agarres.js';
import { DIBUJO } from '../utileria/cuenta.js';
import { actua, parpadea, golpe, sube, gesto, mez, pulso, camaraEntre, manoEntre, parado } from '../utileria/movimiento.js';

/* centro de su cabeza en la imagen aprobada: la cámara no sigue los cabeceos */
const CARA_ELLA = [-1.209, 1.858, 0.668];
/* 1 · triunfo solo con la cara: sin brazos cruzados (decisión del dueño) */
function triunfo(e, camara, t) {
  e.solo('suegra', 'cuarto', 'sillas', 'tenedor'); const T = EMOCION.triunfo;
  const s = parpadea(t, actua(t, { giro: 0.9, inclina: 0.06, cabeza: [-0.04, 0.02, 0.0], cara: { ...T.cara, cejaI: 0.30, cejaD: -0.35, boca: 0.40, ladeo: 0.9, abre: 0.66 } }, [-0.08, 0.28, { cabeza: T.cabeza, cara: T.cara }], [0.66, 0.26, { cabeza: [0.02, 0.10, 0.05], cara: { ...T.cara, abre: 0.42, boca: 0.85 } }], [0.92, 0.34, { cabeza: [-0.20, 0.14, 0.10], cara: { ...T.cara, cejaI: 0.72, boca: 0.95, ancho: 0.088 } }]), 0.62);
  posarFamilia(e, t, { suegra: { ...s, manoD: null, manoI: null } }); e.reves.visible = true; const [x, y, z0] = CARA_ELLA; const z = 2.55 - 0.22 * sube(t, 0, 1.6); camara([x + Math.sin(0.95) * z, y + 0.05, z0 + Math.cos(0.95) * z], [x, y - 0.10, z0], 28);
}

/* 2 · se lo concede con la cabeza, toma la servilleta y se la enseña a todos */
const COGE = 1.62;
function enseña(e, camara, t) {
  e.solo(...TODOS, 'hoja'); e.despejar(); e.tenedor.visible = false;
  const alza = gesto(t, 1.92, 0.62, 0.6); const muestra = 0.16 * sube(t, 3.10, 0.34) - 0.30 * sube(t, 3.52, 0.44);
  e.ponerHoja({ x: 0, y: mez(MESA + 0.05, 1.47, alza), z: mez(-0.34, -0.42, alza), giro: -muestra, vuelco: mez(0.10, 1.22, alza) }); e.hoja.escribir([{ trazos: DIBUJO, alto: 0.10 }]); e.hoja.updateMatrixWorld(true);
  // mientras está casi plana los dedos entran por el costado; al levantarse pasan al agarre aprobado
  const agarra = (s) => { const n = e.hoja.normal(s * 0.45, -0.04); const plano = 1 - sube(alza, 0, 0.7); return agarrarCanto(e.novio, s, e.hoja.punto(s * 0.5, -0.04), { dedos: [n.x - s * 0.55 * plano, n.y * (1 - 0.75 * plano), n.z + 0.75 * plano], palma: [-s, 0.22 - 0.5 * plano, 0.05], codo: [s, -0.8, -0.2] }); };
  const mano = (s) => manoEntre(apoyo(s * 0.13, s), agarra(s), sube(t, COGE - 0.24, 0.40), [s * 0.05, 0.03, 0]);
  const C = GESTO.calma; const novio = parpadea(t, actua(t, { giro: 0, inclina: 0.04, cabeza: [0.02, -0.40, 0.02], cara: { ...C.cara, boca: 0.15, ceja: 0.15, mira: [-0.32, 0.02] } }, [1.36, 0.20, { cabeza: [0.24, -0.38, 0.05], cara: { ...C.cara, boca: 0.40, abre: 0.70, mira: [-0.28, -0.12] } }], [1.58, 0.24, { inclina: 0, cabeza: [0.04, -0.36, 0.05], cara: C.cara }], [1.84, 0.26, { cabeza: [0.20, -0.10, 0.03], cara: { ...C.cara, mira: [0, -0.35] } }], [2.34, 0.34, C], [3.46, 0.40, { cabeza: [0.06, 0.24, 0.02], cara: { ...C.cara, ceja: 0.4, mira: [0.22, 0.02] } }]), 1.40, 3.50);
  const hija = actua(t, { cabeza: [0.02, 0.10, 0], cara: { ceja: 0.2, abre: 0.95, boca: 0.0, ancho: 0.045, mira: [0.1, -0.2] } }, [2.30, 0.34, { cabeza: [0.08, 0.35, 0], cara: { ...GESTO.asombro.cara, abreBoca: 0.02 } }]);
  const hermano = actua(t, { giro: -0.22, inclina: 0.02, cabeza: [0.14, -0.40, -0.03], cara: { ceja: 0.2, boca: 0, ancho: 0.052, abre: 0.9, mira: [-0.2, -0.15] } }, [2.42, 0.34, { cabeza: [0.16, -0.46, -0.05], cara: { ceja: 0.8, boca: 0.25, ancho: 0.052, abre: 1.0, mira: [-0.25, -0.22] } }], [3.55, 0.36, { giro: -0.26, inclina: 0.09, cabeza: [0.18, -0.50, -0.09] }]);
  posarFamilia(e, t, { rubor: 0.15, novio: { ...novio, manoI: mano(1), manoD: mano(-1) }, hija, hermano, suegra: SUEGRA_QUIETA }); const z = sube(t, 1.7, 1.2); camara([-0.10, 1.98, 2.20 + 0.15 * z], [0.0, mez(1.76, 1.72, z), -0.6], 34);
}

/* 3 · el dibujo sale de la hoja: se levanta la pediatra, luego el niño y su regla; la barra baja hasta su cabeza */
const PIE = MESA + 0.006;
function pediatra(e, camara, t) {
  e.solo('hija', 'novio', 'cuarto', 'sillas', 'papel', 'hoja', 'medidor'); e.despejar(); e.cubiertos.visible = false; e.vasos.visible = false; e.platos.children[3].visible = false; e.muñecos('pediatra', 'nino'); e.ponerHoja({ x: -0.62, z: 0.10, giro: 0.06 }); e.platos.children[0].visible = false;
  const tA = 4.36; const tB = 5.02; const tC = 5.36;
  e.hoja.escribir([[0, 6, tA], [6, 12, tB], [12, 99, tC]].filter(([, , a]) => t < a + 0.08).map(([a, b]) => ({ trazos: DIBUJO.slice(a, b), alto: 0.10 })));
  e.M.pediatra.colocar(-0.78, PIE, 0.08, 0.16); e.M.nino.colocar(-0.50, PIE, 0.14, -0.10); parado(t, e.M.pediatra, tA, 0.52); parado(t, e.M.nino, tB, 0.46);
  const cm = e.M.nino; const altoNino = 118 * 0.003; const baja = sube(t, 5.76, 0.38); const toca = 0.010 * pulso(t, 6.10, 0.16); const regla = sube(t, tC, 0.36);
  e.medidor.colocar(-0.47, PIE - 0.62 * (1 - regla), 0.095, 0); e.medidor.rotation.order = 'YXZ'; e.medidor.rotation.x = 0.08 * golpe(t, tC + 0.30, 0.4, 3); e.medidor.visible = regla > 0.001; e.medidor.barra(mez(altoNino + 0.105, altoNino, baja) - toca); if (toca > 0) cm.plegar(0.16 * pulso(t, 6.10, 0.16));
  const C = GESTO.calma; const novio = parpadea(t, actua(t, { cabeza: [0.20, -0.30, 0], cara: { ...C.cara, mira: [-0.15, -0.35] } }, [5.0, 0.4, { cabeza: [0.24, -0.50, 0], cara: { ...C.cara, mira: [-0.2, -0.3] } }]), 5.5);
  const A = GESTO.asombro; const hija = parpadea(t, actua(t, { lado: 0, giro: 0.05, inclina: 0.03, cabeza: [0.14, 0.10, 0.0], cara: { ceja: 0.2, abre: 0.92, boca: 0.1, ancho: 0.045, mira: [0.05, -0.35] } }, [4.52, 0.30, { inclina: -0.02, cabeza: [0.02, -0.08, 0.02], cara: { ...A.cara, abreBoca: 0.035, mira: [-0.12, -0.25] } }], [5.12, 0.34, { cabeza: [0.08, 0.10, 0.03], cara: { ...A.cara, abreBoca: 0.030, mira: [0.16, -0.28] } }], [6.12, 0.42, { inclina: 0.12, ...A }]), 4.98);
  posarFamilia(e, t, { rubor: 0, novio, hija }); camara(...camaraEntre(t, 4.28, 2.2, [[-0.86, 1.50, 1.50], [-0.70, 1.36, 0.0], 46], [[-0.58, 1.56, 1.85], [-0.65, 1.41, 0.0], 46]));
}

export const beat03 = armarBeat({
  id: 'beat_03', ambiente: 0.34, construir: (ctx, { grupo }) => ({ grupo, ...cena(), suelto: grupo }),
  rotulos: [{ texto: 'LA CUENTA|EXISTE', de: 2.2, a: 3.7, y: 122, px: 78 }],
  planos: [
    { tipo: 'PP', en: 'La', cuadros: [['03a', 'triunfo', 0.2]], montar: montarEn(triunfo) },
    { tipo: 'PR', en: 'algo', cuadros: [['03b', 'la_cuenta_existe', 3.0]], montar: montarEn(enseña) },
    { tipo: 'PD', en: 'pediatras', cuadros: [['03c', 'pediatra_de_papel', 6.7]], montar: montarEn(pediatra) },
  ],
});
