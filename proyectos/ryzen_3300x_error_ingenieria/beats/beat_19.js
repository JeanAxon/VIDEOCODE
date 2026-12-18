// Beat 19 — Acto 5 · Aviso Serio: LA FÍSICA ES LA FÍSICA (T5 máquina de escribir) + pila de ventanitas sobre 3300X vs 3700X fresco.
import {
  C, ease, tramo, mezcla, obtenerPapel, objeto, crearTexto,
  crearTitular, crearBomba, crearSubtitulos, camaraCapas, transicionBeat,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { ACTOS, F_MONO, AZUL_3700X, NARANJA_3300X } from '../utileria/estadoEscena.js';
import { tiempoSfx } from '../utileria/estadoEscena.js';
import { svgChipProcesador } from '../utileria/chipProcesador.js';

const A = ANCLAS.beat_19;
const SFX = tiempoSfx(ANCLAS, 19);

function svgVentana(n) {
  return `<svg width="90" height="58" viewBox="0 0 90 58" style="display:block">
    <rect x="3" y="3" width="84" height="52" rx="8" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="4"/>
    <rect x="3" y="3" width="84" height="16" rx="6" fill="${n % 2 ? C.amarillo : C.cielo}" stroke="${C.tinta}" stroke-width="3.5"/>
    <circle cx="14" cy="11" r="3" fill="${C.rojo}"/>
    <circle cx="24" cy="11" r="3" fill="${C.verde}"/>
  </svg>`;
}

function construir(esc) {
  const { medio, heroe, frente } = esc.capas;
  const fraseEl = document.createElement('div');
  Object.assign(fraseEl.style, {
    position: 'absolute',
    left: '65px',
    top: '392px',
    width: '580px',
    padding: '14px 20px',
    borderRadius: '16px',
    background: '#FFFFFF',
    border: `5px solid ${C.tinta}`,
    boxShadow: `6px 6px 0 ${C.tinta}`,
    fontFamily: F_MONO,
    fontWeight: '900',
    fontSize: '30px',
    textAlign: 'center',
    color: C.tinta,
    pointerEvents: 'none',
  });
  medio.appendChild(fraseEl);
  const c3300 = objeto(heroe, svgChipProcesador({ nombre: '3300X', sub: '4N / 8H', nucleos: 4, color: NARANJA_3300X, tam: 205 }), 205, 205, { sombra: 8 });
  const c3700 = objeto(heroe, svgChipProcesador({ nombre: '3700X', sub: '8N / 16H', nucleos: 8, color: AZUL_3700X, tam: 215 }), 215, 215, { sombra: 8 });

  const ventanas = Array.from({ length: 8 }, (_, i) => objeto(frente, svgVentana(i), 90, 58, { sombra: 4 }));

  const titular = crearTitular(esc.ui.titular, { texto: A.titular, sobrio: true });
  const bomba = crearBomba(esc.ui.bomba, { texto: 'MULTITAREA', fondo: '#CBD5E1', color: C.tinta, y: 294 });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, A);
  return { fraseEl, c3300, c3700, ventanas, titular, bomba, subtitulos };
}

export const beat19 = {
  id: 'beat_19',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(19, ACTOS.aviso, construir, progreso);
    const { fraseEl, c3300, c3700, ventanas, titular, bomba, subtitulos } = esc.api;

    const txt = 'LA FÍSICA ES LA FÍSICA';
    const nChars = Math.max(1, Math.round(txt.length * tramo(tLocal, 0.05, 1.35, ease.lineal)));
    fraseEl.textContent = txt.slice(0, nChars);
    c3300.poner({ x: 205, y: 705, s: 1, r: -3, op: 1 });
    c3700.poner({ x: 515, y: 695, s: 1.04, r: 2, op: 1 });

    // Ventanitas apilándose y desbordando el chip naranja
    for (let i = 0; i < ventanas.length; i += 1) {
      const ti = 0.25 + i * 0.16;
      const q = tramo(tLocal, ti, ti + 0.25, ease.back);
      ventanas[i].poner({
        x: 165 + (i % 3) * 38,
        y: mezcla(460, 615 - Math.floor(i / 2) * 28, q),
        s: q,
        r: (i % 2 ? 1 : -1) * (6 + i * 2),
        op: q,
      });
    }

    titular.poner(tLocal);
    bomba.poner(tLocal, SFX(1, A.duracion * 0.45), { durBeat: A.duracion });
    subtitulos.poner(tLocal);

    camaraCapas(esc, progreso, A.duracion, { zoom: [1.0, 1.04] });
    transicionBeat(papel, progreso, A.duracion, {
      entra: { tipo: 'X2', color: '#FFFFFF' },
      sale: { tipo: 'X3', color: ACTOS.monstruo },
    });
  },
};
