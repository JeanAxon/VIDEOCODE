// beat_05 — «AFUERA» · Papel 2D Cinético (beatLadrillo + escena propia + ANCLAS)
// GUION: "Primer golpe: Luis y su pareja se separan. Sin escritura a su nombre, se queda afuera de la casa que pagó."
// Fase A: casa terminada; Luis y su pareja felices junto a la puerta.
// Fase B (AFUERA): la pareja se separa; el personaje se va con la maleta y la escritura queda cerrada con candado.
// Fase C: el personaje afuera camina hacia el borde y Luis se queda mirando, temblando.
// Elementos nombrados: Luis, pareja, escritura, afuera, casa.
import { C, T_BOMBA, beatLadrillo, tiemposDe, tramo, ease, mezcla, clamp01, temblor } from '../utileria/ladrillos_base.js';
import { construirEscena, animarEscena } from '../utileria/escenaBeat.js';
import { crearCasaLadrillos, crearPersonajeObra, crearCandado, crearMaleta } from '../utileria/ladrillos_props.js';

export const beat05 = beatLadrillo(5, {
  semilla: 5,
  fondo: C.arenaTrampa,
  construir({ capas, sincro }) {
    const esc = construirEscena(capas, {
      numero: 5,
      prop: (p) => crearCasaLadrillos(p, { etiqueta: 'SUEGROS' }),
      etiqueta: '',
      semilla: 5,
    });
    const luis = crearPersonajeObra(capas.heroe, { casco: false, camisa: C.terracota });
    const pareja = crearPersonajeObra(capas.heroe, { casco: false, camisa: C.verde });
    const candado = crearCandado(capas.heroe, { color: C.rojo, etiqueta: 'ESCRITURA', sombra: 5 });
    const maleta = crearMaleta(capas.frente);
    return {
      ...esc,
      casa: esc.elemento,
      luis,
      pareja,
      candado,
      maleta,
      tB: T_BOMBA[5],
      T: tiemposDe(sincro, {
        luis: ['Luis', 0.73], pareja: ['pareja', 1.65], separan: ['separan.', 2.27],
        escritura: ['escritura', 3.29], afuera: ['afuera', 5.07], pago: ['pagó.', 6.09],
      }),
    };
  },
  render(o, t, ctx) {
    const tBomba = Number.isFinite(ctx && ctx.tBomba) ? ctx.tBomba : T_BOMBA[5];
    const duracion = Number.isFinite(ctx && ctx.duracion) ? ctx.duracion : 4;
    o.fondo.actualizar(t);
    o.motas.poner(t);
    animarEscena(o, t, { tBomba, duracion, x: 360, y: 660 });

    o.casa.apilarLadrillos(1);

    // Fase A: Luis y su pareja felices junto a la puerta.
    const antes = t < tBomba;
    const seVa = mezcla(0, 120, tramo(t, tBomba, tBomba + 1.0, ease.lineal));
    const vivoPareja = t < tBomba + 1.6;
    const golpe = temblor(t, tBomba, { dur: 0.34, amp: 3 });
    o.luis.gesto(antes ? 'senala' : 'asustado');
    o.pareja.gesto(antes ? 'calma' : 'triste');
    o.luis.poner({ x: 240, y: 700 + golpe.y, s: 0.6, r: golpe.r });
    o.pareja.poner({
      x: vivoPareja ? 470 + seVa : 600,
      y: 700 + (seVa > 0 ? 8 : 0) + golpe.y,
      sx: vivoPareja ? (seVa > 60 ? -1 : 1) * 0.6 : -0.6,
      sy: 0.6,
      r: vivoPareja ? golpe.r : 0,
      op: vivoPareja ? 1 : 0.01,
    });

    // Escritura con candado en la puerta; en la bomba el candado se clava (clank_metal).
    const qCandado = clamp01(tramo(t, 0, tBomba + 0.5, ease.lineal));
    o.candado.poner({
      x: 360,
      y: 700,
      s: 0.5 * qCandado,
      r: Math.sin(t * 40) * (t >= tBomba && t < tBomba + 0.35 ? 6 : 0),
    });

    // Maleta del personaje que se queda afuera.
    const xMaleta = vivoPareja ? 440 + seVa : 570;
    o.maleta.poner({
      x: xMaleta,
      y: 745 + Math.sin(t * 2.5) * 2,
      s: vivoPareja ? 0.7 : 0.01,
      r: vivoPareja ? Math.sin(t * 3) * 3 : 0,
    });

    o.flash.poner(t, tBomba, { dur: 0.2, max: 0.4 });
    o.impacto.golpear(t, tBomba, { x: 360, y: 620, radio: 260 });
  },
});
