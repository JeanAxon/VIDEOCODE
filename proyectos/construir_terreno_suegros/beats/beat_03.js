// beat_03 — «DUEÑO» · LOS LADRILLOS SIN NOMBRE
// GUION: "Imagina a Luis: ocho años mandando dólares, con todos los recibos del cemento. Pero una factura no te hace dueño."
// Fase A: Luis (personaje) celebra con los recibos del cemento y las monedas (dólares) que envía.
// «Pero»: gesto de susto. Fase B (DUEÑO): equis roja en dos trazos sobre los recibos (tachon_marcador) + polvo.
// Fase C: los recibos se inclinan y se van viento.
// Elementos nombrados: Luis, dólares, recibos, factura, dueño.
import {
  C,
  T_BOMBA,
  beatLadrillo,
  poblarFondoObra,
  crearFlash,
  crearImpacto,
  crearMotas,
  crearParticulas,
  tiemposDe,
  tramo,
  ease,
  mezcla,
  clamp01,
} from '../utileria/ladrillos_base.js';
import { construirEscena, animarEscena } from '../utileria/escenaBeat.js';
import { crearPersonajeObra, crearRecibosVolando, crearMoneda, crearEtiqueta } from '../utileria/ladrillos_props.js';

export const beat03 = beatLadrillo(3, {
  fondo: C.cremaPlano,
  construir({ capas, sincro }) {
    const esc = construirEscena(capas, {
      numero: 3,
      prop: (p) => crearPersonajeObra(p, { casco: true, camisa: C.azulLey }),
      etiqueta: 'DUEÑO',
      semilla: 3,
    });
    const recibos = crearRecibosVolando(capas.heroe);
    const monedas = [0, 1, 2].map(() => crearMoneda(capas.frente));
    const polvo = crearParticulas(capas.frente, 8, 'cuadro', { colores: [C.cemento, C.blanco, '#EADFC6'] });
    return {
      ...esc,
      recibos,
      monedas,
      polvo,
      tB: T_BOMBA[3],
      T: tiemposDe(sincro, {
        luis: ['Luis', 0.73],
        dolares: ['dólares', 2.17],
        recibos: ['recibos', 3.49],
        cemento: ['cemento', 4.01],
        pero: ['Pero', 4.73],
        factura: ['factura', 5.15],
        dueno: ['dueño', 6.21],
      }),
    };
  },
  render(o, t, ctx) {
    const { tBomba, duracion } = ctx;
    const T = o.T;
    o.fondo.actualizar(t);
    o.motas.poner(t);
    animarEscena(o, t, { tBomba, duracion, x: 360, y: 610 });

    // Luis: celebra mientras envía dólares; con el «Pero» queda serio.
    o.elemento.gesto(t < T.pero ? 'construye' : 'triste');
    o.elemento.poner({ x: 360, y: 610, s: 0.72 });

    // Recibos del cemento: brotan en abanico con las palabras.
    o.recibos.poner({ x: 360, y: 560 });
    o.recibos.entrar(tramo(t, T.recibos, T.cemento + 0.5, ease.lineal));

    // Monedas (dólares de las remesas) saltan al decir «dólares».
    o.monedas.forEach((m, i) => {
      const t0 = T.dolares + i * 0.14;
      const u = tramo(t, t0, T.dolares + 0.9, ease.lineal);
      const vivo = t >= t0 && t < T.dolares + 0.9;
      m.poner({
        x: 360 + Math.sin(t * 9 + i) * 14,
        y: vivo ? 540 - u * 150 : 700,
        s: vivo ? 0.5 + 0.3 * Math.sin(t * 12 + i * 4) : 0.01,
        op: vivo ? clamp01(u * 3) : 0,
      });
    });

    // Fase B: la equis roja se dibuja en dos trazos reales sobre los recibos (golpe en tBomba).
    o.recibos.tachar(tramo(t, tBomba, tBomba + 0.55, ease.lineal));
    o.recibos.inclinar(mezcla(0, -10, tramo(t, tBomba, tBomba + 0.35, ease.lineal)));
    o.impacto.golpear(t, tBomba, { x: 360, y: 560, radio: 280 });
    o.polvo.poner(t, tBomba, {
      origen: { x: 360, y: 560 },
      vel: [140, 300],
      ang: [-Math.PI, 0],
      g: 240,
      vida: 0.7,
      semilla: 11,
    });
    o.flash.poner(t, tBomba, { dur: 0.2, max: 0.45 });
  },
});
