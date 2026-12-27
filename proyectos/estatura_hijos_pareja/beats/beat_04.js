// Beat 04 · «Suma los centímetros…» · él: concentración · ella: curiosidad que disimula.
// @modo infografico
import { armarBeat } from '../utileria/montaje.js';
import { cena, montarEn, TODOS } from '../utileria/mundo.js';
import { posarFamilia, apoyo, MESA } from '../utileria/familia.js';
import { SUEGRA_QUIETA } from '../utileria/gestos.js';
import { agarrarCanto } from '../utileria/agarres.js';
import { camaraNovio, sujetaHoja, SUMA, MAS13, ENTRE2 } from '../utileria/planos_cuenta.js';
import { actua, parpadea, golpe, sube, mez, manoEntre, parado, redacta, manoQueEscribe } from '../utileria/movimiento.js';

/** Un muñeco de pie en la hoja, mirando a quien la lee. */
const parar = (e, k, x, y = 0.47, giro = 0) => { const p = e.hoja.punto(x, y); e.M[k].colocar(p.x, p.y, p.z, Math.PI + giro); };
const base = (e, ...mas) => { e.solo(...TODOS, 'hoja', ...mas); e.despejar(); e.tenedor.visible = false; };
/* el brazo entra por la derecha y no cruza la hoja: su cuerpo, fuera de cuadro, se corre a un lado */
const AL_LADO = { pos: [-0.62, 0.80, -0.96] }; const ESCRIBE = { dedos: [0.74, -0.42, 0.50], palma: [0.15, -0.90, -0.40], codo: [-0.8, -0.4, 0.3] }; const largo = (p) => 1.5 + 0.3 * Math.max(0, Math.min(1, (0.15 - p.x) / 0.5));
const con = (q, de, a) => ({ ...q, de, a });

/* 1 · escribe PAPÁ + MAMÁ y cada muñeco se para sobre su palabra */
function suma(e, camara, t) {
  base(e, 'pluma', 'papel'); e.ponerHoja(); e.muñecos('papa', 'mama'); parar(e, 'papa', -0.25, 0.49, -0.10); parar(e, 'mama', 0.25, 0.49, 0.10); parado(t, e.M.papa, 1.46, 0.50); parado(t, e.M.mama, 2.74, 0.46);
  const punta = redacta(e.hoja, t, [con(SUMA[0], 0.16, 1.40), con(SUMA[1], 1.62, 1.86), con(SUMA[2], 2.02, 3.06)]);
  posarFamilia(e, t, { suegra: SUEGRA_QUIETA, novio: { ...AL_LADO, inclina: 0.16, giro: 0.9, manoD: manoQueEscribe(e.novio, e, t, punta, { ...ESCRIBE, estira: largo(punta) }, { antes: [-0.36, 0.20, 0.05], llega: [-0.10, 0.26], luego: [0.475, 0.235, 0.012], sale: [3.08, 0.20] }), manoI: { ...sujetaHoja(e), estira: 2.3 } } });
  const z = sube(t, 1.9, 1.3); camaraNovio(e, camara, { fov: 47.5 - 1.5 * z });
}

/* 2 · se asoma por encima de los lentes; en cuanto se siente vista, disimula */
function seAsoma(e, camara, t) {
  base(e, 'papel'); e.reves.visible = e.luces.relleno.visible = true; e.ponerHoja(); e.muñecos('mama'); parar(e, 'mama', 0.25, 0.49, 0.10); e.hoja.escribir(SUMA); e.novio.grupo.visible = e.hija.grupo.visible = e.hermano.grupo.visible = false; e.vasos.visible = false; e.platos.children[3].position.x += 0.11;
  const mira = { ceja: 0.75, cejaD: 0.35, pena: 0, boca: 0.10, ladeo: 0.5, ancho: 0.044, abre: 0.92, mira: [0.10, -0.06] };
  const s = parpadea(t, actua(t, { ...SUEGRA_QUIETA, inclina: 0.06, giro: 2.05, cabeza: [-0.06, -0.10, 0.02], cara: { ...mira, ceja: 0.1, cejaD: 0, boca: -0.25, ladeo: 0, abre: 0.70, mira: [-0.30, 0.10] } }, [3.74, 0.40, { giro: 2.15, inclina: 0.26, cabeza: [0.04, 0.10, 0.10], cara: mira }], [4.36, 0.24, { inclina: 0.20, cabeza: [-0.06, 0.26, 0.05], cara: { ...mira, ceja: 0.95, cejaD: 0, boca: 0.05, ancho: 0.036, abre: 0.80, mira: [0.45, 0.28] } }]), 4.34);
  posarFamilia(e, t, { suegra: s }); const b = sube(t, 3.76, 0.34); e.suegra.lentes.position.set(0, -0.050 * b, 0.028 * b); e.suegra.lentes.rotation.x = 0.10 * b;
  const [x, y, z] = CARA_ELLA; const k = 0.05 * sube(t, 3.7, 1.0); camara([x + 2.05 - k, y - 0.30, z - 1.30 + k], [x + 0.06, y - 0.19, z], 32);
}
/* centro de su cabeza en la imagen aprobada: la cámara no la sigue, así se ve que es ella quien se asoma */
const CARA_ELLA = [-0.984, 1.816, 0.476];

/* 3 · + 13 en grande y el niño de papel */
function masTrece(e, camara, t) {
  base(e, 'pluma', 'papel'); e.ponerHoja(); e.muñecos('nino'); parar(e, 'nino', 0.25, 0.49, 0.10); parado(t, e.M.nino, 4.82, 0.42);
  const punta = redacta(e.hoja, t, [...SUMA, con(MAS13, 4.70, 5.12)]);
  posarFamilia(e, t, { suegra: SUEGRA_QUIETA, novio: { ...AL_LADO, inclina: 0.16, giro: 0.9, manoD: manoQueEscribe(e.novio, e, t, punta, { ...ESCRIBE, estira: largo(punta) }, { antes: [-0.40, 0.06, 0.03], llega: [4.60, 0.10], luego: [0.22, -0.17, 0.012], sale: [5.11, 0.20] }), manoI: { ...sujetaHoja(e), estira: 2.3 } } }); camaraNovio(e, camara, { fov: 45.4 - 1.4 * sube(t, 4.66, 0.8) });
}

/* 4 · la dobla por la mitad y, al abrirla un poco, queda ÷ 2 bajo el doblez */
function mitad(e, camara, t) {
  base(e); const cierra = 2.62 * sube(t, 5.56, 0.48); const angulo = cierra - 1.42 * sube(t, 6.10, 0.42) + 0.05 * golpe(t, 6.48, 0.35, 3);
  e.ponerHoja({ dobla: angulo }); e.hoja.escribir([...SUMA, MAS13, ...(t > 6.10 ? [ENTRE2] : [])]);
  const agarra = (s) => { const n = e.hoja.normal(-s * 0.45, 0.2).negate(); const plano = 1 - sube(angulo, 0.1, 0.8); return agarrarCanto(e.novio, s, e.hoja.punto(-s * 0.5, 0.17), { dedos: [n.x - s * 0.5 * plano, mez(n.y, -0.15, plano), n.z + 0.9 * plano], palma: [-s, 0.1 - 0.5 * plano, 0.1], codo: [s * 1, -0.6, -0.1], estira: 1.7, hondo: 0.075 }); };
  const mano = (s) => manoEntre({ ...apoyo(-0.10, s), en: [-0.10 + s * 0.42, MESA + 0.06, -0.10], estira: 1.5 }, agarra(s), sube(t, 5.40, 0.22), [s * 0.03, 0.02, 0]);
  posarFamilia(e, t, { suegra: SUEGRA_QUIETA, novio: { inclina: 0, giro: 0, manoI: mano(1), manoD: mano(-1) } }); camaraNovio(e, camara, { mira: [-0.10, MESA + 0.04, -0.06], fov: 51.5 - 1.5 * sube(t, 5.6, 1.0) });
}

export const beat04 = armarBeat({
  id: 'beat_04', ambiente: 0.34, construir: (ctx, { grupo }) => ({ grupo, ...cena(), suelto: grupo }),
  planos: [
    { tipo: 'CEN', en: 'Suma', cuadros: [['04a', 'papa_mas_mama', 3.3]], montar: montarEn(suma) },
    { tipo: 'PR', en: 'Para', cuadros: [['04b', 'la_suegra_se_asoma', 4.2]], montar: montarEn(seAsoma) },
    { tipo: 'CEN', en: 'trece', cuadros: [['04c', 'mas_trece', 5.3]], montar: montarEn(masTrece) },
    { tipo: 'CEN', en: 'parte', cuadros: [['04d', 'entre_dos', 6.7]], montar: montarEn(mitad) },
  ],
});
