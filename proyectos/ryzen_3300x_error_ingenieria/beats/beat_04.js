// Beat 04 — Acto 2 · La Trampa: CUÁNTOS tachado arriba vs CÓMO naranja gigante abajo + avatar sonriendo.
import {
  C, ease, tramo, mezcla, obtenerPapel, objeto,
  crearTitular, crearBomba, crearSubtitulos, camaraCapas, transicionBeat,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { ACTOS, F_SANS, NARANJA_3300X } from '../utileria/estadoEscena.js';
import { tiempoSfx } from '../utileria/estadoEscena.js';
import { svgAvatarChip } from '../utileria/avatarChip.js';

const A = ANCLAS.beat_04;
const SFX = tiempoSfx(ANCLAS, 4);

function construir(esc) {
  const { medio, heroe, frente } = esc.capas;

  const cuantos = objeto(
    medio,
    `<div style="width:520px;height:124px;border-radius:22px;background:#E2E8F0;border:6px solid ${C.tinta};display:flex;align-items:center;justify-content:center;gap:18px">
      <span style="font-family:${F_SANS};font-size:56px;font-weight:900;color:#64748B">CUÁNTOS</span>
      <span style="font-family:${F_SANS};font-size:52px;font-weight:900;color:${C.rojo}">✗</span>
    </div>`,
    520,
    124,
    { sombra: 8 }
  );

  const tachon = document.createElement('div');
  Object.assign(tachon.style, {
    position: 'absolute',
    left: '100px',
    top: '450px',
    width: '510px',
    height: '14px',
    borderRadius: '7px',
    background: C.rojo,
    border: `3px solid ${C.tinta}`,
    transformOrigin: '0% 50%',
    transform: 'rotate(-4deg) scaleX(0)',
    pointerEvents: 'none',
  });
  heroe.appendChild(tachon);

  const como = objeto(
    heroe,
    `<div style="width:540px;height:152px;border-radius:26px;background:${NARANJA_3300X};border:6px solid ${C.tinta};display:flex;align-items:center;justify-content:center;gap:20px">
      <span style="font-family:${F_SANS};font-size:74px;font-weight:900;color:${C.tinta}">CÓMO</span>
      <span style="font-family:${F_SANS};font-size:62px;font-weight:900;color:#FFFFFF;-webkit-text-stroke:4px ${C.tinta};paint-order:stroke fill">✓</span>
    </div>`,
    540,
    152,
    { sombra: 10 }
  );

  const avatar = objeto(frente, svgAvatarChip({ estado: 'sonrisa', color: NARANJA_3300X, tam: 150 }), 150, 150, { sombra: 8 });

  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular,
    palabraAcento: 'TRAMPA',
    colorAcento: C.rojo,
  });
  const bomba = crearBomba(esc.ui.bomba, { texto: 'LA TRAMPA', fondo: C.rojo, color: '#FFFFFF', y: 294 });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, A);
  return { cuantos, tachon, como, avatar, titular, bomba, subtitulos };
}

export const beat04 = {
  id: 'beat_04',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(4, ACTOS.trampaB, construir, progreso);
    const { cuantos, tachon, como, avatar, titular, bomba, subtitulos } = esc.api;

    const tTach = SFX(2, A.duracion * 0.3);
    const qC = tramo(tLocal, 0.05, 0.4, ease.out);
    cuantos.poner({ x: 355, y: 456, s: mezcla(0.9, 1, qC), op: qC });

    const qLin = tramo(tLocal, tTach - 0.04, tTach + 0.25, ease.out);
    tachon.style.transform = `rotate(-4deg) scaleX(${qLin.toFixed(4)})`;

    const qComo = tramo(tLocal, tTach + 0.28, tTach + 0.72, ease.back);
    como.poner({ x: 355, y: 628, s: mezcla(0.6, 1, qComo) * (1 + 0.025 * Math.sin(tLocal * 5)), op: qComo });

    const qAv = tramo(tLocal, 0.25, 0.65, ease.back);
    avatar.poner({ x: 118, y: 770, s: qAv, r: -4, op: qAv });

    titular.poner(tLocal);
    bomba.poner(tLocal, SFX(1, A.duracion * 0.18), { durBeat: A.duracion });
    subtitulos.poner(tLocal);

    camaraCapas(esc, progreso, A.duracion, {
      zoom: [1.0, 1.06],
      punch: [{ t: SFX(1, A.duracion * 0.18), amp: 0.07 }],
    });
    transicionBeat(papel, progreso, A.duracion, {
      entra: { tipo: 'X4', color: ACTOS.trampaB },
      sale: { tipo: 'X3', color: ACTOS.dosSalas },
    });
  },
};
