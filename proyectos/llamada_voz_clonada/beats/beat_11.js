// 11 · Colgar duele: el pulgar duda, cae una lágrima y aprieta. En silencio, la voz robada se deshace. Su hijo de verdad la va a perdonar.
import { armarBeat } from '../utileria/montaje.js';
import { palabras, sube, gesto, viaje, pulso, mezclar } from '../utileria/animar.js';
import { posarConTelefono, PECHO, CARAS } from '../utileria/elenco.js';
import { sostener, MOSTRAR } from '../utileria/telefono.js';
import { crearHilo } from '../utileria/sueter.js';
import { V3, mez, lim } from '../utileria/malla.js';
import { planoCon, construirCon, brillo, COLORES, ELLA } from '../utileria/actores.js';
import { sostenerConPulgar, BOTON } from '../utileria/pulgar.js';
import { ventana } from '../utileria/ventana.js';
import { posarEl, habla, boca, ABAJO_I, PARTIDO } from '../utileria/llamada.js';
import { indiceIzq } from '../utileria/cuadros_14.js';
import { lagrima } from '../utileria/lagrima.js';
import { terminada, deFrente, AGARRE_BOTON } from '../utileria/agenda.js';
import { LADO, CAM_PARTIDA, cuartoRojo } from '../utileria/agenda.js';

const w = palabras('beat_11'); const APRIETA = w('llorando') + 0.34; const TU = w('Tu') - 0.06;
export function crear(e) {
  const plano = planoCon(e); const M = e.madre; const O = e.otro; const [x0] = ELLA; const monton = () => e.monton || (e.monton = e.extra(crearHilo(0.013), e.gris));
  const muestra = (cel, centro, mira, o = {}) => sostener(M, -1, cel, { centro, mira, arriba: [0.06, 1, -0.10], angulo: 1.15, baja: 0.075, q: [0.010, -0.052, 0.098], pose: MOSTRAR, codo: [-0.6, -1, 0.1], ...o });
  return armarBeat({
    id: 'beat_11', construir: construirCon(e), ambiente: 0.34,
    rotulos: [{ texto: 'CUELGA', a: TU - 0.02, y: 136, px: 74, ...COLORES.azul }],
    planos: [
      plano({ tipo: 'PD', en: 'Cuelga' }, (camara, t) => {
        e.lado('dia', { madre: true, celular: true }); const cierra = sube(t, w('parta') - 0.10, 0.30); const abre = sube(t, w('llorando') - 0.10, 0.28); const pulsa = pulso(t, APRIETA - 0.12, 0.40); const corta = t > APRIETA + 0.06; const cel = corta ? terminada(e) : e.celular; if (corta) { e.celular.visible = false; cel.visible = true; } e.pantalla.reloj(52 + t);
        const duda = 1 - sube(t, APRIETA - 0.25, 0.15); const acerca = sube(t, 0.10, 0.40) - 0.7 * sube(t, 0.62, 0.30); const tm = duda * (0.0040 * Math.sin(t * 43) + 0.0026 * Math.sin(t * 67 + 1)); const alza = Math.max(0, (0.030 - 0.020 * acerca + tm) * (1 - lim(sube(t, APRIETA - 0.25, 0.20))) - 0.001 * pulsa);
        const baja = sube(t, APRIETA + 0.12, 0.5); const cara = mezclar(mezclar({ ...CARAS.susto, abreBoca: 0, linea: 1, boca: -0.55, pena: 1.15, mira: [-0.30, -0.32] }, { abre: 0.0, ceja: 0.35, pena: 1.35, boca: -0.85, ancho: 0.050, linea: 1, mira: [-0.2, -0.3], luz: 0.3 }, cierra), { abre: 0.86, ceja: 0.45, pena: 1.25, boca: -0.65, ancho: 0.052, linea: 1, mira: [-0.30, -0.34], luz: 0.45 }, abre);
        posarConTelefono(M, t, { pos: ELLA, giro: -0.16, inclina: 0.03 + 0.04 * cierra, cabeza: [0.10 + 0.07 * cierra + 0.04 * baja, -0.14 + 0.10 * cierra * (1 - abre), 0.07 + 0.05 * cierra], cara, manoI: PECHO }, { respira: 1.4, manos: () => ({ manoD: sostenerConPulgar(M, -1, cel, { centro: V3(x0 - 0.34 + tm * 0.3, 1.94, -0.66), mira: [0.22, 0.08, 1], arriba: [0.06, 1, -0.08], codo: [-0.7, -1, 0.1], ...AGARRE_BOTON }, [BOTON[0] + tm * 2, BOTON[1]], corta ? 0.020 * sube(t, APRIETA + 0.16, 0.25) : alza) }) });
        lagrima(e, M, 1).caer(lim((t - w('el') + 0.10) / 0.95)); brillo(M, { reflejo: 1.6 }); const cerca = deFrente(cel, { v: BOTON[1], d: 0.97, y: 770 }); const rostro = [[-0.36, 2.34, 1.08], [-0.42, 2.28, -1.2], 34];
        camara(...viaje(t, [[0, ...deFrente(cel, { v: BOTON[1], d: 1.02, y: 770 })], [w('te') - 0.02, ...cerca], [w('el') - 0.02, ...rostro], [w('llorando') - 0.18, [-0.36, 2.34, 0.98], [-0.42, 2.28, -1.2], 34], [APRIETA - 0.04, ...cerca], [TU, ...deFrente(cel, { v: BOTON[1], d: 0.95, y: 770 })]]));
      }),
      plano({ tipo: 'PG', en: 'Tu' }, (camara, t) => {
        const V = ventana(e); const k = lim((t - w('hijo') + 0.12) / 1.02); const ya = k >= 1; const baja = sube(t, w('hijo') - 0.05, 0.4); const cae = sube(t, w('de') + 0.2, 0.5);
        V.pintar((cam2) => {
          cuartoRojo(e, ya ? { torso: 0, mangas: [0, 0] } : { abajo: Math.max(0.001, k), mangas: [1 - sube(t, w('de') - 0.1, 0.75), 1 - sube(t, w('de') - 0.02, 0.75)].map((v) => (v < 0.02 ? 0 : v)) });
          posarEl(e, t, { pos: [0, 0], giro: -0.10, inclina: 0.10 * baja, cabeza: [0.02 + 0.26 * baja - 0.18 * cae, -0.06, 0.04], cara: { ...boca(0.018 * (1 - baja) + habla(t, TU - 0.3, w('hijo'), 0.03), { boca: mez(-0.5, -0.2, baja), ancho: 0.050 }) } }, { respira: 0.4, manos: () => { const lado = { en: O.torso.localToWorld(V3(0.62, 0.16, 0.34)).toArray(), dedos: [0.55, -0.35, 0.75], palma: [-0.2, 0.9, 0.35], pose: 'abierta', codo: [0.8, -0.8, -0.2] }; const bajo = { en: O.torso.localToWorld(V3(0.40, 0.02, 0.10)).toArray(), dedos: [0, -1, 0.15], palma: [-1, 0, 0.1], pose: 'relajada', codo: [0.4, -0.3, -1] }; return { manoI: mezclar(bajo, lado, baja * (1 - 0.8 * cae)) }; } });
          // la vuelta que se suelta recorre el frente y el estambre cae en un montón a sus pies
          const n = Math.round(18 + 150 * k); const m = monton(); m.visible = k > 0.02; if (m.visible) m.poner(Array.from({ length: n }, (_, i) => { const a = i * 0.62; const r = 0.10 + 0.20 * Math.abs(Math.sin(i * 0.37)); return V3(0.10 + Math.sin(a) * r * 1.25, 0.02 + 0.10 * (i / 168) * (1 - r * 2) + 0.012 * Math.sin(i * 1.9), 0.62 + Math.cos(a) * r * 0.8); }));
          e.hilo.visible = !ya && k > 0; if (e.hilo.visible) { const a = e.sueter.puntaAbajo(0.95 * Math.sin(k * 19)); const f = V3(0.10, 0.09, 0.66); const q = a.clone().lerp(f, 0.5).add(V3(0.10 * Math.cos(k * 19), 0, 0.22)); e.hilo.poner([a, a.clone().add(V3(0.02, -0.08, 0.08)), q, f.clone().add(V3(0, 0.12, 0.02)), f]); }
          cam2([0.05, 1.72, 5.4], [0.05, 1.50, 0]);
        }, 0.20);
        e.lado('dia', { madre: true }); const cel = terminada(e); posarConTelefono(M, t, { pos: LADO, giro: 0.20, inclina: 0.05, cabeza: [0.16 - 0.06 * baja, 0.04 + 0.12 * baja, 0.05], cara: { abre: mez(0.80, 0.96, baja), ceja: 0.45, pena: 1.1, boca: -0.5, ancho: 0.050, linea: 1, mira: [mez(-0.05, 0.40, baja), mez(-0.45, -0.10, baja)], luz: 0.4 }, manoI: PECHO }, { parpadea: [3.95], manos: () => ({ manoD: muestra(cel, V3(LADO[0] - 0.16, 1.70, LADO[1] + 0.56), [0.10, 0.35, 1]) }) }); brillo(M, { reflejo: 1.5 }); lagrima(e, M, 1).caer(1);
        const c = camara(...CAM_PARTIDA); V.enLlamada(0); V.poner(c, { ...PARTIDO, giro: -0.10 });
      }),
      plano({ tipo: 'PM', en: 'perdonar' }, (camara, t) => {
        e.lado('dia', { madre: true }); const cel = terminada(e); const toca = gesto(t, w('perdonar') + 0.02, 0.42, 0.3); const suelta = sube(t, w('que') + 0.05, 0.7); const sopla = pulso(t, w('que') + 0.05, 0.75); const firme = gesto(t, w('la') - 0.02, 0.46, 0.5); const f = lim(firme); const r = e.retrato; r.updateWorldMatrix(true, true); const P = r.localToWorld(V3(-0.10, 0.27, 0.03)); const p = [r.position.x - 0.42, r.position.z + 0.74];
        posarConTelefono(M, t, { pos: p, giro: 0.95 - 0.25 * f, inclina: 0.06 * (1 - f) + 0.02, cabeza: [mez(0.20, 0.10, f), mez(0.28, -0.22, f), mez(0.08, -0.02, f)], cara: mezclar({ abre: 0.82, ceja: 0.40, pena: mez(1.0, 0.45, suelta), boca: mez(-0.4, 0.35, suelta), ancho: mez(0.052, 0.040, sopla), ...boca(0.016 * sopla, { dientes: 0 }), mira: [0.40, -0.35], luz: 0.4 }, { abre: 0.98, ceja: 0.20, pena: 0.35, enojo: 0.25, boca: 0.30, ancho: 0.062, linea: 1, abreBoca: 0, mira: [-0.25, -0.28], luz: 0.35 }, f) }, { parpadea: [w('que') + 0.35], respira: 1.3, manos: () => {
          const fuera = P.clone().add(V3(-0.10, -0.12, 0.26)); const punto = fuera.lerp(P, lim(toca) * (1 - 0.8 * f)); return { manoI: indiceIzq(M, punto, { dedos: [0.45, 0.25, -0.85], palma: [0.55, -0.75, 0.10], codo: [0.3, -1, 0.2] }), manoD: muestra(cel, V3(p[0] + mez(0.02, 0.22, f), mez(1.42, 1.84, f), p[1] + mez(0.46, 0.50, f)), [0.55, 0.25, 0.8], { codo: [-0.4, -1, 0.2] }) }; } }); brillo(M, { reflejo: 1.4 });
        const c = [p[0] + 0.30, 2.02, p[1]]; camara(...viaje(t, [[w('perdonar'), [c[0] + 1.88, 2.26, c[2] + 2.85], [c[0] - 0.04, 2.02, c[2]], 34], [w('la') - 0.1, [c[0] + 1.70, 2.24, c[2] + 2.65], [c[0] - 0.08, 2.03, c[2]], 34], [w.fin, [c[0] + 1.30, 2.24, c[2] + 2.75], [c[0] - 0.20, 2.05, c[2]], 34]]));
      }),
    ],
  });
}
