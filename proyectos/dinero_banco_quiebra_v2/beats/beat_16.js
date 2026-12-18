// Beat 16 — «PASOS 2 Y 3: DIRECTO Y POD» · Acto 4 Crema (Fondo de emergencia directo + activar POD + dividir en 2 bancos).
import {
  armarBeat, C, objeto, FUENTE, poblarFondoPapel, crearAnillo,
  ease, tramo, mezcla, lim,
} from '../utileria/quiebraV2.js';
import {
  crearBancoUSA, crearTelefonoApp, crearSelloImpacto, crearLluviaMonedas,
} from '../utileria/componentesUsa.js';

/** Cinta dorada POD ACTIVO (290×68). */
function crearBadgePodActivo(padre) {
  const html = `<svg width="296" height="72" viewBox="0 0 296 72" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="6" y="6" width="284" height="60" rx="18" fill="${C.oro}" stroke="${C.tinta}" stroke-width="5.5"/>
    <circle cx="42" cy="36" r="16" fill="${C.verde}" stroke="${C.tinta}" stroke-width="4"/>
    <path d="M34 36 L40 42 L51 29" fill="none" stroke="${C.blanco}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="168" y="45" text-anchor="middle" font-weight="900" font-size="25" fill="${C.tinta}">POD ACTIVO</text>
  </svg>`;
  return objeto(padre, html, 296, 72, { sombra: 7 });
}

export const beat16 = armarBeat(16, {
  fxImpacto: true,
  camara(t, { palabra, tBomba, duracion }) {
    const tApp = palabra('app', 0, 4.66);
    const closeup = t < tBomba - 0.25
      ? { tIni: tApp - 0.20, tFin: tBomba - 0.28, orig: [360, 560], zoom: 1.12, vuelta: true }
      : { tIni: tBomba - 0.10, tFin: duracion - 0.24, orig: [360, 575], zoom: 1.15, vuelta: true };
    return {
      closeup,
      punch: [
        { t: tApp, amp: 0.06 },
        { t: tBomba, amp: 0.08 },
        { t: palabra('divide', 0, 8.36), amp: 0.07 },
      ],
    };
  },
  construir(esc) {
    const { capas } = esc;
    const decor = poblarFondoPapel(capas, { semilla: 116, acento: C.verde });
    const lluvia = crearLluviaMonedas(capas.medio, { n: 7, semilla: 161 });
    const telMal = crearTelefonoApp(capas.heroe, { titulo: 'APP INTERM.', saldo: 'RIESGO', badge: 'TERCERO' });
    const selloMal = crearSelloImpacto(capas.heroe, { texto: 'NO AQUÍ', color: C.rojo, textoColor: C.blanco });
    const banco1 = crearBancoUSA(capas.heroe, { letrero: 'BANCO 1', colorTecho: C.verde });
    const banco2 = crearBancoUSA(capas.heroe, { letrero: 'BANCO 2', colorTecho: C.azul });
    const badgePod = crearBadgePodActivo(capas.frente);
    const anillo = crearAnillo(capas.frente, { color: C.verde, grosor: 8 });
    return { decor, lluvia, telMal, selloMal, banco1, banco2, badgePod, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    const tApp = palabra('app', 0, 4.66);
    const tTerc = palabra('tercero', 0, 6.10);
    const tDivide = palabra('divide', 0, 8.36);

    o.decor.actualizar(t);
    o.lluvia.actualizar(t, { xMin: 100, xMax: 610, yMin: 360, alto: 390, vel: 115, op: 0.65 });

    const qEnt = tramo(t, 0.0, 0.42, ease.out);
    const qTacha = tramo(t, tApp - 0.25, tApp + 0.30, ease.back);
    const qFase3 = tramo(t, tTerc - 0.14, tTerc + 0.42, ease.inOut);
    const qPod = tramo(t, tBomba - 0.18, tBomba + 0.30, ease.back);
    const qDiv = tramo(t, tDivide - 0.22, tDivide + 0.36, ease.inOut);

    // Fase 1 (Paso 2): App intermediaria tachada a la izquierda se retira al entrar Paso 3
    o.telMal.ponerBloqueo(qTacha);
    o.telMal.poner({
      x: mezcla(206, 90, qFase3),
      y: 575 + Math.sin(t * 2.1) * 4,
      s: 0.72 * qEnt * (1 - qFase3 * 0.9),
      r: -4,
      op: lim(1 - qFase3 * 1.25),
    });
    o.selloMal.poner({
      x: 206,
      y: 575,
      s: 0.72 * lim(qTacha) * (1 - qFase3),
      r: -12,
      op: lim(qTacha * 1.4 * (1 - qFase3 * 1.3)),
    });

    // Banco 1 entra en Paso 2 (derecha), se centra en Paso 3 y se separa a la izq en "divide"
    o.banco1.ponerCartel(qDiv > 0.35 ? '50 %' : 'DIRECTO', C.verde, 1);
    o.banco1.poner({
      x: mezcla(mezcla(502, 360, qFase3), 202, qDiv),
      y: 576 + Math.cos(t * 2.2) * 4,
      s: mezcla(0.86, 0.82, qDiv) * qEnt,
      r: mezcla(0, -2, qDiv),
      op: 1,
    });

    // Banco 2 aparece a la derecha en "divide"
    o.banco2.ponerCartel('50 %', C.azul, qDiv);
    o.banco2.poner({
      x: mezcla(660, 518, qDiv),
      y: 576 + Math.sin(t * 2.3 + 1) * 4,
      s: 0.45 + 0.37 * qDiv,
      r: 2,
      op: lim(qDiv * 1.4),
    });

    // Badge POD ACTIVO corona ambos bancos
    o.badgePod.poner({
      x: 360,
      y: 422 + Math.sin(t * 2.8) * 3,
      s: 0.42 + 0.56 * lim(qPod),
      op: lim(qPod * 1.4),
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 422, r0: 36, r1: 220, dur: 0.45 });
  },
});
