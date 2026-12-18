// Beat 12 — «TRUCO 2: BENEFICIARIOS POD» · Acto 3 Menta (Formulario POD x5 beneficiarios → $1,250,000 regla FDIC 2024).
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, mezcla, lim,
} from '../utileria/quiebraV2.js';
import {
  crearFormularioPOD, crearOdometroCobertura, crearLluviaMonedas, crearSelloImpacto,
} from '../utileria/componentesUsa.js';

export const beat12 = armarBeat(12, {
  fxImpacto: true,
  sacudidaFuerte: true,
  camara(t, { palabra, tBomba, duracion }) {
    const tMillon = palabra('millon', 0, 10.06);
    const closeup = t < tMillon - 0.35
      ? { tIni: tBomba, tFin: tMillon - 0.38, orig: [250, 560], zoom: 1.13, vuelta: true }
      : { tIni: tMillon - 0.20, tFin: duracion - 0.24, orig: [518, 565], zoom: 1.18, vuelta: true };
    return {
      closeup,
      punch: [
        { t: tBomba, amp: 0.075 },
        { t: palabra('cubre', 0, 6.94), amp: 0.055 },
        { t: tMillon, amp: 0.09 },
      ],
    };
  },
  construir(esc) {
    const { capas } = esc;
    const decor = poblarFondoPapel(capas, { semilla: 112, acento: C.oro });
    const lluvia = crearLluviaMonedas(capas.medio, { n: 8, semilla: 122 });
    const form = crearFormularioPOD(capas.heroe);
    const odo = crearOdometroCobertura(capas.heroe, { titulo: 'COBERTURA POD', valor: '$250,000', sub: 'REGLA FDIC 2024', color: C.oro, ancho: 274, alto: 184 });
    const sello = crearSelloImpacto(capas.frente, { texto: '5 × $250K', color: C.verde, textoColor: C.blanco });
    const anillo = crearAnillo(capas.frente, { color: C.oro, grosor: 8 });
    return { decor, lluvia, form, odo, sello, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    const tBenef = palabra('beneficiarios', 0, 2.28);
    const tCubre = palabra('cubre', 0, 6.94);
    const tMillon = palabra('millon', 0, 10.06);

    o.decor.actualizar(t);
    o.lluvia.actualizar(t, { xMin: 80, xMax: 630, yMin: 360, alto: 410, vel: 130, op: 0.75 });

    const qEnt = tramo(t, 0.0, 0.45, ease.out);
    const qForm = tramo(t, tBenef - 0.16, tBomba + 0.30, ease.inOut);
    const qOdo = tramo(t, tCubre - 0.25, tMillon + 0.35, ease.out);
    const qSello = tramo(t, tMillon - 0.16, tMillon + 0.32, ease.back);

    // Beneficiarios se encienden progresivamente de 1 a 5
    const marcados = Math.min(5, Math.max(1, Math.round(1 + 4 * lim(qOdo))));
    o.form.ponerMarcados(marcados);
    o.form.poner({
      x: mezcla(360, 224, lim(tramo(t, tCubre - 0.35, tCubre + 0.25, ease.inOut))),
      y: 572 + Math.sin(t * 2.1) * 4,
      s: mezcla(0.98, 0.88, lim(tramo(t, tCubre - 0.35, tCubre + 0.25, ease.inOut))) * qEnt,
      r: -2 + Math.sin(t * 1.6) * 1.1,
      op: 1,
    });

    // Odómetro sube de $250,000 → $1,250,000
    const vals = ['$250,000', '$500,000', '$750,000', '$1.00M', '$1.25M'];
    o.odo.ponerLectura(vals[marcados - 1], marcados / 5);
    o.odo.poner({
      x: mezcla(660, 536, lim(tramo(t, tCubre - 0.35, tCubre + 0.25, ease.inOut))),
      y: 544 + Math.cos(t * 2.5) * 4,
      s: 0.45 + 0.55 * lim(tramo(t, tCubre - 0.35, tCubre + 0.25, ease.back)),
      r: 2,
      op: lim(tramo(t, tCubre - 0.35, tCubre + 0.1, ease.out)),
    });

    o.sello.poner({
      x: 534,
      y: 688,
      s: 0.42 + 0.46 * lim(qSello),
      r: -7 + Math.sin(t * 4) * 1.5,
      op: lim(qSello * 1.4),
    });

    o.anillo.poner(t, tMillon, { x: 536, y: 550, r0: 36, r1: 225, dur: 0.45 });
  },
});
