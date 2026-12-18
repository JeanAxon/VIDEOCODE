// Beat 06 — «ES DINERO DE LA HERENCIA» · Acto 1 (durazno · sobrio).
// Idea: cajero intentando sacar billetes se detiene; siluetas de herederos llegan en w2.24; sello HERENCIA en s4.11; tarjeta partida en 3 en i6.12.
import { C, obtenerPapel, crearBillete } from '../utileria/papel2d.js';
import { crearCajero, crearTarjetaPartida, crearSelloCircular, crearSilueta } from '../utileria/papelExtra.js';
import { ease, tramo, mezcla, sfxEn } from '../utileria/fx2d.js';
import { crearTitular, crearBomba, crearSubtitulos } from '../utileria/texto2d.js';
import { camaraCapas } from '../utileria/camara2d.js';
import { transicionBeat } from '../utileria/transiciones2d.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

const A = ANCLAS.beat_06;
const SFX = sfxEn(6);
const tW = SFX.whoosh_entrada?.[0] ?? 2.24;
const tS = SFX.sello_llenado?.[0] ?? 4.11;
const tI = SFX.impacto_suave?.[0] ?? 6.12;

function construir(esc) {
  const { medio, heroe, frente } = esc.capas;
  const cajero = crearCajero(medio);
  const billete = crearBillete(frente);
  const tarjetaPartida = crearTarjetaPartida(heroe);
  const sello = crearSelloCircular(frente, { texto: 'HERENCIA', color: C.naranja, ancho: 360 });
  const fam = [
    crearSilueta(frente, { color: C.naranja }),
    crearSilueta(frente, { color: C.naranja }),
    crearSilueta(frente, { color: C.naranja }),
  ];
  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular || 'ES DINERO DE LA HERENCIA',
    palabraAcento: 'HERENCIA',
    colorAcento: C.naranja,
    sobrio: true,
  });
  const bomba = crearBomba(esc.ui.bomba, {
    texto: 'DE TODOS',
    fondo: C.naranja,
    color: C.tinta,
    fs: 64,
    x: 360,
    y: 292,
    rotFinal: -2.5,
    sobrio: true,
  });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, 'beat_06', { colorBomba: { bg: C.naranja, fg: C.tinta } });
  return { cajero, billete, tarjetaPartida, sello, fam, titular, bomba, subtitulos };
}

function render(o, t) {
  // Fase 1 (0..2.6): cajero escupe un billete y se detiene con alerta roja
  const qCajSal = tramo(t, tW + 0.3, tW + 0.8, ease.in);
  o.cajero.ponerPantalla({ fondo: C.rojo, titulo: 'RETIRO DETENIDO', texto: 'NO' });
  o.cajero.poner({ x: mezcla(360, -320, qCajSal), y: 566, s: 0.86, r: -1, op: 1 - qCajSal });
  const qBil = tramo(t, 0.35, 1.4, ease.out);
  o.billete.poner({ x: mezcla(460, 520, qBil) - qCajSal * 700, y: 716, s: 0.72, r: 8, op: qBil * (1 - qCajSal) });

  // Fase 2 (desde w2.24): tarjeta partida en 3 + sello HERENCIA en s4.11 + siluetas de herederos
  const qTP = tramo(t, tW - 0.04, tW + 0.45, ease.back);
  const qSep = tramo(t, 4.9, tI + 0.2, ease.back);
  o.tarjetaPartida.separar(qSep);
  o.tarjetaPartida.poner({ x: 360, y: 510, s: 0.94 * mezcla(0.8, 1, qTP), r: 0, op: qTP });

  const qSel = tramo(t, tS - 0.04, tS + 0.22, ease.back);
  o.sello.poner({ x: 360, y: 510, s: mezcla(1.6, 0.96, qSel), r: -6, op: qSel * (1 - tramo(t, 5.1, 5.5, ease.lineal)) });

  // 3 siluetas de herederos en fila dentro de zona segura (y = 746)
  const qFam = tramo(t, tW + 0.1, tW + 0.6, ease.back);
  const xs = [164, 360, 556];
  o.fam.forEach((f, i) => {
    const qRep = tramo(t, tI - 0.04, tI + 0.25, ease.back);
    f.poner({ x: xs[i], y: mezcla(900, 742, qFam) - qRep * 14, s: 0.56, r: (i - 1) * 3, op: qFam });
  });

  o.titular.poner(t);
  o.bomba.poner(t, tI - 0.04, { durBeat: A.duracion });
  o.subtitulos.poner(t);
}

export const beat06 = {
  id: 'beat_06',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(6, C.durazno, construir, progreso);
    render(esc.api, tLocal);
    camaraCapas(esc, progreso, A.duracion, {
      zoom: [1.0, 1.04],
      rot: [-0.4, 0.4],
      punch: [{ t: tI - 0.04, amp: 0.05 }],
      sacudidas: [[tS - 0.04, 0.12, 9]],
    });
    transicionBeat(papel, progreso, A.duracion, {
      entra: { tipo: 'X2', color: C.blanco },
      sale: { tipo: 'X6', foco: [360, 560] },
    });
  },
};
