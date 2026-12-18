// beat_16 — «FIRMA» · Papel 2D Cinético (beatLadrillo + escena propia + ANCLAS)
// GUION: "Regla de oro: nunca pongas un ladrillo donde no puedas poner tu firma."
// Fase A: el ladrillo gigante baja al terreno y se detiene; la escritura espera abajo.
// Fase B (FIRMA): la pluma traza la firma sobre la escritura.
// Fase C: el ladrillo cae suavemente con el check verde; silencio táctico.
// Elementos nombrados: ladrillo, firma.
import { C, T_BOMBA, beatLadrillo, tiemposDe, tramo, ease, mezcla, clamp01 } from '../utileria/ladrillos_base.js';
import { construirEscena, animarEscena } from '../utileria/escenaBeat.js';
import { crearLadrillo, crearManoPluma, crearEscrituraNotarial, crearCheck } from '../utileria/ladrillos_props.js';

export const beat16 = beatLadrillo(16, {
  semilla: 16,
  fondo: C.cremaPlano,
  construir({ capas, sincro }) {
    const esc = construirEscena(capas, {
      numero: 16,
      prop: (p) => crearLadrillo(p, { w: 210, h: 92, color: C.terracota, sombra: 8 }),
      etiqueta: 'FIRMA',
      semilla: 16,
    });
    const pluma = crearManoPluma(capas.frente);
    const escritura = crearEscrituraNotarial(capas.heroe);
    const check = crearCheck(capas.frente, { d: 100, color: C.verde });
    return {
      ...esc,
      ladrillo: esc.elemento,
      pluma,
      escritura,
      check,
      tB: T_BOMBA[16],
      T: tiemposDe(sincro, {
        regla: ['Regla', 0.05], nunca: ['nunca', 1.45], pongas: ['pongas', 1.69], ladrillo: ['ladrillo', 2.23],
        donde: ['donde', 2.55], puedas: ['puedas', 2.97], poner: ['poner', 3.25], firma: ['firma.', 3.59],
      }),
    };
  },
  render(o, t, ctx) {
    const tBomba = Number.isFinite(ctx && ctx.tBomba) ? ctx.tBomba : T_BOMBA[16];
    const duracion = Number.isFinite(ctx && ctx.duracion) ? ctx.duracion : 4.4667;
    o.fondo.actualizar(t);
    o.motas.poner(t);

    // Ladrillo gigante: entra desde arriba, se detiene en la bomba y cae tras la firma.
    const ent = clamp01(tramo(t, 0, 0.5, ease.lineal));
    const cae = t > tBomba + 0.75 ? (t - tBomba - 0.75) * 7 : 0;
    o.elemento.poner({
      x: 360,
      y: 290 + (1 - ent) * 90 + Math.sin(t * 1.8 + 5) * 3 + cae,
      s: 0.85 * Math.max(0.01, ent) * (1 + 0.03 * Math.sin(t * 2.2)),
      r: Math.sin(t * 1.4) * 1.5,
    });

    // Escritura debajo del ladrillo.
    o.escritura.poner({ x: 250, y: 640, s: 0.55 * (1 + 0.04 * Math.sin(t * 2)), r: Math.sin(t * 1.3) * 1 });

    // Pluma y firma: la firma se traza en la bomba.
    o.pluma.poner({ x: 505, y: 430, s: 0.5, r: Math.sin(t * 1.1) * 2 });
    const qFirma = tramo(t, tBomba, tBomba + 1.1, ease.lineal);
    o.pluma.trazarFirma(qFirma);

    // Check verde una vez firmado.
    const qCheck = tramo(t, tBomba + 1.05, tBomba + 1.6, ease.lineal);
    o.check.poner({ x: 360, y: 800, s: clamp01(qCheck * 2.5), r: Math.sin(t * 3) * 2, op: clamp01(qCheck * 3) });
    o.check.trazar(clamp01(qCheck * 3));

    o.flash.poner(t, tBomba, { dur: 0.2, max: 0.4 });
    o.impacto.golpear(t, tBomba, { x: 360, y: 290, radio: 260 });
  },
});
