// beat_04 — «TERCERO» · LOS LADRILLOS SIN NOMBRE (bucle abierto: el papel 3 llega encadenado con «???»)
// GUION: "Había tres papeles que lo protegían. El tercero casi nadie lo conoce, y te lo muestro al final."
// Fase A: el bloque cae y, con «tres papeles», caen en cascada los tres pergaminos sobre la mesa notarial.
// Fase B (TERCERO): el candado 3 crece de golpe, vibra y lanza ondas rojas.
// Fase C: los papeles 1 y 2 se atenúan; el 3 sigue latiendo y suelta interrogantes.
// Elementos nombrados: tres papeles, tercero.
import {
  C,
  T_BOMBA,
  beatLadrillo,
  poblarFondoObra,
  crearFlash,
  crearImpacto,
  crearAnillo,
  crearMotas,
  crearParticulas,
  rect,
  texto,
  svgObj,
  clamp01,
  ease,
  tramo,
  mezcla,
  latido,
  tiemposDe,
} from '../utileria/ladrillos_base.js';
import { crearCandadosPapel } from '../utileria/ladrillos_props.js';

const Y_MESA = 742;
const Y_PAPELES = Y_MESA - 262 + 137.5;
const Y_BLOQUE = 802;
const X_CANDADO3 = 570;
const Y_CANDADO3 = Y_PAPELES + 101.5;

export const beat04 = beatLadrillo(4, {
  fondo: C.cremaPlano,
  camara: { sacudidas: [[T_BOMBA[4], 0.3, 5]] },
  construir({ capas, sincro }) {
    const fondo = poblarFondoObra(capas, { rejilla: false, barrio: false, suelo: false, rayos: { color: C.doradoClaro, alfa: 0.28, cantidad: 14 } });
    const mesa = svgObj(
      capas.medio,
      720,
      130,
      rect(0, 0, 720, 36, '#C9A26B') + rect(0, 0, 720, 9, '#E0BE8A', { trazo: 0 }) +
        rect(44, 36, 56, 94, '#A9714B', { rx: 6 }) + rect(620, 36, 56, 94, '#A9714B', { rx: 6 }),
      { sombra: 6 }
    );
    const bloque = svgObj(
      capas.heroe,
      120,
      72,
      rect(6, 6, 108, 60, C.cemento, { rx: 6 }) + rect(22, 20, 30, 32, '#B5BEC9', { rx: 4 }) + rect(68, 20, 30, 32, '#B5BEC9', { rx: 4 }),
      { sombra: 6 }
    );
    const papeles = crearCandadosPapel(capas.heroe);
    const curiosos = [0, 1, 2].map(() => svgObj(capas.heroe, 50, 70, texto(25, 58, '?', { fs: 66, color: C.rojo }), { sombra: 4 }));
    const ondas = crearAnillo(capas.frente, { color: C.rojo, grosor: 8 });
    const motas = crearMotas(capas.frente, 8, {
      colores: [C.doradoClaro, C.blanco], forma: 'circulo', tam: 6, vel: 16, zona: { x0: 80, x1: 640, y0: 420, y1: 800 }, semilla: 5,
    });
    const polvoBloque = crearParticulas(capas.frente, 7, 'cuadro', { colores: [C.cemento, C.blanco] });
    const polvo = [0, 1, 2].map(() => crearParticulas(capas.frente, 7, 'cuadro', { colores: [C.blanco, '#EADFC6'] }));
    const impacto = crearImpacto(capas.frente, { color: C.rojo, chispas: [C.rojo, C.amarillo, C.tinta], n: 12 });
    const flash = crearFlash(capas.frente, C.rojo);
    return {
      fondo, mesa, bloque, papeles, curiosos, ondas, motas, polvoBloque, polvo, impacto, flash,
      tB: T_BOMBA[4],
      T: tiemposDe(sincro, {
        poner: ['poner', 0.57], bloque: ['bloque', 1.11], hay: ['hay', 1.33], papeles: ['papeles', 1.89], protegen: ['protegen', 2.41],
      }),
    };
  },
  render(o, t) {
    const { tB, T } = o;
    o.fondo.actualizar(t);
    o.mesa.poner({ x: 360, y: Y_MESA });
    o.motas.poner(t);

    // «poner el primer bloque»: el bloque cae delante de la mesa con polvo.
    const qBloque = tramo(t, T.poner, T.bloque, ease.lineal);
    o.bloque.poner({
      x: 100,
      y: mezcla(470, Y_BLOQUE, ease.rebote(qBloque)),
      r: mezcla(-14, 0, ease.out(qBloque)),
      op: clamp01(qBloque * 4),
    });
    o.polvoBloque.poner(t, T.poner + 0.2, {
      origen: { x: 100, y: Y_BLOQUE + 28 }, vel: [90, 220], ang: [-Math.PI * 0.85, -Math.PI * 0.15], g: 300, vida: 0.45, semilla: 8,
    });

    // «hay tres papeles»: los pergaminos caen en cascada sobre la mesa.
    o.papeles.poner({ x: 360, y: Y_PAPELES });
    const caidas = [T.hay + 0.02, T.papeles + 0.01, T.protegen - 0.06];
    caidas.forEach((t0, i) => {
      o.papeles.entrar(i, tramo(t, t0, t0 + 0.38, ease.lineal));
      o.polvo[i].poner(t, t0 + 0.26, {
        origen: { x: [150, 360, 570][i], y: Y_MESA - 4 }, vel: [80, 200], ang: [-Math.PI * 0.85, -Math.PI * 0.15], g: 300, vida: 0.4, semilla: 3 + i,
      });
    });

    // Fase B: el candado 3 crece de golpe y vibra; los papeles 1 y 2 se atenúan.
    if (t >= tB) {
      const crece = ease.back(tramo(t, tB, tB + 0.25, ease.lineal));
      const vibra = tramo(t, tB, tB + 0.06, ease.lineal) * (1 - tramo(t, tB + 0.35, tB + 0.7, ease.lineal));
      const s3 = (1 + 0.22 * crece) * latido(t, { amplitud: 0.035, periodo: 0.8 });
      const dx3 = Math.sin(t * 46) * 9 * vibra;
      ['pergamino2', 'arco2', 'candado2'].forEach((k) => o.papeles.P[k].poner({ x: o.papeles.P[k].cx + dx3, s: s3 }));
      [0, 1].forEach((i) => o.papeles.atenuar(i, mezcla(1, 0.42, tramo(t, tB + 0.3, tB + 0.8, ease.lineal))));
    }

    // Ondas rojas periódicas desde el candado 3 e interrogantes que se escapan hasta el final.
    const fase = t >= tB ? (t - tB) % 0.42 : 0;
    o.ondas.poner(t, t >= tB ? t - fase : tB + 1, { x: X_CANDADO3, y: Y_CANDADO3, r0: 30, r1: 150, dur: 0.42, col: C.rojo });
    o.curiosos.forEach((c, i) => {
      const u = (((t - tB - 0.3) / 0.95 + i / 3) % 1 + 1) % 1;
      const vivo = t > tB + 0.3;
      c.poner({
        x: X_CANDADO3 + Math.sin(u * 6.28 + i * 2) * 46,
        y: Y_PAPELES + 60 - u * 170,
        r: Math.sin(u * 5 + i) * 18,
        s: 0.6 + 0.5 * Math.sin(u * Math.PI),
        op: vivo ? Math.sin(u * Math.PI) : 0,
      });
    });

    o.flash.poner(t, tB, { dur: 0.2, max: 0.32 });
    o.impacto.golpear(t, tB, { x: X_CANDADO3, y: Y_CANDADO3, radio: 200 });
  },
});
