// beat_08 — «PARTE» · Papel 2D Cinético (beatLadrillo + escena propia + ANCLAS)
// GUION: "De pronto un cuñado que nunca puso un ladrillo exige su parte o pide que vendan la casa completa."
// Fase A: casa entera; dos constructores traen ladrillos; el cuñado descansa con cartel «0 LADRILLOS».
// Fase B (PARTE): una mano jala una rebanada entera hacia el cuñado y clava el letrero SE VENDE.
// Fase C: el letrero oscila con el viento y el cuñado levanta una moneda.
// Elementos nombrados: cuñado, ladrillo, parte, casa completa, vende.
import { C, T_BOMBA, beatLadrillo, tiemposDe, tramo, ease, mezcla, clamp01 } from '../utileria/ladrillos_base.js';
import { construirEscena, animarEscena } from '../utileria/escenaBeat.js';
import { crearCasaLadrillos, crearPersonajeObra, crearCartelJardin, crearMoneda, crearMano, crearEtiqueta } from '../utileria/ladrillos_props.js';

export const beat08 = beatLadrillo(8, {
  semilla: 8,
  fondo: C.salmonAlerta,
  construir({ capas, sincro }) {
    const esc = construirEscena(capas, {
      numero: 8,
      prop: (p) => crearPersonajeObra(p, { casco: false, camisa: C.rojo }),
      etiqueta: 'PARTE',
      semilla: 8,
    });
    const casa = crearCasaLadrillos(capas.heroe);
    const constructores = [0, 1].map((i) => crearPersonajeObra(capas.heroe, { casco: true, camisa: C.azulLey }));
    const cartel = crearCartelJardin(capas.frente, { texto: 'SE VENDE', color: C.rojo });
    const moneda = crearMoneda(capas.frente);
    const mano = crearMano(capas.frente);
    return {
      ...esc,
      cuñado: esc.elemento,
      casa,
      constructores,
      cartel,
      moneda,
      mano,
      tB: T_BOMBA[8],
      T: tiemposDe(sincro, {
        cuñado: ['cuñado', 0.87], ladrillo: ['ladrillo', 1.93], parte: ['parte,', 2.75], vendan: ['vendan', 3.93], completa: ['completa.', 4.49],
      }),
    };
  },
  render(o, t, ctx) {
    const tBomba = Number.isFinite(ctx && ctx.tBomba) ? ctx.tBomba : T_BOMBA[8];
    const duracion = Number.isFinite(ctx && ctx.duracion) ? ctx.duracion : 5.6;
    o.fondo.actualizar(t);
    o.motas.poner(t);
    animarEscena(o, t, { tBomba, duracion, x: 550, y: 670 });

    // Fase A: casa entera y constructores con ladrillos.
    const sCasa = 0.72 * clamp01(tramo(t, 0, 0.7, ease.lineal));
    o.casa.apilarLadrillos(sCasa > 0.001 ? 1 : 0);
    o.casa.poner({ x: 270, y: 650, s: sCasa });
    o.constructores.forEach((c, i) => {
      c.gesto('construye');
      c.poner({ x: 150 + i * 70, y: 720, s: 0.55, r: Math.sin(t * 2 + i) * 2 });
    });

    // Cuñado: sin ladrillo, brazos cruzados, gestiona la parte ajena.
    o.cuñado.gesto(t < tBomba ? 'rechaza' : 'toma');
    // animarEscena ya posiciona al cuñado; respiración incluida en Fase C.

    // Fase B: la mano jala una rebanada hacia el cuñado.
    const qCorte = tramo(t, tBomba, tBomba + 0.6, ease.lineal);
    o.casa.partirEnCuatro(qCorte, { separacion: 50 });
    const jala = clamp01(qCorte);
    const xReb3 = 384 + 60 * jala;
    o.casa.P.reb3.poner({ x: xReb3 + Math.sin(t * 2) * 2, y: 642 + Math.cos(t * 1.8) * 2, r: 5 * jala + Math.sin(t) * 2 });
    o.mano.poner({ x: 400 + 40 * jala, y: 650, s: 0.55 * (0.3 + 0.7 * jala), r: -10 * jala, op: clamp01(jala * 2) });

    // Cartel SE VENDE clavado en el césped.
    const qCartel = tramo(t, tBomba + 0.1, tBomba + 0.5, ease.lineal);
    o.cartel.poner({
      x: 440,
      y: 800 + Math.sin(t * 1.7) * 4,
      s: clamp01(qCartel * 2.5),
      r: -3 + Math.sin(t * 1.4) * 2,
      op: clamp01(qCartel * 2),
    });

    // Moneda para el cuñado.
    o.moneda.poner({ x: 550, y: 660 + Math.sin(t * 3) * 3, s: 0.5, r: t * 10 });
    o.flash.poner(t, tBomba, { dur: 0.2, max: 0.4 });
    o.impacto.golpear(t, tBomba, { x: 360, y: 600, radio: 260 });
  },
});
