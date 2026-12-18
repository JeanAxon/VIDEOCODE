// Beat 05 — «EL COCHE DE 350 $» · Acto 2 (Hábito 1).
// Compra dinámica del coche: vendedor a la izquierda con la llave, Buffett y Don Danly a la derecha
// entregando el fajo de $350; el dinero vuela al vendedor y la llave a Buffett/Danly.
// SIEMBRA DEL GIRO: casa pequeña genérica al fondo (reutilizada en beats 9 y 10).
import {
  ease, tramo, mezcla, componerBeatPapel2D, crearAnillo, objeto,
} from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA, transicionBeatRevelado, poblarFondoRevelado,
  crearCocheClasico, crearCasaNormal, crearPlacaCifra,
  crearPersona, crearBilleteSimple, crearLlave,
} from '../utileria/revelado.js';

export const beat05 = componerBeatPapel2D({
  numero: 5,
  anclas: ANCLAS,
  fondo: PALETA.rosa,
  titular: { texto: 'EL COCHE DE 350 $', palabraAcento: '350 $', colorAcento: PALETA.rojo },
  bomba: { texto: '$350', fondo: PALETA.amarillo, color: PALETA.tinta, fs: 68 },
  transicion: transicionBeatRevelado(5),
  camara: (t, { tBomba }) => ({
    zoom: [1.10, 1.0],
    punch: [{ t: tBomba, amp: 0.08 }],
    sacudidas: [[tBomba, 0.14, 7]],
  }),
  construir({ capas, ctx }) {
    const fondoVivo = poblarFondoRevelado(capas, {
      semilla: 55,
      etiquetaEscena: 'ESCENA 1 · LA COMPRA',
      contadorHabito: '1/3',
    });
    const medio = capas.medio;
    const heroe = capas.heroe;
    const frente = capas.frente;

    // Siembra del giro: casa genérica pequeña al fondo
    const casaSiembra = crearCasaNormal(medio);

    // Vendedor (izquierda) vs Buffett & Danly (derecha)
    const vendedor = crearPersona(heroe, { camisa: PALETA.marron, gorra: true });
    const buffett = crearPersona(heroe, { camisa: PALETA.azulOscuro, gorra: false });
    const danly = crearPersona(medio, { camisa: PALETA.gris, gorra: false });

    const coche = crearCocheClasico(medio, { gris: false, polvo: true });

    // Fajo de billetes ($350) y llave que se intercambian
    const fajo = crearBilleteSimple(frente);
    const llave = crearLlave(frente);

    const humos = [0, 1].map(() => objeto(frente, `
      <svg width="48" height="48" viewBox="0 0 48 48">
        <circle cx="24" cy="24" r="18" fill="#FFFFFF" fill-opacity="0.72" stroke="${PALETA.tinta}" stroke-width="3"/>
      </svg>
    `, 48, 48, { sombra: 0 }));

    const placaTrato = crearPlacaCifra(frente, {
      texto: 'TRATO CERRADO',
      fondo: PALETA.verde,
      color: '#FFFFFF',
      fs: 34,
      relleno: '6px 18px 8px',
    });

    const anillo = crearAnillo(heroe, { color: PALETA.oro, grosor: 7 });
    const fx = crearFXPantalla(null, { ctx });

    return {
      fondoVivo, casaSiembra, vendedor, buffett, danly,
      coche, fajo, llave, humos, placaTrato, anillo, fx,
    };
  },
  render(o, t, { tBomba, duracion }) {
    o.fondoVivo.actualizar(t);

    const qIn = tramo(t, 0.05, 0.45, ease.out);
    // Casa sembrada al fondo (< 15% del héroe)
    o.casaSiembra.poner({ x: 118, y: 465, s: 0.33, op: 0.88 * qIn });

    // Coche en el centro-abajo
    o.coche.poner({ x: 360, y: 715 + Math.sin(t * 2.5) * 2.5, s: 0.88, op: qIn });

    // Vendedor a la izquierda, Buffett y Danly a la derecha
    o.vendedor.poner({ x: 140, y: 635 + Math.sin(t * 2.2) * 3, s: 0.92 * qIn, op: qIn });
    o.danly.poner({ x: 590, y: 620 + Math.sin(t * 2.2 + 1) * 3, s: 0.82 * qIn, op: qIn });
    o.buffett.poner({ x: 525, y: 640 + Math.sin(t * 2.2 + 0.5) * 3, s: 0.92 * qIn, op: qIn });

    // Intercambio dinámico: fajo de billetes vuela derecha -> izquierda; llave izquierda -> derecha
    const qTrato = tramo(t, duracion * 0.42, Math.max(duracion * 0.45 + 0.4, tBomba), ease.inOut);
    o.fajo.poner({
      x: mezcla(460, 195, qTrato),
      y: 560 - Math.sin(qTrato * Math.PI) * 70,
      r: mezcla(-12, 8, qTrato),
      s: 0.95 * qIn,
      op: qIn,
    });
    o.llave.poner({
      x: mezcla(195, 470, qTrato),
      y: 595 + Math.sin(qTrato * Math.PI) * 55,
      r: mezcla(0, -14, qTrato),
      s: 0.95 * qIn,
      op: qIn,
    });

    // Humo del capó
    o.humos.forEach((h, i) => {
      const ciclo = ((t * 0.65 + i * 0.5) % 1);
      h.poner({
        x: 470 + Math.sin(ciclo * 5 + i) * 10,
        y: 660 - ciclo * 75,
        s: 0.45 + ciclo * 0.55,
        op: (1 - ciclo) * 0.7 * qIn,
      });
    });

    const qP = tramo(t, tBomba - 0.05, tBomba + 0.25, ease.back);
    o.placaTrato.poner({ x: 360, y: 455, s: mezcla(0.5, 1.0, qP), op: qP });

    o.anillo.poner(t, tBomba, { x: 360, y: 560, r0: 40, r1: 210, dur: 0.35, col: PALETA.oro });
    if (t >= tBomba - 0.04 && t <= tBomba + 0.2) {
      o.fx.flash(tramo(t, tBomba - 0.02, tBomba + 0.16), { intensidad: 0.4, color: PALETA.amarillo });
    }
  },
});
