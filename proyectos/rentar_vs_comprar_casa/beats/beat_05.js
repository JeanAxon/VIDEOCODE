// Beat 05 — «EL COSTO REAL DE LUIS» · Acto 2 Costos Ocultos (azul-verde v4).
import {
  armarBeat, C, objeto, SVG_MONEDA, poblarFondoPapel, crearAnillo,
  ease, tramo, mezcla, lim, hash01,
} from '../utileria/casa.js';
import {
  crearCasaPapel, crearSello, crearGlobo,
} from '../utileria/componentesCasa.js';

/** Flujo determinista de monedas doradas que suben hacia la casa de Luis. */
function crearMonedasSubiendo(padre, { n = 6, semilla = 505 } = {}) {
  const items = Array.from({ length: n }, (_, i) => {
    const tam = 30 + Math.round(hash01(semilla * 23 + i * 17) * 12);
    const obj = objeto(padre, SVG_MONEDA(tam), tam, tam, { sombra: 3 });
    return {
      obj,
      rx: hash01(semilla * 13 + i * 29),
      ry: hash01(semilla * 31 + i * 11),
      vel: 0.8 + hash01(semilla * 19 + i * 7) * 0.5,
      rot: (i % 2 ? 1 : -1) * (45 + hash01(semilla + i * 15) * 55),
    };
  });
  return {
    actualizar(t, { xMin = 120, xMax = 600, yBase = 775, alto = 370, vel = 120, op = 0.85 } = {}) {
      items.forEach((it, idx) => {
        const avance = (it.ry * alto + t * vel * it.vel) % alto;
        const y = yBase - avance;
        const x = xMin + it.rx * (xMax - xMin) + Math.sin(t * 2.4 + idx) * 14;
        const fadeBorde = Math.sin((avance / alto) * Math.PI);
        it.obj.poner({ x, y, r: t * it.rot, op: lim(op * fadeBorde * 1.4) });
      });
    },
  };
}

export const beat05 = armarBeat(5, {
  fxImpacto: true,
  sacudidaFuerte: true,
  camara(t, { palabra, tBomba, duracion }) {
    const tSuya = palabra('suya', 0, 2.55);
    const tPero = palabra('pero', 0, 3.25);
    const tIntereses = palabra('intereses', 0, 4.35);
    const closeup = t < tPero - 0.14
      ? { tIni: 0.55, tFin: tPero - 0.16, orig: [360, 560], zoom: 1.12, vuelta: true }
      : { tIni: tIntereses - 0.12, tFin: duracion - 0.30, orig: [360, 575], zoom: 1.16, vuelta: true };
    return {
      closeup,
      punch: [
        { t: tSuya, amp: 0.045 },
        { t: tPero, amp: 0.055 },
        { t: tBomba, amp: 0.085 },
      ],
    };
  },
  construir(esc) {
    const { capas } = esc;
    const decor = poblarFondoPapel(capas, { semilla: 55, acento: C.rojo });
    const casaRoja = crearCasaPapel(capas.medio, {
      etiqueta: 'x2 INTERÉS',
      colorTecho: C.rojo,
      colorMuro: C.durazno,
      colorPuerta: C.rojo,
    });
    const casaAzul = crearCasaPapel(capas.heroe, {
      etiqueta: 'CASA DE LUIS',
      colorTecho: C.azul,
      colorMuro: C.papel,
      colorPuerta: C.oro,
    });
    const sello = crearSello(capas.heroe, {
      texto: 'CASI EL DOBLE',
      color: C.rojo,
      colorTexto: C.blanco,
    });
    const globo = crearGlobo(capas.frente, {
      texto: 'SERÁ SUYA',
      fondo: C.azul,
      color: C.blanco,
      ancho: 205,
    });
    const monedas = crearMonedasSubiendo(capas.frente, { n: 6, semilla: 505 });
    const anillo = crearAnillo(capas.frente, { color: C.rojo, grosor: 9 });
    return { decor, casaRoja, casaAzul, sello, globo, monedas, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    const tPero = palabra('pero', 0, 3.25);
    const tIntereses = palabra('intereses', 0, 4.35);

    o.decor.actualizar(t);
    o.monedas.actualizar(t, {
      xMin: 115,
      xMax: 605,
      yBase: 775,
      alto: 365,
      vel: t >= tPero ? 155 : 105,
      op: 0.84,
    });

    const qEnt = tramo(t, 0.0, 0.44, ease.back);
    const qGlobo = tramo(t, 0.40, 0.82, ease.back);
    const qDuplicar = tramo(t, tPero - 0.08, tIntereses + 0.25, ease.inOut);
    const qBomba = tramo(t, tBomba - 0.04, tBomba + 0.34, ease.back);

    const dtB = Math.max(0, t - tBomba);
    const golpeB = t >= tBomba ? 1 + 0.08 * Math.sin(dtB * 15) * Math.exp(-dtB * 2.8) : 1;
    const temblor = t >= tBomba ? Math.sin(dtB * 24) * Math.exp(-dtB * 2.5) * 4.5 : 0;

    // 1) Casa azul de Luis: arranca central y se desplaza a la izquierda al duplicarse
    const azulX = mezcla(360, 212, qDuplicar);
    const azulY = 552 + Math.sin(t * 2.3) * 4.5;
    const azulS = mezcla(mezcla(0.62, 0.96, qEnt), 0.78, qDuplicar) * golpeB;
    o.casaAzul.poner({
      x: azulX,
      y: azulY,
      s: azulS,
      r: mezcla(0, -2.8, qDuplicar) + Math.sin(t * 1.9) * 1.4 - temblor * 0.6,
      op: lim(qEnt * 1.4),
    });
    o.casaAzul.agrietar(qBomba * 0.45);

    // Globo "SERÁ SUYA" arriba de la casa azul antes de "pero"
    const qGloboVis = qGlobo * (1 - qDuplicar);
    o.globo.poner({
      x: 495,
      y: 425 + Math.sin(t * 3.6) * 5,
      s: 0.90 * qGloboVis,
      r: 3.5 + Math.sin(t * 2.5) * 2.0,
      op: qGloboVis,
    });

    // 2) Segunda casa fantasma roja "x2 INTERÉS" brota desde detrás hacia la derecha
    const rojaX = mezcla(360, 508, ease.out(qDuplicar));
    const rojaY = 552 + Math.sin(t * 2.5 + 1.2) * 5;
    const rojaS = 0.78 * qDuplicar * golpeB * (1 + 0.03 * Math.sin(t * 4.5));
    const rojaOp = qDuplicar * mezcla(0.76, 0.94, qBomba);
    o.casaRoja.poner({
      x: rojaX,
      y: rojaY,
      s: rojaS,
      r: mezcla(0, 3.2, qDuplicar) + Math.sin(t * 2.1 + 0.7) * 1.6 + temblor,
      op: rojaOp,
    });
    o.casaRoja.agrietar(qBomba * 0.75);

    // 3) Sello "CASI EL DOBLE" estampado abajo-centro en tBomba
    o.sello.poner({
      x: 360,
      y: mezcla(768, 728, qBomba) + Math.sin(t * 3.0) * 3,
      s: 1.02 * qBomba * mezcla(1.34, 1.0, lim(dtB * 4)),
      r: -4.5 + Math.sin(t * 2.6) * 1.3,
      op: qBomba,
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 560, r0: 70, r1: 270, dur: 0.38, col: C.rojo });
  },
});
