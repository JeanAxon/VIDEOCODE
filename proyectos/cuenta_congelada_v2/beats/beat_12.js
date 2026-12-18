// Beat 12 — «PASOS INMEDIATOS» · Checklist interactivo de 3 pasos legales al momento.
import {
  armarBeat, C, objeto, poblarFondoPapel, crearAnillo, FUENTE,
  ease, tramo, lim,
} from '../utileria/congelada.js';
import { SVG_CHECK } from '../utileria/componentesHielo.js';

export const beat12 = armarBeat(12, {
  fxImpacto: false,
  camara(t, { palabra, tBomba, duracion }) {
    const tAbogado = palabra('abogado', 0, 7.48);
    const closeup = t < tAbogado - 0.15
      ? { tIni: tBomba, tFin: tAbogado - 0.18, orig: [360, 540], zoom: 1.09, vuelta: true }
      : { tIni: tAbogado, tFin: duracion - 0.22, orig: [360, 645], zoom: 1.10, vuelta: true };
    return { closeup, punch: [{ t: tBomba, amp: 0.06 }, { t: tAbogado, amp: 0.065 }] };
  },
  construir({ capas }) {
    const decor = poblarFondoPapel(capas, { semilla: 122, acento: C.azul });

    // Barra vertical de progreso en capas.medio
    const riel = objeto(
      capas.medio,
      `<svg width="460" height="390" viewBox="0 0 460 390" style="display:block">
        <rect x="8" y="8" width="444" height="374" rx="26" fill="rgba(253,246,232,0.72)" stroke="${C.tinta}" stroke-width="6"/>
        <line x1="56" y1="74" x2="56" y2="332" stroke="${C.azulClaro}" stroke-width="10" stroke-linecap="round"/>
      </svg>`,
      460, 390, { sombra: 7 }
    );

    const pasos = [
      { n: '1', tit: 'ACTA DE DEFUNCIÓN', sub: 'Documento oficial del registro' },
      { n: '2', tit: 'ID DE HEREDEROS',   sub: 'Identificación y parentesco' },
      { n: '3', tit: 'ABOGADO / NOTARIO', sub: 'Asesoría para liberar cuenta' },
    ].map((p) =>
      objeto(
        capas.heroe,
        `<svg width="414" height="98" viewBox="0 0 414 98" style="display:block;font-family:${FUENTE}">
          <rect class="bg" x="6" y="6" width="402" height="86" rx="18" fill="${C.papel}" stroke="${C.tinta}" stroke-width="5.5"/>
          <circle class="circ" cx="50" cy="49" r="24" fill="${C.azulClaro}" stroke="${C.tinta}" stroke-width="4.5"/>
          <text class="num" x="50" y="57" text-anchor="middle" font-weight="900" font-size="24" fill="${C.azul}">${p.n}</text>
          <text x="92" y="44" font-weight="900" font-size="22" fill="${C.tinta}">${p.tit}</text>
          <text x="92" y="70" font-weight="800" font-size="16" fill="${C.gris}">${p.sub}</text>
          <g class="chk" transform="translate(362 34)" opacity="0.2">${SVG_CHECK(C.verde, 32)}</g>
        </svg>`,
        414, 98, { sombra: 5 }
      )
    );

    const barraProgreso = objeto(
      capas.frente,
      `<svg width="360" height="30" viewBox="0 0 360 30" style="display:block">
        <rect x="4" y="4" width="352" height="22" rx="11" fill="${C.papel}" stroke="${C.tinta}" stroke-width="4"/>
        <rect class="fill-bar" x="8" y="8" width="20" height="14" rx="7" fill="${C.verde}"/>
      </svg>`,
      360, 30, { sombra: 3 }
    );

    const anillo = crearAnillo(capas.frente, { color: C.azul, grosor: 8 });
    return { decor, riel, pasos, barraProgreso, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    const tId = palabra('identificacion', 0, 5.02);
    const tAbogado = palabra('abogado', 0, 7.48);

    o.decor.actualizar(t);

    const qEnt = tramo(t, 0.0, 0.45, ease.back);
    o.riel.poner({ x: 360, y: 556, s: 0.96 * qEnt, op: qEnt });

    const hitos = [tBomba - 0.15, tId - 0.12, tAbogado - 0.15];
    o.pasos.forEach((paso, idx) => {
      const qCard = tramo(t, 0.25 + idx * 0.22, 0.65 + idx * 0.22, ease.back);
      const tHit = hitos[idx];
      const activo = t >= tHit;
      const dt = Math.max(0, t - tHit);
      const pulso = activo ? 1 + 0.06 * Math.sin(dt * 11) * Math.exp(-dt * 2.5) : 1;
      paso.poner({
        x: 360,
        y: 444 + idx * 114 + Math.sin(t * 2.1 + idx) * 3.5,
        s: 0.94 * qCard * pulso,
        r: Math.sin(t * 1.6 + idx) * 1.0,
        op: qCard,
      });
      const bg = paso.el.querySelector('.bg');
      const circ = paso.el.querySelector('.circ');
      const num = paso.el.querySelector('.num');
      const chk = paso.el.querySelector('.chk');
      if (bg) bg.setAttribute('fill', activo ? C.verdeClaro : C.papel);
      if (circ) circ.setAttribute('fill', activo ? C.verde : C.azulClaro);
      if (num) num.setAttribute('fill', activo ? C.blanco : C.azul);
      if (chk) chk.setAttribute('opacity', activo ? '1' : '0.18');
    });

    const pct = lim(
      0.15 + 0.28 * tramo(t, hitos[0], hitos[0] + 0.3)
      + 0.28 * tramo(t, hitos[1], hitos[1] + 0.3)
      + 0.29 * tramo(t, hitos[2], hitos[2] + 0.3)
    );
    o.barraProgreso.poner({ x: 330, y: 760, s: 0.88 * qEnt, op: qEnt });
    const fb = o.barraProgreso.el.querySelector('.fill-bar');
    if (fb) fb.setAttribute('width', Math.round(344 * pct).toString());

    o.anillo.poner(t, tAbogado, { x: 360, y: 672, r0: 60, r1: 230, dur: 0.36, col: C.verde });
  },
});
