// beat_17 — «PLEITO» · Papel 2D Cinético (beatLadrillo + escena propia + ANCLAS)
// GUION: "Una charla incómoda hoy evita un pleito de diez años. Guarda estos tres papeles. ¿Construirías en terreno de tus suegros, o prefieres rentar? Y antes del próximo ladrillo, recuerda:"
//
// Fase A: los tres papeles (con el candado #3 del bucle abierto) aparecen guardados.
// Fase B (PLEITO): cartel «¿CONSTRUIR O RENTAR?» con íconos de casa y llave.
// Fase C: el reloj marca el tictac final y la casita vuelve al encuadre del Frame 0 (loop a B01).
// Elementos nombrados: pleito, tres papeles, construir vs rentar, próximo ladrillo.
import { C, T_BOMBA, beatLadrillo, tiemposDe, tramo, ease, mezcla, clamp01, circ, linea, svgObj } from '../utileria/ladrillos_base.js';
import { construirEscena, animarEscena } from '../utileria/escenaBeat.js';
import { crearCandadosPapel, crearCartelJardin, crearIconosPregunta, crearCasaLadrillos } from '../utileria/ladrillos_props.js';

export const beat17 = beatLadrillo(17, {
  semilla: 17,
  fondo: C.planoOscuro,
  construir({ capas, sincro }) {
    const esc = construirEscena(capas, {
      numero: 17,
      prop: (p) => crearCandadosPapel(p),
      etiqueta: 'PLEITO',
      tono: 'oscuro',
      semilla: 17,
    });
    const cartel = crearCartelJardin(capas.frente, { texto: '¿CONSTRUIR O RENTAR?', color: C.amarillo, fs: 26, w: 460, h: 150 });
    const iconos = crearIconosPregunta(capas.heroe);
    const reloj = svgObj(
      capas.frente,
      100,
      100,
      circ(50, 50, 36, '#F3E7C2', { trazo: 4 }) + circ(50, 50, 30, 'none', { trazo: 2 }) + linea(50, 50, 50, 22, C.tinta, { ancho: 4 }) + circ(50, 50, 4, C.tinta, { trazo: 0 }),
      { sombra: 4 }
    );
    const casa = crearCasaLadrillos(capas.heroe);
    return {
      ...esc,
      papeles: esc.elemento,
      cartel,
      iconos,
      reloj,
      casa,
      tB: T_BOMBA[17],
      T: tiemposDe(sincro, {
        charla: ['Una', 0.05], pleito: ['pleito', 2.05], guarda: ['Guarda', 3.47], papeles: ['papeles.', 4.21],
        construiras: ['¿Construirías', 4.93], rentar: ['rentar?', 7.39], recuerda: ['recuerda:', 9.55],
      }),
    };
  },
  render(o, t, ctx) {
    const tBomba = Number.isFinite(ctx && ctx.tBomba) ? ctx.tBomba : T_BOMBA[17];
    const duracion = Number.isFinite(ctx && ctx.duracion) ? ctx.duracion : 10.3667;
    o.fondo.actualizar(t);
    o.motas.poner(t);
    animarEscena(o, t, { tBomba, duracion, x: 360, y: 430 });

    // Papeles guardados: el candado 3 (???) queda latiendo como en B04.
    if (t >= tBomba) {
      const s3 = 1 + 0.18 * Math.sin(t * 5);
      ['pergamino2', 'arco2', 'candado2'].forEach((k) => o.papeles.P[k].poner({ x: o.papeles.P[k].cx, s: s3 }));
    }

    // Cartel y íconos: construir o rentar.
    const qCartel = tramo(t, tBomba, tBomba + 0.6, ease.lineal);
    o.cartel.poner({
      x: 360,
      y: 670,
      s: clamp01(qCartel * 3),
      r: -4 + 4 * qCartel,
      op: clamp01(qCartel * 2.5),
    });
    const qIconos = tramo(t, tBomba + 0.35, tBomba + 0.9, ease.lineal);
    o.iconos.poner({
      x: 360,
      y: 790,
      s: clamp01(qIconos * 2.5),
      r: Math.sin(t * 1.5) * 1.5,
      op: clamp01(qIconos * 3),
    });

    // Reloj: tictac final.
    o.reloj.poner({ x: 625, y: 370, s: 0.5, r: t * 80 });

    // Últimos frames: la casita vuelve al encuadre del Frame 0 (loop a B01).
    const qLoop = tramo(t, duracion - 2.2, duracion, ease.lineal);
    if (qLoop > 0.001) {
      o.casa.apilarLadrillos(qLoop);
      o.casa.poner({ x: 360, y: 661, s: 0.82 * qLoop, r: Math.sin(t * 1.2) * 1.5, op: qLoop });
    }

    o.flash.poner(t, tBomba, { dur: 0.2, max: 0.4 });
    o.impacto.golpear(t, tBomba, { x: 360, y: 430, radio: 260 });
  },
});
