// 05 · Ellos escuchaban tranquilos; a ti te agarran con miedo. La entrada del hijo se rebobina: ¿y si no entra?
import { armarBeat } from '../utileria/montaje.js';
import { palabras, sube, gesto, viaje, actuar, mezclar } from '../utileria/animar.js';
import { posarConTelefono, enPie, CARAS, PECHO } from '../utileria/elenco.js';
import { sostener, MOSTRAR } from '../utileria/telefono.js';
import { escribirCon } from '../utileria/agarres.js';
import { V3, mez, lim } from '../utileria/malla.js';
import { planoCon, construirCon, hijoConPan, puerta, brillo, COLORES, ELLA, llevar } from '../utileria/actores.js';
import { entraHijo, DURA_PASO, SONRISA } from './beat_01.js';

const w = palabras('beat_05'); const PERO = w('Pero'); const CIERRA = w('miedo') - 0.02;
export function crear(e) {
  const plano = planoCon(e); const M = e.madre;
  return armarBeat({
    id: 'beat_05', construir: construirCon(e), ambiente: 0.34, rebobina: [PERO + 0.05, CIERRA + 0.62],
    rotulos: [{ texto: '¿Y SI NO ENTRA?', de: PERO + 0.10, y: 140, px: 64, ...COLORES.rojo }],
    planos: [
      plano({ tipo: 'PM', en: 'Esas' }, (camara, t) => {
        e.lado('prueba'); const s = e.sala(); const O = s.oyente; s.ver(['oyente', 'mesa', 'hoja', 'lapiz', 'gente', 'piso', 'telon'], { area: 9, centro: [0, 1, -3] }); const C = [0.575, 0]; s.gente.poner((d, i) => (s.gente.sitio(i)[1] < C[1] - 0.6 ? 1 : 0));
        s.mesa.position.set(C[0], 0, C[1] + 0.72); s.mesa.rotation.y = 0; s.hoja.position.set(C[0] - 0.10, 1.284, C[1] + 0.62); s.hoja.rotation.set(-Math.PI / 2, 0, Math.PI); const punta = s.hoja.marcar(sube(t, 0.18, 0.62));
        const deja = sube(t, w('prueba') - 0.42, 0.40); const sube1 = gesto(t, w('prueba') - 0.10, 0.50, 0.4); const mira = sube(t, w('prueba') - 0.25, 0.6);
        actuar(O, t, [{ pos: [C[0], enPie(O), C[1]], giro: 0, inclina: mez(0.16, 0.0, mira), cabeza: [mez(0.42, 0.02, mira), 0.0, 0.06 * mira], cara: { boca: 0.15, ancho: 0.056, linea: 1, abre: mez(0.80, 0.95, mira), ceja: 0.40, pena: 0.35, mira: [0, mez(-0.35, 0, mira)] } }], { parpadea: [2.35], fase: 0.2, luego: (r) => { O.posar(r);
          const alza = V3(0, 0.05 * deja, 0); const D = escribirCon(O, -1, s.lapiz, punta.clone().add(alza), { dedos: [0.35, -0.42, 0.84], palma: [0.55, -0.80, -0.20], codo: [-0.9, -0.5, -0.4] });
          const oreja = O.punto([0.57, -0.03, 0.02]); const loc = (v) => { const q = O.grupo.worldToLocal(v.clone()); return q.toArray(); }; const kI = sube1; const arr = 4 * kI * (1 - Math.min(1, kI));
          const des = O.grupo.worldToLocal(V3(C[0] + 0.36, 1.33, C[1] + 0.56)); const ha = V3(...loc(oreja)).add(V3(-0.01, -0.13, 0.03)); const en = des.clone().lerp(ha, kI).add(V3(0.16 * arr, 0, 0.10 * arr));
          return { ...r, manoD: { ...D, loc: true, en: loc(V3(...D.en)) }, manoI: { loc: true, en: en.toArray(), dedos: [mez(-0.5, -0.30, kI), mez(-0.05, 1, kI), mez(0.9, 0.05, kI)], palma: [mez(0, -1, kI), mez(-1, -0.12, kI), 0], pose: kI > 0.4 ? 'copa' : 'apoyada', codo: [0.9, -0.7, 0.1] } }; } }); brillo(O);
        // la cara entra entera desde el primer cuadro: subiendo desde la mano salía cortada
        camara(...viaje(t, [[0, [C[0] + 0.42, 2.90, C[1] + 3.62], [C[0], 1.92, C[1]], 34], [w('una') - 0.15, [C[0] + 0.40, 2.88, C[1] + 3.42], [C[0], 1.92, C[1]], 34], [w('y') + 0.05, [C[0] + 0.30, 2.42, C[1] + 3.6], [C[0], 2.12, C[1]], 34], [w('atentas'), [C[0] + 0.28, 2.75, C[1] + 4.6], [C[0], 2.05, C[1] - 0.6], 34], [PERO, [C[0] + 0.10, 4.1, C[1] + 6.6], [C[0], 1.75, C[1] - 2.0], 34]]));
      }),
      plano({ tipo: 'PG', en: 'Pero' }, (camara, t) => {
        e.lado('dia', { madre: true, celular: true, hijo: true }); const s = t - PERO; const cierra = sube(t, CIERRA, 0.62); puerta(e, 1 - cierra); e.pantalla.reloj(20 - 5 * lim(s / 1.6)); // el reloj también corre hacia atrás
        const paso = entraHijo(e, DURA_PASO - 0.45 - s * 1.75); if (cierra < 0.85 && t < CIERRA + 0.5) hijoConPan(e, t, { giro: -0.05, cabeza: [0.02, -0.18, 0.03], cara: SONRISA }, { paso, respira: 0 }); else { e.hijo.grupo.visible = false; e.bolsa.visible = false; }
        M.cabeza.traverse((q) => { if (q.isMesh) q.castShadow = false; }); // la sombra redonda de su cabeza en la puerta parecía otra persona
        // Ve cerrarse la puerta, se vuelve hacia nosotros mirando el celular (duda) y en «hijo» levanta la cara con miedo.
        const cae = sube(t, w('miedo') + 0.38, 0.72); const teme = gesto(t, w('tu') + 0.02, 0.30, 0.4); const tm = (0.007 * Math.sin(t * 47) + 0.004 * Math.sin(t * 71)) * (1 + 0.5 * teme);
        const p = [ELLA[0] + 0.10, ELLA[1] + 0.2]; const giro = mez(Math.PI - 0.25, 0.50, cae); const L = llevar([p[0], 0, p[1]], giro); const m3 = (a, b) => a.map((v, i) => mez(v, b[i], cae));
        const DUDA = { ...CARAS.duda, mira: [-0.10, -0.40] }; const cara = mezclar(mezclar(CARAS.susto, DUDA, cae), { ...CARAS.terror, mira: [-0.22, 0.04] }, teme);
        const cuelga = { loc: true, en: [M.ficha.hombro[0] + 0.12, M.ficha.hombro[1] - (M.ficha.brazo[0] + M.ficha.brazo[1]) * 0.93, 0.07], dedos: [0, -1, 0.12], palma: [-1, 0, 0.1], codo: [0.55, -0.6, -0.55] };
        const sm = sube(t, w('tu') - 0.12, 0.42); const manoI = { ...mezclar(cuelga, PECHO, sm), loc: true, pose: sm > 0.5 ? 'apoyada' : 'relajada' }; manoI.en = [manoI.en[0] + 0.10 * 4 * sm * (1 - sm), manoI.en[1], manoI.en[2] + 0.16 * 4 * sm * (1 - sm)];
        posarConTelefono(M, t, { pos: p, giro, inclina: 0.05 * cae - 0.07 * teme, cabeza: [mez(mez(0.02, 0.17, cae), -0.02, teme), -0.12 * cae - 0.14 * teme, 0.04 + 0.04 * teme], cara, manoI }, { parpadea: [5.42],
          manos: () => ({ manoD: sostener(M, -1, e.celular, { centro: L.p([mez(-0.43, -0.20, cae) + tm, mez(2.16, 1.86, cae) + tm * 0.7, mez(0.42, 0.50, cae)]), mira: L.d(m3([-0.31, 0.10, -0.95], [0.10, 0.34, -1])), arriba: L.d(m3([-0.03 + tm * 2, 1, 0.09], [tm * 2, 1, 0.34])), angulo: 1.15, baja: 0.075, q: [0.010, -0.052, 0.098], pose: MOSTRAR, codo: L.d([-0.63, -1, -0.05]) }) }) }); brillo(M, { reflejo: 1.1 + 0.4 * teme });
        const o = [p[0] + 0.52, p[1] - 0.30]; camara(...viaje(t, [[PERO, [o[0] + 0.12, 2.30, o[1] + 1.95], [o[0] + 0.14, 2.20, o[1]], 34], [w('agarran'), [o[0] + 0.13, 2.32, o[1] + 2.35], [o[0] + 0.18, 2.16, o[1]], 34], [w('pensando') - 0.05, [0.10, 2.45, 4.20], [0.18, 1.78, -1.1], 34], [w('hijo') + 0.12, [-0.48, 2.18, 2.45], [-0.06, 2.07, -1.1], 34], [w.fin, [-0.49, 2.17, 2.25], [-0.07, 2.08, -1.1], 34]]));
      }),
    ],
  });
}
