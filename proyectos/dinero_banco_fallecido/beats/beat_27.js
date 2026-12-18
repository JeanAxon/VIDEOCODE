// Beat 27 — «CONSULTA A UN NOTARIO» · Acto 6 (durazno · cierre).
// Idea: sello INFORMATIVO, ticket final se rasga en cierre_feliz 4.27 con confeti (24 papelitos), bomba COMPARTE y aviso legal discreto.
import { C, obtenerPapel, crearPegatina } from '../utileria/papel2d.js';
import { crearSelloCircular, crearTicketRoto } from '../utileria/papelExtra.js';
import { ease, tramo, mezcla, sfxEn, crearParticulas } from '../utileria/fx2d.js';
import { crearTitular, crearBomba, crearTexto, crearSubtitulos } from '../utileria/texto2d.js';
import { camaraCapas } from '../utileria/camara2d.js';
import { transicionBeat } from '../utileria/transiciones2d.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

const A = ANCLAS.beat_27;
const SFX = sfxEn(27);
const tW = SFX.whoosh_entrada?.[0] ?? 2.33;
const tCierre = SFX.cierre_feliz?.[0] ?? 4.27;
const tBomba = Math.max(4.8, A.tBomba - 0.05);

function construir(esc) {
  const { heroe, frente } = esc.capas;
  const selloInf = crearSelloCircular(heroe, { texto: 'INFORMATIVO', color: C.violeta, ancho: 360 });
  const ticket = crearTicketRoto(heroe);
  const confeti = crearParticulas(frente, 24, 'papel', { colores: [C.verde, C.violeta, C.naranja, C.rojo, C.pAmarillo, '#FFFFFF'] });
  const notario = crearPegatina(frente, { fs: 34, relleno: '8px 24px 10px', radio: 18 });
  const avisoLegal = crearTexto(frente, {
    texto: 'Marcas de sus respectivos dueños; video informativo',
    fs: 21,
    peso: 800,
    relleno: C.tinta,
    trazo: 4,
    trazoColor: '#FFFFFF',
    sombra: null,
    ancho: 600,
    mayus: false,
    maxLineas: 1,
  });
  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular || 'CONSULTA A UN NOTARIO',
    palabraAcento: 'NOTARIO',
    colorAcento: C.violeta,
  });
  const bomba = crearBomba(esc.ui.bomba, {
    texto: 'COMPARTE',
    fondo: C.verde,
    color: C.tinta,
    fs: 68,
    x: 360,
    y: 292,
    rotFinal: -2.5,
  });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, 'beat_27', { colorBomba: { bg: C.verde, fg: C.tinta } });
  return { selloInf, ticket, confeti, notario, avisoLegal, titular, bomba, subtitulos };
}

function render(o, t) {
  // Sello INFORMATIVO (0.1..2.3)
  const qInf = tramo(t, 0.12, 0.55, ease.back);
  const qInfSal = tramo(t, tW - 0.05, tW + 0.25, ease.in);
  o.selloInf.poner({ x: 360, y: 548, s: mezcla(1.4, 1.06, qInf), r: -4, op: qInf * (1 - qInfSal) });

  // Ticket final entra en w2.33 y se rasga en cierre_feliz (4.27) + confeti
  const qTic = tramo(t, tW - 0.04, tW + 0.35, ease.back);
  const qRas = tramo(t, tCierre - 0.04, tCierre + 0.45, ease.back);
  o.ticket.rasgar(qRas);
  o.ticket.poner({ x: 360, y: 526, s: 1.06 * qTic, r: -1.5, op: qTic });

  o.confeti.poner(t, tCierre - 0.03, { origen: { x: 360, y: 490 }, vel: [180, 460], ang: [-2.8, -0.3], g: 480, vida: 1.6, giro: 420, semilla: 27 });

  // CONSULTA A UN NOTARIO (sin "abogado", rigor §9.3)
  const qNot = tramo(t, 4.1, 4.5, ease.back);
  o.notario.poner({ texto: 'CONSULTA A UN NOTARIO', fondo: C.blanco, color: C.violeta, x: 360, y: 734, s: qNot, r: -1.5, op: qNot });

  // Línea legal discreta en y = 836 (encima de los subtítulos en y = 872..960)
  const qLeg = tramo(t, 5.4, 5.8, ease.out);
  o.avisoLegal.poner({ x: 360, y: 836, op: qLeg });

  o.titular.poner(t);
  o.bomba.poner(t, tBomba, { durBeat: A.duracion + 1 }); // sostenida hasta el final
  o.subtitulos.poner(t);
}

export const beat27 = {
  id: 'beat_27',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(27, C.durazno, construir, progreso);
    render(esc.api, tLocal);
    camaraCapas(esc, progreso, A.duracion, {
      zoom: [1.04, 1.0], // pull-back lento y cierre sostenido
      rot: [0.3, 0],
      sacudidas: [[tCierre - 0.04, 0.12, 10]],
    });
    transicionBeat(papel, progreso, A.duracion, {
      entra: { tipo: 'X6', foco: [360, 560] },
      sale: null, // final sostenido, sin fundido a negro
    });
  },
};
