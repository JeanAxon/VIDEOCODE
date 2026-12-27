// Parte 09: la trampa. La nuera jala el trapo riéndose → el tercer plato se enciende → se le cae la sonrisa → pierden las dos.
import * as THREE from 'three';
import { MESON } from '../utileria/cocina_casa.js';
import { alturaDe, casa, rotulo } from '../utileria/casa.js';
import { cara09 } from '../utileria/cara_09.js';
import { caeSonrisa, cara, entre } from '../utileria/caras.js';
import { enCintura } from '../utileria/manos.js';
import { crearPlatoEnsalada } from '../utileria/platos.js';
import { agarraTela, enCubierta, hojaSana, noche, penumbra, sinHilo } from '../utileria/prop_b09.js';
import { subtitulo } from '../utileria/subtitulos.js';
import { anclas, sube } from '../utileria/tiempos.js';
import { crearTrapo } from '../utileria/trapo.js';
import { aMundo, lerp, mezclaMano, parpadea, pulso } from '../utileria/vida.js';
import { conIndice, escalaDe } from '../utileria/_reuso/estatura_hijos_pareja/utileria/agarres.js';
const A = anclas('beat_09'); const T = { salio: A('salió'), casi: A('casi'), una: A('una'), cada: A('cada'), tres: A('tres'), te: A('Te'), y: A('y'), resulta: A('resulta'), son: A('son'), dos: A('dos', 2) };
const TRES = [[0.42, 0.55], [0.72, 1.10], [1.02, 1.62]]; const CENTRO = [0.72, 1.10]; const JALA = [0.62, 0.92, 0];
/** Cuenta los platos con el dedo: muñeca y hacia dónde apunta, del más lejano al más cercano. */
const CUENTA = [[[0.36, 1.86, 0.34], [0.10, -0.66, 0.60]], [[0.52, 1.84, 0.46], [0.25, -0.55, 0.75]], [[0.64, 1.83, 0.50], [0.36, -0.36, 0.85]]];
export default {
  id: 'beat_09',
  actualizar(ctx, t) {
    const C = casa(ctx); const { suegra: s, nuera: n } = C;
    if (t < T.te - 0.06) { // tres platos hacia el fondo; el más cercano es el tercero
      C.limpio({ suegra: false, pollo: false, ensalada: false, llave: false, prueba: 1 }); penumbra(C, ctx, 0.55 + 0.45 * sube(t, T.salio - 0.10, 0.85)); noche(C); /* entra con la luz de la 08 y se apaga conforme va a brillar la bacteria */ C.plano({ tipo: 'PG', nombre: 'tres_platos' });
      const trio = C.tener('trio9', () => { const grupo = new THREE.Group(); const l = TRES.map(([x, z], i) => { const p = crearPlatoEnsalada({ duena: 'nuera', semilla: i * 2, giro: i }); p.grupo.position.set(x, MESON, z); grupo.add(p.grupo); return p; }); return { grupo, l, sana: hojaSana(l[2]) }; });
      const platos = trio.l; const sucio = Math.min(1, Math.max(0, (t - T.casi) / (T.tres + 0.10 - T.casi))); platos[2].brillar(sucio, { casi: true, t, fuerza: 0.85 }); trio.sana(sucio); platos.forEach((p, i) => C.apoyados.push([`plato_${i}`, p.grupo, [C.cocina]]));
      const jala = 0.60 + 0.40 * sube(t, -0.10, 0.60); const va = 0.66 + 0.34 * sube(t, -0.05, 0.55); const alza = sube(t, T.casi - 0.1, 0.5); const sacude = pulso(t, T.salio - 0.08, 0.34) + 0.8 * pulso(t, T.salio + 0.24, 0.34); const mano = [1.27 + 0.02 * Math.sin(t * 3) + 0.03 * alza - 0.05 * sacude, 2.50 - 0.03 * alza - 0.13 * sacude, 0.36 + 0.05 * sacude]; const fin = mano.map((v, i) => v - JALA[i]); const pos = lerp([CENTRO[0], MESON, CENTRO[1]], fin, va);
      const trapo = C.tener('trapo9', () => sinHilo(crearTrapo({ largo: 1.08, ancho: 1.60, cuadros: 9 }))); trapo.grupo.position.set(...pos); trapo.tapar(TRES.map(([x, z]) => ({ x: x - CENTRO[0], z: z - CENTRO[1], r: 0.27, h: 0.25 })), { jalar: jala, hacia: JALA, t });
      const agarra = pos.map((v, i) => v + JALA[i]); const rie = Math.abs(Math.sin(t * 9)); const mira = sube(t, T.casi - 0.15, 0.3);
      const carcajada = sube(t, 0.45, 0.25) * (1 - sube(t, T.casi - 0.20, 0.30)); const dos = sube(t, T.cada - 0.14, 0.20); const tres = sube(t, T.tres - 0.10, 0.22); const toque = pulso(t, T.una, 0.26) + pulso(t, T.cada, 0.22) + pulso(t, T.tres + 0.08, 0.28); const va3 = (i) => lerp(lerp(CUENTA[0][i], CUENTA[1][i], dos), CUENTA[2][i], tres);
      const cuerpo = { pos: [0.60, alturaDe(n, 0.012 * rie * (0.4 + carcajada)), -0.12], giro: 0.10 }; const w = va3(0); w[1] -= 0.055 * toque; w[2] += 0.02 * toque; const dedo = { en: w, dedos: va3(1), palma: [0.15, -0.75, -0.65], pose: 'uno', codo: [-1, -0.25, -0.1] }; const cuenta = mezclaMano(aMundo(n, cuerpo, enCintura(n, -1)), dedo, sube(t, T.casi - 0.06, 0.30), 0.05);
      n.posar({ ...cuerpo, inclina: 0.45 * (1 - va) - 0.07 * carcajada + 0.10 * mira, lado: -0.05 - 0.04 * sacude + 0.03 * tres, cabeza: lerp([-0.06 + 0.03 * rie - 0.12 * carcajada, 0.08, 0.10 + 0.05 * sacude], [0.12 + 0.02 * rie + 0.05 * toque, -0.06 + 0.12 * dos + 0.10 * tres, 0.08], mira), cara: parpadea(cara('riendose', { abreBoca: 0.05 + 0.03 * rie, abre: 0.74 - 0.24 * carcajada, mira: [(-0.16 + 0.16 * dos + 0.16 * tres) * mira, -0.32 * mira] }), t, 1.1), manoD: cuenta, manoI: agarraTela(n, 1, agarra, [0.45, 0.80, 0.38], [-0.45, -0.15, 0.85], [0.8, -0.7, 0.1]) }); C.ojos();
      C.cam([0.80, 2.50, 3.95], [0.80, 1.93, 0.30], 41, 3.05, { nitida: 1.1, rango: 4, radio: 3 }); rotulo('casi 1 de 3', sube(t, T.casi, 0.22)); subtitulo('beat_09', t, { y: 690 }); /* en su sitio taparía los platos */ return;
    }
    if (t < T.y - 0.06) { cara09(ctx, t); noche(C); /* la misma ventana de los planos vecinos */ C.plano({ tipo: 'PP', nombre: 'sonrisa_caida' }); subtitulo('beat_09', t, { y: 1190 }); /* 916 cae sobre la boca */ return; }
    // las dos de frente, a la misma altura, con el mismo plato y la misma luz
    C.limpio({ pollo: false, ensalada: false, llave: false, prueba: 1 }); penumbra(C, ctx); C.plano({ tipo: 'PM', nombre: 'las_dos' }); const X = 0.95; const D = 0.40; const pega = (m, q) => ({ ...m, codo: q > 0 ? [0.68, -0.5, -0.65] : [-0.30, -0.5, -0.80] }); /* los brazos de en medio, con el codo atrás: no se cruzan */
    for (const [q, x] of [['suegra', X - D + 0.01], ['nuera', X + D - 0.01]]) { const p = C.tener(`plato9_${q}`, () => crearPlatoEnsalada({ duena: q, R: 0.24, semilla: 3 })); p.grupo.position.set(x, MESON, 0.68); p.grupo.rotation.y = q === 'nuera' ? 0.6 : 0; p.brillar(1, { t }); C.apoyados.push([`plato_${q}`, p.grupo, [C.cocina]]); }
    const baja = sube(t, T.son - 0.10, 0.30); const hiela = sube(t, T.son + 0.06, 0.28); const rie = Math.abs(Math.sin(t * 10)) * (1 - hiela); const ve = sube(t, T.y, 0.22) * (1 - baja); const F = caeSonrisa(1, [-0.02, -0.48]); const ojea = sube(t, T.resulta + 0.02, 0.22) * (1 - baja); /* ella ve primero el otro plato */ const pique = sube(t, T.dos + 0.32, 0.24); const seria = (m) => cara('furia', { abreBoca: 0.01, dientes: 0, rubor: 0.3, abre: 0.78, mira: m });
    const punta = [X - 0.10 + 0.03 * Math.sin(t * 10) * (1 - baja), 1.90, 0.40]; const d = [0.95, 0.16, 0.12]; const pa = [0.05, -0.75, -0.65]; const senala = { en: conIndice(punta, d, pa, { escala: escalaDe(s), lado: 1 }).toArray(), dedos: d, palma: pa, pose: 'uno', codo: [-0.7, -0.8, 0.1] };
    s.posar({ pos: [X - D, alturaDe(s, 0.10 + 0.012 * rie - 0.012 * hiela), -0.12], giro: 0.06, inclina: 0.03 + 0.03 * rie, cabeza: lerp([-0.08 + 0.05 * rie, 0.34, 0.08], [0.24 - 0.16 * pique, 0.30 * pique, 0], baja), cara: parpadea(entre(entre(entre(cara('riendose', { abreBoca: 0.05 + 0.04 * rie, mira: [0.42, 0] }), cara('sonrisa_caida', { mira: [0, -0.46] }), baja), cara('golpe', { mira: [0, -0.46], abre: 0.98 }), hiela), seria([0.45, 0]), pique), t, 1.98), manoI: pega(enCubierta(1, X - D + 0.22, 0.10), 1), manoD: mezclaMano(senala, enCubierta(-1, X - D - 0.24, 0.10), baja, 0.03) });
    n.posar({ pos: [X + D, alturaDe(n), -0.12], giro: -0.06, inclina: 0.03, cabeza: lerp([0.06 + 0.12 * ojea, -0.30 * ve - 0.06 * ojea, 0.05 * ojea], [0.24 - 0.16 * pique, -0.30 * pique, 0], baja), cara: parpadea({ ...entre(F.cara, seria([0, 0]), pique), mira: lerp(lerp([-0.42 * ve, -0.10 - 0.36 * ojea], [0, -0.46], baja), [-0.45, 0], pique), abreBoca: F.cara.abreBoca * (1 - 0.8 * pique) + 0.03 * pulso(t, T.resulta, 0.3) }, t, 1.55), manoD: pega(enCubierta(-1, X + D - 0.22, 0.10), -1), manoI: enCubierta(1, X + D + 0.24, 0.10) }); C.ojos();
    C.cam([X, 2.46, 3.42], [X, 2.20, 0], 44, 3.2, { nitida: 1.2 }); subtitulo('beat_09', t);
  },
};
