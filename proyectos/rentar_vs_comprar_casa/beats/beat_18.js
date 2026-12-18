// beat_18 — «FILTRO 2: MÍNIMO 7 AÑOS» · Estándar v4 Papel 2D Cinético.
// Guion: "Segundo filtro: pregúntate si vivirás ahí al menos siete años. Si compras la casa y te vas antes, el papeleo, la notaría y los intereses iniciales te harán perder dinero. Si rentas la casa, no tendrás ningún problema en irte."
import {
  armarBeat, C, objeto, FUENTE, FUENTE_MONO, poblarFondoPapel, crearAnillo, ease, tramo, mezcla, lim,
} from '../utileria/casa.js';
import {
  crearCalendarioAnios, crearCasaPapel, crearMaletaViaje, crearBocadilloNota,
} from '../utileria/componentesCasa.js';

export const beat18 = armarBeat(18, {
  fxImpacto: true,
  camara(t, { palabra, tBomba, duracion }) {
    const tAntes = palabra('antes', 0, duracion * 0.42);
    const tRentas = palabra('rentas', 0, duracion * 0.74);
    return {
      punch: [
        { t: tBomba, amp: 0.075 },
        { t: tAntes, amp: 0.065 },
        { t: tRentas, amp: 0.065 },
      ],
      closeup: {
        tIni: Math.max(0.35, tBomba - 0.10),
        tFin: Math.min(duracion - 0.25, tAntes - 0.06),
        orig: [360, 545],
        zoom: 1.18,
        vuelta: true,
      },
    };
  },
  construir({ capas }) {
    const decorado = poblarFondoPapel(capas, { semilla: 18, acento: C.azul });

    // Capa medio: línea de horizonte temporal AÑO 1 -> AÑO 7
    const horizonte = objeto(
      capas.medio,
      `<svg width="540" height="70" viewBox="0 0 540 70" style="display:block;overflow:visible;font-family:${FUENTE}">
        <rect x="6" y="10" width="528" height="50" rx="16" fill="${C.papel}" stroke="${C.tinta}" stroke-width="5"/>
        <line x1="92" y1="35" x2="444" y2="35" stroke="${C.tinta}" stroke-width="5" stroke-linecap="round"/>
        <rect class="hor-fill" x="92" y="29" width="20" height="12" rx="6" fill="${C.azul}"/>
        <circle class="hor-pin" cx="92" cy="35" r="10" fill="${C.azul}" stroke="${C.tinta}" stroke-width="4"/>
        <text x="50" y="41" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="18" fill="${C.tinta}">AÑO 1</text>
        <text x="488" y="41" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="18" fill="${C.azul}">AÑO 7</text>
      </svg>`,
      540,
      70,
      { sombra: 5 }
    );
    const horFill = horizonte.el.querySelector('.hor-fill');
    const horPin = horizonte.el.querySelector('.hor-pin');
    horizonte.marcar = (p, color) => {
      const f = lim(p);
      const w = Math.max(8, 352 * f);
      if (horFill) {
        horFill.setAttribute('width', w.toFixed(1));
        horFill.setAttribute('fill', color);
      }
      if (horPin) {
        horPin.setAttribute('cx', (92 + w).toFixed(1));
        horPin.setAttribute('fill', color);
      }
    };

    // Capa héroe: calendario 7 AÑOS, casa agrietada y maleta de viaje
    const calendario = crearCalendarioAnios(capas.heroe, {
      numero: '7',
      unidad: 'AÑOS',
      color: C.azul,
    });
    const casaGrieta = crearCasaPapel(capas.heroe, {
      etiqueta: 'ANTES DE 7',
      colorTecho: C.rojo,
      colorMuro: C.papel,
      colorPuerta: C.ambar,
    });
    const maleta = crearMaletaViaje(capas.heroe, {
      etiqueta: 'SIN PROBLEMA',
    });

    // Capa frente: sello rojo ancho PIERDES EN NOTARÍA (sin recorte), globo verde y anillos
    const selloNotaria = objeto(
      capas.frente,
      `<svg width="340" height="88" viewBox="0 0 340 88" style="display:block;overflow:visible;font-family:${FUENTE}">
        <rect x="8" y="8" width="324" height="72" rx="16" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="6"/>
        <rect x="16" y="16" width="308" height="56" rx="10" fill="none" stroke="${C.blanco}" stroke-width="3" stroke-dasharray="10 6" opacity="0.85"/>
        <text x="170" y="53" text-anchor="middle" font-weight="900" font-size="24" fill="${C.blanco}">PIERDES EN NOTARÍA</text>
      </svg>`,
      340,
      88,
      { sombra: 6 }
    );
    const globoLibre = crearBocadilloNota(capas.frente, {
      texto: 'LIBRE PARA IRTE',
      fondo: C.verde,
      color: C.blanco,
      ancho: 254,
    });
    const anilloAzul = crearAnillo(capas.frente, { color: C.azul, grosor: 8 });
    const anilloVerde = crearAnillo(capas.frente, { color: C.verde, grosor: 8 });

    return {
      decorado, horizonte, calendario, casaGrieta, maleta, selloNotaria, globoLibre, anilloAzul, anilloVerde,
    };
  },
  render(o, t, { palabra, tBomba, duracion }) {
    o.decorado.actualizar(t);

    const tAntes = palabra('antes', 0, duracion * 0.42);
    const tPapeleo = palabra('papeleo', 0, duracion * 0.52);
    const tRentas = palabra('rentas', 0, duracion * 0.72);
    const tIrte = palabra('irte', 0, duracion * 0.86);

    const qEnt = tramo(t, 0.05, 0.44, ease.back);
    const qBomba = tramo(t, tBomba - 0.08, tBomba + 0.24, ease.back);
    const qAntes = tramo(t, tAntes - 0.10, tAntes + 0.36, ease.inOut);
    const qGrieta = tramo(t, tPapeleo - 0.10, tPapeleo + 0.34, ease.out);
    const qSello = tramo(t, tPapeleo - 0.04, tPapeleo + 0.28, ease.back);
    const qRentas = tramo(t, tRentas - 0.10, tRentas + 0.34, ease.back);
    const qGlobo = tramo(t, tIrte - 0.18, tIrte + 0.20, ease.back);

    // Sub-momento 1: calendario 7 AÑOS protagonista en tBomba; se corre a la izq en "antes"
    const calX = mezcla(360, 188, qAntes);
    const calY = mezcla(545, 498, qAntes);
    const calS = mezcla(1.10, 0.72, qAntes) * mezcla(0.84, 1, qEnt) * (1 + 0.08 * Math.sin(qBomba * Math.PI));
    o.calendario.poner({
      x: calX + Math.sin(t * 2.0) * 3,
      y: calY + Math.cos(t * 2.2) * 3.5,
      s: calS,
      r: mezcla(-2, -6, qAntes) + Math.sin(t * 1.7) * 1.4,
      op: lim(qEnt * (1 - 0.62 * qRentas)),
    });

    // Sub-momento 2: en "antes"/"papeleo" entra la casa con grieta + sello PIERDES EN NOTARÍA
    o.casaGrieta.agrietar(qGrieta);
    const temblorCasa = qGrieta * (1 - qRentas) * Math.sin(t * 22) * 3;
    o.casaGrieta.poner({
      x: mezcla(760, 468, qAntes) + temblorCasa,
      y: mezcla(535, 470, qRentas) + Math.sin(t * 2.1) * 3,
      s: mezcla(0.88, 0.56, qRentas),
      r: mezcla(5, 2, qAntes) + temblorCasa * 0.4,
      op: lim(qAntes * (1 - 0.74 * qRentas)),
    });

    o.selloNotaria.poner({
      x: 454,
      y: 668 + Math.cos(t * 2.6) * 3,
      s: mezcla(1.48, 0.94, qSello) * (1 - 0.25 * qRentas),
      r: -5 + Math.sin(t * 2.2) * 1.4,
      op: lim(qSello * (1 - qRentas)),
    });

    // Sub-momento 3 y 4: en "rentas"/"irte" entra maleta verde SIN PROBLEMA + globo LIBRE PARA IRTE
    const vaivenMaleta = Math.sin((t - tRentas) * 3.4) * 5;
    o.maleta.poner({
      x: mezcla(780, 382, qRentas) + vaivenMaleta,
      y: 590 + Math.cos(t * 2.8) * 4,
      s: mezcla(0.78, 1.06, qRentas),
      r: mezcla(10, -2.5, qRentas) + Math.sin(t * 3.0) * 2.4,
      op: qRentas,
    });

    const pulsoGlobo = 1 + 0.04 * Math.sin((t - tIrte) * 5.0);
    o.globoLibre.poner({
      x: 382 + vaivenMaleta * 0.6,
      y: 446 + Math.sin(t * 2.5) * 4,
      s: mezcla(0.6, 0.98, qGlobo) * (qGlobo > 0.9 ? pulsoGlobo : 1),
      r: 2 + Math.cos(t * 2.3) * 1.8,
      op: qGlobo,
    });

    // Barra de horizonte viva abajo
    const progHor = qRentas > 0.4
      ? mezcla(0.35, 1.0, qRentas)
      : qAntes > 0.2
        ? mezcla(1.0, 0.35, qAntes)
        : tramo(t, 0.1, tBomba + 0.25, ease.out);
    const colHor = qRentas > 0.4 ? C.verde : qAntes > 0.2 ? C.rojo : C.azul;
    o.horizonte.marcar(progHor, colHor);
    o.horizonte.poner({
      x: 360,
      y: 760 + Math.sin(t * 1.9) * 2,
      s: 0.96,
      op: qEnt,
    });

    o.anilloAzul.poner(t, tBomba - 0.03, { x: 360, y: 545, r0: 42, r1: 235, dur: 0.40, col: C.azul });
    o.anilloVerde.poner(t, tRentas - 0.03, { x: 382, y: 590, r0: 40, r1: 235, dur: 0.40, col: C.verde });
  },
});
