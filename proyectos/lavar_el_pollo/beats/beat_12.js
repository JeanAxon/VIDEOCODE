// Parte 12: la suegra no se rinde. Limón y vinagre desde abajo, como heroína → nos lo pregunta a nosotros → las bacterias, de alberca.
import * as THREE from 'three';
import { alturaDe, casa, V } from '../utileria/casa.js';
import { cabezaDe, cara, entre } from '../utileria/caras.js';
import { enCintura, frenar, manoSobre, POSES } from '../utileria/manos.js';
import { amoldar, superficie } from '../utileria/contacto.js';
import { MESON } from '../utileria/cocina_casa.js';
import { crearMedioLimon, crearRodajaLimon } from '../utileria/limon.js';
import { crearChorroVinagre, crearVinagre } from '../utileria/vinagre.js';
import { crearBano, crearBurbujas, crearCortina, crearFuente, enPaso, FUENTE } from '../utileria/prop_b12.js';
import { subtitulo } from '../utileria/subtitulos.js';
import { lerp, mezclaMano, parpadea, pulso } from '../utileria/vida.js';
import { anclas, duracionDe, sube } from '../utileria/tiempos.js';
const A = anclas('beat_12'); const T = { rinde: A('rinde'), echa: A('echa'), limon: A('limón'), vin: A('vinagre'), seguro: A('Seguro'), casa: A('casa'), tambien: A('también'), hacen: A('hacen'), pero: A('pero'), mueren: A('mueren'), bac: A('bacterias') };
const FIN = duracionDe('beat_12'); const F = [0.62, MESON + 0.004, 0.82]; /* 4 mm: el fondo de la fuente se posa en la cubierta, no se hunde */ const Y = V(0, 1, 0); const R = 0.085; const H = 0.54; const GOLPE = 0.10;
const gira = (n) => new THREE.Quaternion().setFromUnitVectors(Y, V(...n).normalize());
/** Pone el limón: `c`, hacia dónde mira su cara cortada. */
const ponLimon = (l, en, q) => { l.grupo.position.set(...en); l.grupo.quaternion.copy(q); l.grupo.updateMatrixWorld(true); };
/** Mano izquierda por detrás de la cáscara. `hacia`: a dónde apuntan los dedos. */
const conLimon = (s, l, hacia, codo) => { const N = V(0, -1, 0).applyQuaternion(l.grupo.quaternion); return amoldar(s, 1, manoSobre(s, 1, l.grupo.position.clone().addScaledVector(N, R * 1.05).toArray(), N.toArray(), { hacia, codo, pose: POSES.sobre }), superficie([l.grupo]), { max: 0.35 }); };
/** Mano derecha en la panza de la botella, por su costado de afuera y con los dedos hacia el frente: la muñeca sigue al antebrazo. Gira con ella. */
const conBotella = (s, b, codo) => { const q = b.grupo.quaternion; const N = V(-0.90, 0, -0.43).applyQuaternion(q); const d = V(-0.41, 0.30, 0.86).applyQuaternion(q); const P = b.grupo.localToWorld(V(0, H * 0.30, 0)).addScaledVector(N, 0.172 * H); return amoldar(s, -1, manoSobre(s, -1, P.toArray(), N.toArray(), { hacia: d.toArray(), codo, pose: POSES.sobre }), superficie([b.grupo]), { max: 0.3 }); };
export default {
  id: 'beat_12',
  actualizar(ctx, t) {
    const C = casa(ctx); const { suegra: s, nuera: n } = C;
    const reb = t > GOLPE && t < 1 ? 0.034 * Math.abs(Math.sin((t - GOLPE) * 13)) * Math.exp(-(t - GOLPE) * 6.5) : 0; /* el golpe del limón hace brincar la fuente */ const fuente = () => { const f = C.tener('fuente12', crearFuente); f.grupo.position.set(F[0], F[1] + 0.4 * reb, F[2]); C.pollo.grupo.position.set(F[0] - 0.03, F[1] + 0.190 + reb, F[2] - 0.15); C.pollo.grupo.updateMatrixWorld(true); f.grupo.updateMatrixWorld(true); C.apoyados.push(['fuente', f.cuerpo.children[0], [C.cocina]]); return f; };
    const limon = () => C.tener('limon12', crearMedioLimon); const botella = () => C.tener('vinagre12', () => crearVinagre({ H, tapa: false }));
    if (t < T.pero - 0.05) {
      C.limpio({ pollo: true, agua: false, ensalada: false, llave: false }); fuente(); const l = limon(); const b = botella(); const a2 = t >= T.seguro - 0.06;
      if (!a2) { // desde abajo: se sube la manga, agarra las dos cosas, exprime y vacía
        C.plano({ tipo: 'PM', nombre: 'heroina' }); const suelta = sube(t, 0.17, 0.25); const baja = sube(t, 0.84, 0.30); const alza = sube(t, 1.12, 0.54); const cae = Math.min(1, t / GOLPE); const azote = pulso(t, 0.02, 0.36); const ap = sube(t, T.limon, 0.28) * (0.80 + 0.20 * Math.sin(t * 9)); const vac = sube(t, T.vin - 0.22, 0.30); const reta = sube(t, T.vin + 0.10, 0.30); const glu = vac * 0.035 * Math.sin(t * 15);
        const lugar = { pos: [0.60, alturaDe(s, 0.10), -0.06], giro: 0, inclina: 0.05 + 0.09 * azote + 0.10 * baja * (1 - alza), lado: 0.03 * Math.sin((t - 0.4) * 14) * suelta * (1 - baja), cabeza: lerp(lerp([0.10, -0.10, 0.04], [0.16, 0.10, 0], alza), [-0.06 + 0.05 * Math.sin((t - T.vin) * 7) * reta, 0.52, 0.10], reta), cara: parpadea(entre(entre(cara('furia', { abreBoca: 0, dientes: 0, linea: 1, boca: 0.35, enojo: 0.7 }), cara('orgullo', { abre: 0.7, mira: [0, -0.3] }), alza), cara('burla', { mira: [0.55, 0.02] }), reta), t, 1.1) };
        ponLimon(l, lerp([1.20, MESON + 0.004 + 0.40 * (1 - cae * cae), 0.46], [0.93, 2.06, 0.60], alza), gira([0, -1, 0]).slerp(gira([-0.10, -0.62, 0.78]), alza)); l.exprimir(ap);
        const U = gira([0, 1, 0]).slerp(gira([0.20, 0.97, 0.02]), alza).slerp(gira([0.84, -0.54 - glu, 0.03]), vac); const boca = V(0.46, 2.18 + 0.4 * glu, 0.60); const alto = V(0.20, 1.84, 0.50); const base = boca.clone().addScaledVector(V(0, 1, 0).applyQuaternion(U), -H * 0.905); const p = V(-0.04, MESON + 0.002, 0.44).lerp(alto, alza).lerp(base, vac); b.grupo.position.copy(p); b.grupo.quaternion.copy(U); b.grupo.updateMatrixWorld(true);
        s.posar(lugar); const mL = conLimon(s, l, [-0.35, 0.40, 0.75], [0.95, -0.35, -0.1]); const mB = conBotella(s, b, [-0.95, -0.40, -0.1]);
        // antes: la izquierda le sube la manga al brazo derecho
        const jala = 0.05 * Math.sin((t - 0.4) * 14) * (1 - baja); const D = { en: [0.13, 2.07, 0.42], dedos: [0.05, 0.98, 0.10], palma: [0.5, -0.1, -0.85], pose: POSES.tubo, codo: [-0.6, -0.8, 0.1] }; const co = V(0.19, 1.71, 0.28); const mu = V(...D.en); const eje = mu.clone().sub(co).normalize(); const c = co.clone().lerp(mu, 0.42 - jala); const manga = frenar(s, 1, c.clone().addScaledVector(eje, -0.05).toArray(), c.clone().addScaledVector(eje, 0.05).toArray(), 0.066, { palma: [-0.35, 0.1, -0.93], codo: [0.9, -0.5, 0.1] });
        s.posar({ ...lugar, manoI: suelta < 1 ? mezclaMano(mL, manga, suelta, 0.22) : mezclaMano(manga, mL, baja, 0.24), manoD: mezclaMano(D, mB, baja, 0.04) });
        n.posar({ pos: [1.42, alturaDe(n), -0.42], giro: -0.42, cabeza: [0.04, -0.30, -0.06 + 0.08 * reta], inclina: -0.06 * reta - 0.05 * pulso(t, 0.10, 0.5), cara: parpadea(entre(entre(cara('duda', { mira: [-0.4, -0.1] }), cara('susto', { mira: [-0.4, -0.3] }), pulso(t, 0.08, 0.55)), cara('asco', { lengua: 0, mira: [-0.4, -0.2] }), reta * 0.8), t, 0.3), manoI: enCintura(n, 1), manoD: enCintura(n, -1) }); C.ojos();
        const g = C.tener('gotas12', () => l.lluvia); g.position.set(0.90, 2.02, 0.63); l.gotear(t, ap, 0.36); const ch = C.tener('chorro12', crearChorroVinagre); const w = b.grupo.localToWorld(b.boca.clone()); ch.entre(w.toArray(), [w.x + 0.10, MESON + 0.375, 0.68], sube(t, T.vin + 0.02, 0.22));
        const z = 0.12 * sube(t, 0.1, 3.1); C.cam([0.62 + 0.03 * z, 1.56 + 0.3 * reb, 3.22 - z], [0.60, 1.99 + 0.1 * z + 0.3 * reb, 0], 47, 2.9, { nitida: 1.1 }); subtitulo('beat_12', t); return;
      }
      // nos lo pregunta: medio limón hacia la lente, ceja arriba
      C.plano({ tipo: 'PP', nombre: 'a_poco_no' }); n.grupo.visible = false; const e = sube(t, T.seguro - 0.02, 0.32); const toca = pulso(t, T.casa - 0.05, 0.30) + pulso(t, T.hacen - 0.05, 0.30); const cej = sube(t, T.tambien - 0.05, 0.25); const apr = pulso(t, T.hacen - 0.02, 0.42); l.exprimir(0.9 * apr); const vuelta = 0.5 * sube(t, T.tambien - 0.05, 0.5) * Math.sin((t - T.tambien) * 5); b.grupo.position.set(0.02, MESON + 0.002, 0.44); b.grupo.quaternion.identity(); b.grupo.updateMatrixWorld(true); C.apoyados.push(['vinagre', b.grupo, [C.cocina]]);
      ponLimon(l, [0.90 - 0.06 * e, 1.84 + 0.09 * e, 0.44 + 0.13 * e + 0.13 * toca], gira([-0.20 + 0.25 * vuelta, -0.25 + 0.27 * e + 0.10 * toca, 1])); const lugar = { pos: [0.56, alturaDe(s, 0.045), -0.10 + 0.02 * toca], inclina: 0.05 + 0.07 * toca, lado: 0.05 * cej, cabeza: [0.02 + 0.10 * toca, 0.52 * (1 - e) + 0.05, 0.08 + 0.12 * cej], cara: parpadea(entre(cara('burla', { mira: [0.5 * (1 - e), 0] }), cara('burla', { mira: [0.02, 0.02], cejaI: 1.05, ceja: 0.25, abre: 0.78, ladeo: 1.2 }), Math.max(cej, 0.4 * e)), t, 1.0) };
      s.posar(lugar); s.posar({ ...lugar, manoI: conLimon(s, l, [-0.25, 1, 0.05], [0.95, -0.7, -0.1]), manoD: enCintura(s, -1, { aire: 0.045 }) }); C.ojos(); const g = C.tener('gotas12', () => l.lluvia); g.position.set(l.grupo.position.x, l.grupo.position.y - 0.05, l.grupo.position.z + 0.04); l.gotear(t, apr, 0.42);
      C.cam([0.60, 2.20, 2.62], [0.60, 2.02 + 0.02 * e, 0.0], 38 - 1.5 * sube(t, T.seguro, 1.7), 2.45, { nitida: 0.9 }); subtitulo('beat_12', t); return;
    }
    // a ras del jugo, pegados a la piel del pollo: día de alberca
    C.limpio({ pollo: true, agua: false, ensalada: false, llave: false, suegra: false, nuera: false }); C.plano({ tipo: 'PD', nombre: 'alberca' }); const f = fuente(); const bano = C.tener('bano12', () => crearBano(crearRodajaLimon)); bano.grupo.position.set(...F); bano.poner(t, { salta: sube(t, T.pero + 0.10, 0.42), echa: sube(t, T.mueren + 0.02, 0.40) }); const bu = C.tener('burbujas12', crearBurbujas); bu.grupo.position.set(F[0], F[1] + FUENTE.jugo, F[2] + 0.36); bu.poner(t, 0); f.agua.position.y = FUENTE.jugo;
    const z = sube(t, T.pero, 1.9); C.cam([F[0] + 0.05 - 0.05 * z, 2.03 - 0.05 * z, F[2] + 1.02 - 0.10 * z], [F[0] + 0.005, 1.462, F[2] + 0.325], 33, null, { nitida: 0.22 + 9 * enPaso(t - FIN), rango: 0.9, radio: 5 }); C.tener('cortina12', crearCortina).poner(C.base.camara, t - FIN); subtitulo('beat_12', t, { y: 1090 });
  },
};
