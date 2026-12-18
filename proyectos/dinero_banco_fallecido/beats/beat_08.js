// Beat 08 — «SALDO PEQUEÑO: SOLO UNA CARTA» · Acto 2 (lila).
// Idea: chip Pichincha + barra hasta $1.500, carpeta recibe partida + cédulas + carta firmada en c4.93, sello NADA MÁS en i7.53 (K7).
import { C, obtenerPapel, crearPegatina } from '../utileria/papel2d.js';
import { crearChipBanco, crearBarraLimite, crearCarpetaDocs, crearDocumento } from '../utileria/papelExtra.js';
import { ease, tramo, mezcla, sfxEn } from '../utileria/fx2d.js';
import { crearTitular, crearBomba, crearSubtitulos } from '../utileria/texto2d.js';
import { camaraCapas } from '../utileria/camara2d.js';
import { transicionBeat } from '../utileria/transiciones2d.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

const A = ANCLAS.beat_08;
const SFX = sfxEn(8);
const tW = SFX.whoosh_entrada?.[0] ?? 2.24;
const tC = SFX.click_ui?.[0] ?? 4.93;
const tI = SFX.impacto_suave?.[0] ?? 7.53;

function construir(esc) {
  const { medio, heroe, frente } = esc.capas;
  const chip = crearChipBanco(medio, { banco: 'pichincha', nombre: 'PICHINCHA', ancho: 260 });
  const barra = crearBarraLimite(medio, { etiqueta: '≤ $1.500', color: C.verde, ancho: 170, alto: 280 });
  const carpeta = crearCarpetaDocs(heroe, { etiqueta: 'REQUISITOS' });
  const docPartida = crearDocumento(heroe, { titulo: 'PARTIDA', sub: 'DEFUNCIÓN', acento: C.cielo });
  const docCedulas = crearDocumento(heroe, { titulo: 'CÉDULAS', sub: 'HEREDEROS', acento: C.naranja });
  const docCarta = crearDocumento(frente, { titulo: 'UNA CARTA', sub: 'FIRMADA POR TODOS', acento: C.verde, conFirmas: 3 });
  const nadaMas = crearPegatina(frente, { fs: 42, relleno: '8px 26px 10px', radio: 18 });
  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular || 'SALDO PEQUEÑO: SOLO UNA CARTA',
    palabraAcento: 'CARTA',
    colorAcento: C.verde,
  });
  const bomba = crearBomba(esc.ui.bomba, {
    texto: 'UNA CARTA',
    fondo: C.verde,
    color: C.tinta,
    fs: 64,
    x: 360,
    y: 292,
    rotFinal: -2.5,
  });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, 'beat_08', { colorBomba: { bg: C.verde, fg: C.tinta } });
  return { chip, barra, carpeta, docPartida, docCedulas, docCarta, nadaMas, titular, bomba, subtitulos };
}

function render(o, t) {
  const qIn = tramo(t, 0.08, 0.7, ease.back);
  o.chip.poner({ x: 204, y: 406, s: 0.9 * qIn, r: -2, op: 1 });
  o.barra.nivel(tramo(t, 0.3, 1.5, ease.out) * 0.52, C.verde);
  o.barra.poner({ x: 564, y: 486, s: 0.92 * qIn, r: 2, op: 1 });

  // Carpeta al centro-abajo (dentro de y <= 840)
  const qCarp = tramo(t, 0.4, 1.0, ease.back);
  o.carpeta.poner({ x: 300, y: 690, s: 0.92 * qCarp, r: -1.5, op: qCarp });

  // Partida vuela a carpeta en w2.24; cédulas en 3.4 s
  const qP = tramo(t, tW - 0.04, tW + 0.45, ease.back);
  o.docPartida.poner({ x: mezcla(-180, 214, qP), y: mezcla(460, 586, qP), s: 0.68, r: -8, op: qP });
  const qCed = tramo(t, 3.35, 3.85, ease.back);
  o.docCedulas.poner({ x: mezcla(860, 344, qCed), y: mezcla(440, 578, qCed), s: 0.68, r: 5, op: qCed });

  // Carta con firmas cae en c4.93 y las firmas se dibujan 5.4..7.0 s
  const qCar = tramo(t, tC - 0.04, tC + 0.34, ease.back);
  o.docCarta.ponerFirma(0, tramo(t, 5.4, 5.9, ease.out));
  o.docCarta.ponerFirma(1, tramo(t, 5.9, 6.45, ease.out));
  o.docCarta.ponerFirma(2, tramo(t, 6.45, 7.0, ease.out));
  o.docCarta.poner({ x: 360, y: mezcla(220, 616, qCar), s: 1.02, r: -2, op: qCar });

  // Sello NADA MÁS en i7.53
  const qNm = tramo(t, tI - 0.04, tI + 0.22, ease.back);
  o.nadaMas.poner({ texto: 'NADA MÁS ✓', fondo: C.verde, color: C.tinta, x: 360, y: 794, s: mezcla(1.45, 1, qNm), r: -3, op: qNm });

  o.titular.poner(t);
  o.bomba.poner(t, tC - 0.04, { durBeat: A.duracion });
  o.subtitulos.poner(t);
}

export const beat08 = {
  id: 'beat_08',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(8, C.lila, construir, progreso);
    render(esc.api, tLocal);
    camaraCapas(esc, progreso, A.duracion, {
      zoom: [1.0, 1.04],
      rot: [-0.4, 0.4],
      closeup: { tIni: 7.35, tFin: A.duracion, orig: [360, 770], zoom: 1.24, vuelta: false },
      sacudidas: [[tI - 0.04, 0.12, 10]],
    });
    transicionBeat(papel, progreso, A.duracion, {
      entra: { tipo: 'X3', color: C.lila },
      sale: { tipo: 'X2', color: C.blanco },
    });
  },
};
