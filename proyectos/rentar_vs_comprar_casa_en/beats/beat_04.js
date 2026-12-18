// Beat 04 — «DOS CAMINOS, CUATRO FILTROS» · Acto 1 Gancho (azul-verde v4).
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, mezcla, lim,
} from '../utileria/casa.js';
import {
  crearPersonajeTarjeta, crearLlaveCadena, crearMaletaViaje, crearListaFiltros,
  crearGlobo, crearDestellosOro,
} from '../utileria/componentesCasa.js';

export const beat04 = armarBeat(4, {
  fxImpacto: true,
  camara(t, { palabra, tBomba, duracion }) {
    const tTreinta = palabra('mortgage', 0, 1.45);
    const tAna = palabra('claire', 0, 2.55);
    const tAmbos = palabra('both', 0, 3.85);
    const closeup = t < tAmbos - 0.14
      ? { tIni: tTreinta - 0.12, tFin: tAmbos - 0.16, orig: [360, 575], zoom: 1.12, vuelta: true }
      : { tIni: tBomba - 0.18, tFin: duracion - 0.30, orig: [360, 625], zoom: 1.15, vuelta: true };
    return {
      closeup,
      punch: [
        { t: tTreinta, amp: 0.05 },
        { t: tAna, amp: 0.045 },
        { t: tBomba, amp: 0.075 },
      ],
    };
  },
  construir(esc) {
    const { capas } = esc;
    const decor = poblarFondoPapel(capas, { semilla: 44, acento: C.azul });
    const llave = crearLlaveCadena(capas.medio, { textoPesa: '30 YEARS', colorPesa: C.rojo });
    const maleta = crearMaletaViaje(capas.medio, { etiqueta: 'RENT' });
    const luis = crearPersonajeTarjeta(capas.heroe, {
      nombre: 'MARK',
      rol: 'MORTGAGE',
      color: C.azul,
      esMujer: false,
    });
    const ana = crearPersonajeTarjeta(capas.heroe, {
      nombre: 'CLAIRE',
      rol: 'RENT',
      color: C.verde,
      esMujer: true,
    });
    const filtros = crearListaFiltros(capas.heroe, {
      titulo: '4 FILTERS',
      items: [
        '1. 20% DOWN + 5%',
        '2. STAY 7+ YEARS',
        '3. TRUE TOTAL COST',
        '4. MAX 30% INCOME',
      ],
    });
    const globo = crearGlobo(capas.frente, {
      texto: 'BOTH CAN WIN',
      fondo: C.verde,
      color: C.blanco,
      ancho: 235,
    });
    const lluvia = crearDestellosOro(capas.frente, { n: 5, semilla: 404 });
    const anillo = crearAnillo(capas.frente, { color: C.azul, grosor: 8 });
    return { decor, llave, maleta, luis, ana, filtros, globo, lluvia, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    const tTreinta = palabra('mortgage', 0, 1.45);
    const tAna = palabra('claire', 0, 2.55);
    const tAmbos = palabra('both', 0, 3.85);
    const tCuatro = palabra('four', 0, 5.75);

    o.decor.actualizar(t);
    o.lluvia.actualizar(t, { xMin: 100, xMax: 620, yMin: 385, alto: 400, vel: 110, op: 0.68 });

    const qLuis = tramo(t, 0.0, 0.42, ease.back);
    const qLlave = tramo(t, tTreinta - 0.20, tTreinta + 0.24, ease.back);
    const qAna = tramo(t, tAna - 0.16, tAna + 0.28, ease.back);
    const qAmbos = tramo(t, tAmbos - 0.14, tAmbos + 0.30, ease.back);
    const qReplegar = tramo(t, tCuatro - 0.20, tCuatro + 0.28, ease.inOut);
    const qFiltros = tramo(t, tBomba - 0.14, tBomba + 0.32, ease.back);

    const dtB = Math.max(0, t - tBomba);
    const golpeB = t >= tBomba ? 1 + 0.05 * Math.sin(dtB * 14) * Math.exp(-dtB * 3.0) : 1;

    // 1) LUIS (izq) + Llave con pesa 30 AÑOS
    const luisY = mezcla(505, 434, qReplegar) + Math.sin(t * 2.2) * 3.5;
    const luisS = mezcla(0.76, 0.42, qReplegar) * qLuis;
    o.luis.poner({
      x: mezcla(195, 225, qReplegar),
      y: luisY,
      s: luisS,
      r: -3 + Math.sin(t * 1.9) * 1.5,
      op: lim(qLuis * 1.3),
    });

    const opSec = 1 - qReplegar;
    o.llave.poner({
      x: 195,
      y: mezcla(740, 682, qLlave) + Math.sin(t * 2.4) * 4,
      s: 0.64 * qLlave * opSec,
      r: -2 + Math.sin(t * 2.1) * 1.8,
      op: qLlave * opSec,
    });
    o.llave.balancear(Math.sin(t * 3.2) * 8);

    // 2) ANA (der) + Maleta RENTA
    const anaY = mezcla(505, 434, qReplegar) + Math.sin(t * 2.2 + 1.0) * 3.5;
    const anaS = mezcla(0.76, 0.42, qReplegar) * qAna;
    o.ana.poner({
      x: mezcla(525, 495, qReplegar),
      y: anaY,
      s: anaS,
      r: 3 + Math.sin(t * 1.9 + 1.0) * 1.5,
      op: qAna,
    });

    o.maleta.poner({
      x: 525,
      y: mezcla(745, 684, qAna) + Math.sin(t * 2.6 + 0.8) * 4.5,
      s: 0.68 * qAna * opSec,
      r: 2.5 + Math.sin(t * 2.2) * 2.0,
      op: qAna * opSec,
    });

    // 3) Globo "AMBOS GANAN" antes de que entren los filtros
    const qGloboVis = qAmbos * (1 - qReplegar);
    o.globo.poner({
      x: 360,
      y: 590 + Math.sin(t * 3.5) * 5,
      s: 0.92 * qGloboVis,
      r: Math.sin(t * 2.8) * 2.0,
      op: qGloboVis,
    });

    // 4) Lista "4 FILTROS" entra al centro-abajo en tBomba y marca sus 4 checks en cascada
    o.filtros.poner({
      x: 360,
      y: mezcla(760, 636, qFiltros) + Math.sin(t * 2.1) * 3.5,
      s: 0.92 * qFiltros * golpeB,
      r: Math.sin(t * 1.6) * 1.0,
      op: qFiltros,
    });
    for (let i = 0; i < 4; i += 1) {
      const activo = t >= tBomba + 0.14 + i * 0.22;
      o.filtros.marcar(i, activo, i % 2 === 0 ? C.verde : C.azul);
    }

    o.anillo.poner(t, tBomba, { x: 360, y: 630, r0: 70, r1: 260, dur: 0.36, col: C.azul });
  },
});
