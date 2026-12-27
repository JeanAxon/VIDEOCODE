// Parte 08: el video para la suegra. Desde dentro del celular → el pulgar se congela mientras llegan los platos tapados → el trapo late.
import * as THREE from 'three';
import { alturaDe, casa, OJOS, V } from '../utileria/casa.js';
import { cara, entre } from '../utileria/caras.js';
import { crearCelular } from '../utileria/celular.js';
import { MESON } from '../utileria/cocina_casa.js';
import { asentar, superficie } from '../utileria/contacto.js';
import { CELULAR_EN_MANO, muñecaEn, POSES, sujetarCelular } from '../utileria/manos.js';
import { apagar, cientifica, crearFrente } from '../utileria/prop_b05.js';
import { crearDesdeDentro, crearTapados } from '../utileria/prop_b08.js';
import { subtitulo } from '../utileria/subtitulos.js';
import { anclas, duracionDe, sube } from '../utileria/tiempos.js';
import { lerp, mezclaMano, parpadea, pulso } from '../utileria/vida.js';
import { pellizcar } from '../utileria/_reuso/estatura_hijos_pareja/utileria/agarres.js';
const A = anclas('beat_08'); const T = { ibas: A('ibas'), mandarle: A('mandarle'), este: A('este'), video: A('video'), suegra: A('suegra'), pero: A('pero'), todavia: A('todavía'), faltan: A('faltan'), ens: A('ensaladas'), de: A('de'), no: A('no'), lavaron: A('lavaron') };
const CORTE1 = T.pero - 0.10; const CORTE2 = T.de - 0.08; const BX = 0.78; const BZ = 0.86;
/** Pulgar que sale hacia la pantalla con los demás dedos recogidos. */
const PULGAR = { d: [[0.95, 1.20, 0.80, 0.05], [1.05, 1.30, 0.85, 0], [1.10, 1.35, 0.85, -0.05], [1.15, 1.40, 0.85, -0.12]], p: [[0.55, -0.62, 0.55], [0.12, -0.95, 0.28]] };
/** Pulgar estirado que llena la pantalla; los demás, en puño flojo. */
const ENVIA = { d: PULGAR.d, p: [[0.93, -0.22, 0.30], [0.97, -0.20, 0.14]] };
export default {
  id: 'beat_08',
  actualizar(ctx, t) {
    const C = casa(ctx); const { nuera: n } = C;
    if (t < CORTE1) { // la vemos desde su propia pantalla: sonrisa de maldad y el pulgar que baja a enviar
      C.limpio({ suegra: false, pollo: false, ensalada: false, llave: false, prueba: 1 }); C.plano({ tipo: 'POV', nombre: 'desde_el_celular' }); const X = 0.9; const goza = sube(t, T.ibas - 0.05, 0.35); const baja = sube(t, T.este - 0.10, 0.85); const cejas = pulso(t, T.mandarle, 0.30) + pulso(t, T.mandarle + 0.32, 0.30);
      const pn = { pos: [X, alturaDe(n), -0.10], inclina: 0.12, cabeza: [0.20, 0.03 * Math.sin(t * 2), 0.06 * goza], cara: parpadea(entre(cara('burla', { mira: [0, -0.05] }), cara('maldad', { ceja: 0.30 + 0.5 * cejas, enojo: 0.45, mira: lerp([0, 0], [-0.10, -0.30], baja) }), goza), t, 0.75) }; n.posar(pn);
      // sube, amaga dos veces sobre «enviar» y se queda a un pelo
      const amaga = pulso(t, T.suegra - 0.02, 0.34) + 0.8 * pulso(t, T.suegra + 0.46, 0.24); const yema = lerp([X - 0.38, 1.68, 0.92], [X - 0.008, 2.062, 1.00], baja); yema[1] += 0.03 * Math.sin(Math.PI * baja) - 0.012 * amaga + 0.004 * Math.sin(t * 9) * baja; yema[2] += 0.035 * amaga; const duda = pulso(t, T.suegra + 0.24, 0.34); yema[0] -= 0.022 * duda; yema[1] += 0.022 * duda; yema[2] -= 0.05 * duda;
      const dD = V(...lerp([-0.05, 0.45, 0.88], [-0.45, 0.78, 0.42], baja)).normalize().toArray(); const dP = V(...lerp([0.05, -0.88, 0.46], [0.10, -0.42, 0.90], baja)).normalize().toArray(); const manoD = { en: muñecaEn(n, -1, yema, [0.098, -0.026, 0.046], dD, dP), dedos: dD, palma: dP, pose: ENVIA, codo: [-0.8, -0.8, -0.1] }; n.posar({ ...pn, manoD, manoI: { loc: true, en: [0.34, 0.05, 0.16], dedos: [0, -0.8, 0.5], palma: [-1, 0, 0], pose: 'relajada', codo: [1, -0.3, -0.3] } }); C.ojos();
      C.cam([X, 2.16, 1.60 - 0.05 * goza], [X, 2.255, 0.2], 42, 1.12, { nitida: 0.62, rango: 2.2, radio: 5 }); const cel = C.tener('dentro08', crearDesdeDentro); cel.aLente(C.base.camara, 1 - sube(t, 0.0, 0.28)); subtitulo('beat_08', t); return;
    }
    const tapados = (dy = 0, latido = 0, punta = 0, tiron = 0) => { const q = C.tener('tapados08', crearTapados); q.grupo.position.set(BX, MESON + dy, BZ); q.poner(t, latido, punta, tiron); q.grupo.updateMatrixWorld(true); return q; };
    if (t < CORTE2) { // se congela: a su espalda llegan sus propias ensaladas
      C.limpio({ suegra: false, pollo: false, ensalada: false, llave: false, prueba: 1 }); C.plano({ tipo: 'PM', nombre: 'a_su_espalda' }); C.tener('frente05', crearFrente); const p = cientifica(C); const pone = sube(t, CORTE1 + 0.05, 0.75); const suelta = sube(t, T.faltan + 0.02, 0.35); const q = tapados(0.30 * (1 - pone), 0);
      const pp = { pos: [BX, alturaDe(p, 0.045), -0.10 + 0.06 * pone], inclina: 0.10 + 0.14 * pone * (1 - 0.7 * suelta), cabeza: [0.16 - 0.12 * suelta, 0.12 * suelta, 0.05 * suelta], cara: parpadea(entre(cara('neutra', { mira: [0, -0.45] }), cara('burla', { mira: [0.35, 0], ceja: 0.5 }), suelta), t, 0.7) }; p.posar(pp); const y = q.grupo.position.y;
      const asa = (l) => { const m = { en: [BX + l * 0.445, y + 0.02, BZ - 0.36], dedos: [l * 0.12, -0.10, 0.98], palma: [-l * 0.80, 0.55, 0], pose: POSES.sobre, codo: [l * 0.9, -0.5, -0.3] }; return asentar(p, l, m, superficie([q.tabla]), { N: V(l, -0.55, -0.35) }); }; const fuera = (l) => ({ en: p.grupo.localToWorld(V(l * 0.15, 0.24, 0.40)).toArray(), dedos: [-l * 0.75, 0.1, 0.6], palma: [0, -0.4, -0.9], pose: 'relajada', codo: [l * 0.9, -0.5, -0.3] }); p.posar({ ...pp, manoI: mezclaMano(asa(1), { ...fuera(1), en: lerp(fuera(1).en, [fuera(1).en[0], fuera(1).en[1], fuera(1).en[2] + 0.06], 1) }, suelta, 0.05), manoD: mezclaMano(asa(-1), fuera(-1), suelta, 0.05) }); p.brilloOjos(OJOS);
      const X = 1.37; const Z = 2.55; const hiela = sube(t, T.pero + 0.02, 0.16); const ojos = sube(t, T.ens - 0.06, 0.24); const pn = { pos: [X, alturaDe(n), Z], giro: 0.03, inclina: 0.03, cabeza: [0.10 - 0.08 * hiela, -0.26 * ojos, 0.04], cara: parpadea(entre(entre(cara('maldad', { mira: [-0.05, -0.45] }), cara('sonrisa_caida', { mira: [-0.45 * pulso(t, T.faltan - 0.05, 0.55), -0.10], abre: 1.12, ceja: 0.7 }), hiela), cara('risa_nerviosa', { mira: [-0.95, 0.04], abre: 1.1, ceja: 0.6 }), ojos), t, 0.2) }; n.posar(pn);
      const cel = C.tener('cel08', () => crearCelular({ pantalla: 'mensaje' })); cel.grupo.scale.setScalar(CELULAR_EN_MANO.escalaCel); cel.grupo.position.set(X - 0.10, 1.71, Z + 0.42); cel.grupo.lookAt(V(X + 0.02, 2.28, Z + 0.05)); cel.grupo.updateMatrixWorld(true); cel.alumbrar(0.5); const flota = cel.grupo.localToWorld(V(-0.13, -0.05, 0.075 + 0.045 * (1 - hiela) * Math.abs(Math.sin(t * 7)) + 0.004 * Math.sin(t * 31) * hiela)); const manoI = { en: muñecaEn(n, 1, flota, [0.055, -0.055, 0.075], [-0.55, 0.62, 0.40], [-0.40, -0.05, 0.9]), dedos: [-0.55, 0.62, 0.40], palma: [-0.40, -0.05, 0.9], pose: PULGAR, codo: [0.9, -0.7, -0.1] }; n.posar({ ...pn, manoD: sujetarCelular(n, cel.grupo), manoI }); C.ojos();
      const a = sube(t, CORTE1, 1.6); C.apoyados.push(['tapados', q.grupo, [C.cocina]]); C.cam([1.03, 2.86, 6.10 - 0.12 * a], [1.03, 2.03, 1.5], 34, 3.5 + 0.6 * ojos, { nitida: 1.7, rango: 3.2, radio: 4 }); subtitulo('beat_08', t); return;
    }
    // se adivina: la tela late y ella toma la punta
    C.limpio({ suegra: false, pollo: false, ensalada: false, llave: false, prueba: 1 }); C.plano({ tipo: 'PD', nombre: 'trapo' }); C.tener('frente05', crearFrente); const late = 0.35 + 0.65 * (0.5 - 0.5 * Math.cos((t - CORTE2) * 7.2)); const llega = sube(t, T.no - 0.12, 0.42); const prueba = pulso(t, T.lavaron + 0.02, 0.44); const tira = Math.min(1, Math.max(0, (t - T.lavaron - 0.40) / (duracionDe('beat_08') - T.lavaron - 0.40))); /* prueba la punta, afloja y jala: el corte cae a medio tirón */ const q = tapados(0, late, 0.05 * llega + 0.05 * prueba, 0.37 * tira ** 1.7); apagar(C, 0.62, { luna: 0.30 });
    const e = q.grupo.localToWorld(q.puntaViva()); const pn = { pos: [1.56 + 0.05 * tira, alturaDe(n), 2.13 + 0.05 * tira], giro: Math.PI + 0.16, inclina: 0.24 - 0.14 * tira, cabeza: [0.20, 0.1, 0], cara: cara('duda', { mira: [0, -0.4] }) }; n.posar(pn); const D = V(-0.70, -0.25, -0.60).normalize(); const P = V(-0.42, -0.50, 0.62).normalize(); /* índice encima y pulgar debajo de la tela, a la vista */ const pinza = pellizcar(n, 1, e, { dedos: D.toArray(), palma: P.toArray(), codo: [-0.3, 0.2, 0.9] }); const lejos = { ...pinza, en: [e.x + 0.10, e.y + 0.26, e.z + 0.14], pose: 'relajada', dedos: V(-0.55, -0.30, -0.78).normalize().toArray(), palma: V(0.10, -0.92, 0.35).normalize().toArray() };
    n.posar({ ...pn, manoI: mezclaMano(lejos, pinza, llega, 0.03), manoD: { loc: true, en: [-0.34, -0.05, 0.05], dedos: [0, -1, 0.1], palma: [1, 0, 0], pose: 'relajada', codo: [-1, -0.3, -0.3] } });
    const a = sube(t, CORTE2, 1.6); C.cam(lerp([0.62, 2.72, 3.05], [0.70, 2.50, 2.66], a), lerp([0.90, 1.46, 1.06], [0.95 + 0.10 * tira, 1.43 + 0.08 * tira, 1.14], a), 43, null, { nitida: 0.8, rango: 1.8, radio: 5 }); subtitulo('beat_08', t);
  },
};
