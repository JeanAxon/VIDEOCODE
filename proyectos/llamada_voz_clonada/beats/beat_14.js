// 14 · Otra noche, otra llamada: la amenaza vive dentro del celular. Sin colgar, avisa a la policía con el fijo y busca a su hijo.
import { armarBeat } from '../utileria/montaje.js';
import { palabras, sube, gesto, viaje } from '../utileria/animar.js';
import { planoCon, construirCon, COLORES } from '../utileria/actores.js';
import { otraNoche } from '../utileria/otra_noche.js';
import { lee, enElFijo } from '../utileria/cuadros_14.js';

const w = palabras('beat_14'); const CRUEL = w('crueles'); const AVISA = w('Avisa'); const BUSCA = w('busca'); const HIJO = w('hijo');
// La boca de él sigue la frase «te dicen que lo tienen secuestrado»: [segundo, abertura 0-4].
const BOCA = [[0, 1], [0.22, 3], [0.40, 2], [0.62, 4], [0.84, 0], [w('donde'), 2], [w('te'), 1], [w('dicen'), 4], [w('dicen') + 0.14, 1], [w('que'), 2], [w('lo'), 3], [w('tienen'), 2], [w('tienen') + 0.13, 4], [w('secuestrado'), 1], [w('secuestrado') + 0.16, 3], [w('secuestrado') + 0.32, 2], [w('secuestrado') + 0.48, 4], [w('secuestrado') + 0.66, 0], [AVISA, 2], [4.10, 4], [4.32, 1], [4.60, 3], [4.86, 0], [5.30, 3], [5.52, 1], [5.80, 4], [6.10, 0]];
const boca = (t) => BOCA.findLast((b) => t + 1e-3 >= b[0])[1];
// Tres teclas distintas: [segundo en que toca, columna, fila].
export const TECLAS = [[AVISA + 0.16, 2, 2], [AVISA + 0.46, 2, 0], [AVISA + 0.76, 1, 1]];
const TOMA = AVISA + 0.92; const LEVANTA = BUSCA + 0.02;
function dedo(t) {
  const i = Math.max(0, TECLAS.findLastIndex(([s]) => t >= s + 0.05)); const j = Math.min(TECLAS.length - 1, t >= TECLAS[i][0] + 0.05 ? i + 1 : i); const k = sube(t, TECLAS[i][0] + 0.05, 0.18); const [a, b] = [TECLAS[i], TECLAS[j]]; const cerca = Math.max(...TECLAS.map(([s]) => Math.max(0, 1 - Math.abs(t - s) / 0.10)));
  return { tecla: [a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], alza: 0.034 * (1 - cerca) };
}
export function crear(e) {
  const plano = planoCon(e); const N = () => otraNoche(e).encender();
  return armarBeat({
    id: 'beat_14', construir: construirCon(e), ambiente: 0.075,
    rotulos: [{ texto: 'OTRA NOCHE', de: 0, a: CRUEL - 0.02, y: 128, px: 62, ...COLORES.azul }, { texto: 'SI TE AMENAZAN', de: CRUEL, a: w('secuestrado') - 0.06, y: 128, px: 62, ...COLORES.rojo }, { texto: 'AVISA A LA POLICÍA', de: AVISA - 0.06, a: HIJO - 0.10, y: 122, px: 48, ...COLORES.azul }],
    planos: [
      plano({ tipo: 'PG', en: 'Hay' }, (camara, t) => {
        const n = N(); n.pantalla.poner(3 + t, boca(t), true); lee(n, t, { alza: sube(t, 0.05, 0.60), susto: gesto(t, CRUEL - 0.04, 0.30, 0.6) });
        camara(...viaje(t, [[0, [0.95, 2.35, 4.1], [-1.42, 2.02, -3.2], 34], [w('donde'), [0.70, 2.35, 3.0], [-1.34, 2.02, -3.2], 34]]));
      }),
      plano({ tipo: 'PP', en: 'donde' }, (camara, t) => {
        const n = N(); n.pantalla.poner(3 + t, boca(t)); lee(n, t, { susto: 1 }); const x = -1.02; const y = 1.80; const z = -2.21;
        camara(...viaje(t, [[w('donde'), [x - 0.02, y + 0.17, z + 1.02], [x + 0.01, y + 0.045, z], 34], [w('secuestrado'), [x - 0.03, y + 0.13, z + 0.76], [x + 0.01, y + 0.045, z], 34]]));
      }),
      plano({ tipo: 'PM', en: 'secuestrado' }, (camara, t) => {
        const n = N(); e.retrato.visible = false; /* asomaba tras su hombro como otra persona */ n.pantalla.poner(3 + t, boca(t), true); lee(n, t, { susto: 1, tapa: sube(t, w('secuestrado') + 0.06, 0.42), decide: sube(t, 3.36, 0.34), parpadea: [3.26] });
        camara(...viaje(t, [[w('secuestrado'), [-0.42, 2.25, 0.18], [-0.80, 2.10, -2.5], 34], [AVISA, [-0.46, 2.25, -0.13], [-0.80, 2.12, -2.5], 34]]));
      }),
      plano({ tipo: 'PG', en: 'Avisa' }, (camara, t) => {
        const n = N(); n.pantalla.poner(3 + t, boca(t), true); enElFijo(e, n, t, { ...dedo(t), suelta: sube(t, TOMA, 0.26), sube: sube(t, LEVANTA, 0.46), foto: sube(t, HIJO - 0.08, 0.36), habla: t > w('desde') + 0.08 && t < 6.90 ? Math.abs(Math.sin((t - w('desde')) * 11)) : 0, baja: sube(t, w('otro') - 0.05, 0.5), parpadea: [5.46] });
        camara(...viaje(t, [[AVISA - 0.06, [2.06, 2.52, 0.40], [-1.40, 1.90, -3.75], 34], [TOMA, [2.02, 2.51, 0.26], [-1.40, 1.90, -3.75], 34], [BUSCA + 0.20, [1.98, 2.49, 0.12], [-1.20, 1.90, -3.75], 34], [HIJO + 0.22, [2.10, 2.54, 1.55], [-0.93, 1.93, -3.8], 34], [w.fin, [1.98, 2.50, 1.25], [-0.93, 1.95, -3.8], 34]]));
      }),
    ],
  });
}
