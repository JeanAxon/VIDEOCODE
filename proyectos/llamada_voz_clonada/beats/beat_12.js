// 12 · Marcar y contestar no es lo mismo: baja hasta HIJO en su lista y justo entra una llamada que también dice HIJO. El nombre es otro disfraz.
import { armarBeat } from '../utileria/montaje.js';
import { palabras, sube, gesto, viaje, pulso, mezclar } from '../utileria/animar.js';
import { posarConTelefono, PECHO, CARAS } from '../utileria/elenco.js';
import { sostener, MOSTRAR } from '../utileria/telefono.js';
import { centroPuño, escalaDe } from '../utileria/agarres.js';
import { V3, mez, lim } from '../utileria/malla.js';
import { planoCon, construirCon, brillo, COLORES, ELLA } from '../utileria/actores.js';
import { sostenerConPulgar } from '../utileria/pulgar.js';
import { ventana } from '../utileria/ventana.js';
import { posarEl, habla, boca, PARTIDO } from '../utileria/llamada.js';
import { agenda, deFrente, FILA_HIJO, AGARRE_LISTA, AGARRE_MEDIO } from '../utileria/agenda.js';
import { enFila, RECHAZA } from '../utileria/contactos.js';
import { letreroHijo } from '../utileria/letrero.js';
import { LADO, CAM_PARTIDA, cuartoRojo } from '../utileria/agenda.js';
import { cosasBolso } from './beat_08.js';

const w = palabras('beat_12'); const ENTRA = w('siempre') + 0.06; const FIN = w('se') - 0.02; const NO = FIN + 0.24; const MARCA = NO + 0.52;
export function crear(e) {
  const plano = planoCon(e); const M = e.madre; const O = e.otro; const [x0] = ELLA; const cartel = () => e.cartelHijo || (e.cartelHijo = e.extra(letreroHijo(e.foto), e.gris)); const C = V3(x0 - 0.26, 1.90, -0.70);
  const FIRME = { ceja: 0.12, pena: 0.15, enojo: 0.35, boca: 0.22, ancho: 0.060, linea: 1, abre: 0.96, mira: [-0.24, -0.32], luz: 0.3 };
  return armarBeat({
    id: 'beat_12', construir: construirCon(e), ambiente: 0.34,
    rotulos: [{ texto: 'MARCA TÚ', de: 0.12, a: ENTRA - 0.04, y: 136, px: 74, ...COLORES.azul }],
    planos: [
      plano({ tipo: 'PM', en: 'Llámalo' }, (camara, t) => {
        const A = agenda(e); e.lado('dia', { madre: true }); const f1 = sube(t, w('número') + 0.02, 0.34); const f2 = sube(t, w('tienes') - 0.06, 0.34); const baja = 0.5 * f1 + 0.5 * f2; const va = sube(t, w('guardado'), 0.40); const entra = gesto(t, ENTRA, 0.26, 0.5); const frena = sube(t, ENTRA, 0.14); const aparta = sube(t, w('Hazlo') + 0.02, 0.3); const v = lim(entra) * (1 - sube(t, w('la'), 0.2)); const s = 0.0035 * Math.sin(t * 88) * v;
        A.lista.poner({ baja, marca: t > w('guardado') ? FILA_HIJO : -1, entra, ondas: Math.max(0, t - ENTRA) }); const F = enFila(FILA_HIJO, 1, 0.26); const barre = (a) => { const x = lim((t - a) / 0.36); return x <= 0 || x >= 1 ? 0 : x; }; const b = barre(w('número')) || barre(w('tienes') - 0.08); const dedo = va > 0 ? [mez(0.28, F[0], va), mez(-0.12, F[1], va)] : [0.28, -0.12 + 0.18 * b]; const alza = va > 0 ? mez(0.030, 0.012, va) + 0.016 * frena + 0.02 * aparta : b ? 0.002 : 0.026;
        const susto = lim(entra); const duda = aparta; const cara = mezclar(mezclar(FIRME, { ...CARAS.susto, abreBoca: 0.016, dientes: 0, mira: [-0.24, -0.34] }, susto), { ceja: 0.15, cejaI: 0.45, cejaD: -0.35, enojo: 0.45, pena: 0.1, boca: -0.30, ladeo: -0.4, ancho: 0.050, linea: 1, abre: 0.80, abreBoca: 0, mira: [-0.24, -0.34], luz: 0.25 }, duda);
        posarConTelefono(M, t, { pos: ELLA, giro: -0.24, inclina: -0.01 - 0.04 * susto + 0.05 * duda, cabeza: [0.12 + 0.05 * duda, -0.14, 0.02 + 0.09 * duda], cara, manoI: { loc: true, en: [0.36, 0.06, 0.12], dedos: [0, -1, 0.2], palma: [-1, 0, 0.1], pose: 'relajada', codo: [0.5, -0.3, -1] } }, { parpadea: [0.55, 3.72], manos: () => ({ manoD: sostenerConPulgar(M, -1, A.cel, { centro: V3(C.x + s, C.y, C.z), mira: [0.26, 0.08, 1], arriba: [0.05 + s * 4, 1, -0.10], codo: [-0.7, -1, 0.1], ...AGARRE_LISTA }, dedo, alza) }) }); brillo(M);
        const cerca = (d) => deFrente(A.cel, { v: 0.0, d: d + 0.10, y: 610 }); const cuerpo = [[-0.16, 2.22, 2.05], [-0.42, 2.05, -1.2], 34]; const rostro = [[-0.26, 2.26, 1.50], [-0.38, 2.04, -1.2], 34];
        camara(...viaje(t, [[0, [-0.12, 2.22, 2.20], [-0.40, 2.05, -1.2], 34], [w('al') - 0.30, ...cuerpo], [w('número') + 0.16, ...cerca(0.80)], [ENTRA, ...cerca(0.74)], [ENTRA + 0.14, ...cerca(0.68)], [w('Hazlo') - 0.10, ...cerca(0.72)], [w('aunque') + 0.04, ...rostro], [w('pantalla'), [-0.27, 2.26, 1.36], [-0.39, 2.05, -1.2], 34]]));
      }),
      plano({ tipo: 'PG', en: 'pantalla' }, (camara, t) => {
        const V = ventana(e); const baja = gesto(t, w('porque') + 0.10, 0.50, 0.5); const b = lim(baja); const asoma = pulso(t, w('su') - 0.10, 0.55); const g = cartel();
        V.pintar((cam2) => {
          cuartoRojo(e); g.visible = true; posarEl(e, t, { pos: [0, 0], giro: -0.05, inclina: 0.02, cabeza: [0.02 + 0.03 * b, 0.02 + 0.05 * asoma, 0.02 + 0.10 * asoma + 0.05 * b], cara: { boca: 0.75, ancho: 0.074, linea: 1, ladeo: 0.4 } }, { respira: 0.4, manos: () => {
            const r = O.punto([0, -0.02, 0.62]); const pto = V3(r.x + 0.02 + 0.06 * baja, r.y - 0.75 - 0.16 * baja, r.z); const lad = -0.16 * asoma - 1.15 * baja; g.rotation.set(0.02, -0.04, lad); g.position.copy(pto).sub(V3(...g.mango).applyEuler(g.rotation)); g.updateMatrixWorld(true); /* gira sobre el puño: así destapa la cara sin que el brazo tenga que bajar */ const dedos = [-0.75, 0, 0.66]; const palma = [-0.66, 0, -0.75]; const off = centroPuño({ en: [0, 0, 0], dedos, palma, escala: escalaDe(O), lado: -1 }); return { manoI: { en: pto.sub(off).toArray(), dedos, palma, pose: 'puño', codo: [0.8, -1, -0.1] } }; } });
          cam2(...viaje(t, [[w('pantalla') - 0.06, [0.05, 2.05, 5.0], [0.05, 1.86, 0], 34], [w('porque'), [0.05, 2.05, 4.7], [0.05, 1.88, 0], 34], [FIN, [0.10, 2.16, 4.3], [0.12, 2.02, 0], 34]]));
        }, 0.20);
        const A = agenda(e); e.lado('dia', { madre: true }); A.lista.poner({ baja: 1, marca: FILA_HIJO, entra: 1, ondas: t }); const s = 0.003 * Math.sin(t * 88); posarConTelefono(M, t, { pos: LADO, giro: 0.12, inclina: 0.03, cabeza: [0.12 - 0.05 * b, mez(-0.02, 0.16, b), 0.06], cara: mezclar({ ceja: 0.2, cejaI: 0.4, cejaD: -0.3, enojo: 0.4, pena: 0.1, boca: -0.3, ancho: 0.050, linea: 1, abre: 0.84, mira: [-0.10, -0.42] }, { ceja: 0.55, enojo: 0.45, boca: -0.25, ancho: 0.052, linea: 1, abre: 1.05, mira: [0.42, 0.02] }, b), manoI: PECHO }, { parpadea: [5.0], manos: () => ({ manoD: sostener(M, -1, A.cel, { centro: V3(LADO[0] - 0.14 + s, 1.74, LADO[1] + 0.56), mira: [0.12, 0.25, 1], arriba: [0.05, 1, -0.10], angulo: 1.15, baja: 0.075, q: [0.010, -0.052, 0.098], pose: MOSTRAR, codo: [-0.6, -1, 0.1] }) }) }); brillo(M);
        const c = camara(...CAM_PARTIDA); V.enLlamada(0); V.poner(c, { ...PARTIDO, giro: -0.10 });
      }),
      plano({ tipo: 'PP', en: 'se' }, (camara, t) => {
        const A = agenda(e); const B = cosasBolso(e); e.lado('dia', { madre: true }); const llama = t > MARCA + 0.10; const va = sube(t, NO + 0.16, 0.28); const no = pulso(t, NO - 0.08, 0.30); const si = pulso(t, MARCA - 0.10, 0.30); const cel = llama ? B.marca : A.cel; cel.visible = true; if (llama) B.pant.ondas(t); A.lista.poner({ baja: 1, marca: FILA_HIJO, toca: si, entra: 1 - sube(t, NO + 0.08, 0.20), ondas: t }); const F = enFila(FILA_HIJO, 1, 0.20); const u = [mez(RECHAZA[0], F[0], va), mez(RECHAZA[1], F[1], va)]; const alza = 0.024 * (1 - Math.max(no, si)); const lev = sube(t, MARCA + 0.12, 0.4);
        posarConTelefono(M, t, { pos: ELLA, giro: -0.20, inclina: 0.02 - 0.03 * lev, cabeza: [0.12 - 0.06 * lev, -0.14, 0.02], cara: { ...FIRME, boca: mez(0.0, 0.40, lev), mira: [-0.26, -0.30] }, manoI: PECHO }, { manos: () => ({ manoD: sostenerConPulgar(M, -1, cel, { centro: V3(C.x - 0.06, C.y + 0.04, C.z), mira: [0.22, 0.08, 1], arriba: [0.05, 1, -0.10], codo: [-0.7, -1, 0.1], ...AGARRE_MEDIO }, u, alza) }) }); brillo(M, { reflejo: 1.3 });
        camara(...viaje(t, [[FIN - 0.06, ...deFrente(cel, { v: -0.05, d: 0.95, y: 620 })], [MARCA, ...deFrente(cel, { v: -0.05, d: 0.90, y: 600 })], [w.fin - 0.12, [-0.30, 2.28, 1.30], [-0.46, 2.12, -1.2], 34]]));
      }, { antes: 0.02 }),
    ],
  });
}
void habla; void boca;
